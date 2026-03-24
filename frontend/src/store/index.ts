import { configureStore } from '@reduxjs/toolkit';
import mockReducer from './mockSlice';
import apiReducer from './apiSlice';

export const store = configureStore({
  reducer: {
    mock: mockReducer,
    api: apiReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch; 