import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowDownRight, ArrowUpRight, Search, SlidersHorizontal, Heart, ShieldCheck, Truck, Sparkles } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import productCategories from '../data/categories';
import { apiFetch } from '../lib/api';
import '../components/FlowerHeroScene.css';
import './Home.css';

const categories = ['Tất cả', ...productCategories];
const FlowerHeroScene = lazy(() => import('../components/FlowerHeroScene'));

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pageCount, setPageCount] = useState(0);
  const [resultCount, setResultCount] = useState(0);
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [debouncedSearch, setDebouncedSearch] = useState(search.trim());
  const [sort, setSort] = useState('latest');
  const [reloadKey, setReloadKey] = useState(0);
  const category = searchParams.get('category') || categories[0];
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      const nextParams = new URLSearchParams(searchParams);
      if (search.trim()) nextParams.set('search', search.trim());
      else nextParams.delete('search');
      if (nextParams.toString() !== searchParams.toString()) {
        setSearchParams(nextParams, { replace: true });
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [search, searchParams, setSearchParams]);

  useEffect(() => {
    const controller = new AbortController();
    const fetchProducts = async () => {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams({ sort, page: String(page), limit: '24' });
        if (category !== categories[0]) params.set('category', category);
        if (debouncedSearch) params.set('search', debouncedSearch);

        const response = await apiFetch(`/api/products?${params}`, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.message || 'Không thể tải danh sách hoa.');
        setProducts(data.products);
        setPageCount(data.pages);
        setResultCount(data.total);
      } catch (fetchError) {
        if (fetchError.name !== 'AbortError') {
          setError(fetchError.message || 'Không thể kết nối tới cửa hàng.');
          setProducts([]);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    fetchProducts();
    return () => controller.abort();
  }, [category, debouncedSearch, sort, page, reloadKey]);

  const handleCategoryChange = (selectedCategory) => {
    const nextParams = new URLSearchParams(searchParams);
    if (selectedCategory === categories[0]) nextParams.delete('category');
    else nextParams.set('category', selectedCategory);
    nextParams.delete('page');
    setSearchParams(nextParams);
  };

  const handlePageChange = (nextPage) => {
    const nextParams = new URLSearchParams(searchParams);
    if (nextPage <= 1) nextParams.delete('page');
    else nextParams.set('page', String(nextPage));
    setSearchParams(nextParams);
    document.getElementById('flower-catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const resetFilters = () => {
    setSearch('');
    setSort('latest');
    setSearchParams({});
  };

  return (
    <div className="home-page animate-fade-in">
      <section className="hero-section flower-hero-section" aria-labelledby="home-hero-heading">
        <div className="flower-hero-glow" aria-hidden="true" />
        <div className="container flower-hero-grid">
          <div className="flower-hero-copy">
            <p className="flower-hero-kicker"><Sparkles size={15} /> Tiệm hoa tươi · thiết kế riêng</p>
            <h1 className="flower-hero-title" id="home-hero-heading">
              Hoa kể chuyện
              <span>bằng <em>sắc màu</em></span>
            </h1>
            <p className="flower-hero-description">
              Từ một nhành hoa bạn yêu, florist sẽ kết thành món quà mang dấu ấn riêng cho người nhận.
            </p>
            <div className="flower-hero-actions">
              <a href="#flower-catalog" className="btn btn-gold hero-cta-btn">
                Khám phá bộ sưu tập <ArrowDownRight size={17} />
              </a>
              <Link to="/estimate" className="btn btn-outline hero-cta-btn hero-estimate-link">
                Ước tính giá bằng ảnh <ArrowUpRight size={16} />
              </Link>
            </div>
            <div className="flower-hero-footnote">
              <span className="flower-hero-index">FLORILEGIUM <i>—</i> 01</span>
              <span>Hoa tươi được tuyển chọn mỗi ngày</span>
            </div>
          </div>

          <div className="flower-hero-art" role="img" aria-label="Bó hoa 3D tương tác với hoa hồng, hoa màu kem và lá xanh">
            <div className="flower-hero-orbit flower-hero-orbit-outer" aria-hidden="true" />
            <div className="flower-hero-orbit flower-hero-orbit-inner" aria-hidden="true" />
            <div className="flower-hero-art-label" aria-hidden="true">
              <span>01 / BOTANICAL STUDY</span>
              <span>DALAT · VIETNAM</span>
            </div>
            <Suspense fallback={<div className="flower-scene-stage"><div className="flower-scene-poster" /></div>}>
              <FlowerHeroScene />
            </Suspense>
            <div className="flower-hero-caption">
              <span className="flower-hero-caption-dot" />
              <span><strong>Mùa hoa tháng này</strong><small>Được chọn riêng tại tiệm</small></span>
            </div>
          </div>
        </div>
      </section>

      <section className="features-section">
        <div className="container features-grid">
          <div className="feature-item">
            <div className="feature-icon-wrapper"><Heart className="feature-icon" size={24} /></div>
            <h4>Thiết kế riêng</h4>
            <p>Mỗi bó hoa được florist chăm chút theo dịp tặng và ngân sách của bạn.</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon-wrapper"><ShieldCheck className="feature-icon" size={24} /></div>
            <h4>Hoa được tuyển chọn</h4>
            <p>Hoa tươi được chọn mỗi ngày để giữ màu sắc và độ bền khi giao.</p>
          </div>
          <div className="feature-item">
            <div className="feature-icon-wrapper"><Truck className="feature-icon" size={24} /></div>
            <h4>Giao hoa tận nơi</h4>
            <p>Đặt giờ giao phù hợp; cửa hàng sẽ liên hệ xác nhận trước khi chuẩn bị.</p>
          </div>
        </div>
      </section>

      <section id="flower-catalog" className="catalog-section">
        <div className="container">
          <div className="section-header-centered">
            <span className="section-sub-title">Bộ sưu tập của chúng tôi</span>
            <h2 className="section-title">Chọn hoa theo dịp</h2>
            <div className="decorative-line" />
          </div>

          <div className="categories-tabs-scroll">
            <div className="categories-tabs">
              {categories.map((item) => (
                <button
                  key={item}
                  onClick={() => handleCategoryChange(item)}
                  className={`category-tab-btn ${category === item ? 'active' : ''}`}
                  aria-pressed={category === item}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="catalog-filter-row">
            <form onSubmit={(event) => event.preventDefault()} className="search-box-form" role="search">
              <input
                type="search"
                aria-label="Tìm hoa theo tên"
                placeholder="Tìm tên hoa..."
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  if (searchParams.has('page')) {
                    const nextParams = new URLSearchParams(searchParams);
                    nextParams.delete('page');
                    setSearchParams(nextParams, { replace: true });
                  }
                }}
                className="search-input-field"
                maxLength={80}
              />
              <button type="submit" className="search-btn-submit" aria-label="Tìm kiếm"><Search size={18} /></button>
            </form>

            <div className="sort-box-wrapper">
              <SlidersHorizontal size={16} className="text-muted" />
              <select aria-label="Sắp xếp sản phẩm" value={sort} onChange={(event) => { setSort(event.target.value); handlePageChange(1); }} className="sort-select-field">
                <option value="latest">Mới nhất</option>
                <option value="price_asc">Giá: thấp đến cao</option>
                <option value="price_desc">Giá: cao đến thấp</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="loading-container" role="status"><div className="spinner" /><p>Đang tải danh sách hoa...</p></div>
          ) : error ? (
            <div className="empty-catalog-alert" role="alert">
              <p>{error}</p>
              <button onClick={() => setReloadKey((value) => value + 1)} className="btn btn-outline">Thử tải lại</button>
            </div>
          ) : products.length === 0 ? (
            <div className="empty-catalog-alert">
              <p>Chưa tìm thấy mẫu hoa phù hợp. Hãy thử từ khóa hoặc danh mục khác.</p>
              <button onClick={resetFilters} className="btn btn-outline">Đặt lại bộ lọc</button>
            </div>
          ) : (
            <div className="grid-3 products-grid-home">
              {products.map((product) => <ProductCard key={product._id} product={product} />)}
            </div>
          )}
          {!loading && !error && resultCount > 0 && (
            <div className="catalog-pagination" aria-label="Phân trang sản phẩm">
              <button onClick={() => handlePageChange(page - 1)} disabled={page <= 1} className="btn btn-outline">Trang trước</button>
              <span>Trang {page} / {pageCount} · {resultCount} mẫu hoa</span>
              <button onClick={() => handlePageChange(page + 1)} disabled={page >= pageCount} className="btn btn-outline">Trang sau</button>
            </div>
          )}
        </div>
      </section>

      <section className="custom-order-banner">
        <div className="custom-order-overlay" />
        <div className="container custom-order-content">
          <h3>Bạn muốn một mẫu hoa riêng?</h3>
          <p>Liên hệ florist để được tư vấn loại hoa, tông màu và cách cắm phù hợp với dịp tặng.</p>
          <a href="https://zalo.me/0900000000" target="_blank" rel="noreferrer" className="btn btn-gold">Chat Zalo tư vấn</a>
        </div>
      </section>
    </div>
  );
};

export default Home;
