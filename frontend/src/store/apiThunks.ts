import { createAsyncThunk } from '@reduxjs/toolkit';
import { ApiSetting } from '../types';
import axios from 'axios';

// API_URL'yi belirle
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:1907';

console.log('apiThunks - API_URL:', API_URL);
console.log('apiThunks - VITE_API_URL:', import.meta.env.VITE_API_URL);

// Axios default config
axios.defaults.headers.common['Content-Type'] = 'application/json';
axios.defaults.headers.common['Accept'] = 'application/json';

export const fetchApiSettings = createAsyncThunk(
  'api/fetchApiSettings',
  async () => {
    console.log('fetchApiSettings - URL:', `${API_URL}/v1/api-setting`);
    const response = await axios.get<ApiSetting[]>(`${API_URL}/v1/api-setting`);
    return response.data;
  }
);

// API oluşturma thunk'ı
export const createApiSetting = createAsyncThunk(
  'api/createSetting',
  async (apiData: { apiUrl: string; description: string; friendlyMockUrl: string }) => {
    const response = await axios.post<ApiSetting>(`${API_URL}/v1/api-setting`, apiData);
    return response.data;
  }
);

// API detayını getirme thunk'ı
export const fetchApiDetail = createAsyncThunk(
  'api/fetchDetail',
  async (id: number) => {
    const response = await axios.get<ApiSetting>(`${API_URL}/v1/api-setting/${id}`);
    return response.data;
  }
);

// API güncelleme thunk'ı
export const updateApiSetting = createAsyncThunk(
  'api/updateSetting',
  async ({ id, apiData }: { id: number; apiData: Partial<ApiSetting> }) => {
    const response = await axios.patch<ApiSetting>(`${API_URL}/v1/api-setting/${id}`, {
      apiUrl: apiData.apiUrl,
      description: apiData.description,
      friendlyMockUrl: apiData.friendlyMockUrl
    });
    
    return response.status === 204 ? true : response.data;
  }
);

// API silme thunk'ı
export const deleteApiSetting = createAsyncThunk(
  'api/deleteSetting',
  async (id: number) => {
    const response = await axios.delete(`${API_URL}/v1/api-setting/${id}`);
    return response.status === 204;
  }
); 