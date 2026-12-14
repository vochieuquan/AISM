import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, User as UserIcon, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';

const AdminLogin = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [localLoading, setLocalLoading] = useState(false);
  const [demoAccounts, setDemoAccounts] = useState([]);
  const { login, isAuthenticated, error } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // If already logged in, redirect to admin dashboard
    if (isAuthenticated) {
      navigate('/admin');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    const controller = new AbortController();
    apiFetch('/api/auth/demo-accounts', { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => { if (data?.success && Array.isArray(data.accounts)) setDemoAccounts(data.accounts); })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) return;

    setLocalLoading(true);
    const success = await login(username, password);
    setLocalLoading(false);

    if (success) {
      navigate('/admin');
    }
  };

  return (
    <div className="login-page-wrapper animate-fade-in">
      <div className="login-card">
        <div className="login-card-header">
          <div className="login-lock-circle">
            <Lock size={24} className="text-gold" />
          </div>
          <h2>Quản Trị Viên</h2>
          <p>Đăng nhập hệ thống quản trị cửa hàng hoa</p>
        </div>

        {demoAccounts.length > 0 && (
          <section className="demo-login-panel" aria-label="Tài khoản demo">
            <h3>Tài khoản demo</h3>
            <p>Chọn để điền sẵn, sau đó bấm đăng nhập.</p>
            {demoAccounts.map((account) => (
              <button key={account.username} type="button" className="btn btn-outline demo-login-choice" disabled={localLoading}
                onClick={() => { setUsername(account.username); setPassword(account.password); }}>
                <strong>Chọn {account.label}</strong>
                <span>{account.username} / {account.password}</span>
              </button>
            ))}
            <small>Tài khoản có quyền quản trị. Chỉ dùng dữ liệu thử nghiệm.</small>
          </section>
        )}

        {error && (
          <div className="login-error-alert">
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form-fields">
          <div className="form-group">
            <label className="form-label" htmlFor="username">
              Tên tài khoản
            </label>
            <div className="input-with-icon-wrapper">
              <UserIcon size={18} className="input-field-icon" />
              <input
                type="text"
                id="username"
                className="form-control padded-left"
                placeholder="Nhập tài khoản"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">
              Mật khẩu
            </label>
            <div className="input-with-icon-wrapper">
              <Lock size={18} className="input-field-icon" />
              <input
                type="password"
                id="password"
                className="form-control padded-left"
                placeholder="Nhập mật khẩu"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={localLoading}
            className={`btn btn-primary btn-block-submit ${localLoading ? 'btn-disabled' : ''}`}
          >
            {localLoading ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                Đang kiểm tra...
              </>
            ) : (
              'Đăng Nhập Hệ Thống'
            )}
          </button>
        </form>

        <div className="login-footer-back">
          <Link to="/estimate" className="demo-guest-link">Thử AI không cần đăng nhập</Link>
          <a href="/">Quay về cửa hàng hoa</a>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
