import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axiosInstance from '../../services/axiosInstance'

// ─── Thunks ───────────────────────────────────────────────────────────────────

export const fetchInteractions = createAsyncThunk(
  'interactions/fetchAll',
  async (hcpName = null, { rejectWithValue }) => {
    try {
      const url = hcpName
        ? `/api/interactions/?hcp_name=${encodeURIComponent(hcpName)}`
        : '/api/interactions/'
      const res = await axiosInstance.get(url)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to fetch')
    }
  }
)

export const createInteraction = createAsyncThunk(
  'interactions/create',
  async (data, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.post('/api/interactions/', data)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to create')
    }
  }
)

export const updateInteraction = createAsyncThunk(
  'interactions/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.put(`/api/interactions/${id}`, data)
      return res.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to update')
    }
  }
)

export const deleteInteraction = createAsyncThunk(
  'interactions/delete',
  async (id, { rejectWithValue }) => {
    try {
      await axiosInstance.delete(`/api/interactions/${id}`)
      return id
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || 'Failed to delete')
    }
  }
)

// ─── Slice ────────────────────────────────────────────────────────────────────

const interactionSlice = createSlice({
  name: 'interactions',
  initialState: {
    list: [],
    loading: false,
    error: null,
    currentInteraction: null,
  },
  reducers: {
    setCurrentInteraction(state, action) {
      state.currentInteraction = action.payload
    },
    clearError(state) {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    // Fetch all
    builder
      .addCase(fetchInteractions.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchInteractions.fulfilled, (state, action) => {
        state.loading = false
        state.list = action.payload
      })
      .addCase(fetchInteractions.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })

    // Create
    builder
      .addCase(createInteraction.fulfilled, (state, action) => {
        state.list.unshift(action.payload)
      })

    // Update
    builder
      .addCase(updateInteraction.fulfilled, (state, action) => {
        const idx = state.list.findIndex((i) => i.id === action.payload.id)
        if (idx !== -1) state.list[idx] = action.payload
        if (state.currentInteraction?.id === action.payload.id) {
          state.currentInteraction = action.payload
        }
      })

    // Delete
    builder
      .addCase(deleteInteraction.fulfilled, (state, action) => {
        state.list = state.list.filter((i) => i.id !== action.payload)
      })
  },
})

export const { setCurrentInteraction, clearError } = interactionSlice.actions
export default interactionSlice.reducer
