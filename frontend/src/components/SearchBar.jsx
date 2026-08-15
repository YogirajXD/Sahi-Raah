// components/SearchBar.jsx — Location search using Nominatim geocoding
import { useState, useRef, useEffect } from 'react';
import { useGeocode } from '../hooks/useGeocode';

export default function SearchBar({ onSelectLocation, placeholder = 'Search city or district…' }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const { results, loading, search, clearResults } = useGeocode();
  const inputRef = useRef(null);
  const wrapperRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    if (val.length >= 3) {
      search(val);
      setOpen(true);
    } else {
      clearResults();
      setOpen(false);
    }
  };

  const handleSelect = (result) => {
    setQuery(result.shortName || result.displayName.split(',')[0]);
    setOpen(false);
    clearResults();
    onSelectLocation?.(result);
  };

  return (
    <div className="search-wrapper" ref={wrapperRef}>
      <span className="search-icon">🔍</span>
      <input
        ref={inputRef}
        id="location-search"
        className="search-input"
        type="text"
        value={query}
        onChange={handleChange}
        placeholder={placeholder}
        autoComplete="off"
        onFocus={() => results.length > 0 && setOpen(true)}
      />
      {loading && (
        <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 12 }}>
          ⟳
        </span>
      )}
      {open && results.length > 0 && (
        <div className="search-results" role="listbox">
          {results.map(result => (
            <div
              key={result.id}
              className="search-result-item"
              role="option"
              onClick={() => handleSelect(result)}
            >
              <div className="place-name">📍 {result.shortName || result.displayName.split(',')[0]}</div>
              <div className="place-sub">{result.subName}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
