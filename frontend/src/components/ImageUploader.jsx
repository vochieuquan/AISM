import { useState } from 'react';
import { Upload, X, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';

const ImageUploader = ({ onUploadSuccess, initialImage }) => {
  const [preview, setPreview] = useState(initialImage || '');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const { getAuthHeader } = useAuth();

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Chỉ chấp nhận ảnh JPG, PNG hoặc WebP.');
      e.target.value = '';
      return;
    }

    // Client side size limit validation (e.g., 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Ảnh quá lớn. Vui lòng chọn ảnh nhỏ hơn 5 MB.');
      e.target.value = '';
      return;
    }

    setError('');
    setUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await apiFetch('/api/upload', {
        method: 'POST',
        headers: {
          ...getAuthHeader(),
        },
        body: formData,
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok && data.success) {
        setPreview(data.url);
        onUploadSuccess(data.url);
      } else {
        setError(data.message || 'Không thể tải ảnh lên.');
      }
    } catch {
      setError('Không thể kết nối tới cửa hàng. Vui lòng thử lại.');
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = () => {
    setPreview('');
    setError('');
    onUploadSuccess('');
  };

  return (
    <div className="image-uploader-container">
      {preview ? (
        <div className="image-preview-box">
          <img src={preview} alt="Upload Preview" className="img-preview" />
          <button 
            type="button" 
            onClick={handleRemove} 
            className="remove-preview-btn"
            title="Xoá hình ảnh"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <label className="upload-dropzone">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            disabled={uploading}
            style={{ display: 'none' }}
          />
          {uploading ? (
            <div className="upload-loading-state">
              <Loader2 className="animate-spin text-gold" size={32} />
              <p>Đang tải ảnh lên...</p>
            </div>
          ) : (
            <div className="upload-prompt">
              <Upload size={32} className="text-muted" />
              <p className="upload-prompt-text">Click để tải hình hoa lên</p>
              <span className="upload-limits">Định dạng JPG, PNG (tối đa 5MB)</span>
            </div>
          )}
        </label>
      )}
      {error && <p className="login-error-alert" role="alert">{error}</p>}
    </div>
  );
};

export default ImageUploader;
