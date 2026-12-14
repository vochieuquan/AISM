import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, ImagePlus, LoaderCircle, Sparkles, UploadCloud } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../lib/api';
import './FlowerEstimate.css';

const formatPrice = (value) => `${Number(value || 0).toLocaleString('vi-VN')} ₫`;
const confidenceLabel = { high: 'Rõ', medium: 'Khá rõ', low: 'Ước lượng' };
const arrangementLabel = { simple: 'Đơn giản', standard: 'Tiêu chuẩn', premium: 'Cầu kỳ' };

const FlowerEstimate = () => {
  const [image, setImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [estimate, setEstimate] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!image) {
      setPreviewUrl('');
      return undefined;
    }
    const url = URL.createObjectURL(image);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  const handleImageChange = (event) => {
    const selected = event.target.files?.[0];
    event.target.value = '';
    setError('');
    setEstimate(null);
    if (!selected) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(selected.type)) {
      setImage(null);
      setError('Vui lòng chọn ảnh JPG, PNG hoặc WEBP.');
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      setImage(null);
      setError('Ảnh cần có dung lượng tối đa 5 MB.');
      return;
    }
    setImage(selected);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!image) {
      setError('Hãy chọn ảnh bó hoa bạn muốn tham khảo.');
      return;
    }

    setLoading(true);
    setError('');
    setEstimate(null);
    try {
      const body = new FormData();
      body.append('image', image);
      const response = await apiFetch('/api/flower-estimates/analyze', { method: 'POST', body });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.success) throw new Error(data.message || 'Không thể phân tích ảnh.');
      setEstimate(data.estimate);
    } catch (requestError) {
      setError(requestError.message || 'Không thể kết nối tới cửa hàng. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flower-estimate-page animate-fade-in">
      <div className="container estimate-container">
        <Link to="/" className="estimate-back-link"><ArrowLeft size={16} /> Trở về cửa hàng</Link>
        <header className="estimate-intro">
          <span className="estimate-eyebrow"><Sparkles size={16} /> Thiết kế theo yêu cầu</span>
          <h1>Ước tính giá bó hoa</h1>
          <p>Tải ảnh mẫu bạn yêu thích. AI sẽ nhận diện từng loại hoa, đối chiếu khoảng giá tại tiệm và tính mức tham khảo.</p>
        </header>

        <div className="estimate-layout">
          <form className="estimate-upload-card" onSubmit={handleSubmit}>
            <label className={`estimate-dropzone ${previewUrl ? 'has-preview' : ''}`} htmlFor="bouquet-image">
              {previewUrl ? (
                <img src={previewUrl} alt="Ảnh bó hoa đã chọn" className="estimate-preview" />
              ) : (
                <span className="estimate-upload-placeholder">
                  <span className="estimate-upload-icon"><ImagePlus size={25} /></span>
                  <strong>Chọn ảnh bó hoa mẫu</strong>
                  <span>JPG, PNG hoặc WEBP · Tối đa 5 MB</span>
                </span>
              )}
              <input id="bouquet-image" type="file" accept="image/jpeg,image/png,image/webp" disabled={loading} onChange={handleImageChange} />
            </label>
            {previewUrl && <p className="estimate-selected-file"><UploadCloud size={15} /> {image.name}</p>}
            {error && <div className="estimate-error" role="alert">{error}</div>}
            <button className="btn btn-primary estimate-submit" type="submit" disabled={loading || !image}>
              {loading ? <><LoaderCircle className="estimate-spinner" size={18} /> Đang phân tích ảnh...</> : <><Sparkles size={17} /> Phân tích và ước tính</>}
            </button>
            <p className="estimate-privacy-note">Ảnh được gửi đến Google Gemini để phân tích, không lưu vào hồ sơ đơn hàng. Với gói miễn phí, Google có thể dùng nội dung để cải thiện sản phẩm. Chỉ tải ảnh hoa, tránh ảnh chứa thông tin cá nhân.</p>
          </form>

          <section className="estimate-result-card" aria-live="polite">
            {!estimate && !loading && (
              <div className="estimate-empty-state">
                <span className="estimate-empty-icon"><Sparkles size={22} /></span>
                <h2>Kết quả sẽ hiện ở đây</h2>
                <p>Hãy chọn ảnh rõ phần hoa để nhận diện số lượng và loại hoa chính xác hơn.</p>
              </div>
            )}
            {loading && (
              <div className="estimate-empty-state">
                <span className="estimate-empty-icon"><LoaderCircle className="estimate-spinner" size={23} /></span>
                <h2>Đang xem mẫu hoa</h2>
                <p>AI đang nhận diện từng loại hoa và tra khoảng giá trong cửa hàng.</p>
              </div>
            )}
            {estimate && (
              <div className="estimate-results">
                <div className="estimate-result-heading">
                  <span className="estimate-success-icon"><CheckCircle2 size={20} /></span>
                  <div><span className="estimate-eyebrow">{estimate.hasPricedFlowers ? 'Mức giá tham khảo' : 'Chưa đủ dữ liệu giá'}</span><h2>{estimate.hasPricedFlowers ? `${formatPrice(estimate.estimatedMin)} – ${formatPrice(estimate.estimatedMax)}` : 'Chưa thể tính tổng'}</h2></div>
                </div>
                <p className="estimate-result-caption">{estimate.hasPricedFlowers ? `Đã tính công thiết kế ${Math.round(estimate.arrangementRate * 100)}% cho kiểu bó ${arrangementLabel[estimate.arrangement] || 'tiêu chuẩn'}.` : 'Cửa hàng chưa cập nhật giá cho các loại hoa trong ảnh.'}</p>
                <div className="estimate-flower-list">
                  {estimate.flowers.map((flower, index) => (
                    <div className="estimate-flower-row" key={`${flower.name}-${index}`}>
                      <div>
                        <strong>{flower.name}</strong>
                        <span>{flower.quantity} bông · {confidenceLabel[flower.confidence] || 'Ước lượng'}</span>
                      </div>
                      <div className="estimate-flower-price">
                        {flower.matched
                          ? <><strong>{formatPrice(flower.minTotal)} – {formatPrice(flower.maxTotal)}</strong><span>{formatPrice(flower.minUnitPrice)} – {formatPrice(flower.maxUnitPrice)} / bông</span></>
                          : <span className="estimate-no-price">Chưa có giá trong bảng giá</span>}
                      </div>
                    </div>
                  ))}
                </div>
                {estimate.notes && <p className="estimate-notes">{estimate.notes}</p>}
                {estimate.missingPrices.length > 0 && (
                  <div className="estimate-warning" role="note">Chưa có khoảng giá cho {estimate.missingPrices.join(', ')}. {estimate.hasPricedFlowers ? 'Tổng tạm tính chưa bao gồm các loại hoa này.' : 'Chưa thể lập khoảng giá tổng cho bó hoa.'}</div>
                )}
                <p className="estimate-disclaimer">Giá thực tế có thể thay đổi theo mùa, kích thước bó và tình trạng hoa. Cửa hàng sẽ xác nhận giá cuối cùng khi tư vấn.</p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default FlowerEstimate;
