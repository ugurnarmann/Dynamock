import { useEffect, useState } from 'react';
import { useAppDispatch } from '../hooks/useAppDispatch';
import { useAppSelector } from '../hooks/useAppSelector';
import { fetchMocks, fetchActiveMocks } from '../store/mockThunks';
import { fetchApiSettings } from '../store/apiThunks';
import { Mock } from '../types';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ChartOptions
} from 'chart.js';
import { useNavigate } from 'react-router-dom';
import { Editor } from '@monaco-editor/react';
import { useTheme } from '../context/ThemeContext';

// Chart.js bileşenlerini kaydet
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const DashboardScreen = () => {
  const dispatch = useAppDispatch();
  const { totalCount, activeMocks, apiSettings } = useAppSelector(state => state.mock);
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const editorTheme = isDark ? 'vs-dark' : 'vs-light';
  
  // Preview modal state'i ekle
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [previewMock, setPreviewMock] = useState<Mock | null>(null);

  // Preview click handler'ı güncelle
  const handlePreviewClick = (mock: Mock) => {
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

  // Mock'un API setting'ini bul
  const getApiSettingForMock = (mock: Mock) => {
    return apiSettings.find(api => api.id === mock.apiSettingId);
  };

  useEffect(() => {
    dispatch(fetchMocks());
    dispatch(fetchActiveMocks());
    dispatch(fetchApiSettings());
  }, [dispatch]);

  const chartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Total Requests',
        data: [65, 59, 80, 81, 56, 55, 40],
        borderColor: '#0091EA',
        backgroundColor: 'rgba(0, 145, 234, 0.1)',
        fill: true
      },
      {
        label: 'Success Rate',
        data: [28, 48, 40, 19, 86, 27, 90],
        borderColor: '#00C853',
        backgroundColor: 'rgba(0, 200, 83, 0.1)',
        fill: true
      }
    ]
  };

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'top' as const,
        labels: {
          usePointStyle: true,
          padding: 20,
          color: isDark ? '#8b949e' : undefined,
          font: {
            size: 12,
            family: "'Inter', sans-serif"
          }
        }
      },
      title: {
        display: false
      },
      tooltip: {
        backgroundColor: isDark ? '#1a1a2e' : 'white',
        titleColor: isDark ? '#e4e6eb' : '#333',
        bodyColor: isDark ? '#8b949e' : '#666',
        borderColor: isDark ? '#30363d' : '#e0e0e0',
        borderWidth: 1,
        padding: 12,
        boxPadding: 6,
        usePointStyle: true,
        titleFont: {
          size: 14,
          weight: 'bold',
          family: "'Inter', sans-serif"
        },
        bodyFont: {
          size: 13,
          family: "'Inter', sans-serif"
        },
        callbacks: {
          label: function(tooltipItem: any) {
            return ` ${tooltipItem.dataset.label}: ${tooltipItem.formattedValue}`;
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          display: false
        },
        ticks: {
          font: {
            size: 12,
            family: "'Inter', sans-serif"
          },
          color: isDark ? '#8b949e' : '#666'
        }
      },
      y: {
        beginAtZero: true,
        grid: {
          color: isDark ? '#21212e' : '#f0f0f0'
        },
        ticks: {
          font: {
            size: 12,
            family: "'Inter', sans-serif"
          },
          color: isDark ? '#8b949e' : '#666',
          padding: 10
        }
      }
    },
    elements: {
      line: {
        tension: 0.4,
        borderWidth: 2
      },
      point: {
        radius: 4,
        hitRadius: 6,
        hoverRadius: 6,
        borderWidth: 2
      }
    },
    interaction: {
      intersect: false,
      mode: 'index' as const
    }
  };


  const activePercentage = totalCount > 0 ? Math.round((activeMocks.length / totalCount) * 100) : 0;

  return (
    <div className="dashboard-container">
      {/* Page Header */}
      <div className="dashboard-header">
        <div className="dashboard-title-section">
          <h1 className="dashboard-title">Dashboard</h1>
          <p className="dashboard-subtitle">Monitor and manage your mock APIs</p>
        </div>
      </div>

      {/* Stats Section */}
      <div className="stats-grid">
        <div className="stat-card primary">
          <div className="stat-card-inner">
            <div className="stat-icon">
              <span className="material-icons">api</span>
            </div>
            <div className="stat-info">
              <div className="stat-value">{totalCount}</div>
              <div className="stat-label">Total Mocks</div>
            </div>
          </div>
          <div className="stat-trend positive">
            <span className="material-icons">trending_up</span>
            <span>View all mocks</span>
          </div>
        </div>

        <div className="stat-card success">
          <div className="stat-card-inner">
            <div className="stat-icon active">
              <span className="material-icons">check_circle</span>
            </div>
            <div className="stat-info">
              <div className="stat-value">{activeMocks.length}</div>
              <div className="stat-label">Active Mocks</div>
            </div>
          </div>
          <div className="stat-trend positive">
            <span className="material-icons">verified</span>
            <span>{activePercentage}% of total</span>
          </div>
        </div>

        <div className="stat-card warning">
          <div className="stat-card-inner">
            <div className="stat-icon inactive">
              <span className="material-icons">cancel</span>
            </div>
            <div className="stat-info">
              <div className="stat-value">{totalCount - activeMocks.length}</div>
              <div className="stat-label">Inactive Mocks</div>
            </div>
          </div>
          <div className="stat-trend neutral">
            <span className="material-icons">power_settings_new</span>
            <span>Currently disabled</span>
          </div>
        </div>
      </div>

      {/* Active Mocks Section */}
      <div className="section-container active-mocks-section">
        <div className="section-header">
          <div className="section-title-wrapper">
            <span className="material-icons section-icon">power_settings_new</span>
            <div>
              <h2>Active Mocks</h2>
              <p className="section-description">Currently enabled mock endpoints</p>
            </div>
          </div>
          <button className="view-all-button" onClick={() => navigate('/mocks')}>
            View All
            <span className="material-icons">arrow_forward</span>
          </button>
        </div>

        {activeMocks.length === 0 ? (
          <div className="empty-state">
            <span className="material-icons empty-icon">power_off</span>
            <h3>No Active Mocks</h3>
            <p>Enable some mocks to see them here</p>
            <button className="empty-action-button" onClick={() => navigate('/mocks')}>
              Go to Mock List
            </button>
          </div>
        ) : (
          <div className="active-mocks-grid">
            {activeMocks.slice(0, 6).map((mock) => {
              const apiSetting = getApiSettingForMock(mock);
              return (
                <div key={mock.id} className="mock-card modern">
                  <div className="mock-card-header">
                    <span className={`method-badge ${mock.httpMethod.toLowerCase()}`}>
                      {mock.httpMethod}
                    </span>
                    <div className="mock-id-badge">#{mock.id}</div>
                  </div>
                  
                  <div className="mock-card-body">
                    <div className="mock-path-wrapper">
                      <span className="material-icons path-icon">link</span>
                      <div className="mock-path" title={mock.path}>
                        {mock.path}
                      </div>
                    </div>
                    
                    {apiSetting?.friendlyMockUrl && (
                      <div className="friendly-url-badge">
                        <span className="material-icons">tag</span>
                        {apiSetting.friendlyMockUrl}
                      </div>
                    )}
                    
                    {mock.description && (
                      <div className="mock-description">
                        {mock.description}
                      </div>
                    )}
                    {(mock.delay || mock.statusCode) && (
                      <div className="mock-meta">
                        {mock.delay && (
                          <span className="meta-badge">
                            <span className="material-icons">schedule</span>
                            {mock.delay}ms
                          </span>
                        )}
                        {mock.statusCode && (
                          <span className="meta-badge">
                            <span className="material-icons">http</span>
                            {mock.statusCode}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mock-card-footer">
                    <button 
                      className="preview-button modern"
                      onClick={() => handlePreviewClick(mock)}
                    >
                      <span className="material-icons">visibility</span>
                      Preview
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Analytics Section */}
      <div className="section-container chart-section">
        <div className="section-header">
          <div className="section-title-wrapper">
            <span className="material-icons section-icon">analytics</span>
            <div>
              <h2>Request Analytics</h2>
              <p className="section-description">Track mock API usage over time</p>
            </div>
          </div>
          <select className="time-range-select">
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
        </div>
        <div className="chart-container">
          <Line options={options} data={chartData} height={300} />
        </div>
      </div>

      {/* Preview Modal */}
      {showPreviewModal && previewMock && (
        <div className="modal-overlay" onClick={() => setShowPreviewModal(false)}>
          <div className="modal-content preview-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Preview Response</h3>
              <button 
                className="close-button"
                onClick={() => setShowPreviewModal(false)}
              >
                <span className="material-icons">close</span>
              </button>
            </div>

            <div className="modal-body">
              <div className="preview-info">
                <div className="preview-method">
                  <span className={`method-badge ${previewMock.httpMethod.toLowerCase()}`}>
                    {previewMock.httpMethod}
                  </span>
                </div>
                <div className="preview-path">
                  {previewMock.path}
                </div>
              </div>

              <div className="preview-response">
                <Editor
                  height="400px"
                  defaultLanguage="json"
                  value={previewMock.response}
                  theme={editorTheme}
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

            <div className="modal-footer">
              <button 
                className="modal-button secondary" 
                onClick={() => setShowPreviewModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardScreen;