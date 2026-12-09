import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="container product-detail-error-box">
    <h1>Không tìm thấy trang</h1>
    <p>Đường dẫn này không tồn tại hoặc đã được thay đổi.</p>
    <Link to="/" className="btn btn-primary">Về trang chủ</Link>
  </div>
);

export default NotFound;
