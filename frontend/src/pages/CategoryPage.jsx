import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProducts, categories } from '../services/api';
import ProductCard from '../components/ProductCard';
import Footer from '../components/Footer';

export default function CategoryPage() {
  const { id } = useParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSub, setActiveSub] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  const categoryId = parseInt(id);
  const category = categories.find(c => c.id === categoryId);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (category?.subCategories?.length > 0) {
      setActiveSub(category.subCategories[0].id);
    } else {
      setActiveSub(null);
    }
  }, [categoryId, category]);

  useEffect(() => {
    setLoading(true);
    getProducts(categoryId, null, activeSub).then(data => {
      setProducts(data);
      setLoading(false);
    });
    window.scrollTo(0, 0);
  }, [categoryId, activeSub]);

  if (!category) {
    return (
      <div style={{ background: '#000', color: '#fff', minHeight: '100vh', padding: '100px 20px', textAlign: 'center' }}>
        <h1>Category not found</h1>
        <Link to="/" style={{ color: '#F8C200' }}>Return to Home</Link>
      </div>
    );
  }

  const S = {
    root: { background: '#000', color: '#fff', minHeight: '100vh', display: 'flex', flexDirection: 'column' },
    header: { background: '#000', borderBottom: '1px solid #1a1a1a', padding: '16px 0', position: 'sticky', top: 0, zIndex: 100 },
    main: { 
      flex: 1, display: 'flex', flexDirection: isMobile ? 'column' : 'row', 
      width: '100%', maxWidth: 1400, margin: '0 auto' 
    },
    sidebar: {
      width: isMobile ? '100%' : 260,
      background: '#000',
      borderRight: isMobile ? 'none' : '1px solid #1a1a1a',
      borderBottom: isMobile ? '1px solid #1a1a1a' : 'none',
      height: isMobile ? 'auto' : 'calc(100vh - 80px)',
      position: isMobile ? 'sticky' : 'sticky',
      top: isMobile ? 70 : 80,
      zIndex: 90,
      overflowX: isMobile ? 'auto' : 'hidden',
      overflowY: isMobile ? 'hidden' : 'auto',
      display: isMobile ? 'flex' : 'block',
      padding: isMobile ? '8px 0' : '16px 0',
      scrollbarWidth: 'none',
    },
    sidebarItem: {
      display: 'flex',
      flexDirection: isMobile ? 'column' : 'row',
      alignItems: 'center',
      gap: 12,
      padding: isMobile ? '8px 12px' : '12px 20px',
      cursor: 'pointer',
      transition: 'all 0.2s',
      borderLeft: isMobile ? 'none' : '4px solid transparent',
      borderBottom: isMobile ? '3px solid transparent' : 'none',
      minWidth: isMobile ? 100 : 'auto',
      textAlign: isMobile ? 'center' : 'left',
    },
    sidebarItemActive: {
      background: isMobile ? 'transparent' : '#111',
      borderLeftColor: isMobile ? 'transparent' : '#22c55e',
      borderBottomColor: isMobile ? '#22c55e' : 'none',
    },
    iconWrap: {
      width: 40, height: 40, borderRadius: 8, background: '#1a1a1a',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 6, flexShrink: 0,
    },
    icon: { width: '100%', height: '100%', objectFit: 'contain' },
    text: { fontSize: isMobile ? 11 : 13, fontWeight: 600 },
    content: { flex: 1, padding: isMobile ? '16px' : '24px 32px' },
    grid: { 
      display: 'grid', 
      gridTemplateColumns: `repeat(auto-fill, minmax(${isMobile ? '140px' : '180px'}, 1fr))`, 
      gap: isMobile ? 12 : 20 
    },
  };

  return (
    <div style={S.root}>
      <header style={S.header}>
        <div className="container">
          <nav style={{ fontSize: 12, color: '#666', display: 'flex', gap: 6, marginBottom: 4 }}>
            <Link to="/" style={{ color: '#666' }}>Home</Link>
            <span>/</span>
            <span style={{ color: '#fff' }}>{category.name}</span>
          </nav>
          <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>{category.name}</h1>
        </div>
      </header>

      <div style={S.main}>
        {category.subCategories?.length > 0 && (
          <aside style={S.sidebar}>
            {category.subCategories.map((sub) => (
              <div
                key={sub.id}
                style={{ ...S.sidebarItem, ...(activeSub === sub.id ? S.sidebarItemActive : {}) }}
                onClick={() => setActiveSub(sub.id)}
              >
                <div style={S.iconWrap}>
                  <img src={sub.image} alt="" style={S.icon} />
                </div>
                <span style={{ ...S.text, color: activeSub === sub.id ? '#fff' : '#888' }}>
                  {sub.name}
                </span>
              </div>
            ))}
          </aside>
        )}

        <main style={S.content}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h2 style={{ fontSize: 18, fontWeight: 800, margin: 0 }}>
              {category.subCategories?.find(s => s.id === activeSub)?.name || 'All Products'}
            </h2>
            <span style={{ fontSize: 13, color: '#666' }}>{products.length} items</span>
          </div>

          {loading ? (
            <div style={S.grid}>
              {Array(8).fill(0).map((_, i) => (
                <div key={i} className="skeleton" style={{ height: 260, borderRadius: 12 }} />
              ))}
            </div>
          ) : products.length > 0 ? (
            <div style={S.grid}>
              {products.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '60px 0', color: '#666' }}>
              <h3>No products found</h3>
              <p>Try selecting another subcategory.</p>
            </div>
          )}
        </main>
      </div>
      <Footer />
    </div>
  );
}
