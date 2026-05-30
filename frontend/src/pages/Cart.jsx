import { Link, useNavigate } from 'react-router-dom';
import useCartStore from '../store/cartStore';

const S = {
  page: { maxWidth: 1100, margin: '0 auto', padding: '32px 20px 80px' },
  title: { fontSize: 28, fontWeight: 900, marginBottom: 28 },
  layout: { display: 'grid', gridTemplateColumns: '1fr 380px', gap: 24, alignItems: 'start' },
  itemsBox: { display: 'flex', flexDirection: 'column', gap: 12 },
  item: { background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 14, padding: '16px', display: 'flex', alignItems: 'center', gap: 14, transition: 'border-color 0.2s' },
  img: { width: 70, height: 70, borderRadius: 10, objectFit: 'cover', background: '#111', flexShrink: 0 },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 15, fontWeight: 600 },
  itemMeta: { fontSize: 12, color: '#888', marginTop: 2 },
  itemPrice: { fontSize: 15, fontWeight: 700, marginTop: 6 },
  qtyRow: { display: 'flex', alignItems: 'center', background: '#F8C200', borderRadius: 8, overflow: 'hidden' },
  qtyBtn: { padding: '8px 12px', background: 'transparent', border: 'none', fontSize: 16, fontWeight: 700, color: '#000', cursor: 'pointer' },
  qtyNum: { fontSize: 14, fontWeight: 800, color: '#000', minWidth: 24, textAlign: 'center' },
  delBtn: { background: 'none', border: 'none', color: '#555', cursor: 'pointer', fontSize: 18, padding: '6px', transition: 'color 0.2s' },
  summary: { background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 16, padding: '24px', position: 'sticky', top: 88 },
  sumTitle: { fontSize: 16, fontWeight: 700, marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid #2a2a2a' },
  sumRow: { display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 10, color: '#aaa' },
  sumRowBold: { display: 'flex', justifyContent: 'space-between', fontSize: 16, fontWeight: 800, paddingTop: 12, borderTop: '1px solid #2a2a2a', marginTop: 4 },
  savings: { background: '#052e16', border: '1px solid #16a34a22', borderRadius: 8, padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#22c55e', fontWeight: 600, margin: '14px 0' },
  checkoutBtn: { width: '100%', padding: '15px', background: '#F8C200', color: '#000', border: 'none', borderRadius: 12, fontWeight: 800, fontSize: 16, cursor: 'pointer', transition: 'all 0.2s', marginTop: 16 },
  shopBtn: { display: 'inline-flex', alignItems: 'center', gap: 8, background: '#F8C200', color: '#000', padding: '13px 28px', borderRadius: 12, fontWeight: 800, fontSize: 15, textDecoration: 'none', transition: 'all 0.2s' },
};

export default function Cart() {
  const { items, addItem, decreaseItem, removeItem, clearCart } = useCartStore();
  const navigate = useNavigate();

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const originalTotal = items.reduce((s, i) => s + i.originalPrice * i.quantity, 0);
  const totalSavings = originalTotal - subtotal;
  const delivery = subtotal > 199 ? 0 : 25;
  const total = subtotal + delivery;

  if (items.length === 0) {
    return (
      <div style={S.page}>
        <div style={{ textAlign: 'center', padding: '80px 20px' }}>

          <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>Your cart is empty</h1>
          <p style={{ fontSize: 14, color: '#888', marginBottom: 28 }}>Add items from the store to see them here</p>
          <Link to="/" style={S.shopBtn}>Shop Now</Link>
        </div>
      </div>
    );
  }

  return (
    <div style={S.page} className="fade-up">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <h1 style={S.title}>My Cart <span style={{ fontSize: 16, color: '#888', fontWeight: 400 }}>({items.length} items)</span></h1>
        <button onClick={clearCart} style={{ background: 'none', border: 'none', color: '#555', cursor: 'pointer', fontSize: 13 }}>Clear all</button>
      </div>
      <div style={S.layout}>
        <div style={S.itemsBox}>
          <div style={{ background: '#052e16', border: '1px solid #16a34a33', borderRadius: 12, padding: '12px 16px', fontSize: 14, fontWeight: 600, color: '#22c55e' }}>
            Delivery in 10 minutes
          </div>
          {items.map((item) => (
            <div key={item.id} style={S.item}>
              <img src={item.image} alt={item.name} style={S.img} />
              <div style={S.itemInfo}>
                <div style={S.itemName}>{item.name}</div>
                <div style={S.itemMeta}>{item.weight}</div>
                <div style={S.itemPrice}>₹{item.price} <span style={{ color: '#555', fontSize: 12, textDecoration: 'line-through', marginLeft: 6 }}>₹{item.originalPrice}</span></div>
              </div>
              <div style={S.qtyRow}>
                <button style={S.qtyBtn} onClick={() => decreaseItem(item.id)}>−</button>
                <span style={S.qtyNum}>{item.quantity}</span>
                <button style={S.qtyBtn} onClick={() => addItem(item)}>+</button>
              </div>
              <div style={{ textAlign: 'right', minWidth: 70 }}>
                <div style={{ fontWeight: 700 }}>₹{item.price * item.quantity}</div>
                <button style={S.delBtn} onClick={() => removeItem(item.id)}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                </button>
              </div>
            </div>
          ))}
        </div>
        <div style={S.summary}>
          <div style={S.sumTitle}>Order Summary</div>
          <div style={S.sumRow}><span>Subtotal ({items.length} items)</span><span>₹{subtotal}</span></div>
          {totalSavings > 0 && <div style={{ ...S.sumRow, color: '#22c55e' }}><span>Discount</span><span>-₹{totalSavings}</span></div>}
          <div style={S.sumRow}><span>Delivery fee</span><span style={delivery === 0 ? { color: '#22c55e' } : {}}>{delivery === 0 ? 'FREE' : `₹${delivery}`}</span></div>
          {totalSavings > 0 && <div style={S.savings}>You save ₹{totalSavings} on this order!</div>}
          <div style={S.sumRowBold}><span>Total</span><span>₹{total}</span></div>
          {delivery > 0 && <div style={{ fontSize: 12, color: '#888', marginTop: 8, textAlign: 'center' }}>Add ₹{199 - subtotal} more for free delivery</div>}
          <button style={S.checkoutBtn} onClick={() => navigate('/checkout')}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#d4a600'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = '#F8C200'; }}>
            Proceed to Checkout →
          </button>
        </div>
      </div>
    </div>
  );
}