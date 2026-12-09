import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ShoppingBag, ArrowLeft, MessageCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { apiFetch } from '../lib/api';

const formatPrice = (amount) => `${Number(amount || 0).toLocaleString('vi-VN')} ₫`;
const fallbackImage = 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=800&q=80';

const ProductDetail = ({ onCartOpen }) => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const controller = new AbortController();
    const fetchProduct = async () => {
      setLoading(true);
      setError('');
      setProduct(null);
      try {
        const response = await apiFetch(`/api/products/${id}`, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.message || 'Không tìm thấy sản phẩm.');
        setProduct(data.product);
      } catch (fetchError) {
        if (fetchError.name !== 'AbortError') setError(fetchError.message || 'Không thể tải thông tin sản phẩm.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    fetchProduct();
    return () => controller.abort();
  }, [id]);

  const handleAddToCart = () => {
    if (!product || !product.inStock) return;
    addToCart(product, quantity);
    onCartOpen?.();
  };

  if (loading) {
    return <div className="container product-detail-loading-box" role="status"><div className="spinner" /><p>Đang tải chi tiết hoa...</p></div>;
  }

  if (!product) {
    return (
      <div className="container product-detail-error-box" role="alert">
        <h3>Không tìm thấy sản phẩm</h3>
        <p>{error || 'Mẫu hoa này không tồn tại hoặc đã được gỡ khỏi cửa hàng.'}</p>
        <Link to="/" className="btn btn-primary"><ArrowLeft size={16} /> Quay về cửa hàng</Link>
      </div>
    );
  }

  const { name, price, salePrice, category, images, description, inStock } = product;
  const hasDiscount = salePrice !== undefined && salePrice !== null && salePrice < price;
  const imageUrl = images?.[0] || fallbackImage;
  const contactMessage = new URLSearchParams({ text: `Tôi muốn được tư vấn mẫu hoa: ${name} (${id})` });

  return (
    <main className="product-detail-page animate-fade-in">
      <div className="container">
        <div className="detail-breadcrumb">
          <Link to="/" className="back-link-btn"><ArrowLeft size={16} /> Quay lại cửa hàng</Link>
          <span className="breadcrumb-separator">/</span>
          <span className="breadcrumb-current">{name}</span>
        </div>

        <div className="grid-2 product-detail-grid">
          <div className="detail-image-panel">
            <div className="detail-image-card">
              <img src={imageUrl} alt={name} className="detail-main-img" onError={(event) => { event.currentTarget.src = fallbackImage; }} />
              {!inStock && <div className="detail-out-of-stock-overlay">Tạm hết hàng</div>}
            </div>
          </div>

          <div className="detail-info-panel">
            <span className="detail-category-badge">{category}</span>
            <h1 className="detail-title">{name}</h1>
            <div className="detail-price-row">
              {hasDiscount ? (
                <><span className="detail-price-sale">{formatPrice(salePrice)}</span><span className="detail-price-original">{formatPrice(price)}</span></>
              ) : <span className="detail-price-regular">{formatPrice(price)}</span>}
            </div>
            <div className="detail-divider" />
            <div className="detail-description">
              <h3>Mô tả sản phẩm</h3>
              <p>{description || 'Mẫu hoa được Flower Shop thiết kế thủ công từ hoa tươi tuyển chọn. Liên hệ cửa hàng để được tư vấn màu sắc và lời chúc theo yêu cầu.'}</p>
            </div>
            <div className="detail-divider" />

            {inStock ? (
              <div className="purchase-action-block">
                <div className="purchase-row">
                  <span className="purchase-label">Số lượng:</span>
                  <div className="quantity-controller large">
                    <button onClick={() => setQuantity((value) => Math.max(1, value - 1))} className="qty-btn" aria-label="Giảm số lượng">−</button>
                    <span className="qty-val">{quantity}</span>
                    <button onClick={() => setQuantity((value) => Math.min(20, value + 1))} className="qty-btn" aria-label="Tăng số lượng" disabled={quantity >= 20}>+</button>
                  </div>
                </div>
                <div className="purchase-buttons-row">
                  <button onClick={handleAddToCart} className="btn btn-primary btn-add-cart-large"><ShoppingBag size={20} /> Thêm vào giỏ hàng</button>
                  <a href={`https://zalo.me/0900000000?${contactMessage}`} target="_blank" rel="noreferrer" className="btn btn-gold btn-chat-zalo-large"><MessageCircle size={20} /> Tư vấn Zalo</a>
                </div>
              </div>
            ) : (
              <div className="out-of-stock-action-block">
                <p className="out-of-stock-text">Mẫu hoa đang tạm hết. Liên hệ để florist tư vấn mẫu thay thế phù hợp.</p>
                <a href={`https://zalo.me/0900000000?${contactMessage}`} target="_blank" rel="noreferrer" className="btn btn-gold btn-block-width"><MessageCircle size={20} /> Chat Zalo nhận tư vấn</a>
              </div>
            )}

            <div className="detail-commitments">
              <div className="commitment-row"><span className="bullet-gold">✦</span><span>Có thể gửi kèm thiệp với lời chúc theo yêu cầu.</span></div>
              <div className="commitment-row"><span className="bullet-gold">✦</span><span>Cửa hàng liên hệ xác nhận trước khi chuẩn bị và giao hoa.</span></div>
              <div className="commitment-row"><span className="bullet-gold">✦</span><span>Nhận thiết kế hoa theo ngân sách và dịp tặng.</span></div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default ProductDetail;
