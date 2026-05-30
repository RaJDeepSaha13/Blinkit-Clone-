import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProducts, getCategories } from '../services/api';
import CategoryCard from '../components/CategoryCard';
import ProductCard from '../components/ProductCard';
import Footer from '../components/Footer';

const banners = [
  { id: 1, bg: 'linear-gradient(135deg, #052e16 0%, #064e3b 100%)', accent: '#F8C200', image: '/stock_essentials_banner_1776767859896.png', title: 'Stock up on daily essentials', sub: 'Get farm-fresh goodness & a range of exotic fruits, vegetables, eggs & more', tag: 'FRESHNESS GUARANTEED', btn: 'Shop Now' },
  { id: 2, bg: 'linear-gradient(135deg, #1a1a00 0%, #2d2400 50%, #1a1500 100%)', accent: '#F8C200', image: 'https://cdn.grofers.com/layout-items/2023-01/10-min-delivery-desktop.png', title: '10 Minute Delivery', sub: 'Groceries at your door before you can say "hungry"', tag: 'FASTEST IN CITY', btn: 'Shop Now' },
];

const subBanners = [
  { id: 1, categoryId: 9, title: 'Pharmacy at your doorstep!', sub: 'Cough syrups, medicine\n& more', image: '/pharmacy_banner_1776767775899.png', color: '#06b6d4', bg: '#0E6A83', textColor: '#fff' },
  { id: 2, categoryId: 10, title: 'Pet care supplies at your door', sub: 'Food, treats, toys & more', image: '/petcare_banner_1776767794349.png', color: '#eab308', bg: '#F9C519', textColor: '#000' },
  { id: 3, categoryId: 11, title: 'No time for a diaper run?', sub: 'Get baby care essentials', image: '/babycare_banner_1776767816463.png', color: '#3b82f6', bg: '#C6D8E2', textColor: '#000' },
];

const S = {
  hero: {
    position: 'relative',
    borderRadius: 20,
    padding: '48px 48px',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    minHeight: 220,
    transition: 'all 0.6s ease',
  },
  heroTag: {
    display: 'inline-block',
    padding: '4px 12px',
    borderRadius: 999,
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: 1,
    width: 'fit-content',
  },
  heroTitle: { fontSize: 36, fontWeight: 900, lineHeight: 1.1, color: '#fff', marginBottom: 12 },
  heroSub: { fontSize: 16, color: '#eee', maxWidth: 450, marginBottom: 24 },
  heroBtn: { 
    background: '#fff', color: '#000', border: 'none', borderRadius: 10, padding: '12px 24px', 
    fontWeight: 800, fontSize: 14, cursor: 'pointer', width: 'fit-content', transition: 'all 0.2s' 
  },
  heroImage: {
    position: 'absolute',
    right: 0,
    top: '50%',
    transform: 'translateY(-50%)',
    height: '100%',
    width: 'auto',
    opacity: 0.8,
    userSelect: 'none',
    pointerEvents: 'none',
    zIndex: 0,
  },
  heroContent: {
    position: 'relative',
    zIndex: 1,
    maxWidth: '55%',
  },
  dots: { display: 'flex', gap: 6, marginTop: 12 },
  dot: { width: 8, height: 8, borderRadius: 999, transition: 'all 0.3s', cursor: 'pointer' },
  subBannerGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16, marginTop: 24, marginBottom: 40 },
  subBanner: { 
    borderRadius: 18, overflow: 'hidden', position: 'relative', 
    display: 'block', height: 180, cursor: 'pointer', transition: 'transform 0.2s'
  },
  subTitle: { fontSize: 20, fontWeight: 800, color: '#fff', maxWidth: '60%', lineHeight: 1.2 },
  subSub: { fontSize: 13, color: '#ccc', maxWidth: '60%', whiteSpace: 'pre-line' },
  subBtn: { 
    background: '#00000044', color: '#fff', border: '1px solid #ffffff44', borderRadius: 8, 
    padding: '6px 16px', fontWeight: 700, fontSize: 12, cursor: 'pointer', width: 'fit-content', marginTop: 'auto' 
  },
  subImage: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'right' },
  catWrap: { display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '16px 12px', paddingBottom: 8 },
  sectionHead: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16,
  },
  sectionTitle: { fontSize: 20, fontWeight: 800 },
  seeAll: { fontSize: 13, color: '#F8C200', fontWeight: 600, cursor: 'pointer' },
};

export default function Home() {
  const navigate = useNavigate();
  const [slide, setSlide] = useState(0);
  const [activeCategory, setActiveCategory] = useState(null);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // auto-rotate banner
  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % banners.length), 4000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    getCategories().then(setCategories);
  }, []);

  useEffect(() => {
    setLoading(true);
    getProducts(activeCategory).then((data) => {
      setProducts(data);
      setLoading(false);
    });
  }, [activeCategory]);

  const current = banners[slide];

  return (
    <>
      <div className="container" style={{ paddingTop: 24, paddingBottom: 60 }}>
        {/* ── Hero Banner ── */}
        <div 
          style={{ ...S.hero, background: current.bg, cursor: 'pointer' }}
          onClick={() => document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' })}
        >
          <div style={S.heroContent}>
            <span style={{ ...S.heroTag, background: current.accent + '22', color: current.accent }}>
              {current.tag}
            </span>
            <h1 style={S.heroTitle}>{current.title}</h1>
            <p style={S.heroSub}>{current.sub}</p>
            <button 
              style={S.heroBtn} 
              onClick={(e) => {
                e.stopPropagation();
                document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' });
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#eee'} 
              onMouseLeave={e => e.currentTarget.style.background = '#fff'}
            >
              {current.btn}
            </button>
          </div>
          <div style={S.dots}>
            {banners.map((_, i) => (
              <div
                key={i}
                style={{
                  ...S.dot,
                  background: i === slide ? current.accent : '#333',
                  width: i === slide ? 20 : 8,
                }}
                onClick={() => setSlide(i)}
              />
            ))}
          </div>
          <img src={current.image} alt="" style={S.heroImage} />
        </div>

        {/* ── Sub Banners ── */}
        <div style={S.subBannerGrid}>
          {subBanners.map(b => (
            <div 
              key={b.id} 
              style={{ ...S.subBanner, background: b.bg }}
              onClick={() => navigate(`/category/${b.categoryId}`)}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <img src={b.image} alt={b.title} style={S.subImage} />
              <div style={{ position: 'relative', zIndex: 1, padding: '24px', display: 'flex', flexDirection: 'column', gap: 8, height: '100%' }}>
                <h3 style={{ ...S.subTitle, color: b.textColor || '#fff' }}>{b.title}</h3>
                <p style={{ ...S.subSub, color: b.textColor === '#000' ? '#333' : '#ccc' }}>{b.sub}</p>
                <button style={{ 
                  ...S.subBtn, 
                  color: b.textColor || '#fff', 
                  background: b.textColor === '#000' ? '#00000015' : '#00000044',
                  borderColor: b.textColor === '#000' ? '#00000033' : '#ffffff44'
                }}>Order Now</button>
              </div> 
            </div>
          ))}
        </div>



        {/* ── Products Grid ── */}
        <section id="products-section" className="section" style={{ paddingTop: 0 }}>
          <div style={S.sectionHead}>
            <h2 style={S.sectionTitle}>
              {activeCategory
                ? categories.find((c) => c.id === activeCategory)?.name
                : 'All Products'}
            </h2>
            <span style={S.seeAll}>{products.length} items</span>
          </div>

          {loading ? (
            <div className="grid-products">
              {Array(8).fill(0).map((_, i) => (
                <div key={i} style={{ borderRadius: 14, overflow: 'hidden' }}>
                  <div className="skeleton" style={{ height: 180 }} />
                  <div style={{ padding: 12, background: '#1a1a1a', display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div className="skeleton" style={{ height: 12, width: '60%' }} />
                    <div className="skeleton" style={{ height: 14, width: '80%' }} />
                    <div className="skeleton" style={{ height: 34 }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid-products fade-up">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </section>
      </div>
      <Footer />
    </>
  );
}
