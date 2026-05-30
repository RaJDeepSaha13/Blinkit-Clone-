import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useCartStore from '../store/cartStore';
import PlacesAutocomplete from './PlacesAutocomplete';

const S = {
  overlay: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
    zIndex: 2000,
  },
  drawer: {
    position: 'fixed', top: 0, right: 0, bottom: 0,
    width: '100%', maxWidth: 400,
    background: '#0f0f0f', color: '#fff',
    boxShadow: '-10px 0 30px rgba(0,0,0,0.5)',
    zIndex: 2001, transition: 'transform 0.3s ease-out',
    display: 'flex', flexDirection: 'column',
  },
  header: {
    padding: '16px 20px', borderBottom: '1px solid #1e1e1e',
    display: 'flex', alignItems: 'center', gap: 16, flexShrink: 0,
  },
  backBtn: { background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: 22, lineHeight: 1 },
  body: { flex: 1, overflowY: 'auto', padding: '16px', scrollbarWidth: 'none' },
  delivCard: {
    background: '#1a1a1a', borderRadius: 12, padding: '12px',
    display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16,
    border: '1px solid #2a2a2a',
  },
  itemRow: {
    display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0',
    borderBottom: '1px solid #1a1a1a',
  },
  itemImg: { width: 52, height: 52, objectFit: 'contain', background: '#fff', borderRadius: 8, padding: 4 },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 13, fontWeight: 600, marginBottom: 2 },
  itemWeight: { fontSize: 11, color: '#888' },
  qtyCtrl: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    background: '#22c55e', borderRadius: 6, width: 64, height: 28, padding: '0 2px',
  },
  qtyBtn: { 
    background: 'none', border: 'none', color: '#fff', fontWeight: 500, cursor: 'pointer', 
    fontSize: 18, width: 24, height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' 
  },
  qtyNum: { fontSize: 13, fontWeight: 700, color: '#fff', minWidth: 16, textAlign: 'center' },
  billSection: { background: '#1a1a1a', borderRadius: 12, padding: '16px', marginTop: 16, border: '1px solid #2a2a2a' },
  billRow: { display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 10, color: '#aaa' },
  grandTotal: { display: 'flex', justifyContent: 'space-between', fontSize: 15, fontWeight: 800, color: '#fff', marginTop: 12, paddingTop: 12, borderTop: '1px dashed #333' },
  card: {
    background: '#1a1a1a', borderRadius: 12, padding: '14px', marginTop: 14,
    border: '1px solid #2a2a2a',
  },
  footer: {
    padding: '14px 16px', background: '#0f0f0f', borderTop: '1px solid #1e1e1e', flexShrink: 0,
  },
  addressBar: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: 10, fontSize: 12,
  },
  payBtn: {
    width: '100%', background: '#22c55e', color: '#fff', border: 'none',
    borderRadius: 12, padding: '14px 16px', fontWeight: 800, fontSize: 15,
    display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer',
  },
  addrCard: {
    background: '#1a1a1a', borderRadius: 12, padding: '14px',
    border: '1px solid #2a2a2a', marginBottom: 12, cursor: 'pointer',
    transition: 'border-color 0.2s',
  },
  input: {
    width: '100%', padding: '12px', background: '#1a1a1a', border: '1px solid #333',
    borderRadius: 10, color: '#fff', fontSize: 13, outline: 'none',
    boxSizing: 'border-box',
  },
};

const DEFAULT_ADDRESSES = [
  { id: 1, type: 'Home', icon: '🏠', address: 'F 12 Kolkata Police Abasan, HC Block, Sector 3, Bidhannagar, Kolkata - 700106' },
  { id: 2, type: 'Other', icon: '📍', address: 'Shreya, Ground Floor, Sister Nivedita University, Techno International New Town, DG Block, Newtown, West Bengal' },
];

export default function CartSidebar() {
  const { items, isCartOpen, setCartOpen, addItem, decreaseItem, totalPrice, selectedAddress, setSelectedAddress } = useCartStore();
  const navigate = useNavigate();

  // ── View state ─────────────────────────────────────────────────────────────
  const [view, setView] = useState('cart'); // 'cart' | 'address' | 'newAddress'

  // ── Feeding India ───────────────────────────────────────────────────────────
  const [donating, setDonating] = useState(false);

  // ── Tip ─────────────────────────────────────────────────────────────────────
  const [selectedTip, setSelectedTip] = useState(null);   // null | number
  const [customTip, setCustomTip] = useState('');
  const [showCustom, setShowCustom] = useState(false);

  // ── Address ─────────────────────────────────────────────────────────────────
  const [addresses, setAddresses] = useState(DEFAULT_ADDRESSES);
  const selectedAddr = selectedAddress || DEFAULT_ADDRESSES[0];
  const [newAddrType, setNewAddrType] = useState('Home');
  const [newAddrText, setNewAddrText] = useState('');

  // ── Totals ──────────────────────────────────────────────────────────────────
  const subTotal   = totalPrice();
  const delivery   = subTotal > 500 ? 0 : 30;
  const handling   = 5;
  const smallCart  = subTotal < 200 ? 20 : 0;
  const donation   = donating ? 2 : 0;
  const tipAmt     = showCustom ? (parseInt(customTip) || 0) : (selectedTip || 0);
  const finalTotal = subTotal + delivery + handling + smallCart + donation + tipAmt;

  if (!isCartOpen) return null;

  // ── Handlers ────────────────────────────────────────────────────────────────
  const handleTipClick = (amt) => {
    setShowCustom(false);
    setCustomTip('');
    setSelectedTip(prev => prev === amt ? null : amt);
  };

  const handleCustomTip = () => {
    setSelectedTip(null);
    setShowCustom(true);
  };

  const handleSelectAddress = (addr) => {
    setSelectedAddress(addr);
    setView('cart');
  };

  const handleAddNewAddress = () => {
    if (!newAddrText.trim()) return;
    const icons = { Home: '🏠', Work: '💼', Other: '📍' };
    const newAddr = {
      id: Date.now(),
      type: newAddrType,
      icon: icons[newAddrType] || '📍',
      address: newAddrText.trim(),
    };
    setAddresses(prev => [...prev, newAddr]);
    setSelectedAddress(newAddr);
    setNewAddrText('');
    setView('cart');
  };

  // ── Cart View ───────────────────────────────────────────────────────────────
  const renderCart = () => (
    <>
      <div style={S.body}>
        {items.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <div style={{ fontSize: 60, marginBottom: 16 }}>🛒</div>
            <h3 style={{ color: '#fff', marginBottom: 8 }}>Your cart is empty</h3>
            <p style={{ color: '#666', fontSize: 13 }}>Add items to get started</p>
          </div>
        ) : (
          <>
            {/* Delivery badge */}
            <div style={S.delivCard}>
              <div style={{ width: 40, height: 40, background: '#111', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, color: '#888' }}>Min</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 800 }}>Delivery in 8 minutes</div>
                <div style={{ fontSize: 11, color: '#888' }}>Shipment of {items.length} item{items.length > 1 ? 's' : ''}</div>
              </div>
            </div>

            {/* Items */}
            {items.map(item => (
              <div key={item.id} style={S.itemRow}>
                <img src={item.image} alt="" style={S.itemImg} />
                <div style={S.itemInfo}>
                  <div style={S.itemName}>{item.name}</div>
                  <div style={S.itemWeight}>{item.weight}</div>
                  <div style={{ fontSize: 13, fontWeight: 700, marginTop: 4 }}>₹{item.price}</div>
                </div>
                <div style={S.qtyCtrl}>
                  <button style={S.qtyBtn} onClick={() => decreaseItem(item.id)}>−</button>
                  <span style={S.qtyNum}>{item.quantity}</span>
                  <button style={S.qtyBtn} onClick={() => addItem(item)}>+</button>
                </div>
              </div>
            ))}

            {/* Bill details */}
            <div style={S.billSection}>
              <h3 style={{ fontSize: 14, fontWeight: 800, marginBottom: 14 }}>Bill details</h3>
              <div style={S.billRow}><span>Items total</span><span>₹{subTotal}</span></div>
              <div style={S.billRow}>
                <span>Delivery charge</span>
                <span>{delivery === 0 ? <span style={{ color: '#22c55e' }}>FREE</span> : `₹${delivery}`}</span>
              </div>
              <div style={S.billRow}><span>Handling charge</span><span>₹{handling}</span></div>
              {smallCart > 0 && <div style={S.billRow}><span>Small cart fee</span><span>₹{smallCart}</span></div>}
              {donating && <div style={S.billRow}><span>Feeding India</span><span>₹2</span></div>}
              {tipAmt > 0 && <div style={S.billRow}><span>Delivery tip</span><span>₹{tipAmt}</span></div>}
              <div style={S.grandTotal}><span>Grand total</span><span>₹{finalTotal}</span></div>
            </div>

            {/* ── Feeding India Donation ───────────────────────────────────── */}
            <div
              style={{ ...S.card, display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}
              onClick={() => setDonating(d => !d)}
            >
              <div style={{ width: 36, height: 36, background: '#F8C200', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, color: '#000', flexShrink: 0 }}>ID</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 700 }}>Feeding India donation</div>
                <div style={{ fontSize: 11, color: '#888', marginTop: 2 }}>Working towards a malnutrition-free India · ₹2</div>
              </div>
              {/* Toggle */}
              <div style={{
                width: 42, height: 24, borderRadius: 12, position: 'relative', flexShrink: 0,
                background: donating ? '#22c55e' : '#333', transition: 'background 0.25s',
              }}>
                <div style={{
                  width: 18, height: 18, borderRadius: '50%', background: '#fff',
                  position: 'absolute', top: 3, left: donating ? 21 : 3,
                  transition: 'left 0.25s', boxShadow: '0 1px 4px rgba(0,0,0,0.4)',
                }} />
              </div>
            </div>

            {/* ── Tip your delivery partner ────────────────────────────────── */}
            <div style={S.card}>
              <h3 style={{ fontSize: 13, fontWeight: 800, marginBottom: 12 }}>Tip your delivery partner</h3>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {[20, 30, 50].map(amt => (
                  <button
                    key={amt}
                    onClick={() => handleTipClick(amt)}
                    style={{
                      flex: 1, padding: '8px 4px', borderRadius: 8, fontSize: 13, fontWeight: 700,
                      cursor: 'pointer', transition: 'all 0.2s',
                      border: selectedTip === amt ? '1.5px solid #22c55e' : '1px solid #2a2a2a',
                      background: selectedTip === amt ? '#052e16' : 'transparent',
                      color: selectedTip === amt ? '#22c55e' : '#fff',
                    }}
                  >₹{amt}</button>
                ))}
                <button
                  onClick={handleCustomTip}
                  style={{
                    flex: 1, padding: '8px 4px', borderRadius: 8, fontSize: 13, fontWeight: 700,
                    cursor: 'pointer', transition: 'all 0.2s',
                    border: showCustom ? '1.5px solid #22c55e' : '1px solid #2a2a2a',
                    background: showCustom ? '#052e16' : 'transparent',
                    color: showCustom ? '#22c55e' : '#fff',
                  }}
                >Custom</button>
              </div>
              {showCustom && (
                <input
                  type="number"
                  placeholder="Enter tip amount (₹)"
                  value={customTip}
                  onChange={e => setCustomTip(e.target.value)}
                  style={{ ...S.input, marginTop: 10 }}
                  min="0"
                  autoFocus
                />
              )}
              {tipAmt > 0 && (
                <div style={{ fontSize: 11, color: '#22c55e', marginTop: 8 }}>
                  ✓ ₹{tipAmt} tip added. Thank you for your generosity!
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Footer with address + pay */}
      {items.length > 0 && (
        <div style={S.footer}>
          <div style={S.addressBar}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 0 }}>
              <div style={{ minWidth: 0 }}>
                <span style={{ fontWeight: 700, color: '#fff', fontSize: 12 }}>{selectedAddr.type} </span>
                <span style={{ color: '#888', fontSize: 11, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block' }}>
                  {selectedAddr.address}
                </span>
              </div>
            </div>
            <span
              style={{ color: '#22c55e', fontWeight: 700, cursor: 'pointer', fontSize: 13, flexShrink: 0, marginLeft: 8 }}
              onClick={() => setView('address')}
            >Change</span>
          </div>
          <button 
            style={S.payBtn}
            onClick={() => {
              console.log("Proceeding to checkout from sidebar");
              setCartOpen(false);
              navigate('/checkout');
            }}
          >
            <span>₹{finalTotal} TOTAL</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>Proceed To Pay ›</span>
          </button>
        </div>
      )}
    </>
  );

  // ── Address List View ───────────────────────────────────────────────────────
  const renderAddress = () => (
    <>
      <div style={S.header}>
        <button style={S.backBtn} onClick={() => setView('cart')}>←</button>
        <h2 style={{ fontSize: 17, fontWeight: 800 }}>Select delivery address</h2>
      </div>
      <div style={S.body}>
        {/* Add new address */}
        <button
          onClick={() => setView('newAddress')}
          style={{
            width: '100%', padding: '14px', background: '#1a1a1a',
            border: '1.5px dashed #22c55e33', borderRadius: 12, color: '#22c55e',
            fontWeight: 700, fontSize: 14, cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20,
          }}
        >
          <span style={{ fontSize: 20 }}>+</span> Add a new address
        </button>

        <div style={{ color: '#888', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', marginBottom: 12, letterSpacing: '0.8px' }}>
          Saved addresses
        </div>

        {addresses.map(addr => {
          const isSelected = selectedAddr.id === addr.id;
          return (
            <div
              key={addr.id}
              onClick={() => handleSelectAddress(addr)}
              style={{
                ...S.addrCard,
                border: isSelected ? '1.5px solid #22c55e' : '1px solid #2a2a2a',
                background: isSelected ? '#052e16' : '#1a1a1a',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                <span style={{ fontSize: 20, flexShrink: 0, marginTop: 2 }}>{addr.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span style={{ fontSize: 14, fontWeight: 800, color: isSelected ? '#22c55e' : '#fff' }}>{addr.type}</span>
                    {isSelected && <span style={{ fontSize: 10, background: '#22c55e', color: '#fff', borderRadius: 4, padding: '1px 6px', fontWeight: 700 }}>SELECTED</span>}
                  </div>
                  <div style={{ fontSize: 12, color: '#888', lineHeight: 1.5 }}>{addr.address}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );

  // ── Add New Address View ────────────────────────────────────────────────────
  const renderNewAddress = () => (
    <>
      <div style={S.header}>
        <button style={S.backBtn} onClick={() => setView('address')}>←</button>
        <h2 style={{ fontSize: 17, fontWeight: 800 }}>Add new address</h2>
      </div>
      <div style={S.body}>
        {/* Address type picker */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 12, color: '#888', marginBottom: 8, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Address type</div>
          <div style={{ display: 'flex', gap: 10 }}>
            {['Home', 'Work', 'Other'].map(t => (
              <button
                key={t}
                onClick={() => setNewAddrType(t)}
                style={{
                  flex: 1, padding: '10px', borderRadius: 10, fontSize: 13, fontWeight: 700,
                  cursor: 'pointer', transition: 'all 0.2s',
                  border: newAddrType === t ? '1.5px solid #22c55e' : '1px solid #2a2a2a',
                  background: newAddrType === t ? '#052e16' : '#1a1a1a',
                  color: newAddrType === t ? '#22c55e' : '#fff',
                }}
              >
                {t === 'Home' ? '🏠' : t === 'Work' ? '💼' : '📍'} {t}
              </button>
            ))}
          </div>
        </div>

        {/* Live address search */}
        <div style={{ marginBottom: 8 }}>
          <div style={{ fontSize: 12, color: '#888', marginBottom: 8, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Search address</div>
          <PlacesAutocomplete
            value={newAddrText}
            onChange={setNewAddrText}
            onSelect={(item) => setNewAddrText(item.fullText)}
            placeholder="e.g. Kolkata Police Abasan, HC Block..."
          />
        </div>

        {/* Confirmed address preview */}
        {newAddrText.trim() && (
          <div style={{
            background: '#0f2d1a', border: '1px solid #22c55e33', borderRadius: 10,
            padding: '10px 14px', marginBottom: 16, fontSize: 12, color: '#aaa', lineHeight: 1.6,
          }}>
            <span style={{ color: '#22c55e', fontWeight: 700, marginRight: 6 }}>📍</span>
            {newAddrText}
          </div>
        )}

        {/* Save button */}
        <button
          onClick={handleAddNewAddress}
          disabled={!newAddrText.trim()}
          style={{
            width: '100%', padding: '14px', borderRadius: 12, border: 'none',
            background: newAddrText.trim() ? '#22c55e' : '#1a1a1a',
            color: newAddrText.trim() ? '#fff' : '#555',
            fontWeight: 800, fontSize: 15, cursor: newAddrText.trim() ? 'pointer' : 'not-allowed',
            transition: 'all 0.2s',
          }}
        >
          Save Address
        </button>
      </div>
    </>
  );

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <>
      <div style={S.overlay} onClick={() => setCartOpen(false)} />
      <div style={{ ...S.drawer, transform: isCartOpen ? 'translateX(0)' : 'translateX(100%)' }}>

        {/* Cart view has its own internal header */}
        {view === 'cart' && (
          <div style={S.header}>
            <button style={S.backBtn} onClick={() => setCartOpen(false)}>←</button>
            <h2 style={{ fontSize: 18, fontWeight: 800 }}>My Cart</h2>
          </div>
        )}

        {view === 'cart' && renderCart()}
        {view === 'address' && renderAddress()}
        {view === 'newAddress' && renderNewAddress()}
      </div>
    </>
  );
}
