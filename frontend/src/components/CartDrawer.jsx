import { useEffect, useState } from 'react';
import { X, Trash2, Plus, Minus, Check } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { apiFetch } from '../lib/api';

const formatPrice = (amount) => `${Number(amount || 0).toLocaleString('vi-VN')} ₫`;

const getLocalDateTime = (date) => {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
};

const CartDrawer = ({ isOpen, onClose }) => {
  const { cartItems, updateQuantity, removeFromCart, cartTotal, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);
  const [copiedText, setCopiedText] = useState(false);
  const [copyError, setCopyError] = useState('');
  const [checkoutError, setCheckoutError] = useState('');
  const [customer, setCustomer] = useState({ name: '', phone: '', address: '', note: '', deliveryDate: '' });

  useEffect(() => {
    if (!isOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape' && !loading) onClose();
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [isOpen, loading, onClose]);

  const handleChange = (event) => {
    setCustomer((current) => ({ ...current, [event.target.name]: event.target.value }));
    setCheckoutError('');
  };

  const generateZaloMessage = (order) => {
    if (!order) return '';
    const orderCode = order._id.slice(-6).toUpperCase();
    const itemsText = order.items
      .map((item) => `- ${item.name} x${item.quantity}: ${formatPrice(item.price * item.quantity)}`)
      .join('\n');
    const delivery = order.customer.deliveryDate;
    const parsedDate = new Date(delivery);
    const deliveryText = Number.isNaN(parsedDate.getTime()) ? delivery : parsedDate.toLocaleString('vi-VN');

    return `Xin chào Flower Shop, tôi vừa đặt đơn hàng #${orderCode}.\n\n` +
      `Khách hàng: ${order.customer.name}\n` +
      `Điện thoại: ${order.customer.phone}\n` +
      `Địa chỉ giao: ${order.customer.address}\n` +
      `Thời gian giao: ${deliveryText}\n` +
      `Sản phẩm:\n${itemsText}\n` +
      `Tổng tiền: ${formatPrice(order.totalAmount)}\n` +
      `Lời nhắn: ${order.customer.note || 'Không có'}\n\n` +
      'Vui lòng xác nhận đơn hàng giúp tôi.';
  };

  const handleCheckout = async (event) => {
    event.preventDefault();
    if (cartItems.length === 0 || loading) return;

    setLoading(true);
    setCheckoutError('');
    try {
      const response = await apiFetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: {
            ...customer,
            deliveryDate: new Date(customer.deliveryDate).toISOString(),
          },
          items: cartItems.map((item) => ({ product: item.product, quantity: item.quantity })),
        }),
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Không thể tạo đơn hàng. Vui lòng thử lại.');
      }

      setCreatedOrder(data.order);
      setOrderSuccess(true);
      clearCart();
    } catch (error) {
      setCheckoutError(error.message || 'Không thể kết nối tới cửa hàng. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyAndRedirect = async () => {
    const message = generateZaloMessage(createdOrder);
    setCopyError('');
    window.open('https://zalo.me/0900000000', '_blank', 'noopener,noreferrer');

    try {
      if (!navigator.clipboard?.writeText) throw new Error('Trình duyệt không hỗ trợ sao chép tự động.');
      await navigator.clipboard.writeText(message);
      setCopiedText(true);
      window.setTimeout(() => setCopiedText(false), 3000);
    } catch {
      setCopyError('Không thể sao chép tự động. Bạn có thể sao chép nội dung đơn hàng bên dưới.');
    }
  };

  const closeSuccess = () => {
    setOrderSuccess(false);
    setCreatedOrder(null);
    setCheckoutError('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="cart-backdrop" onClick={loading ? undefined : orderSuccess ? closeSuccess : onClose}>
      <section className="cart-drawer" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="cart-title">
        <div className="cart-header">
          <h3 className="cart-title" id="cart-title">{orderSuccess ? 'Đơn hàng của bạn' : 'Giỏ hàng của bạn'}</h3>
          <button className="cart-close-btn" onClick={orderSuccess ? closeSuccess : onClose} disabled={loading} aria-label="Đóng giỏ hàng"><X size={24} /></button>
        </div>

        {orderSuccess ? (
          <div className="cart-success-view">
            <div className="success-icon-wrapper"><Check size={48} className="success-icon" /></div>
            <h4>Đặt hoa thành công!</h4>
            <p className="success-msg">
              Đơn hàng #{createdOrder?._id.slice(-6).toUpperCase()} đã được ghi nhận với tổng tiền {formatPrice(createdOrder?.totalAmount)}. Cửa hàng sẽ liên hệ để xác nhận.
            </p>
            {createdOrder && (
              <div className="zalo-redirect-box">
                <p className="zalo-instruction">Gửi tin nhắn qua Zalo để cửa hàng xác nhận đơn nhanh hơn.</p>
                <div className="zalo-template-preview"><pre>{generateZaloMessage(createdOrder)}</pre></div>
                {copyError && <p className="login-error-alert" role="alert">{copyError}</p>}
                <button onClick={handleCopyAndRedirect} className="btn btn-gold zalo-btn-action">
                  {copiedText ? 'Đã sao chép đơn hàng' : 'Sao chép đơn & mở Zalo'}
                </button>
              </div>
            )}
            <button onClick={closeSuccess} className="btn btn-primary btn-block-success">Tiếp tục mua sắm</button>
          </div>
        ) : (
          <>
            <div className="cart-content">
              {cartItems.length === 0 ? (
                <div className="cart-empty"><p>Giỏ hàng của bạn đang trống.</p></div>
              ) : (
                <div className="cart-items-list">
                  {cartItems.map((item) => (
                    <article key={item.product} className="cart-item">
                      <img src={item.image} alt={item.name} className="cart-item-img" />
                      <div className="cart-item-details">
                        <h4 className="cart-item-name">{item.name}</h4>
                        <span className="cart-item-price">{formatPrice(item.price)}</span>
                        <div className="cart-item-actions">
                          <div className="quantity-controller">
                            <button onClick={() => updateQuantity(item.product, item.quantity - 1)} className="qty-btn" aria-label={`Giảm ${item.name}`}><Minus size={12} /></button>
                            <span className="qty-val">{item.quantity}</span>
                            <button onClick={() => updateQuantity(item.product, item.quantity + 1)} className="qty-btn" aria-label={`Tăng ${item.name}`} disabled={item.quantity >= 20}><Plus size={12} /></button>
                          </div>
                          <button onClick={() => removeFromCart(item.product)} className="cart-remove-item" aria-label={`Xóa ${item.name}`}><Trash2 size={16} /></button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>

            {cartItems.length > 0 && (
              <div className="cart-footer">
                <div className="cart-total-row">
                  <span>Tạm tính:</span>
                  <span className="cart-total-amount">{formatPrice(cartTotal)}</span>
                </div>
                <p className="success-msg">Cửa hàng sẽ xác nhận giá và tình trạng hoa trước khi chuẩn bị đơn.</p>
                <form onSubmit={handleCheckout} className="checkout-form">
                  <h4 className="checkout-form-title">Thông tin giao hoa</h4>
                  {checkoutError && <div className="login-error-alert" role="alert"><p>{checkoutError}</p></div>}
                  <div className="form-group">
                    <label className="sr-only" htmlFor="checkout-name">Họ và tên người nhận</label>
                    <input id="checkout-name" type="text" name="name" placeholder="Họ và tên người nhận *" autoComplete="name" maxLength={80} className="form-control" value={customer.name} onChange={handleChange} required />
                  </div>
                  <div className="form-group">
                    <label className="sr-only" htmlFor="checkout-phone">Số điện thoại</label>
                    <input id="checkout-phone" type="tel" name="phone" placeholder="Số điện thoại *" autoComplete="tel" minLength={9} maxLength={30} pattern="[+0-9(). -]{9,30}" className="form-control" value={customer.phone} onChange={handleChange} required />
                  </div>
                  <div className="form-group">
                    <label className="sr-only" htmlFor="checkout-address">Địa chỉ giao hoa</label>
                    <input id="checkout-address" type="text" name="address" placeholder="Địa chỉ giao hoa *" autoComplete="street-address" minLength={8} maxLength={240} className="form-control" value={customer.address} onChange={handleChange} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="checkout-delivery">Thời gian muốn nhận hoa *</label>
                    <input id="checkout-delivery" type="datetime-local" name="deliveryDate" min={getLocalDateTime(new Date())} className="form-control" value={customer.deliveryDate} onChange={handleChange} required />
                  </div>
                  <div className="form-group">
                    <label className="sr-only" htmlFor="checkout-note">Lời nhắn hoặc hướng dẫn</label>
                    <textarea id="checkout-note" name="note" placeholder="Lời chúc trên thiệp hoặc hướng dẫn giao hoa..." maxLength={1000} className="form-control" value={customer.note} onChange={handleChange} />
                  </div>
                  <button type="submit" disabled={loading} className={`btn btn-primary checkout-submit-btn ${loading ? 'btn-disabled' : ''}`}>
                    {loading ? 'Đang gửi đơn...' : 'Đặt hoa & giao tận nơi'}
                  </button>
                </form>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
};

export default CartDrawer;
