import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingBag, Menu, X, LogOut } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import categories from '../data/categories';

const Navbar = ({ onCartOpen }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { cartCount } = useCart();
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const closeMenu = () => setIsOpen(false);
  const closeCategoryMenu = (event) => {
    closeMenu();
    event.currentTarget.closest('.nav-category-menu')?.removeAttribute('open');
  };
  const isActive = (path) => location.pathname === path ? 'active' : '';
  const hasSelectedCategory = location.pathname === '/' && new URLSearchParams(location.search).has('category');
  const handleLogout = () => {
    logout();
    closeMenu();
    navigate('/');
  };

  return (
    <header className={`header ${scrolled ? 'scrolled' : ''}`}>
      <div className="container header-container">
        <button className="mobile-menu-btn" onClick={() => setIsOpen((open) => !open)} aria-label={isOpen ? 'Đóng menu' : 'Mở menu'} aria-expanded={isOpen}>
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <Link to="/" className="logo-brand" onClick={closeMenu} aria-label="Flower Shop, trang chủ">
          <span className="logo-title">Flower Shop</span>
          <span className="logo-subtitle">Tiệm hoa tươi</span>
        </Link>

        <nav className={`nav-menu ${isOpen ? 'open' : ''}`} aria-label="Danh mục cửa hàng">
          <ul className="nav-links">
            <li><Link to="/" className={isActive('/')} onClick={closeMenu}>Trang chủ</Link></li>
            <li><Link to="/estimate" className={isActive('/estimate')} onClick={closeMenu}>Ước tính giá bó hoa</Link></li>
            <li className="nav-categories-item">
              <details className="nav-category-menu">
                <summary className={hasSelectedCategory ? 'active' : ''}>Danh mục hoa</summary>
                <ul className="nav-category-list">
                  {categories.map((category) => (
                    <li key={category}>
                      <Link to={{ pathname: '/', search: `?${new URLSearchParams({ category })}` }} onClick={closeCategoryMenu}>{category}</Link>
                    </li>
                  ))}
                </ul>
              </details>
            </li>
            <li>
              <Link to={isAuthenticated ? '/admin' : '/admin/login'} className={`admin-link-nav ${isActive('/admin')}`} onClick={closeMenu}>
                {isAuthenticated ? 'Quản trị' : 'Đăng nhập quản trị'}
              </Link>
            </li>
          </ul>
        </nav>

        <div className="header-actions">
          {isAuthenticated && (
            <button className="icon-btn logout-btn" onClick={handleLogout} title="Đăng xuất" aria-label="Đăng xuất"><LogOut size={20} /></button>
          )}
          <button className="icon-btn cart-toggle-btn" onClick={onCartOpen} title="Giỏ hàng" aria-label={`Mở giỏ hàng, ${cartCount} sản phẩm`}>
            <ShoppingBag size={22} />
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
