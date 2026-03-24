import { useState } from 'react';
import { useAppSelector } from '../hooks/useAppSelector';
import { Mock } from '../types';

const ActiveMocksList = () => {
  const { activeMocks } = useAppSelector(state => state.mock);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const toggleExpand = (id: number) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const copyToClipboard = async (e: React.MouseEvent, response: string, id: number) => {
    e.stopPropagation(); // Parent div'in click eventini engelle
    try {
      await navigator.clipboard.writeText(response);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000); // 2 saniye sonra kopyalama göstergesini kaldır
    } catch (err) {
      console.error('Kopyalama başarısız:', err);
    }
  };

  return (
    <div className="active-mocks-container">
      {activeMocks.length === 0 ? (
        <p className="empty-message">Aktif mock bulunmamaktadır.</p>
      ) : (
        <div className="mocks-list">
          {activeMocks.map((mock: Mock) => (
            <div 
              key={mock.id} 
              className={`mock-item ${expandedId === mock.id ? 'expanded' : ''}`}
              onClick={() => toggleExpand(mock.id)}
            >
              <div className="mock-header">
                <span className={`method-badge ${mock.httpMethod.toLowerCase()}`}>
                  {mock.httpMethod}
                </span>
                <div className="endpoint-info">
                  <span className="path">{mock.path}</span>
                  <div className="endpoint-details">
                    <span className="mock-id">ID: {mock.id}</span>
                  </div>
                </div>
              </div>
              <div className="mock-content">
                <div className="description-container">
                  <span className="description-label">Açıklama</span>
                  <p className="description">{mock.description}</p>
                </div>
                <div className="response-header">
                  <h4 className="response-title">Mock Response:</h4>
                  <button 
                    className="copy-button"
                    onClick={(e) => copyToClipboard(e, mock.response, mock.id)}
                    title="Response'u kopyala"
                  >
                    <span className="material-icons">
                      {copiedId === mock.id ? 'check' : 'content_copy'}
                    </span>
                  </button>
                </div>
                <pre className="response">{mock.response}</pre>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ActiveMocksList; 