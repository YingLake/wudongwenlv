import { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import HomePage from './pages/HomePage';
import DetailPage from './pages/DetailPage';
import BookingPage from './pages/BookingPage';
import LoginPage from './pages/LoginPage';
import { isLoggedIn, getUser, clearLogin, type UserInfo } from './utils/auth';

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const [loggedIn, setLoggedIn] = useState(isLoggedIn());
  const [user, setUser] = useState<UserInfo | null>(getUser());

  // 监听登录状态变化（支持跨页面同步）
  useEffect(() => {
    const check = () => {
      setLoggedIn(isLoggedIn());
      setUser(getUser());
    };
    window.addEventListener('storage', check);
    window.addEventListener('loginStateChange', check);
    return () => {
      window.removeEventListener('storage', check);
      window.removeEventListener('loginStateChange', check);
    };
  }, []);

  const handleLogout = () => {
    clearLogin();
    setLoggedIn(false);
    setUser(null);
    navigate('/');
  };

  const isActive = (path: string) =>
    location.pathname === path ? { color: '#ff6600', fontWeight: 'bold' as const } : {};

  // 登录页不显示主布局
  if (location.pathname === '/login') {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    );
  }

  return (
    <div className="app">
      {/* 顶部导航 */}
      <header className="header">
        <div className="header-inner">
          <Link to="/" className="logo">
            <span className="logo-icon">🏡</span>
            <span className="logo-text">乌东文旅 · 住宿预订</span>
          </Link>
          <nav className="nav">
            <Link to="/" style={isActive('/')}>民宿列表</Link>
            {loggedIn ? (
              <div className="nav-user">
                <span className="nav-username">👤 {user?.nickname || user?.username}</span>
                <a onClick={handleLogout} className="nav-link-btn">退出</a>
              </div>
            ) : (
              <Link to="/login" state={{ from: location.pathname }} className="nav-link-btn">
                登录
              </Link>
            )}
          </nav>
        </div>
      </header>

      {/* 内容区域 */}
      <main className="main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/detail/:id" element={<DetailPage />} />
          <Route path="/booking/:id" element={<BookingPage />} />
        </Routes>
      </main>

      {/* 页脚 */}
      <footer className="footer">
        <p>© 2026 乌东文旅平台 · 第3组 住宿预订模块</p>
      </footer>
    </div>
  );
}

export default App;
