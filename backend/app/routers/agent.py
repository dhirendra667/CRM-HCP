from fastapi import APIRouter, HTTPException
from app.schemas.schemas import AgentChatRequest, AgentChatResponse
from app.agents.hcp_agent import run_agent

router = APIRouter()


@router.post("/chat", response_model=AgentChatResponse)
async def chat_with_agent(request: AgentChatRequest):
    try:
        result = run_agent(
            user_message=request.message,
            history=request.conversation_history
        )
        return AgentChatResponse(
            response=result["response"],
            extracted_data=result.get("extracted_data"),
            tool_used=result.get("tool_used"),
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Agent error: {str(e)}")
