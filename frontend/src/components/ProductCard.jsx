import { Link } from 'react-router-dom';
import { ShoppingCart, Eye } from 'lucide-react';
import { useCart } from '../context/CartContext';

const formatPrice = (amount) => `${Number(amount || 0).toLocaleString('vi-VN')} ₫`;
const fallbackImage = 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=800&q=80';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { _id, name, price, salePrice, category, images, inStock } = product;
  const imageUrl = images?.[0] || fallbackImage;
  const hasDiscount = salePrice !== undefined && salePrice !== null && salePrice < price;
  const discountPercent = hasDiscount ? Math.round(((price - salePrice) / price) * 100) : 0;

  return (
    <article className={`card product-card ${!inStock ? 'out-of-stock' : ''}`}>
      <div className="product-image-wrapper">
        <img src={imageUrl} alt={name} className="product-image" loading="lazy" onError={(event) => { event.currentTarget.src = fallbackImage; }} />
        {hasDiscount && inStock && <span className="badge-discount">−{discountPercent}%</span>}
        {!inStock && <span className="badge-out-of-stock">Tạm hết hàng</span>}
        {product.featured && <span className="badge-featured">Nổi bật</span>}
        {inStock && (
          <div className="product-hover-actions">
            <button onClick={() => addToCart(product, 1)} className="action-circle-btn" title="Thêm vào giỏ hàng" aria-label={`Thêm ${name} vào giỏ hàng`}>
              <ShoppingCart size={18} />
            </button>
            <Link to={`/product/${_id}`} className="action-circle-btn" title="Xem chi tiết" aria-label={`Xem ${name}`}>
              <Eye size={18} />
            </Link>
          </div>
        )}
      </div>
      <div className="product-info">
        <span className="product-category">{category}</span>
        <h3 className="product-name"><Link to={`/product/${_id}`}>{name}</Link></h3>
        <div className="product-price-row">
          {hasDiscount ? (
            <><span className="price-sale">{formatPrice(salePrice)}</span><span className="price-original">{formatPrice(price)}</span></>
          ) : <span className="price-regular">{formatPrice(price)}</span>}
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
