import { useState, useRef, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Bot, Send, Trash2, Sparkles, X } from 'lucide-react'
import { sendAgentMessage, addUserMessage, clearChat, clearExtractedData } from '../../redux/slices/agentSlice'

export default function AIChatPanel({ onDataExtracted }) {
  const dispatch = useDispatch()
  const { messages, loading, extractedData, lastToolUsed } = useSelector((s) => s.agent)
  const [input, setInput] = useState('')
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  // When agent extracts form data, pass it up
  useEffect(() => {
    if (extractedData?.data && onDataExtracted) {
      onDataExtracted(extractedData.data)
      dispatch(clearExtractedData())
    }
  }, [extractedData])

  const handleSend = () => {
    const msg = input.trim()
    if (!msg || loading) return
    setInput('')
    dispatch(addUserMessage(msg))
    dispatch(
      sendAgentMessage({
        message: msg,
        history: messages,
      })
    )
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const toolBadgeColor = {
    log_interaction: 'bg-green-100 text-green-700',
    edit_interaction: 'bg-yellow-100 text-yellow-700',
    summarize_interaction: 'bg-purple-100 text-purple-700',
    get_hcp_history: 'bg-blue-100 text-blue-700',
    suggest_follow_up: 'bg-orange-100 text-orange-700',
  }

  return (
    <div className='flex flex-col h-full bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden'>
      {/* Header */}
      <div className='flex items-center justify-between px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white'>
        <div className='flex items-center gap-2'>
          <div className='w-7 h-7 bg-white/20 rounded-lg flex items-center justify-center'>
            <Bot size={16} />
          </div>
          <div>
            <p className='text-sm font-semibold leading-none'>AI Assistant</p>
            <p className='text-xs text-blue-200 mt-0.5'>Log interaction via chat</p>
          </div>
        </div>
        <button
          onClick={() => dispatch(clearChat())}
          className='text-blue-200 hover:text-white transition-colors'
          title='Clear chat'
        >
          <Trash2 size={15} />
        </button>
      </div>

      {/* Tool badge */}
      {lastToolUsed && (
        <div className='px-4 py-1.5 border-b border-slate-100'>
          <span
            className={`text-xs font-medium px-2 py-0.5 rounded-full ${
              toolBadgeColor[lastToolUsed] || 'bg-slate-100 text-slate-600'
            }`}
          >
            Tool: {lastToolUsed.replace(/_/g, ' ')}
          </span>
        </div>
      )}

      {/* Messages */}
      <div className='flex-1 overflow-y-auto px-4 py-3 space-y-3'>
        {messages.length === 0 && (
          <div className='text-center py-8'>
            <Sparkles size={28} className='mx-auto text-blue-300 mb-2' />
            <p className='text-slate-500 text-xs leading-relaxed px-4'>
              Log interaction details here (e.g., "Met Dr. Smith, discussed Product X efficacy,
              positive sentiment, shared brochure") or ask for help.
            </p>
          </div>
        )}
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`chat-bubble flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role === 'assistant' && (
              <div className='w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center mr-2 mt-1 flex-shrink-0'>
                <Bot size={12} className='text-blue-600' />
              </div>
            )}
            <div
              className={`max-w-[85%] rounded-xl px-3 py-2 text-xs leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white rounded-tr-sm'
                  : 'bg-slate-100 text-slate-700 rounded-tl-sm'
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {loading && (
          <div className='flex items-center gap-2 chat-bubble'>
            <div className='w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0'>
              <Bot size={12} className='text-blue-600' />
            </div>
            <div className='bg-slate-100 rounded-xl rounded-tl-sm px-3 py-2 flex gap-1 items-center'>
              <span className='typing-dot w-1.5 h-1.5 bg-slate-400 rounded-full' />
              <span className='typing-dot w-1.5 h-1.5 bg-slate-400 rounded-full' />
              <span className='typing-dot w-1.5 h-1.5 bg-slate-400 rounded-full' />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className='px-3 py-3 border-t border-slate-100'>
        <div className='flex gap-2 items-end'>
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder='Describe interaction...'
            className='flex-1 resize-none text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-slate-400'
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || loading}
            className='w-8 h-8 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white rounded-lg flex items-center justify-center transition-colors flex-shrink-0'
          >
            <Send size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}
