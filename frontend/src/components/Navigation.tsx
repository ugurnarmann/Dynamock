import { NavLink } from 'react-router-dom';
import Logo from './Logo';

const Navigation = () => {
  const user = {
    name: 'John Doe',
    email: 'john@example.com',
    role: 'Admin'
  };

  return (
    <nav className="navigation">
      <div className="brand">
        <Logo />
      </div>
      <div className="nav-menu">
        <div className="nav-section">
          <div className="nav-section-title">Ana Menü</div>
          <ul>
            <li>
              <NavLink to="/" end>
                <span className="material-icons">dashboard</span>
                <span className="nav-text">Dashboard</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/mocks">
                <span className="material-icons">api</span>
                <span className="nav-text">Mocklar</span>
              </NavLink>
            </li>
          </ul>
        </div>
        
        <div className="nav-section">
          <div className="nav-section-title">Yönetim</div>
          <ul>
            <li>
              <NavLink to="/settings">
                <span className="material-icons">settings</span>
                <span className="nav-text">Ayarlar</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/docs">
                <span className="material-icons">description</span>
                <span className="nav-text">Dökümantasyon</span>
              </NavLink>
            </li>
          </ul>
        </div>
      </div>

      <div className="nav-profile">
        <div className="profile-info">
          <div className="profile-name">{user.name}</div>
          <div className="profile-email">{user.email}</div>
          <div className="profile-role">{user.role}</div>
        </div>
        <div className="profile-actions">
          <NavLink to="/profile" className="profile-link">
            <span className="material-icons">account_circle</span>
            <span className="nav-text">Profil</span>
          </NavLink>
          <button className="logout-button">
            <span className="material-icons">logout</span>
            <span className="nav-text">Çıkış Yap</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navigation; 