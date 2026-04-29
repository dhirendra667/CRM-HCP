import { configureStore } from '@reduxjs/toolkit'
import interactionReducer from '../slices/interactionSlice'
import agentReducer from '../slices/agentSlice'

export const store = configureStore({
  reducer: {
    interactions: interactionReducer,
    agent: agentReducer,
  },
})
