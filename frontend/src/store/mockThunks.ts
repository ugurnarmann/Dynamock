import { createAsyncThunk } from '@reduxjs/toolkit';
import { Mock, MockDetail, ApiSetting } from '../types';
import axios from 'axios';

// API_URL'yi belirle
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:1907';

console.log('mockThunks - API_URL:', API_URL);
console.log('mockThunks - VITE_API_URL:', import.meta.env.VITE_API_URL);

// Axios default config
axios.defaults.headers.common['Content-Type'] = 'application/json';
axios.defaults.headers.common['Accept'] = 'application/json';

// Tüm mockları getir
export const fetchMocks = createAsyncThunk(
  'mock/fetchMocks',
  async () => {
    const response = await axios.get<Mock[]>(`${API_URL}/v1/mock`);
    return response.data;
  }
);

// Aktif mockları getir
export const fetchActiveMocks = createAsyncThunk(
  'mock/fetchActiveMocks',
  async () => {
    const response = await axios.get<Mock[]>(`${API_URL}/v1/mock?isEnabled=true`);
    return response.data;
  }
);

// Mock detayını getir
export const fetchMockDetail = createAsyncThunk(
  'mock/fetchMockDetail',
  async (id: number) => {
    const response = await axios.get<MockDetail>(`${API_URL}/v1/mock/${id}`);
    return response.data;
  }
);

// Mock durumunu güncelle
export const updateMockStatus = createAsyncThunk(
  'mock/updateStatus',
  async ({ id, isEnabled }: { id: number; isEnabled: boolean }) => {
    const detailResponse = await axios.get<MockDetail>(`${API_URL}/v1/mock/${id}`);
    
    await axios.patch<Mock>(
      `${API_URL}/v1/mock/${id}/is-enabled`,
      { 
        isEnabled,
        description: detailResponse.data.description 
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      }
    );
    
    return { id, isEnabled };
  }
);

// API ayarlarını getir
export const fetchApiSettings = createAsyncThunk(
  'mock/fetchApiSettings',
  async () => {
    const response = await axios.get<ApiSetting[]>(`${API_URL}/v1/api-setting`);
    return response.data;
  }
);

// createMock'u güncelle
export const createMock = createAsyncThunk(
  'mock/create',
  async (mockData: {
    path: string;
    httpMethod: string;
    response: string;
    description: string;
    isEnabled: boolean;
    apiSettingId: number;
    delay?: number;
    statusCode?: number;
  }) => {
    const response = await axios.post(`${API_URL}/v1/mock`, mockData);
    return response.data;
  }
);

// Mock güncelleme
export const updateMock = createAsyncThunk(
  'mock/updateMock',
  async (mockData: Mock) => {
    const response = await axios.post<Mock>(
      `${API_URL}/v1/mock`,
      {
        apiSettingId: mockData.apiSettingId,
        path: mockData.path,
        httpMethod: mockData.httpMethod,
        response: mockData.response,
        description: mockData.description,
        delay: mockData.delay,
        statusCode: mockData.statusCode
      }
    );
    return response.data;
  }
);

// Mock silme
export const deleteMock = createAsyncThunk(
  'mock/deleteMock',
  async (id: number) => {
    await axios.delete(`${API_URL}/v1/mock/${id}`);
    return id;
  }
); 