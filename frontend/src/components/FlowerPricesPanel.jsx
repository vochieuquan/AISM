import { useCallback, useEffect, useState } from 'react';
import { Edit2, Plus, Save, Trash2, X } from 'lucide-react';
import { apiFetch } from '../lib/api';
import './FlowerPricesPanel.css';

const emptyForm = { name: '', minPrice: '', maxPrice: '' };
const formatPrice = (value) => `${Number(value).toLocaleString('vi-VN')} ₫`;

const FlowerPricesPanel = ({ getAuthHeader, onUnauthorized }) => {
  const [prices, setPrices] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const fetchPrices = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await apiFetch('/api/flower-prices', { headers: getAuthHeader() });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) {
        onUnauthorized();
        return;
      }
      if (!response.ok || !data.success) throw new Error(data.message || 'Không thể tải bảng giá hoa.');
      setPrices(data.prices);
    } catch (requestError) {
      setError(requestError.message || 'Không thể kết nối tới cửa hàng.');
    } finally {
      setLoading(false);
    }
  }, [getAuthHeader, onUnauthorized]);

  useEffect(() => { fetchPrices(); }, [fetchPrices]);

  const resetForm = () => { setForm(emptyForm); setEditing(null); setError(''); };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    setSaving(true);
    const isEditing = Boolean(editing);
    try {
      const response = await apiFetch(isEditing ? `/api/flower-prices/${editing._id}` : '/api/flower-prices', {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
        body: JSON.stringify({ ...form, minPrice: Number(form.minPrice), maxPrice: Number(form.maxPrice) }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) { onUnauthorized(); return; }
      if (!response.ok || !data.success) throw new Error(data.message || 'Không thể lưu khoảng giá.');
      setNotice(isEditing ? 'Đã cập nhật khoảng giá.' : 'Đã thêm loại hoa vào bảng giá.');
      resetForm();
      await fetchPrices();
    } catch (requestError) {
      setError(requestError.message || 'Không thể kết nối tới cửa hàng.');
    } finally {
      setSaving(false);
    }
  };

  const beginEdit = (price) => {
    setEditing(price);
    setForm({ name: price.name, minPrice: String(price.minPrice), maxPrice: String(price.maxPrice) });
    setError('');
    setNotice('');
    document.getElementById('flower-price-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const deletePrice = async (price) => {
    if (!window.confirm(`Xóa khoảng giá của ${price.name}?`)) return;
    setError('');
    setNotice('');
    try {
      const response = await apiFetch(`/api/flower-prices/${price._id}`, { method: 'DELETE', headers: getAuthHeader() });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) { onUnauthorized(); return; }
      if (!response.ok || !data.success) throw new Error(data.message || 'Không thể xóa khoảng giá.');
      if (editing?._id === price._id) resetForm();
      setNotice(`Đã xóa khoảng giá của ${price.name}.`);
      await fetchPrices();
    } catch (requestError) {
      setError(requestError.message || 'Không thể kết nối tới cửa hàng.');
    }
  };

  return (
    <section className="flower-prices-panel">
      <div className="panel-actions-row flower-prices-title-row">
        <div><h3>Bảng giá từng loại hoa ({prices.length})</h3><p>Nhập khoảng giá cho mỗi bông; AI dùng bảng này để tính chi phí hoa trong bó.</p></div>
      </div>

      <form className="flower-price-form" id="flower-price-form" onSubmit={handleSubmit}>
        <h4>{editing ? `Sửa khoảng giá: ${editing.name}` : 'Thêm loại hoa'}</h4>
        <div className="flower-price-fields">
          <label className="form-group"><span className="form-label">Tên loại hoa *</span><input className="form-control" required maxLength={100} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Ví dụ: Hoa hồng Đà Lạt" /></label>
          <label className="form-group"><span className="form-label">Giá thấp nhất / bông (₫) *</span><input className="form-control" type="number" required min="0" max="1000000000" step="1000" value={form.minPrice} onChange={(event) => setForm({ ...form, minPrice: event.target.value })} /></label>
          <label className="form-group"><span className="form-label">Giá cao nhất / bông (₫) *</span><input className="form-control" type="number" required min={form.minPrice || 0} max="1000000000" step="1000" value={form.maxPrice} onChange={(event) => setForm({ ...form, maxPrice: event.target.value })} /></label>
        </div>
        {error && <div className="flower-prices-message is-error" role="alert">{error}</div>}
        {notice && <div className="flower-prices-message is-success" role="status">{notice}</div>}
        <div className="flower-price-form-actions">
          {editing && <button className="btn btn-outline" type="button" onClick={resetForm}><X size={16} /> Hủy sửa</button>}
          <button className="btn btn-primary" type="submit" disabled={saving}>{editing ? <Save size={16} /> : <Plus size={16} />}{saving ? 'Đang lưu...' : editing ? 'Lưu khoảng giá' : 'Thêm vào bảng giá'}</button>
        </div>
      </form>

      {loading ? <div className="loading-container-dash"><div className="spinner" /></div> : prices.length === 0 ? (
        <div className="empty-panel-box"><p>Chưa có loại hoa nào. Hãy nhập khoảng giá để bật tính năng đối chiếu giá.</p></div>
      ) : (
        <div className="table-responsive">
          <table className="admin-table flower-prices-table">
            <thead><tr><th>Loại hoa</th><th>Giá thấp nhất / bông</th><th>Giá cao nhất / bông</th><th>Hành động</th></tr></thead>
            <tbody>{prices.map((price) => (
              <tr key={price._id}>
                <td className="table-col-name">{price.name}</td>
                <td>{formatPrice(price.minPrice)}</td>
                <td>{formatPrice(price.maxPrice)}</td>
                <td><div className="table-actions-flex">
                  <button onClick={() => beginEdit(price)} className="table-action-btn edit" title={`Sửa ${price.name}`} aria-label={`Sửa ${price.name}`}><Edit2 size={16} /></button>
                  <button onClick={() => deletePrice(price)} className="table-action-btn delete" title={`Xóa ${price.name}`} aria-label={`Xóa ${price.name}`}><Trash2 size={16} /></button>
                </div></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default FlowerPricesPanel;
