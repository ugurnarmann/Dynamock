import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { fetchMocks, fetchMockDetail, updateMockStatus, updateMock, deleteMock, createMock, fetchApiSettings } from '../store/mockThunks';
import { createApiSetting, deleteApiSetting } from '../store/apiThunks';
import { clearSelectedMock, deleteApiGroupOptimistic } from '../store/mockSlice';
import { Mock } from '../types';
import Editor from "@monaco-editor/react";
import axios from 'axios';
import { useTheme } from '../context/ThemeContext';

const API_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:1907';

const MockListScreen = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { mocks, selectedMock, loading, apiSettings } = useAppSelector(state => state.mock);
  const [searchTerm, setSearchTerm] = useState('');
  const [editedResponse, setEditedResponse] = useState('');
  const [editedDescription, setEditedDescription] = useState('');
  const [editedDelay, setEditedDelay] = useState<number | undefined>(undefined);
  const [editedStatusCode, setEditedStatusCode] = useState<number | undefined>(undefined);
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [mockToDelete, setMockToDelete] = useState<Mock | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newMockData, setNewMockData] = useState({
    path: '',
    httpMethod: 'GET',
    response: '{\n  \n}',
    description: '',
    isEnabled: true,
    apiSettingId: 0,
    delay: undefined as number | undefined,
    statusCode: undefined as number | undefined
  });
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewMock, setPreviewMock] = useState<Mock | null>(null);
  const [expandedApiIds, setExpandedApiIds] = useState<Set<number>>(new Set());
  const [showCopyGroupModal, setShowCopyGroupModal] = useState(false);
  const [apiToCopy, setApiToCopy] = useState<{
    apiSettingId: number;
    apiUrl: string;
    friendlyMockUrl: string;
    mocksCount: number;
  } | null>(null);
  const [copyGroupData, setCopyGroupData] = useState({
    baseUrl: '',
    friendlyMockUrl: '',
    description: ''
  });
  const [isCopying, setIsCopying] = useState(false);
  const [copyProgress, setCopyProgress] = useState({ current: 0, total: 0 });
  const [showDeleteGroupModal, setShowDeleteGroupModal] = useState(false);
  const [apiToDelete, setApiToDelete] = useState<{
    apiSettingId: number;
    apiUrl: string;
    friendlyMockUrl: string;
    mocksCount: number;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteProgress, setDeleteProgress] = useState({ current: 0, total: 0 });
  const { isDark } = useTheme();
  const editorTheme = isDark ? 'vs-dark' : 'vs-light';

  useEffect(() => {
    dispatch(fetchMocks());
    dispatch(fetchApiSettings());
  }, [dispatch]);

  useEffect(() => {
    if (selectedMock) {
      try {
        const formattedJson = JSON.stringify(JSON.parse(selectedMock.response), null, 2);
        setEditedResponse(formattedJson);
        setEditedDescription(selectedMock.description);
        setEditedDelay(selectedMock.delay);
        setEditedStatusCode(selectedMock.statusCode);
        setIsEditing(false);
      } catch (error) {
        console.error('JSON parse error:', error);
        setEditedResponse(selectedMock.response);
        setEditedDescription(selectedMock.description);
        setEditedDelay(selectedMock.delay);
        setEditedStatusCode(selectedMock.statusCode);
      }
    }
  }, [selectedMock]);

  const handleStatusToggle = async (e: React.ChangeEvent<HTMLInputElement>, mock: Mock) => {
    e.stopPropagation();
    try {
      await dispatch(updateMockStatus({
        id: mock.id,
        isEnabled: !mock.isEnabled
      })).unwrap();
    } catch (error) {
      console.error('Status güncellenirken hata:', error);
    }
  };

  const handleResponseChange = (value: string | undefined) => {
    if (!value) return;
    
    try {
      JSON.parse(value);
      setEditedResponse(value);
      
      const isResponseChanged = value !== selectedMock?.response;
      const isDescriptionChanged = editedDescription !== selectedMock?.description;
      const isDelayChanged = editedDelay !== selectedMock?.delay;
      const isStatusCodeChanged = editedStatusCode !== selectedMock?.statusCode;
      setIsEditing(isResponseChanged || isDescriptionChanged || isDelayChanged || isStatusCodeChanged);
    } catch (error) {
      console.error('Invalid JSON:', error);
    }
  };

  const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newDescription = e.target.value;
    setEditedDescription(newDescription);
    
    const isResponseChanged = editedResponse !== selectedMock?.response;
    const isDescriptionChanged = newDescription !== selectedMock?.description;
    const isDelayChanged = editedDelay !== selectedMock?.delay;
    const isStatusCodeChanged = editedStatusCode !== selectedMock?.statusCode;
    setIsEditing(isResponseChanged || isDescriptionChanged || isDelayChanged || isStatusCodeChanged);
  };

  const handleDelayChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    const value = inputValue === '' ? undefined : Number(inputValue);
    setEditedDelay(value);
    
    // State güncellemesi asenkron olduğundan, doğrudan yeni değeri kullanarak kontrol et
    const isResponseChanged = editedResponse !== selectedMock?.response;
    const isDescriptionChanged = editedDescription !== selectedMock?.description;
    const isDelayChanged = value !== selectedMock?.delay;
    const isStatusCodeChanged = editedStatusCode !== selectedMock?.statusCode;
    setIsEditing(isResponseChanged || isDescriptionChanged || isDelayChanged || isStatusCodeChanged);
  };

  const handleStatusCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    const value = inputValue === '' ? undefined : Number(inputValue);
    setEditedStatusCode(value);
    
    // State güncellemesi asenkron olduğundan, doğrudan yeni değeri kullanarak kontrol et
    const isResponseChanged = editedResponse !== selectedMock?.response;
    const isDescriptionChanged = editedDescription !== selectedMock?.description;
    const isDelayChanged = editedDelay !== selectedMock?.delay;
    const isStatusCodeChanged = value !== selectedMock?.statusCode;
    setIsEditing(isResponseChanged || isDescriptionChanged || isDelayChanged || isStatusCodeChanged);
  };

  const handleUpdateMock = async () => {
    if (!selectedMock) return;

    try {
      await dispatch(updateMock({
        ...selectedMock,
        response: editedResponse,
        description: editedDescription,
        delay: editedDelay,
        statusCode: editedStatusCode,
        apiSettingId: selectedMock.apiSettingId,
        path: selectedMock.path,
        httpMethod: selectedMock.httpMethod
      })).unwrap();

      await dispatch(fetchMockDetail(selectedMock.id));
      setIsEditing(false);
    } catch (error) {
      console.error('Mock güncellenirken hata:', error);
    }
  };

  const handleDeleteClick = (e: React.MouseEvent, mock: Mock) => {
    e.stopPropagation();
    setMockToDelete(mock);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!mockToDelete) return;

    try {
      await dispatch(deleteMock(mockToDelete.id)).unwrap();
      setShowDeleteModal(false);
      setMockToDelete(null);
      
      if (selectedMock?.id === mockToDelete.id) {
        dispatch(clearSelectedMock());
        setShowDetailModal(false);
      }
    } catch (error) {
      console.error('Mock silinirken hata:', error);
    }
  };

  const handleCreateMock = async () => {
    if (!newMockData.apiSettingId) {
      alert('Lütfen bir API seçin');
      return;
    }

    try {
      await dispatch(createMock(newMockData)).unwrap();
      setShowCreateModal(false);
      setNewMockData({
        path: '',
        httpMethod: 'GET',
        response: '{\n  \n}',
        description: '',
        isEnabled: true,
        apiSettingId: 0,
        delay: undefined,
        statusCode: undefined
      });
    } catch (error) {
      console.error('Mock oluşturulurken hata:', error);
    }
  };

  const handleEditClick = async (mock: Mock, e: React.MouseEvent) => {
    e.stopPropagation();
    await dispatch(fetchMockDetail(mock.id));
    setShowDetailModal(true);
  };

  const handlePreviewClick = (mock: Mock, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      // JSON'ı parse edip tekrar formatlayalım
      const formattedResponse = JSON.stringify(JSON.parse(mock.response), null, 2);
      setPreviewMock({
        ...mock,
        response: formattedResponse
      });
      setShowPreviewModal(true);
    } catch (error) {
      // Eğer JSON parse edilemezse orijinal response'u göster
      console.error('JSON parse error:', error);
      setPreviewMock(mock);
      setShowPreviewModal(true);
    }
  };

  // Filtrelenmiş mockları hesapla
  const filteredMocks = mocks.filter(mock => 
    mock.path.toLowerCase().includes(searchTerm.toLowerCase()) ||
    mock.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    mock.httpMethod.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // API'lere göre gruplandır
  const groupedMocks = apiSettings.reduce((acc, apiSetting) => {
    const apiMocks = filteredMocks.filter(mock => mock.apiSettingId === apiSetting.id);
    if (apiMocks.length > 0 || !searchTerm) {
      acc[apiSetting.id] = {
        apiSetting,
        mocks: apiMocks
      };
    }
    return acc;
  }, {} as Record<number, { apiSetting: typeof apiSettings[0], mocks: Mock[] }>);

  // API grubunu aç/kapat
  const toggleApiGroup = (apiId: number) => {
    setExpandedApiIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(apiId)) {
        newSet.delete(apiId);
      } else {
        newSet.add(apiId);
      }
      return newSet;
    });
  };

  // API grubu kopyalama modalını aç
  const handleCopyGroupClick = (apiSettingId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    
    const apiSetting = apiSettings.find(api => api.id === apiSettingId);
    if (!apiSetting) return;
    
    const apiMocks = mocks.filter(mock => mock.apiSettingId === apiSettingId);
    
    setApiToCopy({
      apiSettingId,
      apiUrl: apiSetting.apiUrl,
      friendlyMockUrl: apiSetting.friendlyMockUrl || '',
      mocksCount: apiMocks.length
    });
    
    // Base URL'i kaynak API'den al, friendly mock URL için örnek göster
    setCopyGroupData({
      baseUrl: apiSetting.apiUrl,
      friendlyMockUrl: '',
      description: apiSetting.description || ''
    });
    
    setShowCopyGroupModal(true);
  };

  // API grubu silme modalını aç
  const handleDeleteGroupClick = (apiSettingId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    
    const apiSetting = apiSettings.find(api => api.id === apiSettingId);
    if (!apiSetting) return;
    
    const apiMocks = mocks.filter(mock => mock.apiSettingId === apiSettingId);
    
    setApiToDelete({
      apiSettingId,
      apiUrl: apiSetting.apiUrl,
      friendlyMockUrl: apiSetting.friendlyMockUrl || '',
      mocksCount: apiMocks.length
    });
    
    setShowDeleteGroupModal(true);
  };

  // API grubundaki tüm mockların status'ünü toplu değiştir
  const handleToggleAllMocksInGroup = async (apiSettingId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    
    const groupMocks = mocks.filter(mock => mock.apiSettingId === apiSettingId);
    if (groupMocks.length === 0) return;
    
    // Tüm mocklar aktif mi kontrol et
    const allActive = groupMocks.every(mock => mock.isEnabled);
    const newStatus = !allActive; // Tümü aktifse kapat, değilse aç
    
    try {
      // Tüm mockların status'ünü güncelle
      const updatePromises = groupMocks.map(mock => 
        dispatch(updateMockStatus({
          id: mock.id,
          isEnabled: newStatus
        })).unwrap()
      );
      
      await Promise.all(updatePromises);
    } catch (error) {
      console.error('Mocklar güncellenirken hata:', error);
    }
  };

  // API grubu silme işlemi (optimistic delete)
  const handleDeleteGroup = async () => {
    if (!apiToDelete) return;

    const mocksToDelete = mocks.filter(mock => mock.apiSettingId === apiToDelete.apiSettingId);
    setDeleteProgress({ current: 0, total: mocksToDelete.length });
    
    // 1. Optimistic delete - Redux state'ten hemen kaldır
    dispatch(deleteApiGroupOptimistic(apiToDelete.apiSettingId));
    
    // 2. Modal'ı kapat
    setShowDeleteGroupModal(false);
    setApiToDelete(null);
    
    // 3. Arka planda silme işlemlerini başlat
    setIsDeleting(true);
    
    (async () => {
      try {
        // Tüm mockları sil
        for (let i = 0; i < mocksToDelete.length; i++) {
          const mock = mocksToDelete[i];
          await axios.delete(`${API_URL}/v1/mock/${mock.id}`);
          setDeleteProgress({ current: i + 1, total: mocksToDelete.length });
        }
        
        // API Setting'i sil
        await dispatch(deleteApiSetting(apiToDelete.apiSettingId)).unwrap();
        
        // Backend ile senkronize ol
        await Promise.all([
          dispatch(fetchApiSettings()),
          dispatch(fetchMocks())
        ]);
      } catch (error) {
        console.error('API grubu silinirken hata:', error);
        await Promise.all([
          dispatch(fetchApiSettings()),
          dispatch(fetchMocks())
        ]);
        alert('API grubu silinirken bir hata oluştu. Liste yenilendi.');
      } finally {
        setIsDeleting(false);
        setDeleteProgress({ current: 0, total: 0 });
      }
    })();
  };

  // API grubu kopyalama işlemi
  const handleCopyGroup = async () => {
    if (!apiToCopy || !copyGroupData.baseUrl || !copyGroupData.friendlyMockUrl) {
      alert('Base URL ve Friendly Mock URL zorunludur');
      return;
    }

    setIsCopying(true);
    
    try {
      // 1. Yeni API Setting oluştur
      const newApiResult = await dispatch(createApiSetting({
        apiUrl: copyGroupData.baseUrl,
        friendlyMockUrl: copyGroupData.friendlyMockUrl,
        description: copyGroupData.description
      })).unwrap();
      
      const newApiId = newApiResult.id;
      
      // 2. Eski API'nin mocklarını al
      const mocksToCopy = mocks.filter(mock => mock.apiSettingId === apiToCopy.apiSettingId);
      setCopyProgress({ current: 0, total: mocksToCopy.length });
      
      // 3. Her mock'u yeni API ID ile kopyala
      for (let i = 0; i < mocksToCopy.length; i++) {
        const mock = mocksToCopy[i];
        await axios.post(`${API_URL}/v1/mock`, {
          apiSettingId: newApiId,
          path: mock.path,
          httpMethod: mock.httpMethod,
          response: mock.response,
          description: mock.description,
          delay: mock.delay,
          statusCode: mock.statusCode,
          isEnabled: mock.isEnabled
        });
        
        setCopyProgress({ current: i + 1, total: mocksToCopy.length });
      }
      
      // 4. Listeyi yenile (eşzamanlı fetch ile race condition önlenir)
      await Promise.all([
        dispatch(fetchApiSettings()),
        dispatch(fetchMocks())
      ]);
      
      // 5. Yeni grubu aç
      setExpandedApiIds(prev => {
        const newSet = new Set(prev);
        newSet.add(newApiId);
        return newSet;
      });
      
      // 6. Modal'ı kapat
      setShowCopyGroupModal(false);
      setApiToCopy(null);
      setCopyGroupData({ baseUrl: '', friendlyMockUrl: '', description: '' });
      
      alert(`API grubu başarıyla kopyalandı! ${mocksToCopy.length} mock oluşturuldu.`);
    } catch (error) {
      console.error('API grubu kopyalanırken hata:', error);
      alert('API grubu kopyalanırken bir hata oluştu.');
    } finally {
      setIsCopying(false);
      setCopyProgress({ current: 0, total: 0 });
    }
  };

  return (
    <div className="mock-list-container">
      <div className="list-header-container">
        <h2>Mock List</h2>
        <div className="header-actions">
          <div className="search-container">
            <input
              type="text"
              placeholder="Search Mocks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <span className="material-icons search-icon">search</span>
            {searchTerm && (
              <button
                className="clear-search"
                onClick={() => setSearchTerm('')}
                title="Clear search"
              >
                <span className="material-icons">close</span>
              </button>
            )}
          </div>
          <button className="create-button" onClick={() => setShowCreateModal(true)}>
            <span className="material-icons">add</span>
            New Mock
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading-spinner">Loading...</div>
      ) : Object.keys(groupedMocks).length > 0 ? (
        <div className="api-groups-container">
          {Object.entries(groupedMocks).map(([apiId, { apiSetting, mocks: apiMocks }]) => {
            const isExpanded = expandedApiIds.has(Number(apiId));
            const activeMocksCount = apiMocks.filter(m => m.isEnabled).length;
            
            return (
              <div key={apiId} className="api-group">
                <div 
                  className="api-group-header"
                  onClick={() => toggleApiGroup(Number(apiId))}
                >
                  <div className="api-group-header-left">
                    <span className={`material-icons expand-icon ${isExpanded ? 'expanded' : ''}`}>
                      {isExpanded ? 'expand_more' : 'chevron_right'}
                    </span>
                    <span className="material-icons api-icon">api</span>
                    <span
                      className="api-url api-url-link"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate('/apis', { state: { highlightApiId: apiSetting.id } });
                      }}
                      title="Go to API Settings"
                    >
                      {apiSetting.friendlyMockUrl || apiSetting.apiUrl}
                    </span>
                    {apiSetting.description && (
                      <span className="api-description">- {apiSetting.description}</span>
                    )}
                  </div>
                  <div className="api-group-header-right">
                    <span className="mock-count">
                      {apiMocks.length} mock{apiMocks.length !== 1 ? 's' : ''}
                    </span>
                    <span className="active-mock-count">
                      ({activeMocksCount} active)
                    </span>
                    <div className="api-group-actions">
                      <button
                        className="toggle-all-button"
                        onClick={(e) => handleToggleAllMocksInGroup(Number(apiId), e)}
                        title={activeMocksCount === apiMocks.length ? "Disable All Mocks" : "Enable All Mocks"}
                      >
                        <span className="material-icons">
                          {activeMocksCount === apiMocks.length ? 'toggle_on' : 'toggle_off'}
                        </span>
                      </button>
                      <button
                        className="copy-group-button"
                        onClick={(e) => handleCopyGroupClick(Number(apiId), e)}
                        title="Copy API Group"
                      >
                        <span className="material-icons">content_copy</span>
                      </button>
                      <button
                        className="delete-group-button"
                        onClick={(e) => handleDeleteGroupClick(Number(apiId), e)}
                        title="Delete API Group"
                      >
                        <span className="material-icons">delete</span>
                      </button>
                    </div>
                  </div>
                </div>

                {isExpanded && (
                  <div className="card-table">
                    <div className="table-header">
                      <div className="th" style={{ width: '80px' }}>ID</div>
                      <div className="th" style={{ width: '100px' }}>Method</div>
                      <div className="th" style={{ flex: 2 }}>Endpoint</div>
                      <div className="th" style={{ flex: 1 }}>Description</div>
                      <div className="th" style={{ width: '100px' }}>Status</div>
                      <div className="th" style={{ width: '100px' }}>Actions</div>
                    </div>
                    
                    <div className="table-body">
                      {apiMocks.map((mock) => (
                        <div key={mock.id} className="table-row">
                          <div className="td id" style={{ width: '80px' }}>#{mock.id}</div>
                          <div className="td method" style={{ width: '100px' }}>
                            <span className={`method-badge ${mock.httpMethod.toLowerCase()}`}>
                              {mock.httpMethod}
                            </span>
                          </div>
                          <div className="td path" style={{ flex: 2 }}>
                            <span className="path-text" title={mock.path}>
                              {mock.path}
                            </span>
                          </div>
                          <div className="td description" style={{ flex: 1 }}>
                            <span className="description-text">
                              {mock.description || 'No description'}
                            </span>
                          </div>
                          <div className="td status" style={{ width: '100px' }}>
                            <label className="switch" onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                checked={mock.isEnabled}
                                onChange={(e) => handleStatusToggle(e, mock)}
                              />
                              <span className="slider"></span>
                            </label>
                            <span className={`status-text ${mock.isEnabled ? 'active' : 'inactive'}`}>
                              {mock.isEnabled ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                          <div className="td actions" style={{ width: '100px' }}>
                            <button 
                              className="action-button edit" 
                              onClick={(e) => handleEditClick(mock, e)}
                              title="Edit Mock"
                            >
                              <span className="material-icons">edit</span>
                            </button>
                            <button 
                              className="action-button preview" 
                              onClick={(e) => handlePreviewClick(mock, e)}
                              title="Preview Response"
                            >
                              <span className="material-icons">visibility</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="empty-message">
          <span className="material-icons">search_off</span>
          <p>No Mocks found</p>
        </div>
      )}

      {/* Detay Modal */}
      {selectedMock && showDetailModal && (
        <div className="modal-overlay" onClick={() => setShowDetailModal(false)}>
          <div className="modal-content detail-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Edit Mock</h3>
              <button 
                className="close-button"
                onClick={() => setShowDetailModal(false)}
              >
                <span className="material-icons">close</span>
              </button>
            </div>

            <div className="modal-body">
              <div className="detail-section">
                <h4>Description</h4>
                <textarea
                  className="description-editor"
                  value={editedDescription}
                  onChange={handleDescriptionChange}
                  placeholder="Add a description..."
                />
              </div>

              <div className="detail-section">
                <h4>Response Settings</h4>
                <div className="response-settings-grid">
                  <div className="form-group-inline">
                    <label>Delay (ms)</label>
                    <input
                      type="number"
                      className="form-input-inline"
                      placeholder="Optional"
                      min="0"
                      value={editedDelay ?? ''}
                      onChange={handleDelayChange}
                    />
                  </div>
                  <div className="form-group-inline">
                    <label>Status Code</label>
                    <input
                      type="number"
                      className="form-input-inline"
                      placeholder="Optional (default: 200)"
                      min="100"
                      max="599"
                      value={editedStatusCode ?? ''}
                      onChange={handleStatusCodeChange}
                    />
                  </div>
                </div>
              </div>

              <div className="detail-section">
                <div className="detail-header">
                  <h4>Response</h4>
                </div>
                <div className="monaco-editor-container">
                  <Editor
                    height="400px"
                    defaultLanguage="json"
                    value={editedResponse}
                    onChange={handleResponseChange}
                    theme={editorTheme}
                    options={{
                      minimap: { enabled: false },
                      fontSize: 14,
                      lineNumbers: 'on',
                      roundedSelection: false,
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                      formatOnPaste: true,
                      formatOnType: true,
                      tabSize: 2,
                      wordWrap: 'on'
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button 
                className="delete-button"
                onClick={(e) => handleDeleteClick(e, selectedMock)}
              >
                <span className="material-icons">delete</span>
                Delete Mock
              </button>
              {isEditing && (
                <button 
                  className="save-button"
                  onClick={handleUpdateMock}
                  disabled={!isEditing}
                >
                  <span className="material-icons">save</span>
                  Save Changes
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {showDeleteModal && mockToDelete && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">Mock'u Sil</h3>
            <div className="modal-body">
              <p className="modal-description">
                Bu mock'u silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.
              </p>
              <div className="mock-info">
                <span className={`method-badge ${mockToDelete.httpMethod.toLowerCase()}`}>
                  {mockToDelete.httpMethod}
                </span>
                <span className="path">{mockToDelete.path}</span>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="modal-button secondary" 
                onClick={() => setShowDeleteModal(false)}
              >
                İptal
              </button>
              <button 
                className="modal-button danger"
                onClick={handleDeleteConfirm}
              >
                Sil
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content create-mock-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Create New Mock</h3>
              <button 
                className="close-button"
                onClick={() => setShowCreateModal(false)}
              >
                <span className="material-icons">close</span>
              </button>
            </div>

            <div className="modal-body">
              <div className="form-group">
                <label>Select API</label>
                <select
                  className="api-select"
                  value={newMockData.apiSettingId}
                  onChange={(e) => setNewMockData({
                    ...newMockData,
                    apiSettingId: Number(e.target.value)
                  })}
                >
                  <option value={0}>Select an API...</option>
                  {apiSettings.map(api => (
                    <option key={api.id} value={api.id}>
                      {api.friendlyMockUrl || api.apiUrl}
                    </option>
                  ))}
                </select>
              </div>

              {newMockData.apiSettingId > 0 && (() => {
                const selectedApi = apiSettings.find(api => api.id === newMockData.apiSettingId);
                if (!selectedApi) return null;
                
                return (
                  <div className="friendly-url-display">
                    <span className="material-icons">link</span>
                    <span className="friendly-url-label">API URL:</span>
                    <span className="friendly-url-text">{selectedApi.apiUrl}</span>
                  </div>
                );
              })()}

              <div className="form-group">
                <label>HTTP Method</label>
                <select
                  className="method-select"
                  value={newMockData.httpMethod}
                  onChange={(e) => setNewMockData({...newMockData, httpMethod: e.target.value})}
                >
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                  <option value="PUT">PUT</option>
                  <option value="DELETE">DELETE</option>
                  <option value="PATCH">PATCH</option>
                </select>
              </div>

              <div className="form-group">
                <label>Endpoint Path</label>
                <input
                  type="text"
                  className="endpoint-input"
                  placeholder="/api/v1/example"
                  value={newMockData.path}
                  onChange={(e) => setNewMockData({...newMockData, path: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  className="description-editor"
                  value={newMockData.description}
                  onChange={(e) => setNewMockData({...newMockData, description: e.target.value})}
                  placeholder="Add a description..."
                />
              </div>

              <div className="form-group">
                <label>Response Settings</label>
                <div className="response-settings-grid">
                  <div className="form-group-inline">
                    <label>Delay (ms)</label>
                    <input
                      type="number"
                      className="form-input-inline"
                      placeholder="Optional"
                      min="0"
                      value={newMockData.delay ?? ''}
                      onChange={(e) => setNewMockData({
                        ...newMockData, 
                        delay: e.target.value === '' ? undefined : Number(e.target.value)
                      })}
                    />
                  </div>
                  <div className="form-group-inline">
                    <label>Status Code</label>
                    <input
                      type="number"
                      className="form-input-inline"
                      placeholder="Optional (default: 200)"
                      min="100"
                      max="599"
                      value={newMockData.statusCode ?? ''}
                      onChange={(e) => setNewMockData({
                        ...newMockData, 
                        statusCode: e.target.value === '' ? undefined : Number(e.target.value)
                      })}
                    />
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label>Response</label>
                <div className="monaco-editor-container">
                  <Editor
                    height="400px"
                    defaultLanguage="json"
                    value={newMockData.response}
                    onChange={(value) => setNewMockData({...newMockData, response: value || ''})}
                    theme={editorTheme}
                    options={{
                      minimap: { enabled: false },
                      fontSize: 14,
                      lineNumbers: 'on',
                      roundedSelection: false,
                      scrollBeyondLastLine: false,
                      automaticLayout: true,
                      formatOnPaste: true,
                      formatOnType: true,
                      tabSize: 2,
                      wordWrap: 'on'
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button 
                className="modal-button secondary" 
                onClick={() => setShowCreateModal(false)}
              >
                Cancel
              </button>
              <button 
                className="modal-button primary"
                onClick={handleCreateMock}
                disabled={!newMockData.path || !newMockData.response || !newMockData.apiSettingId}
              >
                Create Mock
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {showPreviewModal && previewMock && (
        <div className="modal-overlay" onClick={() => setShowPreviewModal(false)}>
          <div className="modal-content preview-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Response Preview</h3>
              <button 
                className="close-button"
                onClick={() => setShowPreviewModal(false)}
              >
                <span className="material-icons">close</span>
              </button>
            </div>

            <div className="modal-body">
              <div className="preview-header">
                <div className="preview-method">
                  <span className={`method-badge ${previewMock.httpMethod.toLowerCase()}`}>
                    {previewMock.httpMethod}
                  </span>
                </div>
                <div className="preview-path">{previewMock.path}</div>
              </div>

              <div className="preview-content">
                <Editor
                  height="400px"
                  defaultLanguage="json"
                  value={previewMock.response}
                  theme="vs-light"
                  options={{
                    readOnly: true,
                    minimap: { enabled: false },
                    fontSize: 14,
                    lineNumbers: 'on',
                    roundedSelection: false,
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    formatOnPaste: true,
                    formatOnType: true,
                    tabSize: 2,
                    wordWrap: 'on'
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Copy Group Modal */}
      {showCopyGroupModal && apiToCopy && (
        <div className="modal-overlay" onClick={() => !isCopying && setShowCopyGroupModal(false)}>
          <div className="modal-content copy-group-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Copy API Group</h3>
              <button 
                className="close-button"
                onClick={() => setShowCopyGroupModal(false)}
                disabled={isCopying}
              >
                <span className="material-icons">close</span>
              </button>
            </div>

            <div className="modal-body">
              <div className="source-api-info">
                <h4>Source API</h4>
                <div className="source-api-display">
                  <span className="material-icons">api</span>
                  <div className="source-api-details">
                    <div className="source-api-url">{apiToCopy.friendlyMockUrl || apiToCopy.apiUrl}</div>
                    <div className="source-api-count">{apiToCopy.mocksCount} mock{apiToCopy.mocksCount !== 1 ? 's' : ''} will be copied</div>
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label>New Base URL <span className="required">*</span></label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="https://api.example.com"
                  value={copyGroupData.baseUrl}
                  onChange={(e) => setCopyGroupData({...copyGroupData, baseUrl: e.target.value})}
                  disabled={isCopying}
                  required
                />
              </div>

              <div className="form-group">
                <label>New Friendly Mock URL <span className="required">*</span></label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="example-mock-url"
                  value={copyGroupData.friendlyMockUrl}
                  onChange={(e) => setCopyGroupData({...copyGroupData, friendlyMockUrl: e.target.value})}
                  disabled={isCopying}
                  required
                />
                <small className="input-hint">Friendly Mock URL must be unique across all APIs (e.g., https://dev-mock.company.com)</small>
              </div>

              <div className="form-group">
                <label>Description (Optional)</label>
                <textarea
                  className="form-textarea"
                  placeholder="Add a description for the new API..."
                  value={copyGroupData.description}
                  onChange={(e) => setCopyGroupData({...copyGroupData, description: e.target.value})}
                  disabled={isCopying}
                  rows={3}
                />
              </div>

              {isCopying && (
                <div className="copy-progress">
                  <div className="progress-info">
                    <span className="material-icons spinning">sync</span>
                    <span>Copying mocks... {copyProgress.current}/{copyProgress.total}</span>
                  </div>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill" 
                      style={{ width: `${(copyProgress.current / copyProgress.total) * 100}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button 
                className="modal-button secondary" 
                onClick={() => setShowCopyGroupModal(false)}
                disabled={isCopying}
              >
                Cancel
              </button>
              <button 
                className="modal-button primary"
                onClick={handleCopyGroup}
                disabled={isCopying || !copyGroupData.baseUrl || !copyGroupData.friendlyMockUrl}
              >
                {isCopying ? 'Copying...' : 'Copy API Group'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Group Modal */}
      {showDeleteGroupModal && apiToDelete && (
        <div className="modal-overlay" onClick={() => !isDeleting && setShowDeleteGroupModal(false)}>
          <div className="modal-content delete-group-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Delete API Group</h3>
              <button 
                className="close-button"
                onClick={() => setShowDeleteGroupModal(false)}
                disabled={isDeleting}
              >
                <span className="material-icons">close</span>
              </button>
            </div>

            <div className="modal-body">
              <p className="modal-description warning-text">
                <span className="material-icons warning-icon">warning</span>
                Bu API grubunu ve içindeki TÜM mockları silmek istediğinizden emin misiniz? Bu işlem geri alınamaz!
              </p>

              <div className="delete-group-info">
                <h4>Silinecek API:</h4>
                <div className="api-info-box">
                  <span className="material-icons">api</span>
                  <div className="api-info-details">
                    <div className="api-info-url">{apiToDelete.friendlyMockUrl || apiToDelete.apiUrl}</div>
                    <div className="api-info-secondary">Base URL: {apiToDelete.apiUrl}</div>
                  </div>
                </div>
                
                <div className="mocks-to-delete-info">
                  <span className="material-icons">delete_sweep</span>
                  <strong>{apiToDelete.mocksCount} mock</strong> silinecek
                </div>
              </div>

              {isDeleting && (
                <div className="delete-progress">
                  <div className="progress-info">
                    <span className="material-icons spinning">sync</span>
                    <span>Deleting mocks... {deleteProgress.current}/{deleteProgress.total}</span>
                  </div>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill danger" 
                      style={{ width: `${deleteProgress.total > 0 ? (deleteProgress.current / deleteProgress.total) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button 
                className="modal-button secondary" 
                onClick={() => setShowDeleteGroupModal(false)}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button 
                className="modal-button danger"
                onClick={handleDeleteGroup}
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Delete API Group'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MockListScreen; 