import { Link } from 'react-router-dom';
import { Phone, MapPin, Clock } from 'lucide-react';
import categories from '../data/categories';

const Footer = () => (
  <footer className="footer">
    <div className="container footer-grid">
      <div className="footer-col brand-col">
        <Link to="/" className="footer-logo">
          <span className="logo-title">Flower Shop</span>
          <span className="logo-subtitle">Tiệm hoa tươi</span>
        </Link>
        <p className="footer-desc">
          Hoa tươi, hoa sáp, giỏ trái cây, hoa khai trương và mâm tráp cưới hỏi được thiết kế theo yêu cầu.
        </p>
        <div className="footer-socials" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <a href="https://zalo.me/0900000000" target="_blank" rel="noreferrer" className="social-badge zalo">Zalo: 0900 000 000</a>
          <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" className="social-badge messenger">Facebook</a>
          <a href="https://www.tiktok.com/" target="_blank" rel="noreferrer" className="social-badge tiktok" style={{ backgroundColor: '#000', color: '#fff', textAlign: 'center' }}>TikTok</a>
        </div>
      </div>

      <div className="footer-col">
        <h4 className="footer-title">Danh mục</h4>
        <ul className="footer-links">
          {categories.map((category) => (
            <li key={category}>
              <Link to={{ pathname: '/', search: `?${new URLSearchParams({ category })}` }}>{category}</Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="footer-col">
        <h4 className="footer-title">Giờ hoạt động</h4>
        <ul className="footer-info-list">
          <li><Clock size={16} className="text-gold" /><span>Mở cửa hằng ngày: 7:00–21:00</span></li>
          <li><span className="text-muted">Nhận đơn online mỗi ngày. Vui lòng chờ cửa hàng xác nhận giờ giao.</span></li>
        </ul>
      </div>

      <div className="footer-col">
        <h4 className="footer-title">Liên hệ</h4>
        <ul className="footer-info-list">
          <li>
            <MapPin size={28} className="text-gold" style={{ flexShrink: 0 }} />
            <a href="https://maps.google.com/" target="_blank" rel="noreferrer" style={{ textDecoration: 'underline' }}>
              Địa chỉ cửa hàng
            </a>
          </li>
          <li><Phone size={16} className="text-gold" /><a href="tel:0900000000" style={{ fontWeight: 'bold' }}>0900 000 000</a></li>
        </ul>
      </div>
    </div>

    <div className="footer-bottom">
      <div className="container footer-bottom-flex">
        <p>© {new Date().getFullYear()} Flower Shop · Tiệm hoa tươi</p>
        <Link to="/admin/login">Quản trị cửa hàng</Link>
      </div>
    </div>
  </footer>
);

export default Footer;
