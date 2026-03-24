import { useAppSelector } from '../hooks/useAppSelector';

const DashboardStats = () => {
  const { totalCount, activeMocks } = useAppSelector(state => state.mock);

  return (
    <div className="stats-container">
      <div className="stat-box">
        <span className="stat-number">{totalCount}</span>
        <span className="stat-label">Toplam Mock</span>
      </div>
      <div className="stat-box">
        <span className="stat-number">{activeMocks.length}</span>
        <span className="stat-label">Aktif Mock</span>
      </div>
    </div>
  );
};

export default DashboardStats; 