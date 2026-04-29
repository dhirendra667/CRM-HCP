from dotenv import load_dotenv
import os
import json
from typing import TypedDict, Annotated, List, Optional
from langgraph.graph import StateGraph, END
from langgraph.prebuilt import ToolNode
from langchain_core.messages import HumanMessage, AIMessage, SystemMessage, BaseMessage
from langchain_core.tools import tool
from langchain_groq import ChatGroq
from sqlalchemy.orm import Session
import operator

load_dotenv()

# ─── LLM Setup ───────────────────────────────────────────────────────────────
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

llm = ChatGroq(
    model="llama-3.1-8b-instant",
    api_key=GROQ_API_KEY,
    temperature=0.3,
)

llm_large = ChatGroq(
    model="llama-3.1-70b-versatile",
    api_key=GROQ_API_KEY,
    temperature=0.2,
)

# ─── Agent State ─────────────────────────────────────────────────────────────
class AgentState(TypedDict):
    messages: Annotated[List[BaseMessage], operator.add]
    extracted_data: Optional[dict]
    tool_used: Optional[str]
    db_session: Optional[object]


# ─── Tool 1: Log Interaction ──────────────────────────────────────────────────
@tool
def log_interaction(
    hcp_name: str,
    interaction_type: str,
    date: str,
    time: str,
    topics_discussed: str,
    outcomes: str,
    sentiment: str = "neutral",
    attendees: str = "",
    materials_shared: str = "",
    samples_distributed: str = "",
    follow_up_actions: str = "",
) -> dict:
    """
    Log a new HCP interaction into the CRM system.
    Captures all interaction details, uses LLM for sentiment analysis and summarization.
    Returns the structured interaction data ready to be saved.
    """
    # Use LLM to generate a professional summary
    summary_prompt = f"""
    Generate a concise professional summary (2-3 sentences) for this HCP interaction:
    - HCP: {hcp_name}
    - Type: {interaction_type}
    - Topics: {topics_discussed}
    - Outcomes: {outcomes}
    - Sentiment: {sentiment}
    """
    summary_response = llm.invoke([HumanMessage(content=summary_prompt)])
    ai_summary = summary_response.content

    return {
        "tool": "log_interaction",
        "status": "ready_to_save",
        "data": {
            "hcp_name": hcp_name,
            "interaction_type": interaction_type,
            "date": date,
            "time": time,
            "attendees": attendees,
            "topics_discussed": topics_discussed,
            "materials_shared": materials_shared,
            "samples_distributed": samples_distributed,
            "sentiment": sentiment,
            "outcomes": outcomes,
            "follow_up_actions": follow_up_actions,
            "ai_summary": ai_summary,
        }
    }


# ─── Tool 2: Edit Interaction ─────────────────────────────────────────────────
@tool
def edit_interaction(
    interaction_id: int,
    field_to_update: str,
    new_value: str,
) -> dict:
    """
    Edit/modify an existing logged HCP interaction by ID.
    Allows updating any specific field (topics, outcomes, sentiment, follow-up, etc.).
    Returns the update payload with the interaction ID and changed field.
    """
    allowed_fields = [
        "hcp_name", "interaction_type", "date", "time", "attendees",
        "topics_discussed", "materials_shared", "samples_distributed",
        "sentiment", "outcomes", "follow_up_actions", "ai_summary"
    ]

    if field_to_update not in allowed_fields:
        return {
            "tool": "edit_interaction",
            "status": "error",
            "message": f"Field '{field_to_update}' is not editable. Allowed: {allowed_fields}"
        }

    return {
        "tool": "edit_interaction",
        "status": "ready_to_update",
        "data": {
            "interaction_id": interaction_id,
            "field": field_to_update,
            "new_value": new_value,
        }
    }


# ─── Tool 3: Summarize Interaction ───────────────────────────────────────────
@tool
def summarize_interaction(raw_notes: str, hcp_name: str) -> dict:
    """
    Takes raw unstructured notes about an HCP interaction and uses the LLM
    to extract structured data: key topics, outcomes, sentiment, follow-up actions,
    materials mentioned, and a professional summary.
    """
    extraction_prompt = f"""
    You are a life science CRM assistant. Extract structured data from these raw interaction notes.

    HCP: {hcp_name}
    Notes: {raw_notes}

    Return ONLY a valid JSON object with these exact keys:
    {{
      "topics_discussed": "...",
      "outcomes": "...",
      "sentiment": "positive|neutral|negative",
      "follow_up_actions": "...",
      "materials_shared": "...",
      "ai_summary": "2-3 sentence professional summary"
    }}
    """
    response = llm_large.invoke([HumanMessage(content=extraction_prompt)])
    
    try:
        # Strip markdown fences if present
        content = response.content.strip()
        if content.startswith("```"):
            content = content.split("```")[1]
            if content.startswith("json"):
                content = content[4:]
        extracted = json.loads(content.strip())
    except Exception:
        extracted = {
            "topics_discussed": raw_notes,
            "outcomes": "",
            "sentiment": "neutral",
            "follow_up_actions": "",
            "materials_shared": "",
            "ai_summary": response.content[:300],
        }

    return {
        "tool": "summarize_interaction",
        "status": "success",
        "data": extracted
    }


# ─── Tool 4: Get HCP Interaction History ─────────────────────────────────────
@tool
def get_hcp_history(hcp_name: str) -> dict:
    """
    Retrieves the full interaction history for a specific Healthcare Professional (HCP).
    Useful for context before a new meeting, understanding relationship trajectory,
    and identifying patterns in engagement.
    """
    # In production this queries the DB; here we return the schema
    return {
        "tool": "get_hcp_history",
        "status": "success",
        "message": f"Fetching all logged interactions for HCP: {hcp_name}",
        "data": {
            "hcp_name": hcp_name,
            "query": "SELECT * FROM interactions WHERE hcp_name = :hcp_name ORDER BY created_at DESC",
            "instructions": "Frontend should call GET /api/interactions?hcp_name={hcp_name}"
        }
    }


# ─── Tool 5: Suggest Follow-Up Actions ───────────────────────────────────────
@tool
def suggest_follow_up(
    hcp_name: str,
    last_interaction_summary: str,
    sentiment: str,
    product_discussed: str = "",
) -> dict:
    """
    Uses the LLM to generate intelligent, context-aware follow-up action suggestions
    for a field representative after an HCP interaction.
    Considers sentiment, topics discussed, and products mentioned.
    """
    prompt = f"""
    You are a life science sales strategy assistant.
    Generate 3-5 specific, actionable follow-up suggestions for a field rep after this HCP interaction.

    HCP: {hcp_name}
    Last Interaction Summary: {last_interaction_summary}
    Sentiment: {sentiment}
    Product Discussed: {product_discussed}

    Format as a JSON array of strings. Each item should be a concrete action.
    Example: ["Schedule follow-up meeting in 2 weeks", "Send clinical data for Product X"]
    Return ONLY the JSON array, no extra text.
    """
    response = llm.invoke([HumanMessage(content=prompt)])
    
    try:
        content = response.content.strip()
        if content.startswith("```"):
            content = content.split("```")[1]
            if content.startswith("json"):
                content = content[4:]
        suggestions = json.loads(content.strip())
    except Exception:
        suggestions = [
            "Schedule a follow-up meeting within 2 weeks",
            f"Send relevant product materials to {hcp_name}",
            "Update CRM with today's interaction notes",
        ]

    return {
        "tool": "suggest_follow_up",
        "status": "success",
        "data": {
            "hcp_name": hcp_name,
            "suggestions": suggestions,
        }
    }


# ─── Bind Tools to LLM ───────────────────────────────────────────────────────
tools = [
    log_interaction,
    edit_interaction,
    summarize_interaction,
    get_hcp_history,
    suggest_follow_up,
]

llm_with_tools = llm.bind_tools(tools)

SYSTEM_PROMPT = """You are an AI assistant embedded in a pharmaceutical CRM system, 
helping field representatives log and manage interactions with Healthcare Professionals (HCPs).

You have access to these tools:
1. log_interaction – Log a new HCP interaction with full details
2. edit_interaction – Edit/update an existing logged interaction
3. summarize_interaction – Extract structured data from raw conversation notes
4. get_hcp_history – Retrieve past interaction history for an HCP
5. suggest_follow_up – Generate smart follow-up action recommendations

When a user describes a meeting or interaction, extract the relevant details and use the appropriate tool.
Always be professional, precise, and helpful. If data is missing, ask for it politely."""


# ─── Graph Nodes ─────────────────────────────────────────────────────────────
def agent_node(state: AgentState) -> AgentState:
    messages = [SystemMessage(content=SYSTEM_PROMPT)] + state["messages"]
    response = llm_with_tools.invoke(messages)
    return {
        "messages": [response],
        "extracted_data": state.get("extracted_data"),
        "tool_used": state.get("tool_used"),
    }


def should_continue(state: AgentState) -> str:
    last = state["messages"][-1]
    if hasattr(last, "tool_calls") and last.tool_calls:
        return "tools"
    return END


tool_node = ToolNode(tools)


# ─── Build LangGraph ─────────────────────────────────────────────────────────
def build_agent():
    graph = StateGraph(AgentState)
    graph.add_node("agent", agent_node)
    graph.add_node("tools", tool_node)
    graph.set_entry_point("agent")
    graph.add_conditional_edges("agent", should_continue, {"tools": "tools", END: END})
    graph.add_edge("tools", "agent")
    return graph.compile()


agent_graph = build_agent()


# ─── Public Run Function ──────────────────────────────────────────────────────
def run_agent(user_message: str, history: list = []) -> dict:
    messages = []
    for h in history:
        if h["role"] == "user":
            messages.append(HumanMessage(content=h["content"]))
        elif h["role"] == "assistant":
            messages.append(AIMessage(content=h["content"]))
    messages.append(HumanMessage(content=user_message))

    result = agent_graph.invoke({
        "messages": messages,
        "extracted_data": None,
        "tool_used": None,
    })

    final_message = result["messages"][-1]
    
    # Extract tool result data if any
    extracted_data = None
    tool_used = None
    for msg in result["messages"]:
        if hasattr(msg, "name") and msg.name in [t.name for t in tools]:
            tool_used = msg.name
            try:
                extracted_data = json.loads(msg.content)
            except Exception:
                pass

    return {
        "response": final_message.content,
        "extracted_data": extracted_data,
        "tool_used": tool_used,
    }
