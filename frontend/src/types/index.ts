export interface Mock {
  id: number;
  path: string;
  httpMethod: string;
  response: string;
  description: string;
  isEnabled: boolean;
  delay?: number;
  statusCode?: number;
  createdAt?: string;
  updatedAt?: string;
  apiSettingId?: number;
}

export interface MockHistory {
  id: string;
  mockId: string;
  requestData: any;
  responseData: any;
  timestamp: Date;
  status: 'success' | 'error';
}

export interface MockDetail extends Mock {
  createdAt: string;
  updatedAt: string;
  response: string;
  requestHeaders?: Record<string, string>;
  responseHeaders?: Record<string, string>;
  apiSettingId: number;
}

export interface ApiSetting {
  id: number;
  apiUrl: string;
  friendlyMockUrl?: string;
  authenticationType?: string;
  token?: string;
  headers?: Record<string, string> | null;
  description?: string;
} 