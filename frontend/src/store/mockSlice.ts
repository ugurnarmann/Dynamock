import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { fetchMocks, fetchActiveMocks, fetchMockDetail, updateMockStatus, updateMock, deleteMock, createMock, fetchApiSettings } from './mockThunks';
import { Mock, MockDetail, ApiSetting } from '../types';

interface MockState {
  mocks: Mock[];
  activeMocks: Mock[];
  selectedMock: MockDetail | null;
  totalCount: number;
  loading: boolean;
  error: string | null;
  apiSettings: ApiSetting[];
}

const initialState: MockState = {
  mocks: [],
  activeMocks: [],
  selectedMock: null,
  totalCount: 0,
  loading: false,
  error: null,
  apiSettings: [],
};

// Mock state update'i için yeni bir type tanımlayalım
interface MockUpdate extends Partial<Mock> {
  id: number;
}

const mockSlice = createSlice({
  name: 'mock',
  initialState,
  reducers: {
    clearSelectedMock: (state) => {
      state.selectedMock = null;
    },
    setSelectedMock: (state, action: PayloadAction<MockDetail>) => {
      state.selectedMock = action.payload;
    },
    deleteApiGroupOptimistic: (state, action: PayloadAction<number>) => {
      const apiSettingId = action.payload;
      state.mocks = state.mocks.filter(mock => mock.apiSettingId !== apiSettingId);
      state.apiSettings = state.apiSettings.filter(api => api.id !== apiSettingId);
      state.totalCount = state.mocks.length;
      if (state.selectedMock?.apiSettingId === apiSettingId) {
        state.selectedMock = null;
      }
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch All Mocks
      .addCase(fetchMocks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMocks.fulfilled, (state, action) => {
        state.loading = false;
        state.mocks = action.payload;
        state.totalCount = action.payload.length;
      })
      .addCase(fetchMocks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Mocklar yüklenirken bir hata oluştu';
      })
      // Fetch Active Mocks
      .addCase(fetchActiveMocks.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchActiveMocks.fulfilled, (state, action) => {
        state.loading = false;
        state.activeMocks = action.payload;
      })
      .addCase(fetchActiveMocks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Aktif mocklar yüklenirken bir hata oluştu';
      })
      .addCase(fetchMockDetail.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMockDetail.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedMock = action.payload;
      })
      .addCase(fetchMockDetail.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Mock detayı yüklenirken bir hata oluştu';
      })
      .addCase(updateMockStatus.fulfilled, (state, action) => {
        const updatedMock = action.payload as MockUpdate;
        const index = state.mocks.findIndex(mock => mock.id === updatedMock.id);
        if (index !== -1) {
          state.mocks[index] = { ...state.mocks[index], ...updatedMock };
        }
        if (state.selectedMock?.id === updatedMock.id) {
          state.selectedMock = { ...state.selectedMock, ...updatedMock };
        }
      })
      // Update Mock
      .addCase(updateMock.fulfilled, (state, action) => {
        const updatedMock = action.payload as Mock;
        const index = state.mocks.findIndex(mock => mock.id === updatedMock.id);
        if (index !== -1) {
          state.mocks[index] = { ...state.mocks[index], ...updatedMock };
        }
        if (state.selectedMock?.id === updatedMock.id) {
          state.selectedMock = { ...state.selectedMock, ...updatedMock };
        }
      })
      // Delete Mock
      .addCase(deleteMock.fulfilled, (state, action) => {
        const deletedId = action.payload;
        state.mocks = state.mocks.filter(mock => mock.id !== deletedId);
        if (state.selectedMock?.id === deletedId) {
          state.selectedMock = null;
        }
        state.totalCount = state.mocks.length;
      })
      // Create Mock
      .addCase(createMock.fulfilled, (state, action) => {
        const newMock = action.payload as Mock;
        state.mocks.push(newMock);
        state.totalCount = state.mocks.length;
      })
      // API Settings için yeni reducerlar
      .addCase(fetchApiSettings.fulfilled, (state, action) => {
        state.apiSettings = action.payload;
      });
  },
});

export const { clearSelectedMock, deleteApiGroupOptimistic } = mockSlice.actions;
export default mockSlice.reducer; 