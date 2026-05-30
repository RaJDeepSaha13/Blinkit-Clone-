import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getProducts } from '../services/api';

const S = {
  wrap: {
    position: 'relative',
    flex: 1,
    maxWidth: 560,
  },
  input: {
    width: '100%',
    padding: '10px 16px 10px 42px',
    background: '#1a1a1a',
    border: '1.5px solid #2a2a2a',
    borderRadius: 10,
    color: '#fff',
    fontSize: 14,
    transition: 'border-color 0.2s',
  },
  icon: {
    position: 'absolute',
    left: 13,
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#888',
    pointerEvents: 'none',
    fontSize: 16,
  },
  dropdown: {
    position: 'absolute',
    top: 'calc(100% + 6px)',
    left: 0,
    right: 0,
    background: '#1a1a1a',
    border: '1px solid #2a2a2a',
    borderRadius: 12,
    overflow: 'hidden',
    boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
    zIndex: 1000,
    animation: 'slideDown 0.2s ease',
  },
  item: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '10px 16px',
    cursor: 'pointer',
    transition: 'background 0.15s',
    fontSize: 14,
  },
  itemImg: {
    width: 36,
    height: 36,
    borderRadius: 6,
    objectFit: 'cover',
    background: '#222',
    flexShrink: 0,
  },
  itemName: { fontWeight: 500, color: '#fff' },
  itemPrice: { color: '#F8C200', fontSize: 13, fontWeight: 600 },
  noResult: { padding: '16px', textAlign: 'center', color: '#888', fontSize: 14 },
};

export default function SearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();
  const timer = useRef(null);

  useEffect(() => {
    if (!query.trim()) { setResults([]); setOpen(false); return; }
    setLoading(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const data = await getProducts(null, query);
      setResults(data.slice(0, 6));
      setOpen(true);
      setLoading(false);
    }, 300);
    return () => clearTimeout(timer.current);
  }, [query]);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const go = (id) => {
    setOpen(false);
    setQuery('');
    navigate(`/product/${id}`);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && results.length > 0) go(results[0].id);
  };

  return (
    <div style={S.wrap} ref={ref}>
      <span style={S.icon}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
      </span>
      <input
        id="search-bar"
        style={{
          ...S.input,
          borderColor: open ? '#F8C200' : '#2a2a2a',
        }}
        type="text"
        placeholder="Search for groceries, snacks, beverages..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => results.length > 0 && setOpen(true)}
        onKeyDown={handleKey}
      />
      {open && (
        <div style={S.dropdown}>
          {loading ? (
            <div style={S.noResult}>Searching...</div>
          ) : results.length === 0 ? (
            <div style={S.noResult}>No products found for "{query}"</div>
          ) : (
            results.map((p) => (
              <div
                key={p.id}
                style={S.item}
                onClick={() => go(p.id)}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#222')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                <img src={p.image} alt={p.name} style={S.itemImg} />
                <div>
                  <div style={S.itemName}>{p.name}</div>
                  <div style={S.itemPrice}>₹{p.price} · {p.weight}</div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
