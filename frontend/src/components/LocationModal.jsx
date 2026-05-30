import { useState, useEffect } from 'react';
import { searchLocations, reverseGeocode } from '../services/api';

const S = {
  overlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(0,0,0,0.85)',
    backdropFilter: 'blur(8px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10000,
    animation: 'fadeUp 0.3s ease',
  },
  modal: {
    background: '#1a1a1a',
    borderRadius: 24,
    width: '100%',
    maxWidth: 550,
    padding: '32px',
    border: '1px solid #2a2a2a',
    boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
    position: 'relative',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: 800,
    color: '#fff',
  },
  close: {
    background: 'none',
    border: 'none',
    color: '#888',
    fontSize: 28,
    cursor: 'pointer',
    padding: '0 8px',
    lineHeight: 1,
  },
  inputGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  detectBtn: {
    background: '#16a34a',
    color: '#fff',
    border: 'none',
    borderRadius: 10,
    padding: '12px 20px',
    fontWeight: 700,
    fontSize: 14,
    cursor: 'pointer',
    transition: 'all 0.2s',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    whiteSpace: 'nowrap',
    opacity: 1,
  },
  or: {
    color: '#555',
    fontSize: 12,
    fontWeight: 800,
  },
  input: {
    flex: 1,
    padding: '12px 16px',
    background: '#111',
    border: '1.5px solid #2a2a2a',
    borderRadius: 10,
    color: '#fff',
    fontSize: 14,
    outline: 'none',
    transition: 'border-color 0.2s',
  },
  results: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    maxHeight: 380,
    overflowY: 'auto',
    margin: '0 -16px',
    padding: '0 16px',
  },
  resultItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 16,
    padding: '16px',
    borderRadius: 16,
    cursor: 'pointer',
    transition: 'all 0.2s',
    border: '1px solid transparent',
  },
  pinIcon: {
    width: 40,
    height: 40,
    borderRadius: '50%',
    background: '#111',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 20,
    flexShrink: 0,
    border: '1px solid #2a2a2a',
  },
  resultTitle: {
    fontSize: 15,
    fontWeight: 700,
    color: '#fff',
    marginBottom: 4,
  },
  resultSub: {
    fontSize: 13,
    color: '#888',
    lineHeight: 1.4,
  },
  loader: {
    textAlign: 'center',
    padding: '40px 0',
    color: '#F8C200',
    fontSize: 14,
    fontWeight: 600,
  }
};

export default function LocationModal({ isOpen, onClose, onSelect }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [detecting, setDetecting] = useState(false);

  // Search logic with 500ms debounce
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      const data = await searchLocations(query);
      setResults(data);
      setLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [query]);

  const handleDetect = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    setDetecting(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const location = await reverseGeocode(latitude, longitude);
        if (location) {
          onSelect(location.title, location.address);
        } else {
          alert('Could not find address for your coordinates.');
        }
        setDetecting(false);
      },
      (error) => {
        console.error('Geolocation error:', error);
        alert('Please allow location access to use this feature.');
        setDetecting(false);
      },
      { timeout: 10000 }
    );
  };

  if (!isOpen) return null;

  return (
    <div style={S.overlay} onClick={onClose}>
      <div style={S.modal} onClick={e => e.stopPropagation()}>
        <div style={S.header}>
          <h2 style={S.title}>Change Location</h2>
          <button style={S.close} onClick={onClose}>&times;</button>
        </div>

        <div style={S.inputGroup}>
          <button 
            style={{...S.detectBtn, opacity: detecting ? 0.7 : 1, cursor: detecting ? 'not-allowed' : 'pointer'}}
            onClick={handleDetect}
            disabled={detecting}
            onMouseEnter={e => !detecting && (e.currentTarget.style.background = '#15803d')}
            onMouseLeave={e => !detecting && (e.currentTarget.style.background = '#16a34a')}
          >
            {detecting ? 'Detecting...' : 'Detect my location'}
          </button>
          <span style={S.or}>OR</span>
          <input 
            style={S.input} 
            placeholder="search delivery location (e.g. Kolkata, London...)" 
            value={query}
            onChange={e => setQuery(e.target.value)}
            autoFocus
            onFocus={e => e.target.style.borderColor = '#F8C200'}
            onBlur={e => e.target.style.borderColor = '#2a2a2a'}
          />
        </div>

        <div style={S.results}>
          {loading ? (
            <div style={S.loader}>Searching real locations...</div>
          ) : results.length > 0 ? (
            results.map(loc => (
              <div 
                key={loc.id} 
                style={S.resultItem}
                onClick={() => onSelect(loc.title, loc.address)}
                onMouseEnter={e => {
                  e.currentTarget.style.background = '#222';
                  e.currentTarget.style.borderColor = '#333';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = 'transparent';
                }}
              >
                <div style={S.pinIcon}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#F8C200" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                </div>
                <div>
                  <div style={S.resultTitle}>{loc.title}</div>
                  <div style={S.resultSub}>{loc.address}</div>
                </div>
              </div>
            ))
          ) : query.trim() && !loading ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#555', fontSize: 14 }}>
              No real locations found for "{query}"
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#444', fontSize: 14 }}>
              Start typing to find real addresses...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
