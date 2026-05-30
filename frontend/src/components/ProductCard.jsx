import { Link } from 'react-router-dom';
import useCartStore from '../store/cartStore';

const S = {
  card: {
    background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 12,
    overflow: 'hidden', display: 'flex', flexDirection: 'column',
    transition: 'all 0.2s ease', cursor: 'pointer', position: 'relative',
    boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
  },
  imgWrap: { position: 'relative', aspectRatio: '1', background: '#fff', overflow: 'hidden', padding: 12 },
  img: { width: '100%', height: '100%', objectFit: 'contain', transition: 'transform 0.3s ease' },
  badge: { position: 'absolute', top: 0, left: 0, background: '#3186d3', color: '#fff', fontSize: 10, fontWeight: 800, padding: '4px 8px', borderRadius: '0 0 8px 0', zIndex: 2 },
  viewOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(0,0,0,0.4)', color: '#fff', fontSize: 11, fontWeight: 700,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    opacity: 0, transition: 'opacity 0.2s ease', zIndex: 5, pointerEvents: 'none'
  },
  body: { padding: '8px 12px 12px' },
  delivTag: { display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, fontWeight: 800, color: '#888', marginBottom: 4, textTransform: 'uppercase' },
  weight: { fontSize: 12, color: '#888', marginBottom: 4 },
  name: { fontSize: 13, fontWeight: 700, color: '#fff', marginBottom: 8, lineHeight: 1.3, height: 34, overflow: 'hidden' },
  priceRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' },
  price: { fontSize: 14, fontWeight: 700, color: '#fff' },
  original: { fontSize: 11, color: '#666', textDecoration: 'line-through' },
  addBtn: { 
    width: 64, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'transparent', border: '1px solid #31861f', color: '#31861f', 
    borderRadius: 6, fontWeight: 700, fontSize: 12, cursor: 'pointer', 
    transition: 'all 0.2s', marginTop: 8
  },
  qtyRow: { 
    width: 64, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'space-between', 
    gap: 0, background: '#31861f', borderRadius: 6, padding: '0 2px', marginTop: 8
  },
  qtyBtn: { 
    width: 24, height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'transparent', border: 'none', fontSize: 18, fontWeight: 500, color: '#fff', cursor: 'pointer' 
  },
  qtyNum: { fontSize: 13, fontWeight: 700, color: '#fff', minWidth: 16, textAlign: 'center' },
};

export default function ProductCard({ product }) {
  const { addItem, decreaseItem, getQty } = useCartStore();
  const qty = getQty(product.id);

  const handleAdd = (e) => { e.preventDefault(); addItem(product); };
  const handleDec = (e) => { e.preventDefault(); decreaseItem(product.id); };

  return (
    <Link to={`/product/${product.id}`} style={{ textDecoration: 'none' }}>
      <div
        style={S.card}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = '#3a3a3a';
          e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.6)';
          e.currentTarget.style.transform = 'translateY(-2px)';
          const img = e.currentTarget.querySelector('img');
          if (img) img.style.transform = 'scale(1.04)';
          const overlay = e.currentTarget.querySelector('.view-overlay');
          if (overlay) overlay.style.opacity = '1';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = '#2a2a2a';
          e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.5)';
          e.currentTarget.style.transform = 'translateY(0)';
          const img = e.currentTarget.querySelector('img');
          if (img) img.style.transform = 'scale(1)';
          const overlay = e.currentTarget.querySelector('.view-overlay');
          if (overlay) overlay.style.opacity = '0';
        }}
      >
        <div style={S.imgWrap}>
          <div className="view-overlay" style={S.viewOverlay}>VIEW DETAILS</div>
          <img src={product.image} alt={product.name} style={S.img} loading="lazy" />
          {product.discount > 0 && <span style={S.badge}>{product.discount}% OFF</span>}
        </div>
        <div style={S.body}>
          <div style={S.delivTag}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            13 MINS
          </div>
          <div style={S.name}>{product.name}</div>
          <div style={S.weight}>{product.weight}</div>
          <div style={S.priceRow}>
            <span style={S.price}>₹{product.price}</span>
            {product.discount > 0 && <span style={S.original}>₹{product.originalPrice}</span>}
          </div>
          {qty === 0 ? (
            <button style={S.addBtn} onClick={handleAdd}
              onMouseEnter={(e) => { e.currentTarget.style.background = '#31861f22'; e.currentTarget.style.borderColor = '#31861f'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = '#31861f'; }}>
              ADD
            </button>
          ) : (
            <div style={S.qtyRow}>
              <button style={S.qtyBtn} onClick={handleDec}>−</button>
              <span style={S.qtyNum}>{qty}</span>
              <button style={S.qtyBtn} onClick={handleAdd}>+</button>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}