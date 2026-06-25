import { useState } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, Button, Avatar, Dropdown, message } from 'antd';
import {
  HomeOutlined,
  AppstoreOutlined,
  CalendarOutlined,
  UnorderedListOutlined,
  FileTextOutlined,
  LoginOutlined,
  UserOutlined,
} from '@ant-design/icons';
import LoginPage from './pages/Login';
import HomestayPage from './pages/Homestay';
import RoomTypePage from './pages/RoomType';
import RoomCalendarPage from './pages/RoomCalendar';
import CheckinInfoPage from './pages/CheckinInfo';
import OrderPage from './pages/Order';

const { Header, Sider, Content } = Layout;

/** 判断是否已登录 */
function isLoggedIn() {
  return !!localStorage.getItem('admin_token');
}

/** 管理后台布局 */
function AdminLayout({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('admin_user') || '{}');

  const menuItems = [
    { key: '/', icon: <HomeOutlined />, label: '概览' },
    { key: '/homestay', icon: <AppstoreOutlined />, label: '民宿管理' },
    { key: '/room-type', icon: <FileTextOutlined />, label: '房型管理' },
    { key: '/room-calendar', icon: <CalendarOutlined />, label: '房态日历' },
    { key: '/checkin-info', icon: <UnorderedListOutlined />, label: '入住须知' },
    { key: '/orders', icon: <UnorderedListOutlined />, label: '订单管理' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    message.success('已退出登录');
    navigate('/login');
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider theme="dark" width={200}>
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontSize: 16,
            fontWeight: 'bold',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          住宿管理后台
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            background: '#fff',
            padding: '0 24px',
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
          }}
        >
          <Dropdown
            menu={{
              items: [
                { key: 'user', label: `管理员：${user.nickname || user.username}`, disabled: true },
                { type: 'divider' },
                { key: 'logout', label: '退出登录', icon: <LoginOutlined />, onClick: handleLogout },
              ],
            }}
          >
            <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Avatar icon={<UserOutlined />} />
              <span>{user.nickname || user.username || '管理员'}</span>
            </div>
          </Dropdown>
        </Header>
        <Content style={{ margin: 24, minHeight: 280 }}>
          {children}
        </Content>
      </Layout>
    </Layout>
  );
}

export default function App() {
  const [logged, setLogged] = useState(isLoggedIn());

  const handleLoginSuccess = () => {
    setLogged(true);
  };

  if (!logged) {
    return (
      <Routes>
        <Route path="*" element={<LoginPage onSuccess={handleLoginSuccess} />} />
      </Routes>
    );
  }

  return (
    <AdminLayout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/homestay" element={<HomestayPage />} />
        <Route path="/room-type" element={<RoomTypePage />} />
        <Route path="/room-calendar" element={<RoomCalendarPage />} />
        <Route path="/checkin-info" element={<CheckinInfoPage />} />
        <Route path="/orders" element={<OrderPage />} />
      </Routes>
    </AdminLayout>
  );
}

/** 概览页 */
function Dashboard() {
  const user = JSON.parse(localStorage.getItem('admin_user') || '{}');
  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>欢迎回来，{user.nickname || user.username}</h2>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
        gap: 16,
      }}>
        {[
          { title: '民宿管理', desc: '管理民宿信息、上下架', link: '/homestay', color: '#ff6600' },
          { title: '房型管理', desc: '管理各民宿的房型与价格', link: '/room-type', color: '#1890ff' },
          { title: '房态日历', desc: '按日期设置库存与价格（特色功能）', link: '/room-calendar', color: '#52c41a' },
          { title: '入住须知', desc: '配置入住政策与退订规则', link: '/checkin-info', color: '#722ed1' },
          { title: '订单管理', desc: '查看和处理用户预订订单', link: '/orders', color: '#fa8c16' },
        ].map((item) => (
          <div
            key={item.link}
            style={{
              background: '#fff',
              borderRadius: 8,
              padding: 20,
              cursor: 'pointer',
              borderLeft: `4px solid ${item.color}`,
              boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
            }}
            onClick={() => window.location.hash = item.link}
          >
            <h4 style={{ marginBottom: 8 }}>{item.title}</h4>
            <p style={{ color: '#999', fontSize: 13, margin: 0 }}>{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
