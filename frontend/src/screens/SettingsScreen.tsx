import { useEffect, useState } from 'react';
import axios from 'axios';

interface Setting {
  id: number;
  key: string;
  value: string;
  description: string;
  isEnabled: boolean;
}

// API_URL'yi belirle
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

console.log('SettingsScreen - API_URL:', API_URL);

const SettingsScreen = () => {
  const [autoDeleteEnabled, setAutoDeleteEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [settingId, setSettingId] = useState<number | null>(null);

  useEffect(() => {
    fetchSetting();
  }, []);

  const fetchSetting = async () => {
    try {
      console.log('fetchSetting - URL:', `${API_URL}/v1/setting`);
      const response = await axios.get(`${API_URL}/v1/setting`);
      const settings = response.data;
      const autoDeleteSetting = settings.find((s: Setting) => s.key === 'MOCK_AUTO_DELETE_JOB_TIME');
      if (autoDeleteSetting) {
        setAutoDeleteEnabled(autoDeleteSetting.value === 'true');
        setSettingId(autoDeleteSetting.id);
      }
      setLoading(false);
    } catch (err) {
      setError('Ayarlar yüklenirken bir hata oluştu');
      setLoading(false);
    }
  };

  const updateSetting = async (enabled: boolean) => {
    if (!settingId) return;

    try {
      await axios.put(
        `${API_URL}/v1/setting/${settingId}`,
        {
          value: enabled ? "EveryWeek" : "Never",
          description: "Auto delete mocks setting"
        }
      );
      setAutoDeleteEnabled(enabled);
    } catch (err) {
      setError('Ayar güncellenirken bir hata oluştu');
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="settings-container">
      <div className="settings-section">
        <h2 className="settings-title">Mock Settings</h2>
        
        <div className="setting-item">
          <div className="setting-info">
            <h3 className="setting-name">Auto Delete Mocks</h3>
            <p className="setting-description">
              Automatically delete unused mocks to keep the system clean
            </p>
          </div>
          
          <div className="setting-control">
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={autoDeleteEnabled}
                onChange={(e) => updateSetting(e.target.checked)}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsScreen; 