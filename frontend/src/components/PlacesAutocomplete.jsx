import { useState, useEffect, useRef } from 'react';

/**
 * PlacesAutocomplete
 * Props:
 *   value        – controlled string value
 *   onChange     – called with the raw typed string
 *   onSelect     – called with { title, address, fullText } when user picks a suggestion
 *   placeholder  – input placeholder
 */
export default function PlacesAutocomplete({ value, onChange, onSelect, placeholder = 'Search address...' }) {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading]         = useState(false);
  const [open, setOpen]               = useState(false);
  const [focused, setFocused]         = useState(false);
  const debounceRef                   = useRef(null);
  const wrapRef                       = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!value || value.length < 3) {
      setSuggestions([]);
      setOpen(false);
      setLoading(false);
      return;
    }
    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const res  = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(value)}&addressdetails=1&limit=6&countrycodes=in`
        );
        const data = await res.json();
        const mapped = data.map((item) => ({
          id:       item.place_id,
          title:    item.display_name.split(',')[0].trim(),
          address:  item.display_name.split(',').slice(1).join(',').trim(),
          fullText: item.display_name,
        }));
        setSuggestions(mapped);
        setOpen(mapped.length > 0);
      } catch {
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 400);
    return () => clearTimeout(debounceRef.current);
  }, [value]);

  const handlePick = (item) => {
    onSelect(item);
    setSuggestions([]);
    setOpen(false);
  };

  return (
    <div ref={wrapRef} style={{ position: 'relative', width: '100%' }}>
      {/* Input */}
      <div style={{
        display: 'flex', alignItems: 'center',
        background: '#1a1a1a', borderRadius: 10,
        border: focused ? '1.5px solid #22c55e' : '1px solid #333',
        transition: 'border-color 0.2s', overflow: 'hidden',
      }}>
        <span style={{ padding: '0 12px', fontSize: 16, flexShrink: 0 }}>🔍</span>
        <input
          type="text"
          value={value}
          onChange={e => { onChange(e.target.value); }}
          onFocus={() => { setFocused(true); if (suggestions.length) setOpen(true); }}
          onBlur={() => setFocused(false)}
          placeholder={placeholder}
          autoComplete="off"
          style={{
            flex: 1, padding: '12px 12px 12px 0',
            background: 'transparent', border: 'none',
            color: '#fff', fontSize: 13, outline: 'none',
          }}
        />
        {loading && (
          <span style={{ padding: '0 12px', fontSize: 12, color: '#888', flexShrink: 0 }}>
            Searching…
          </span>
        )}
        {value && !loading && (
          <button
            onMouseDown={e => { e.preventDefault(); onChange(''); setSuggestions([]); setOpen(false); }}
            style={{ background: 'none', border: 'none', color: '#555', cursor: 'pointer', padding: '0 12px', fontSize: 18 }}
          >×</button>
        )}
      </div>

      {/* Dropdown */}
      {open && suggestions.length > 0 && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0,
          background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 12,
          boxShadow: '0 8px 32px rgba(0,0,0,0.6)', zIndex: 9999,
          maxHeight: 320, overflowY: 'auto', scrollbarWidth: 'none',
        }}>
          <div style={{ padding: '8px 14px 6px', fontSize: 10, color: '#555', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
            📍 Suggestions
          </div>
          {suggestions.map((item, idx) => (
            <div
              key={item.id}
              onMouseDown={e => { e.preventDefault(); handlePick(item); }}
              style={{
                display: 'flex', alignItems: 'flex-start', gap: 12,
                padding: '12px 14px',
                borderTop: idx === 0 ? '1px solid #222' : '1px solid #222',
                cursor: 'pointer', transition: 'background 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#242424'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              {/* Map pin */}
              <div style={{
                width: 32, height: 32, borderRadius: '50%',
                background: '#0f2d1a', border: '1px solid #22c55e33',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2,
              }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#fff', marginBottom: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {item.title}
                </div>
                <div style={{ fontSize: 11, color: '#888', lineHeight: 1.5 }}>
                  {item.address}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* No results */}
      {open && suggestions.length === 0 && !loading && value.length >= 3 && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 6px)', left: 0, right: 0,
          background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 12,
          padding: '16px', textAlign: 'center', fontSize: 12, color: '#555', zIndex: 9999,
        }}>
          No locations found. Try a more specific search.
        </div>
      )}
    </div>
  );
}
