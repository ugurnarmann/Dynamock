import { createSlice } from '@reduxjs/toolkit';
import { fetchApiSettings } from './apiThunks';
import { ApiSetting } from '../types';

interface ApiState {
  apis: ApiSetting[];
  loading: boolean;
  error: string | null;
}

const initialState: ApiState = {
  apis: [],
  loading: false,
  error: null
};

const apiSlice = createSlice({
  name: 'api',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchApiSettings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchApiSettings.fulfilled, (state, action) => {
        state.loading = false;
        state.apis = action.payload;
      })
      .addCase(fetchApiSettings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'API ayarları yüklenirken bir hata oluştu';
      });
  }
});

export default apiSlice.reducer; 