import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axiosInstance from '../../services/axiosInstance'

export const sendAgentMessage = createAsyncThunk(
  'agent/sendMessage',
  async ({ message, history }, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.post('/api/agent/chat', {
        message,
        conversation_history: history,
      })
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Agent error')
    }
  }
)

const agentSlice = createSlice({
  name: 'agent',
  initialState: {
    messages: [],      // { role: 'user'|'assistant', content: string }
    loading: false,
    error: null,
    extractedData: null,
    lastToolUsed: null,
  },
  reducers: {
    addUserMessage(state, action) {
      state.messages.push({ role: 'user', content: action.payload })
    },
    clearChat(state) {
      state.messages = []
      state.extractedData = null
      state.lastToolUsed = null
      state.error = null
    },
    clearExtractedData(state) {
      state.extractedData = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendAgentMessage.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(sendAgentMessage.fulfilled, (state, action) => {
        state.loading = false
        state.messages.push({
          role: 'assistant',
          content: action.payload.response,
        })
        if (action.payload.extracted_data) {
          state.extractedData = action.payload.extracted_data
        }
        if (action.payload.tool_used) {
          state.lastToolUsed = action.payload.tool_used
        }
      })
      .addCase(sendAgentMessage.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
        state.messages.push({
          role: 'assistant',
          content: '⚠️ Sorry, I encountered an error. Please try again.',
        })
      })
  },
})

export const { addUserMessage, clearChat, clearExtractedData } = agentSlice.actions
export default agentSlice.reducer
