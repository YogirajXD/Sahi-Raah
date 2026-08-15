// components/MapView.jsx — Full India district GeoJSON choropleth heatmap
import { useEffect, useRef, useState, useCallback } from 'react';
import { MapContainer, TileLayer, GeoJSON, useMap, ZoomControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

/* ── Safety-Oriented Calibrated Color Scale ──────────────────── */
function scoreToColor(score) {
  if (score === null || score === undefined) return '#cbd5e1'; // No data — clean neutral slate
  if (score >= 75) return '#059669'; // Emerald Safe (Low Risk)
  if (score >= 60) return '#0d9488'; // Teal (Good Safety)
  if (score >= 45) return '#d97706'; // Safety Amber (Moderate)
  if (score >= 30) return '#ea580c'; // Warm Orange (Caution)
  if (score >= 18) return '#dc2626'; // Safety Red (High Risk)
  return '#991b1b'; // Deep Crimson (Severe Risk)
}

function scoreToBorderColor(score) {
  if (score === null || score === undefined) return '#94a3b8';
  if (score >= 60) return '#047857';
  if (score >= 45) return '#b45309';
  if (score >= 30) return '#c2410c';
  return '#7f1d1d';
}

/* ── Build a lookup: district_name_lowercase → district DB row ── */
function buildLookup(districts) {
  const map = {};
  for (const d of districts) {
    map[d.name.toLowerCase().trim()] = d;
    // Add variations (e.g. without spaces or split parts)
    const words = d.name.toLowerCase().trim().split(' ');
    if (words.length > 1) {
      map[words[words.length - 1]] = d;
      map[words[0]] = d;
    }
  }
  return map;
}

function matchDistrict(geoName, stateName, lookup) {
  const key = geoName?.toLowerCase()?.trim();
  if (!key) return null;
  if (lookup[key]) return lookup[key];
  for (const [dbKey, d] of Object.entries(lookup)) {
    if (key.includes(dbKey) || dbKey.includes(key)) return d;
  }
  return null;
}

/* ── FlyTo helper ───────────────────────────────────────────── */
function FlyTo({ target }) {
  const map = useMap();
  useEffect(() => {
    if (!target) return;
    if (target.boundingBox) {
      const [s, n, w, e] = target.boundingBox;
      map.fitBounds([[s, w], [n, e]], { padding: [60, 60], maxZoom: 10 });
    } else {
      map.flyTo([target.lat, target.lon], 9, { duration: 1.5 });
    }
  }, [target, map]);
  return null;
}

/* ── GeoJSON Choropleth Layer ───────────────────────────────── */
function ChoroplethLayer({ geoData, lookup, onSelectDistrict, selectedId }) {
  const layerRef = useRef(null);

  const style = useCallback((feature) => {
    const geo = feature.properties;
    const d = matchDistrict(geo.district, geo.state, lookup);
    const score = d?.composite_score ?? null;
    const color = scoreToColor(score);
    const isSelected = d && selectedId === d.id;

    return {
      fillColor: color,
      fillOpacity: isSelected ? 0.95 : score === null ? 0.45 : 0.76,
      color: isSelected ? '#ffffff' : scoreToBorderColor(score),
      weight: isSelected ? 2.5 : 0.75,
      opacity: 1,
    };
  }, [lookup, selectedId]);

  const onEachFeature = useCallback((feature, layer) => {
    const geo = feature.properties;
    const d = matchDistrict(geo.district, geo.state, lookup);

    const score = d?.composite_score;
    const scoreStr = score !== undefined && score !== null
      ? `${score.toFixed(0)}/100`
      : 'No data';

    const scoreColor = scoreToColor(score);

    layer.bindTooltip(
      `<div style="font-family:'Plus Jakarta Sans',sans-serif; min-width:130px;">
        <strong style="font-size:13.5px; color:#ffffff; display:block; margin-bottom:2px;">${geo.district}</strong>
        <span style="color:#94a3b8; font-size:11px; display:block; margin-bottom:4px;">📍 ${geo.state}</span>
        <div style="display:flex; align-items:center; gap:6px;">
          <span style="display:inline-block; width:8px; height:8px; border-radius:50%; background:${scoreColor};"></span>
          <span style="color:${scoreColor}; font-weight:800; font-size:12.5px;">Score: ${scoreStr}</span>
        </div>
       </div>`,
      { sticky: true, className: 'map-district-tooltip' }
    );

    layer.on({
      mouseover(e) {
        const l = e.target;
        l.setStyle({
          weight: 2.2,
          fillOpacity: 0.95,
          color: '#ffffff',
        });
        l.bringToFront();
      },
      mouseout(e) {
        layerRef.current?.resetStyle(e.target);
      },
      click() {
        if (d) onSelectDistrict(d);
      },
    });
  }, [lookup, onSelectDistrict]);

  return (
    <GeoJSON
      ref={layerRef}
      key={Object.values(lookup).map(d => d.composite_score?.toFixed(1)).join(',')}
      data={geoData}
      style={style}
      onEachFeature={onEachFeature}
    />
  );
}

/* ── Main MapView ───────────────────────────────────────────── */
export default function MapView({ districts, flyTarget, onSelectDistrict, selectedDistrict }) {
  const [geoData, setGeoData] = useState(null);
  const [geoLoading, setGeoLoading] = useState(true);
  const [geoError, setGeoError] = useState(null);

  const lookup = buildLookup(districts);

  useEffect(() => {
    fetch('/india_districts_simple.geojson')
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then(data => { setGeoData(data); setGeoLoading(false); })
      .catch(err => { setGeoError(err.message); setGeoLoading(false); });
  }, []);

  const avgScore = districts.length
    ? (districts.reduce((a, d) => a + d.composite_score, 0) / districts.length).toFixed(1)
    : '—';

  return (
    <div className="map-area" style={{ position: 'relative', width: '100%', height: '100%' }}>
      {geoLoading && (
        <div className="loading-overlay" style={{ background: 'var(--bg-base)', zIndex: 1000 }}>
          <div className="spinner" />
          <div className="loading-text">Loading India Safety Map…</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>
            594 district safety boundaries
          </div>
        </div>
      )}

      {geoError && (
        <div className="loading-overlay">
          <div style={{ fontSize: 32 }}>🗺️</div>
          <div style={{ color: 'var(--score-risky)', fontSize: 15, fontWeight: 800 }}>Failed to load map</div>
          <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>{geoError}</div>
        </div>
      )}

      <MapContainer
        center={[22.5, 82.5]}
        zoom={5}
        minZoom={4}
        maxZoom={13}
        style={{ width: '100%', height: '100%' }}
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ZoomControl position="bottomright" />
        <FlyTo target={flyTarget} />
        {geoData && districts.length > 0 && (
          <ChoroplethLayer
            geoData={geoData}
            lookup={lookup}
            onSelectDistrict={onSelectDistrict}
            selectedId={selectedDistrict?.id}
          />
        )}
      </MapContainer>

      {/* ── Top Status Badge ── */}
      <div style={{
        position: 'absolute',
        top: 14,
        left: 14,
        zIndex: 500,
        background: 'rgba(15, 23, 42, 0.88)',
        backdropFilter: 'blur(10px)',
        border: '1.5px solid rgba(255, 255, 255, 0.15)',
        borderRadius: 'var(--radius-pill)',
        padding: '8px 18px',
        boxShadow: 'var(--clay-shadow-navy)',
        display: 'flex',
        gap: 14,
        alignItems: 'center',
        fontSize: 12,
        fontWeight: 700,
        color: '#e2e8f0',
      }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          🗺️ <strong style={{ color: '#ffffff' }}>594</strong> Districts
        </span>
        <span style={{ width: 1, height: 14, background: 'rgba(255,255,255,0.2)' }} />
        <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          🛡️ <strong style={{ color: '#38bdf8' }}>{districts.length}</strong> Scored
        </span>
        <span style={{ width: 1, height: 14, background: 'rgba(255,255,255,0.2)' }} />
        <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          📊 Avg: <strong style={{ color: '#34d399' }}>{avgScore}</strong>
        </span>
      </div>

      {/* ── Safety Legend ── */}
      <div style={{
        position: 'absolute',
        bottom: 40,
        left: 14,
        zIndex: 500,
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(12px)',
        border: '2px solid rgba(255, 255, 255, 0.8)',
        borderRadius: 'var(--radius-lg)',
        padding: '12px 16px',
        minWidth: 230,
        boxShadow: 'var(--clay-shadow-md)',
      }}>
        <div style={{ 
          fontSize: 9.5, 
          textTransform: 'uppercase', 
          letterSpacing: '0.08em', 
          color: 'var(--text-secondary)', 
          marginBottom: 8, 
          fontWeight: 800,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span>🛡️ Safety Rating Scale</span>
          <span style={{ fontSize: 9, color: 'var(--text-muted)' }}>0 - 100</span>
        </div>
        <div className="legend-bar" />
        <div className="legend-labels" style={{ marginTop: 4, marginBottom: 8 }}>
          <span style={{ color: 'var(--score-risky)', fontWeight: 800 }}>Higher Risk</span>
          <span style={{ color: 'var(--score-safe)', fontWeight: 800 }}>Lower Risk</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px 8px' }}>
          {[
            { color: '#059669', label: '≥75 (Safe)' },
            { color: '#0d9488', label: '60–74 (Good)' },
            { color: '#d97706', label: '45–59 (Moderate)' },
            { color: '#ea580c', label: '30–44 (Caution)' },
            { color: '#dc2626', label: '<30 (High Risk)' },
            { color: '#cbd5e1', label: 'No Data' },
          ].map(({ color, label }) => (
            <span key={label} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10.5, color: 'var(--text-secondary)', fontWeight: 700 }}>
              <span style={{ width: 10, height: 10, borderRadius: 2.5, background: color, display: 'inline-block', border: '1px solid rgba(0,0,0,0.1)' }} />
              {label}
            </span>
          ))}
        </div>
      </div>

      {/* ── Instruction Hint ── */}
      <div style={{
        position: 'absolute',
        bottom: 40,
        right: 60,
        zIndex: 500,
        background: 'rgba(15, 23, 42, 0.85)',
        backdropFilter: 'blur(8px)',
        border: '1.5px solid rgba(255,255,255,0.15)',
        borderRadius: 'var(--radius-pill)',
        padding: '6px 14px',
        boxShadow: 'var(--clay-shadow-navy)',
        fontSize: 11,
        fontWeight: 700,
        color: '#f1f5f9',
      }}>
        👆 Click any district for safety report
      </div>
    </div>
  );
}
