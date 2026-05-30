import { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { useNavigate } from 'react-router-dom';
import useCartStore from '../store/cartStore';
import { saveOrder } from '../services/api';
import useOrderStore from '../store/orderStore';


const BANKS = ['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra', 'Punjab National Bank', 'Bank of Baroda', 'Canara Bank', 'Union Bank', 'Yes Bank'];

function Section({ id, open, onToggle, title, disabled, disabledMsg, children }) {
  return (
    <div style={{ borderBottom: '1px solid #2a2a2a' }}>
      <button type="button" onClick={() => !disabled && onToggle(id)}
        style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 0', background: 'none', border: 'none', cursor: disabled ? 'not-allowed' : 'pointer', textAlign: 'left' }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: disabled ? '#555' : '#fff' }}>{title}</div>
          {disabled && disabledMsg && <div style={{ fontSize: 12, color: '#ef4444', marginTop: 3 }}>{disabledMsg}</div>}
        </div>
        {!disabled && (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.25s' }}>
            <polyline points="6 9 12 15 18 9" />
          </svg>
        )}
      </button>
      {open && !disabled && <div style={{ paddingBottom: 20 }}>{children}</div>}
    </div>
  );
}

function Radio({ checked, onChange, label, sub, logo }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', border: `1.5px solid ${checked ? '#F8C200' : '#2a2a2a'}`, borderRadius: 10, cursor: 'pointer', background: checked ? 'rgba(248,194,0,0.06)' : '#111', marginBottom: 8, transition: 'all 0.2s' }}>
      <div style={{ width: 18, height: 18, borderRadius: '50%', border: `2px solid ${checked ? '#F8C200' : '#444'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        {checked && <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#F8C200' }} />}
      </div>
      <input type="radio" checked={checked} onChange={onChange} style={{ display: 'none' }} />
      {logo && <span style={{ fontSize: 20 }}>{logo}</span>}
      <div>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#fff' }}>{label}</div>
        {sub && <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>{sub}</div>}
      </div>
    </label>
  );
}

const inp = { width: '100%', padding: '12px 14px', background: '#111', border: '1.5px solid #2a2a2a', borderRadius: 10, color: '#fff', fontSize: 14, outline: 'none', boxSizing: 'border-box' };

export default function Checkout() {
  const { items, clearCart, selectedAddress } = useCartStore();
  const { addOrder } = useOrderStore();
  const navigate = useNavigate();
  const [open, setOpen] = useState('wallets'); // always has a value
  const [ordered, setOrdered] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [orderCode, setOrderCode] = useState('');

  // wallet
  const [wallet, setWallet] = useState('mobikwik');
  // card
  const [card, setCard] = useState({ name: '', number: '', expiry: '', cvv: '', nick: '' });
  // netbanking
  const [bank, setBank] = useState('');
  // upi
  const [upiSub, setUpiSub] = useState('id'); // 'id' | 'qr'
  const [upiId, setUpiId] = useState('');
  const [upiApp, setUpiApp] = useState('gpay');
  // cod
  const [codConfirm, setCodConfirm] = useState(false);
  // payLater
  const [payLaterOpt, setPayLaterOpt] = useState('simpl');

  const [payMethod, setPayMethod] = useState('');

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const delivery = subtotal > 199 ? 0 : 25;
  const total = subtotal + delivery;
  const totalSavings = items.reduce((s, i) => s + (i.originalPrice - i.price) * i.quantity, 0);
  const codAllowed = subtotal >= 100;

  // Never collapse to empty — clicking same header keeps it selected
  const toggle = (id) => setOpen(id);

  const handlePay = () => {
    if (!customerName.trim()) {
      alert("Please enter your name for the order.");
      setOpen('customer');
      return;
    }

    console.log("Pay Now clicked, method:", open);
    setPlacing(true);
    
    const code = `BLK${Math.floor(Math.random() * 900000 + 100000)}`;
    setOrderCode(code);

    const orderData = {
      id: code,
      customerName,
      address: selectedAddress ? `${selectedAddress.type}: ${selectedAddress.address}` : 'Current Location',
      products: items.map(i => ({ 
        id: i.id, 
        name: i.name, 
        qty: i.quantity, 
        price: i.price,
        image: i.image,
        weight: i.weight
      })),
      totalAmount: total,
      paymentMode: open, // 'wallets', 'card', 'upi', 'cod', etc.
      paymentDetails: open === 'card' ? `Card ending in ${card.number.slice(-4)}` : 
                      open === 'upi' ? `UPI ID: ${upiId}` : 
                      open === 'netbanking' ? `Bank: ${bank}` : 
                      open === 'wallets' ? `Wallet: ${wallet}` : 'N/A',
      timestamp: new Date().toISOString(),
      status: 'Placed'
    };

    try {
      saveOrder(orderData).then((response) => {
        console.log("Order confirmed!", response);
        addOrder(response);
        setOrderCode(response._id); // Use MongoDB ID
        setPlacing(false);
        setOrdered(true);
        clearCart();
      });
    } catch (err) {
      alert('Failed to place order: ' + (err.response?.data?.message || err.message));
      setPlacing(false);
    }
  };

  useEffect(() => {
    if (ordered) {
      const duration = 3 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

      const randomInRange = (min, max) => Math.random() * (max - min) + min;

      const interval = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }, colors: ['#F8C200', '#22c55e'] });
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }, colors: ['#F8C200', '#ffffff'] });
      }, 250);
      
      return () => clearInterval(interval);
    }
  }, [ordered]);

  const formatCard = (v) => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
  const formatExpiry = (v) => { const d = v.replace(/\D/g, '').slice(0, 4); return d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d; };

  if (items.length === 0 && !ordered) {
    return (
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '80px 20px', textAlign: 'center' }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>Your cart is empty</h1>
        <button onClick={() => navigate('/')} style={{ background: '#F8C200', color: '#000', border: 'none', borderRadius: 12, padding: '13px 28px', fontWeight: 800, fontSize: 15, cursor: 'pointer', marginTop: 16 }}>Shop Now</button>
      </div>
    );
  }

  if (ordered) {
    const orderId = orderCode;
    return (
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '80px 20px', textAlign: 'center' }}>

        <h1 style={{ fontSize: 32, fontWeight: 900, marginBottom: 10 }}>Order Placed!</h1>
        <p style={{ fontSize: 16, color: '#888', marginBottom: 6 }}>Your groceries are on their way.</p>
        <p style={{ fontSize: 14, color: '#F8C200', fontWeight: 700, marginBottom: 32 }}>Estimated delivery: 10 minutes</p>
        <div style={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 16, padding: '20px', maxWidth: 440, margin: '0 auto 32px', fontSize: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, color: '#aaa' }}><span>Order ID</span><span style={{ color: '#fff', fontWeight: 600 }}>{orderId}</span></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, color: '#aaa' }}><span>Amount Paid</span><span style={{ color: '#22c55e', fontWeight: 700 }}>₹{total}</span></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, color: '#aaa' }}><span>Method</span><span style={{ color: '#fff', fontWeight: 600, textTransform: 'uppercase' }}>{open}</span></div>
          <div style={{ borderTop: '1px solid #2a2a2a', marginTop: 12, paddingTop: 12, textAlign: 'left' }}>
            <div style={{ color: '#888', fontSize: 12, marginBottom: 4, fontWeight: 700, textTransform: 'uppercase' }}>Delivering to</div>
            <div style={{ color: '#F8C200', fontWeight: 600, lineHeight: 1.4 }}>
              {selectedAddress ? `${selectedAddress.type}: ${selectedAddress.address}` : 'Current Location'}
            </div>
          </div>
        </div>
        <button onClick={() => navigate('/')} style={{ background: '#F8C200', color: '#000', border: 'none', borderRadius: 12, padding: '14px 36px', fontWeight: 800, fontSize: 16, cursor: 'pointer' }}>Continue Shopping</button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 20px 80px' }} className="fade-up">
      <h1 style={{ fontSize: 26, fontWeight: 900, marginBottom: 28 }}>Select Payment Method</h1>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 24, alignItems: 'start' }}>

        {/* ── LEFT PANEL ── */}
        <div style={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 16, padding: '0 24px' }}>
          
          {/* CUSTOMER DETAILS */}
          <Section id="customer" open={open === 'customer'} onToggle={toggle} title="Customer Details">
            <div style={{ background: '#111', border: '1.5px solid #2a2a2a', borderRadius: 12, padding: '18px' }}>
              <input 
                style={inp} 
                placeholder="Full Name" 
                value={customerName} 
                onChange={e => setCustomerName(e.target.value)}
                onFocus={e => e.target.style.borderColor = '#F8C200'}
                onBlur={e => e.target.style.borderColor = '#2a2a2a'}
              />
              <div style={{ marginTop: 8, fontSize: 12, color: '#666' }}>Enter your name for delivery and order tracking</div>
            </div>
          </Section>

          {/* WALLETS */}
          <Section id="wallets" open={open === 'wallets'} onToggle={toggle} title="Wallets">
            {['mobikwik', 'paytm', 'phonepe', 'amazon'].map(w => (
              <Radio key={w} checked={wallet === w} onChange={() => { setWallet(w); setPayMethod('wallets'); }}
                logo={w === 'mobikwik' ? '' : w === 'paytm' ? '' : w === 'phonepe' ? '' : ''}
                label={w === 'mobikwik' ? 'MobiKwik' : w === 'paytm' ? 'Paytm Wallet' : w === 'phonepe' ? 'PhonePe' : 'Amazon Pay'}
                sub="Link your wallet to pay instantly" />
            ))}
          </Section>

          {/* CARD */}
          <Section id="card" open={open === 'card'} onToggle={toggle} title="Add Credit or Debit Cards">
            <div style={{ background: '#111', border: '1.5px solid #2a2a2a', borderRadius: 12, padding: '20px' }}>
              <div style={{ display: 'flex', gap: 8, marginBottom: 16, fontSize: 14, color: '#888' }}>Secure Card Payment</div>
              <div style={{ display: 'grid', gap: 12 }}>
                <input style={inp} placeholder="Name on Card" value={card.name}
                  onChange={e => setCard({ ...card, name: e.target.value })}
                  onFocus={e => e.target.style.borderColor = '#F8C200'}
                  onBlur={e => e.target.style.borderColor = '#2a2a2a'} />
                <input style={inp} placeholder="Card Number" value={card.number}
                  onChange={e => setCard({ ...card, number: formatCard(e.target.value) })}
                  onFocus={e => e.target.style.borderColor = '#F8C200'}
                  onBlur={e => e.target.style.borderColor = '#2a2a2a'} maxLength={19} />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <input style={inp} placeholder="Expiry (MM/YY)" value={card.expiry}
                    onChange={e => setCard({ ...card, expiry: formatExpiry(e.target.value) })}
                    onFocus={e => e.target.style.borderColor = '#F8C200'}
                    onBlur={e => e.target.style.borderColor = '#2a2a2a'} maxLength={5} />
                  <input style={{ ...inp, letterSpacing: 4 }} placeholder="CVV" value={card.cvv} type="password"
                    onChange={e => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                    onFocus={e => e.target.style.borderColor = '#F8C200'}
                    onBlur={e => e.target.style.borderColor = '#2a2a2a'} />
                </div>
                <input style={inp} placeholder="Nickname for card (Optional)" value={card.nick}
                  onChange={e => setCard({ ...card, nick: e.target.value })}
                  onFocus={e => e.target.style.borderColor = '#F8C200'}
                  onBlur={e => e.target.style.borderColor = '#2a2a2a'} />
                <button type="button" onClick={() => setPayMethod('card')}
                  style={{ width: '100%', padding: '13px', background: '#2a7c3f', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 15, cursor: 'pointer' }}>
                  Use This Card →
                </button>
              </div>
              <div style={{ marginTop: 12, fontSize: 12, color: '#555' }}>We accept Visa, Mastercard, RuPay, Amex & more</div>
            </div>
          </Section>

          {/* NETBANKING */}
          <Section id="netbanking" open={open === 'netbanking'} onToggle={toggle} title="Netbanking">
            <select value={bank} onChange={e => { setBank(e.target.value); setPayMethod('netbanking'); }}
              style={{ ...inp, appearance: 'none', cursor: 'pointer' }}>
              <option value="">-- Select Your Bank --</option>
              {BANKS.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
            {bank && (
              <div style={{ marginTop: 10, background: '#0f2a1a', border: '1px solid #22c55e33', borderRadius: 10, padding: '10px 14px', fontSize: 13, color: '#22c55e' }}>
                You will be redirected to {bank} secure portal
              </div>
            )}
          </Section>

          {/* UPI */}
          <Section id="upi" open={open === 'upi'} onToggle={toggle} title="UPI">
            <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
              {['id', 'qr'].map(t => (
                <button key={t} type="button" onClick={() => setUpiSub(t)}
                  style={{ flex: 1, padding: '10px', border: `1.5px solid ${upiSub === t ? '#F8C200' : '#2a2a2a'}`, background: upiSub === t ? 'rgba(248,194,0,0.08)' : '#111', color: upiSub === t ? '#F8C200' : '#888', borderRadius: 10, fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>
                  {t === 'id' ? ' UPI ID' : ' QR Code'}
                </button>
              ))}
            </div>
            {upiSub === 'id' ? (
              <div style={{ display: 'grid', gap: 12 }}>
                <div style={{ display: 'flex', gap: 10, marginBottom: 4 }}>
                  {[{ id: 'gpay', logo: '🟢', name: 'GPay' }, { id: 'phonepe', logo: '🟣', name: 'PhonePe' }, { id: 'paytm', logo: '🔵', name: 'Paytm' }].map(a => (
                    <button key={a.id} type="button" onClick={() => setUpiApp(a.id)}
                      style={{ flex: 1, padding: '10px 6px', border: `1.5px solid ${upiApp === a.id ? '#F8C200' : '#2a2a2a'}`, background: upiApp === a.id ? 'rgba(248,194,0,0.06)' : '#111', borderRadius: 10, cursor: 'pointer', fontSize: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                      {a.logo}<span style={{ fontSize: 11, color: upiApp === a.id ? '#F8C200' : '#888', fontWeight: 600 }}>{a.name}</span>
                    </button>
                  ))}
                </div>
                <input style={inp} placeholder="Enter UPI ID (e.g. name@upi)" value={upiId}
                  onChange={e => { setUpiId(e.target.value); setPayMethod('upi'); }}
                  onFocus={e => e.target.style.borderColor = '#F8C200'}
                  onBlur={e => e.target.style.borderColor = '#2a2a2a'} />
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '20px', background: '#111', borderRadius: 12, border: '1.5px solid #2a2a2a' }}>
                <div style={{ width: 150, height: 150, background: '#000', borderRadius: 12, margin: '0 auto 16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: '#444', border: '2px solid #2a2a2a' }}>
                  <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8].map(r => [0, 1, 2, 3, 4, 5, 6, 7, 8].map(c => (
                      Math.random() > 0.5 ? <rect key={`${r}-${c}`} x={c * 13 + 2} y={r * 13 + 2} width="11" height="11" fill="#F8C200" rx="1" /> : null
                    )))}
                    <rect x="2" y="2" width="35" height="35" fill="none" stroke="#F8C200" strokeWidth="3" rx="3" />
                    <rect x="83" y="2" width="35" height="35" fill="none" stroke="#F8C200" strokeWidth="3" rx="3" />
                    <rect x="2" y="83" width="35" height="35" fill="none" stroke="#F8C200" strokeWidth="3" rx="3" />
                    <rect x="12" y="12" width="15" height="15" fill="#F8C200" rx="1" />
                    <rect x="93" y="12" width="15" height="15" fill="#F8C200" rx="1" />
                    <rect x="12" y="93" width="15" height="15" fill="#F8C200" rx="1" />
                  </svg>
                </div>
                <button type="button" onClick={() => setPayMethod('upi')}
                  style={{ background: '#ef4444', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 24px', fontWeight: 700, cursor: 'pointer', fontSize: 14 }}>
                  Generate QR
                </button>
                <div style={{ fontSize: 12, color: '#555', marginTop: 10 }}>Scan with any UPI app to pay ₹{total}</div>
              </div>
            )}
          </Section>

          {/* COD */}
          <Section id="cod" open={open === 'cod'} onToggle={toggle} title="Cash on Delivery"
            disabled={!codAllowed} disabledMsg={`Cash on delivery is not applicable on orders with item total less than ₹100`}>
            <div style={{ background: '#111', border: '1.5px solid #2a2a2a', borderRadius: 12, padding: '18px' }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 14 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>Pay ₹{total} at the door</div>
                  <div style={{ fontSize: 13, color: '#888' }}>Keep exact change ready. Our delivery partner will collect cash on arrival.</div>
                </div>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 13, color: '#aaa' }}>
                <input type="checkbox" checked={codConfirm} onChange={e => { setCodConfirm(e.target.checked); if (e.target.checked) setPayMethod('cod'); }}
                  style={{ width: 16, height: 16, accentColor: '#F8C200', cursor: 'pointer' }} />
                I confirm I'll pay ₹{total} cash on delivery
              </label>
            </div>
          </Section>



        </div>

        {/* ── RIGHT PANEL ── */}
        <div style={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 16, padding: '24px', position: 'sticky', top: 88 }}>
          <div style={{ fontSize: 13, color: '#888', marginBottom: 4 }}>Delivery Address</div>
          <div style={{ fontSize: 13, color: '#F8C200', marginBottom: 18, fontWeight: 600, lineHeight: 1.4 }}>
            {selectedAddress ? `${selectedAddress.type}: ${selectedAddress.address}` : 'Current Location'}
          </div>

          <div style={{ borderBottom: '1px solid #2a2a2a', marginBottom: 16, paddingBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, fontWeight: 700, marginBottom: 12 }}>
              <span>My Cart</span><span style={{ color: '#888', fontWeight: 400 }}>{items.length} item{items.length !== 1 ? 's' : ''}</span>
            </div>
            {items.map(item => (
              <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <span style={{ background: '#111', borderRadius: 8, width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: '#888', flexShrink: 0 }}>{item.quantity}</span>
                <img src={item.image} alt={item.name} style={{ width: 38, height: 38, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }} />
                <div style={{ flex: 1, fontSize: 12 }}>
                  <div style={{ fontWeight: 600, color: '#fff' }}>{item.name}</div>
                  <div style={{ color: '#888' }}>{item.weight}</div>
                </div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>₹{item.price * item.quantity}</div>
              </div>
            ))}
          </div>

          <div style={{ fontSize: 13, marginBottom: 8, display: 'flex', justifyContent: 'space-between', color: '#aaa' }}>
            <span>Subtotal</span><span>₹{subtotal}</span>
          </div>
          {totalSavings > 0 && (
            <div style={{ fontSize: 13, marginBottom: 8, display: 'flex', justifyContent: 'space-between', color: '#22c55e' }}>
              <span>Discount</span><span>−₹{totalSavings}</span>
            </div>
          )}
          <div style={{ fontSize: 13, marginBottom: 16, display: 'flex', justifyContent: 'space-between', color: '#aaa' }}>
            <span>Delivery</span><span style={delivery === 0 ? { color: '#22c55e' } : {}}>{delivery === 0 ? 'FREE' : `₹${delivery}`}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 17, fontWeight: 900, borderTop: '1px solid #2a2a2a', paddingTop: 14, marginBottom: 18 }}>
            <span>Total</span><span>₹{total}</span>
          </div>

          {!codAllowed && (
            <div style={{ background: '#1a0a0a', border: '1px solid #ef444433', borderRadius: 10, padding: '10px 12px', fontSize: 12, color: '#f87171', marginBottom: 14, textAlign: 'center' }}>
              Add ₹{100 - subtotal} more to unlock Cash on Delivery
            </div>
          )}

          <button type="button" onClick={handlePay}
            disabled={placing}
            style={{ width: '100%', padding: '15px', background: placing ? '#555' : '#F8C200', color: placing ? '#ccc' : '#000', border: 'none', borderRadius: 12, fontWeight: 800, fontSize: 16, cursor: placing ? 'not-allowed' : 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
            onMouseEnter={e => { if (!placing) e.currentTarget.style.background = '#d4a600'; }}
            onMouseLeave={e => { if (!placing) e.currentTarget.style.background = '#F8C200'; }}>
            {placing ? ' Processing...' : `Pay Now · ₹${total}`}
          </button>
          <div style={{ marginTop: 12, fontSize: 12, color: '#444', textAlign: 'center' }}> 100% Secure Payments</div>
        </div>

      </div>
    </div>
  );
}
