import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import DashboardScreen from '../screens/DashboardScreen';
import MockListScreen from '../screens/MockListScreen';
import SettingsScreen from '../screens/SettingsScreen';
import ApiListScreen from '../screens/ApiListScreen';
import { useTheme } from '../context/ThemeContext';

interface PageInfo {
  title: string;
  icon: string;
}

const getPageInfo = (pathname: string): PageInfo => {
  switch (pathname) {
    case '/':
      return { title: 'Dashboard', icon: 'dashboard' };
    case '/mocks':
      return { title: 'Mock List', icon: 'code' };
    case '/apis':
      return { title: 'API Settings', icon: 'api' };
    case '/settings':
      return { title: 'Settings', icon: 'settings' };
    default:
      return { title: 'Dashboard', icon: 'dashboard' };
  }
};

const TopBar = () => {
  const location = useLocation();
  const pageInfo = getPageInfo(location.pathname);
  const { isDark, toggleTheme } = useTheme();

  return (
    <div className="top-bar">
      <div className="page-title-container">
        <span className="material-icons page-title-icon">
          {pageInfo.icon}
        </span>
        <h1 className="page-title-text">{pageInfo.title}</h1>
      </div>
      <button
        className="theme-toggle"
        onClick={toggleTheme}
        title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      >
        <span className="material-icons">
          {isDark ? 'light_mode' : 'dark_mode'}
        </span>
      </button>
    </div>
  );
};

const NavigationContent = () => {
  const location = useLocation();

  return (
    <nav className="navigation">
      <div className="brand">
        <h1>DYNAMOCK</h1>
      </div>
      
      <div className="nav-menu">
        <div>
          <div className="nav-section-title">General</div>
          <ul>
            <li>
              <Link to="/" className={location.pathname === '/' ? 'active' : ''}>
                <span className="material-icons">dashboard</span>
                <span className="nav-text">Dashboard</span>
              </Link>
            </li>
            <li>
              <Link to="/mocks" className={location.pathname === '/mocks' ? 'active' : ''}>
                <span className="material-icons">code</span>
                <span className="nav-text">Mocks</span>
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <div className="nav-section-title">Settings</div>
          <ul>
            <li>
              <Link to="/apis" className={location.pathname === '/apis' ? 'active' : ''}>
                <span className="material-icons">api</span>
                <span className="nav-text">APIs</span>
              </Link>
            </li>
            <li>
              <Link to="/settings" className={location.pathname === '/settings' ? 'active' : ''}>
                <span className="material-icons">settings</span>
                <span className="nav-text">Settings</span>
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

const AppNavigator = () => {
  return (
    <Router>
      <div className="app-container">
        <NavigationContent />
        <main className="main-content">
          <TopBar />
          <Routes>
            <Route path="/" element={<DashboardScreen />} />
            <Route path="/mocks" element={<MockListScreen />} />
            <Route path="/settings" element={<SettingsScreen />} />
            <Route path="/apis" element={<ApiListScreen />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default AppNavigator; 