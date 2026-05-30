import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '../services/firebase';
import SearchBar from './SearchBar';
import LocationModal from './LocationModal';
import CartSidebar from './CartSidebar';
import useCartStore from '../store/cartStore';

const S = {
  nav: {
    position: 'fixed',
    top: 0, left: 0, right: 0,
    height: 70,
    background: 'rgba(15,15,15,0.95)',
    backdropFilter: 'blur(16px)',
    borderBottom: '1px solid #1e1e1e',
    zIndex: 999,
    display: 'flex',
    alignItems: 'center',
  },
  inner: {
    maxWidth: 1280, margin: '0 auto', padding: '0 20px',
    width: '100%', display: 'flex', alignItems: 'center', gap: 20,
  },
  logo: { display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none', flexShrink: 0 },
  logoIcon: {
    width: 34, height: 34,
    background: 'url(https://cdn.grofers.com/assets/blinkit/blinkit_logo_header.png) center/contain no-repeat',
    borderRadius: 10,
    display: 'flex', alignItems: 'center', justifyContent: 'center'
  },
  logoText: { fontSize: 20, fontWeight: 800, color: '#fff', letterSpacing: '-0.5px' },
  locationBox: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
    cursor: 'pointer',
    padding: '4px 12px',
    borderRadius: 10,
    transition: 'background 0.2s',
    minWidth: 150,
    maxWidth: 240,
  },
  locTitle: { fontSize: 13, fontWeight: 900, color: '#fff' },
  locSub: { fontSize: 11, color: '#888', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  right: { display: 'flex', alignItems: 'center', gap: 12, marginLeft: 'auto' },
  cartBtn: { position: 'relative', display: 'flex', alignItems: 'center', gap: 8, background: '#22c55e', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 20px', fontWeight: 800, fontSize: 14, cursor: 'pointer', textDecoration: 'none', transition: 'all 0.2s', flexShrink: 0 },
  badge: { position: 'absolute', top: -7, right: -7, background: '#ef4444', color: '#fff', borderRadius: '50%', width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700 },
  accountBtn: { background: 'transparent', color: '#fff', border: 'none', borderRadius: 10, padding: '8px 12px', fontWeight: 600, fontSize: 15, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, transition: 'all 0.2s', position: 'relative' },
  loginBtn: { background: '#22c55e', color: '#fff', border: 'none', borderRadius: 10, padding: '8px 18px', fontWeight: 700, fontSize: 14, cursor: 'pointer', transition: 'all 0.2s', letterSpacing: '0.3px' },
  dropdown: {
    position: 'absolute', top: '100%', right: 0, width: 280,
    background: '#fff', borderRadius: 12, marginTop: 12,
    boxShadow: '0 10px 40px rgba(0,0,0,0.5)', overflow: 'hidden',
    animation: 'fadeUp 0.2s ease', zIndex: 1000,
  },
  dropItem: { padding: '12px 20px', fontSize: 13, color: '#333', cursor: 'pointer', transition: 'background 0.2s', display: 'flex', alignItems: 'center', gap: 12 },
};

export default function Navbar() {
  const navigate = useNavigate();
  const { isCartOpen, setCartOpen, items } = useCartStore();
  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const [scrolled, setScrolled] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const accountRef = useRef();

  // Track Firebase auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setIsAccountOpen(false);
      navigate('/');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const [location, setLocation] = useState({
    title: 'Delivery in 8 minutes',
    address: 'Kolkata Police Abasan, HC Bloc...'
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    const handleClickOutside = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) setIsAccountOpen(false);
    };
    window.addEventListener('scroll', onScroll);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSelectLocation = (title, address) => {
    setLocation({ title: `Delivery to ${title}`, address });
    setIsModalOpen(false);
  };

  return (
    <>
      <nav style={{ ...S.nav, boxShadow: scrolled ? '0 4px 24px rgba(0,0,0,0.5)' : 'none' }}>
        <div style={S.inner}>
          <Link to="/" style={S.logo}>
            <div style={S.logoIcon}></div>
            <span style={S.logoText}>blink<span style={{ color: '#F8C200' }}>it</span></span>
          </Link>

          <div
            style={S.locationBox}
            onClick={() => setIsModalOpen(true)}
            onMouseEnter={e => e.currentTarget.style.background = '#1a1a1a'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <div style={S.locTitle}>{location.title}</div>
            <div style={S.locSub}>{location.address} ▾</div>
          </div>

          <SearchBar />

          <div style={S.right}>
            <div style={{ position: 'relative' }} ref={accountRef}>
              {currentUser ? (
                // ── Logged-in: show Account dropdown ──────────────────────
                <>
                  <button
                    style={S.accountBtn}
                    onClick={() => setIsAccountOpen(!isAccountOpen)}
                  >
                    {currentUser.photoURL ? (
                      <img
                        src={currentUser.photoURL}
                        alt=""
                        style={{ width: 24, height: 24, borderRadius: '50%', objectFit: 'cover' }}
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <span>👤</span>
                    )}
                    <span>{currentUser.displayName?.split(' ')[0] || 'Account'}</span>
                    <span style={{ fontSize: 10 }}>▼</span>
                  </button>

                  {isAccountOpen && (
                    <div style={S.dropdown}>
                      <div style={{ padding: '20px', borderBottom: '1px solid #f0f0f0' }}>
                        <div style={{ fontWeight: 800, color: '#000', fontSize: 16 }}>
                          {currentUser.displayName || 'My Account'}
                        </div>
                        <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>
                          {currentUser.phoneNumber || currentUser.email || ''}
                        </div>
                      </div>
                      <div style={{ padding: '8px 0' }}>
                        {[
                          { label: 'My Orders', path: '/account/orders' },
                          { label: 'Saved Addresses', path: '/dashboard', state: { activeTab: 'addresses' } },
                          { label: 'Account Privacy', path: '/account/privacy' }
                        ].map(item => (
                          <div
                            key={item.label}
                            style={S.dropItem}
                            onMouseEnter={e => e.currentTarget.style.background = '#f9f9f9'}
                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                            onClick={() => {
                              setIsAccountOpen(false);
                              if (item.path !== '#') navigate(item.path, { state: item.state });
                            }}
                          >
                            {item.label}
                          </div>
                        ))}
                        <div
                          style={{ ...S.dropItem, color: '#ef4444' }}
                          onMouseEnter={e => e.currentTarget.style.background = '#fff5f5'}
                          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                          onClick={handleLogout}
                        >
                          Log Out
                        </div>
                      </div>
                      <div style={{ padding: '16px', background: '#f9f9f9', display: 'flex', gap: 12, alignItems: 'center' }}>
                        <div style={{ width: 60, height: 60, background: '#fff', border: '1px solid #eee', padding: 4 }}>
                          <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=Blinkit" alt="" style={{ width: '100%' }} />
                        </div>
                        <div style={{ fontSize: 11, color: '#666', lineHeight: 1.4 }}>
                          <b style={{ color: '#000' }}>Simple way to get groceries</b> at your doorstep
                        </div>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                // ── Logged-out: show Login button ─────────────────────────
                <button
                  style={S.loginBtn}
                  onClick={() => navigate('/login')}
                  onMouseEnter={e => e.currentTarget.style.background = '#16a34a'}
                  onMouseLeave={e => e.currentTarget.style.background = '#22c55e'}
                >
                  Login
                </button>
              )}
            </div>

            <button style={S.cartBtn} onClick={() => setCartOpen(true)}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>{items.length > 0 ? `${totalItems} items` : 'My Cart'}</span>
              </div>
              {totalItems > 0 && <span style={S.badge}>{totalItems}</span>}
            </button>
          </div>
        </div>
      </nav>

      <LocationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSelect={handleSelectLocation}
      />

      <CartSidebar />
    </>
  );
}