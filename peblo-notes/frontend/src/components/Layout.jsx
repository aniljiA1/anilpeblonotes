import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  FileEdit, BarChart3, LogOut, User, ChevronLeft, Menu,
} from 'lucide-react';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';
import './Layout.css';

export default function Layout({ children }) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/login');
  };

  return (
    <div className={`layout ${collapsed ? 'layout--collapsed' : ''}`}>
      <aside className="sidebar">
        <div className="sidebar__header">
          <div className="sidebar__logo">
            <span className="sidebar__logo-icon">✦</span>
            {!collapsed && <span className="sidebar__logo-text">Peblo Notes</span>}
          </div>
          <button
            className="sidebar__toggle"
            onClick={() => setCollapsed(!collapsed)}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <Menu size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        <nav className="sidebar__nav">
          <NavLink to="/workspace" className="sidebar__link" title="Workspace">
            <FileEdit size={18} />
            {!collapsed && <span>Workspace</span>}
          </NavLink>
          <NavLink to="/dashboard" className="sidebar__link" title="Insights">
            <BarChart3 size={18} />
            {!collapsed && <span>Insights</span>}
          </NavLink>
        </nav>

        <div className="sidebar__footer">
          <div className="sidebar__user">
            <div className="sidebar__avatar">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            {!collapsed && (
              <div className="sidebar__user-info">
                <span className="sidebar__user-name">{user?.name}</span>
                <span className="sidebar__user-email">{user?.email}</span>
              </div>
            )}
          </div>
          <button
            className="sidebar__logout"
            onClick={handleLogout}
            title="Log out"
          >
            <LogOut size={16} />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      <main className="layout__main">
        {children}
      </main>
    </div>
  );
}
