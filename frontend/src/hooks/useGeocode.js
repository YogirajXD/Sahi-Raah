// hooks/useGeocode.js — Nominatim geocoding with 1 req/sec rate limiting
import { useState, useRef, useCallback } from 'react';

const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org/search';
const USER_AGENT = 'SafeRouteIndia/1.0 (educational-travel-safety-app)';

export function useGeocode() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const lastRequestRef = useRef(0);
  const debounceRef = useRef(null);

  const search = useCallback(async (query) => {
    if (!query || query.trim().length < 3) {
      setResults([]);
      return;
    }

    // Clear pending debounce
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(async () => {
      // Rate limit: 1 req/sec
      const now = Date.now();
      const elapsed = now - lastRequestRef.current;
      if (elapsed < 1000) {
        await new Promise(r => setTimeout(r, 1000 - elapsed));
      }

      try {
        setLoading(true);
        lastRequestRef.current = Date.now();

        const params = new URLSearchParams({
          q: query + ', India',
          format: 'json',
          limit: '5',
          countrycodes: 'in',
          addressdetails: '1',
        });

        const res = await fetch(`${NOMINATIM_BASE}?${params}`, {
          headers: { 'User-Agent': USER_AGENT },
        });
        const data = await res.json();

        const formatted = data.map(item => ({
          id: item.place_id,
          displayName: item.display_name,
          shortName: item.address?.city || item.address?.town || item.address?.village || item.address?.county || item.name,
          subName: [item.address?.state_district, item.address?.state].filter(Boolean).join(', '),
          lat: parseFloat(item.lat),
          lon: parseFloat(item.lon),
          boundingBox: item.boundingbox?.map(Number),
        }));

        setResults(formatted);
      } catch (err) {
        console.error('Geocoding error:', err);
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 400); // 400ms debounce
  }, []);

  const clearResults = useCallback(() => setResults([]), []);

  return { results, loading, search, clearResults };
}
