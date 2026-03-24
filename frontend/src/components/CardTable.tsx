import React from 'react';
import { Mock } from '../types';

interface CardTableProps {
  data: Mock[];
  onRowClick: (mock: Mock) => void;
  onStatusChange: (e: React.ChangeEvent<HTMLInputElement>, mock: Mock) => void;
  onEditClick: (mock: Mock, e: React.MouseEvent) => void;
  onPreviewClick: (mock: Mock, e: React.MouseEvent) => void;
}

const CardTable: React.FC<CardTableProps> = ({ 
  data, 
  onRowClick, 
  onStatusChange,
  onEditClick,
  onPreviewClick 
}) => {
  return (
    <div className="card-table">
      <div className="table-header">
        <div className="th method">Method</div>
        <div className="th path">Endpoint</div>
        <div className="th description">Description</div>
        <div className="th status">Status</div>
        <div className="th actions">Actions</div>
      </div>
      
      <div className="table-body">
        {data.map((mock) => (
          <div 
            key={mock.id} 
            className="table-row"
            onClick={() => onRowClick(mock)}
          >
            <div className="td method">
              <span className={`method-badge ${mock.httpMethod.toLowerCase()}`}>
                {mock.httpMethod}
              </span>
            </div>
            
            <div className="td path">
              <div className="path-content">
                <span className="path-text">{mock.path}</span>
                <span className="mock-id">#{mock.id}</span>
              </div>
            </div>
            
            <div className="td description">
              <span className="description-text" title={mock.description}>
                {mock.description || 'No description'}
              </span>
            </div>
            
            <div className="td status">
              <label className="switch-container" onClick={(e) => e.stopPropagation()}>
                <div className="switch">
                  <input
                    type="checkbox"
                    checked={mock.isEnabled}
                    onChange={(e) => onStatusChange(e, mock)}
                  />
                  <span className="slider"></span>
                </div>
                <span className={`status-text ${mock.isEnabled ? 'active' : 'inactive'}`}>
                  {mock.isEnabled ? 'Active' : 'Inactive'}
                </span>
              </label>
            </div>
            
            <div className="td actions">
              <button 
                className="action-button edit" 
                title="Edit"
                onClick={(e) => onEditClick(mock, e)}
              >
                <span className="material-icons">edit</span>
              </button>
              <button 
                className="action-button preview" 
                title="Preview Response"
                onClick={(e) => onPreviewClick(mock, e)}
              >
                <span className="material-icons">visibility</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CardTable; 