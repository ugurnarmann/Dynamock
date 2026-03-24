import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { fetchApiSettings, createApiSetting, fetchApiDetail, updateApiSetting, deleteApiSetting } from '../store/apiThunks';
import { ApiSetting } from '../types';

// URL'yi kısaltmak için yardımcı fonksiyon
const truncateUrl = (url: string, maxLength: number = 40) => {
  if (url.length <= maxLength) return url;
  return `${url.substring(0, maxLength)}...`;
};

const ApiListScreen = () => {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const { apis, loading } = useAppSelector(state => state.api);
  const [searchTerm, setSearchTerm] = useState('');
  const [highlightedApiId, setHighlightedApiId] = useState<number | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newApiData, setNewApiData] = useState({
    apiUrl: '',
    friendlyMockUrl: '',
    description: ''
  });

  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedApi, setSelectedApi] = useState<ApiSetting | null>(null);
  const [editApiData, setEditApiData] = useState<ApiSetting | null>(null);
  const [isEdited, setIsEdited] = useState(false);
  const [originalApiData, setOriginalApiData] = useState<ApiSetting | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [apiToDelete, setApiToDelete] = useState<ApiSetting | null>(null);

  useEffect(() => {
    dispatch(fetchApiSettings());
  }, [dispatch]);

  useEffect(() => {
    // MockListScreen'den gelen highlightApiId'yi kontrol et
    if (location.state?.highlightApiId) {
      setHighlightedApiId(location.state.highlightApiId);
      // 3 saniye sonra highlight'ı kaldır
      setTimeout(() => {
        setHighlightedApiId(null);
      }, 3000);
    }
  }, [location.state]);

  const filteredApis = apis.filter(api => 
    api.apiUrl.toLowerCase().includes(searchTerm.toLowerCase()) ||
    api.friendlyMockUrl?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    api.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateApi = async () => {
    try {
      await dispatch(createApiSetting({
        apiUrl: newApiData.apiUrl,
        friendlyMockUrl: newApiData.friendlyMockUrl,
        description: newApiData.description
      })).unwrap();

      await dispatch(fetchApiSettings());
      setShowCreateModal(false);
      setNewApiData({
        apiUrl: '',
        friendlyMockUrl: '',
        description: ''
      });
    } catch (error) {
      console.error('API oluşturulurken hata:', error);
    }
  };

  const handleEditClick = async (api: ApiSetting) => {
    try {
      const apiDetail = await dispatch(fetchApiDetail(api.id)).unwrap();
      setSelectedApi(apiDetail);
      setEditApiData(apiDetail);
      setOriginalApiData(apiDetail);
      
      setShowEditModal(true);
      setIsEdited(false);
    } catch (error) {
      console.error('API detayı alınırken hata:', error);
    }
  };

  const checkChanges = (newData: ApiSetting, originalData: ApiSetting) => {
    return (
      newData.apiUrl !== originalData.apiUrl ||
      newData.friendlyMockUrl !== originalData.friendlyMockUrl ||
      newData.authenticationType !== originalData.authenticationType ||
      newData.token !== originalData.token ||
      newData.description !== originalData.description ||
      JSON.stringify(newData.headers) !== JSON.stringify(originalData.headers)
    );
  };

  const handleFormChange = (field: keyof ApiSetting, value: any) => {
    const newApiData = {
      ...editApiData!,
      [field]: value
    };
    setEditApiData(newApiData);

    if (originalApiData) {
      setIsEdited(checkChanges(newApiData, originalApiData));
    }
  };

  const handleUpdateApi = async () => {
    if (!editApiData || !selectedApi) return;

    try {
      const result = await dispatch(updateApiSetting({
        id: selectedApi.id,
        apiData: {
          apiUrl: editApiData.apiUrl,
          friendlyMockUrl: editApiData.friendlyMockUrl,
          description: editApiData.description
        }
      })).unwrap();

      if (result === true || result) {
        await dispatch(fetchApiSettings());
        setShowEditModal(false);
        setSelectedApi(null);
        setEditApiData(null);
        setIsEdited(false);
        setOriginalApiData(null);
      }
    } catch (error) {
      console.error('API güncellenirken hata:', error);
    }
  };

  const handleDeleteClick = (api: ApiSetting, e: React.MouseEvent) => {
    e.stopPropagation();
    setApiToDelete(api);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!apiToDelete) return;

    try {
      await dispatch(deleteApiSetting(apiToDelete.id)).unwrap();
      await dispatch(fetchApiSettings());
      setShowDeleteModal(false);
      setApiToDelete(null);
    } catch (error) {
      console.error('API silinirken hata:', error);
    }
  };

  return (
    <div className="api-list-container">
      <div className="list-header-container">
        <h2>API Settings</h2>
        <div className="header-actions">
          <div className="search-container">
            <span className="material-icons search-icon">search</span>
            <input
              type="text"
              placeholder="Search APIs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
          <button className="create-button" onClick={() => setShowCreateModal(true)}>
            <span className="material-icons">add</span>
            New API
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading-spinner">Loading...</div>
      ) : filteredApis.length > 0 ? (
        <div className="card-table">
          <div className="table-header">
            <div className="th" style={{ width: '80px' }}>ID</div>
            <div className="th" style={{ flex: 2 }}>API URL</div>
            <div className="th" style={{ flex: 2 }}>Friendly Mock URL</div>
            <div className="th" style={{ flex: 1 }}>Description</div>
            <div className="th" style={{ width: '100px' }}>Actions</div>
          </div>
          
          <div className="table-body">
            {filteredApis.map((api) => (
              <div 
                key={api.id} 
                className={`table-row ${highlightedApiId === api.id ? 'highlighted' : ''}`}
              >
                <div className="td id" style={{ width: '80px' }}>#{api.id}</div>
                <div className="td url" style={{ flex: 2 }}>
                  <span className="api-url" title={api.apiUrl}>
                    {truncateUrl(api.apiUrl)}
                  </span>
                </div>
                <div className="td url" style={{ flex: 2 }}>
                  <span className="api-url" title={api.friendlyMockUrl}>
                    {truncateUrl(api.friendlyMockUrl as string)}
                  </span>
                </div>
                <div className="td description" style={{ flex: 1 }}>
                  <span className="description-text">
                    {api.description || 'No description'}
                  </span>
                </div>
                <div className="td actions" style={{ width: '100px' }}>
                  <button 
                    className="action-button edit" 
                    onClick={() => handleEditClick(api)}
                    title="Edit API"
                  >
                    <span className="material-icons">edit</span>
                  </button>
                  <button 
                    className="action-button delete" 
                    onClick={(e) => handleDeleteClick(api, e)}
                    title="Delete API"
                  >
                    <span className="material-icons">delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="empty-message">
          <span className="material-icons">search_off</span>
          <p>No APIs found</p>
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content create-api-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Create New API</h3>
              <button 
                className="close-button"
                onClick={() => setShowCreateModal(false)}
              >
                <span className="material-icons">close</span>
              </button>
            </div>

            <div className="modal-body">
              <div className="form-group">
                <label>API URL</label>
                <input
                  type="text"
                  value={newApiData.apiUrl}
                  onChange={(e) => setNewApiData({
                    ...newApiData,
                    apiUrl: e.target.value
                  })}
                  placeholder="Enter API URL"
                />
              </div>

              <div className="form-group">
                <label>Friendly Mock URL <span style={{ color: 'red' }}>*</span></label>
                <input
                  type="text"
                  value={newApiData.friendlyMockUrl}
                  onChange={(e) => setNewApiData({
                    ...newApiData,
                    friendlyMockUrl: e.target.value
                  })}
                  placeholder="Enter Friendly Mock URL"
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={newApiData.description}
                  onChange={(e) => setNewApiData({
                    ...newApiData,
                    description: e.target.value
                  })}
                  placeholder="Enter description"
                />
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
                onClick={handleCreateApi}
                disabled={!newApiData.apiUrl || !newApiData.friendlyMockUrl}
              >
                Create API
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && selectedApi && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-content edit-api-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Edit API</h3>
              <button 
                className="close-button"
                onClick={() => setShowEditModal(false)}
              >
                <span className="material-icons">close</span>
              </button>
            </div>

            <div className="modal-body">
              <div className="form-group">
                <label>API URL</label>
                <input
                  type="text"
                  value={editApiData?.apiUrl || ''}
                  onChange={(e) => handleFormChange('apiUrl', e.target.value)}
                  placeholder="Enter API URL"
                />
              </div>

              <div className="form-group">
                <label>Friendly Mock URL <span style={{ color: 'red' }}>*</span></label>
                <input
                  type="text"
                  value={editApiData?.friendlyMockUrl || ''}
                  onChange={(e) => handleFormChange('friendlyMockUrl', e.target.value)}
                  placeholder="Enter Friendly Mock URL"
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={editApiData?.description || ''}
                  onChange={(e) => handleFormChange('description', e.target.value)}
                  placeholder="Enter description"
                />
              </div>
            </div>

            <div className="modal-footer">
              <button 
                className="modal-button secondary" 
                onClick={() => setShowEditModal(false)}
              >
                Cancel
              </button>
              <button 
                className="modal-button primary"
                onClick={handleUpdateApi}
                disabled={!isEdited}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && apiToDelete && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="modal-content delete-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Delete API</h3>
              <button 
                className="close-button"
                onClick={() => setShowDeleteModal(false)}
              >
                <span className="material-icons">close</span>
              </button>
            </div>

            <div className="modal-body">
              <p className="delete-message">
                Are you sure you want to delete the API <strong>{apiToDelete.apiUrl}</strong>?
              </p>
              <p className="delete-warning">
                This action cannot be undone.
              </p>
            </div>

            <div className="modal-footer">
              <button 
                className="modal-button secondary" 
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </button>
              <button 
                className="modal-button danger"
                onClick={handleDeleteConfirm}
              >
                Delete API
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApiListScreen; 