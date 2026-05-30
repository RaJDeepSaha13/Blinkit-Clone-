import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProductById, getProducts } from '../services/api';
import ProductCard from '../components/ProductCard';
import useCartStore from '../store/cartStore';

const S = {
  page: { maxWidth: 1280, margin: '0 auto', padding: '32px 20px 60px' },
  back: {
    display: 'inline-flex', alignItems: 'center', gap: 6,
    color: '#888', fontSize: 14, cursor: 'pointer', marginBottom: 24,
    background: 'none', border: 'none', transition: 'color 0.2s',
  },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'start' },
  imgBox: {
    background: '#1a1a1a', borderRadius: 20, overflow: 'hidden',
    border: '1px solid #2a2a2a', aspectRatio: '1', position: 'relative',
  },
  img: { width: '100%', height: '100%', objectFit: 'cover' },
  discBadge: {
    position: 'absolute', top: 16, left: 16,
    background: '#16a34a', color: '#fff', fontSize: 12,
    fontWeight: 700, padding: '4px 10px', borderRadius: 8,
  },
  info: { display: 'flex', flexDirection: 'column', gap: 16 },
  categoryTag: {
    display: 'inline-block', padding: '4px 12px',
    background: '#F8C20015', color: '#F8C200',
    borderRadius: 999, fontSize: 12, fontWeight: 600, width: 'fit-content',
  },
  name: { fontSize: 30, fontWeight: 900, lineHeight: 1.2 },
  weight: { fontSize: 14, color: '#888' },
  priceRow: { display: 'flex', alignItems: 'baseline', gap: 12 },
  price: { fontSize: 36, fontWeight: 900 },
  original: { fontSize: 18, color: '#555', textDecoration: 'line-through' },
  saving: { fontSize: 14, color: '#22c55e', fontWeight: 600 },
  divider: { height: 1, background: '#2a2a2a' },
  rating: { display: 'flex', alignItems: 'center', gap: 10 },
  ratingBadge: {
    background: '#22c55e', color: '#fff', borderRadius: 8,
    padding: '4px 10px', fontWeight: 700, fontSize: 14,
    display: 'flex', alignItems: 'center', gap: 4,
  },
  addRow: { display: 'flex', gap: 12, alignItems: 'center' },
  addBtn: {
    flex: 1, padding: '15px', background: '#F8C200', color: '#000',
    border: 'none', borderRadius: 12, fontWeight: 800, fontSize: 16,
    cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  qtyBox: {
    display: 'flex', alignItems: 'center', gap: 0,
    background: '#F8C200', borderRadius: 12, overflow: 'hidden',
  },
  qtyBtn: {
    padding: '14px 18px', background: 'transparent', border: 'none',
    fontSize: 20, fontWeight: 700, color: '#000', cursor: 'pointer',
    transition: 'background 0.15s',
  },
  qtyNum: { fontSize: 20, fontWeight: 800, color: '#000', minWidth: 32, textAlign: 'center' },
  deliveryBox: {
    background: '#111', border: '1px solid #2a2a2a', borderRadius: 12,
    padding: '16px', display: 'flex', flexDirection: 'column', gap: 10,
  },
  delivRow: { display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 },
  descBox: { background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 12, padding: 20 },
  descTitle: { fontSize: 16, fontWeight: 700, marginBottom: 10 },
  desc: { fontSize: 14, color: '#aaa', lineHeight: 1.7 },
  related: { marginTop: 48 },
  relTitle: { fontSize: 22, fontWeight: 800, marginBottom: 20 },
};

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addItem, decreaseItem, getQty } = useCartStore();

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    getProductById(id).then((p) => {
      setProduct(p);
      if (p) {
        getProducts(p.categoryId).then((all) => {
          setRelated(all.filter((x) => x.id !== p.id).slice(0, 4));
        });
      }
      setLoading(false);
    });
  }, [id]);

  if (loading) {
    return (
      <div style={S.page}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48 }}>
          <div className="skeleton" style={{ borderRadius: 20, aspectRatio: '1' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {[80, 200, 60, 100, 50, 120].map((w, i) => (
              <div key={i} className="skeleton" style={{ height: i === 1 ? 40 : 20, width: w + '%', maxWidth: '100%' }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!product) return (
    <div style={{ ...S.page, textAlign: 'center', paddingTop: 80 }}>
      <div style={{ fontSize: 60, opacity: 0.2 }}>
        <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="8" y1="15" x2="16" y2="15"></line><line x1="9" y1="9" x2="9.01" y2="9"></line><line x1="15" y1="9" x2="15.01" y2="9"></line></svg>
      </div>
      <h2 style={{ marginTop: 16, marginBottom: 8 }}>Product not found</h2>
      <button onClick={() => navigate('/')} style={{ ...S.addBtn, maxWidth: 200, margin: '0 auto' }}>Go Home</button>
    </div>
  );

  const qty = getQty(product.id);
  const savings = product.originalPrice - product.price;

  return (
    <div style={S.page} className="fade-up">
      <button
        style={S.back}
        onClick={() => navigate(-1)}
        onMouseEnter={(e) => (e.currentTarget.style.color = '#F8C200')}
        onMouseLeave={(e) => (e.currentTarget.style.color = '#888')}
      >
        ← Back
      </button>

      <div style={{ ...S.grid, gridTemplateColumns: window.innerWidth < 768 ? '1fr' : '1fr 1fr' }}>
        {/* Image */}
        <div style={S.imgBox}>
          <img src={product.image} alt={product.name} style={S.img} />
          {product.discount > 0 && (
            <span style={S.discBadge}>{product.discount}% OFF</span>
          )}
        </div>

        {/* Info */}
        <div style={S.info}>
          <span style={S.categoryTag}>{product.category}</span>
          <div>
            <h1 style={S.name}>{product.name}</h1>
            <p style={S.weight}>{product.weight}</p>
          </div>

          <div style={S.rating}>
            <div style={S.ratingBadge}>★ {product.rating}</div>
            <span style={{ color: '#888', fontSize: 14 }}>{product.reviews.toLocaleString()} ratings</span>
          </div>

          <div style={S.divider} />

          <div style={S.priceRow}>
            <span style={S.price}>₹{product.price}</span>
            {product.discount > 0 && (
              <>
                <span style={S.original}>₹{product.originalPrice}</span>
                <span style={S.saving}>Save ₹{savings}</span>
              </>
            )}
          </div>

          {/* Add to cart */}
          {qty === 0 ? (
            <button
              style={S.addBtn}
              onClick={() => addItem(product)}
              onMouseEnter={(e) => { e.currentTarget.style.background = '#d4a600'; e.currentTarget.style.transform = 'scale(1.02)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = '#F8C200'; e.currentTarget.style.transform = 'scale(1)'; }}
            >
              Add to Cart
            </button>
          ) : (
            <div style={S.addRow}>
              <div style={S.qtyBox}>
                <button
                  style={S.qtyBtn}
                  onClick={() => decreaseItem(product.id)}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(0,0,0,0.12)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >−</button>
                <span style={S.qtyNum}>{qty}</span>
                <button
                  style={S.qtyBtn}
                  onClick={() => addItem(product)}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(0,0,0,0.12)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >+</button>
              </div>
              <span style={{ color: '#888', fontSize: 14 }}>
                Total: <strong style={{ color: '#fff' }}>₹{product.price * qty}</strong>
              </span>
            </div>
          )}

          {/* Delivery info */}
          <div style={S.deliveryBox}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#F8C200', marginBottom: 4 }}>Delivery Information</div>
            {[
              { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>, text: 'Delivery in 10 minutes', sub: 'Express delivery available' },
              { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="1 4 1 10 7 10"></polyline><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"></path></svg>, text: 'Easy 7-day returns', sub: 'No questions asked' },
              { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>, text: '100% secure payment', sub: 'UPI, Cards, COD accepted' },
            ].map((d) => (
              <div key={d.text} style={S.delivRow}>
                <span style={{ fontSize: 18 }}>{d.icon}</span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{d.text}</div>
                  <div style={{ color: '#666', fontSize: 12 }}>{d.sub}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Description */}
          <div style={S.descBox}>
            <div style={S.descTitle}>About this product</div>
            <p style={S.desc}>{product.description}</p>
          </div>
        </div>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <div style={S.related}>
          <h2 style={S.relTitle}>More from {product.category}</h2>
          <div className="grid-products">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}
    </div>
  );
}
