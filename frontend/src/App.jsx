// App.jsx — SafeRoute India main application (Safety-Oriented Claymorphic Edition)
import { useState, useCallback, useDeferredValue, useMemo } from 'react';
import MapView from './components/MapView';
import DistrictPanel from './components/DistrictPanel';
import WeightSliders from './components/WeightSliders';
import SearchBar from './components/SearchBar';
import TripPlanner from './components/TripPlanner';
import { useDistrictData } from './hooks/useDistrictData';
import './index.css';

const DEFAULT_WEIGHTS = { crime: 4, health: 3, disaster: 3 };

function getScorePillStyle(score) {
  if (score >= 70) {
    return {
      bg: '#059669',
      shadow: 'var(--clay-shadow-green)',
      text: '#ffffff',
    };
  }
  if (score >= 50) {
    return {
      bg: '#0d9488',
      shadow: '0 4px 0 #0f766e, 0 6px 16px rgba(13,148,136,0.25)',
      text: '#ffffff',
    };
  }
  if (score >= 35) {
    return {
      bg: '#d97706',
      shadow: 'var(--clay-shadow-amber)',
      text: '#ffffff',
    };
  }
  return {
    bg: '#dc2626',
    shadow: 'var(--clay-shadow-red)',
    text: '#ffffff',
  };
}

export default function App() {
  const { districts, loading, error, recalculateScores } = useDistrictData();
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [weights, setWeights]         = useState(DEFAULT_WEIGHTS);
  const [flyTarget, setFlyTarget]     = useState(null);
  const [activeTab, setActiveTab]     = useState('map');
  const [stateFilter, setStateFilter] = useState(null);

  const deferredDistricts = useDeferredValue(districts);

  // Unique states from loaded districts
  const states = useMemo(() =>
    [...new Set(districts.map(d => d.state).filter(Boolean))].sort(),
    [districts]
  );

  const handleWeightChange = useCallback((newWeights) => {
    setWeights(newWeights);
    const total = Object.values(newWeights).reduce((a, b) => a + b, 0) || 1;
    recalculateScores(
      newWeights.crime / total,
      newWeights.health / total,
      newWeights.disaster / total,
    );
  }, [recalculateScores]);

  const handleSearchSelect = useCallback((result) => {
    setFlyTarget(result);
    setActiveTab('map');
  }, []);

  // Stats
  const sortedByScore = useMemo(() =>
    [...deferredDistricts].sort((a, b) => b.composite_score - a.composite_score),
    [deferredDistricts]
  );
  const safest = sortedByScore[0];
  const avgScore = districts.length
    ? (districts.reduce((a, d) => a + d.composite_score, 0) / districts.length).toFixed(1)
    : '—';

  const filteredDistricts = stateFilter
    ? deferredDistricts.filter(d => d.state === stateFilter)
    : deferredDistricts;

  const topDistricts = useMemo(() =>
    [...filteredDistricts].sort((a, b) => b.composite_score - a.composite_score).slice(0, 8),
    [filteredDistricts]
  );

  return (
    <div className="app-shell">
      {/* ── Top Header ── */}
      <header className="app-header">
        <div className="app-logo">
          <div className="app-logo-icon">🛡️</div>
          <div>
            <div className="app-logo-text">
              SafeRoute <span style={{ color: '#60a5fa', fontWeight: 800 }}>India</span>
            </div>
            <div className="app-logo-tagline">National Travel Safety Intelligence</div>
          </div>
        </div>

        <div className="header-tabs">
          <button
            id="tab-map"
            className={`header-tab ${activeTab === 'map' ? 'active' : ''}`}
            onClick={() => setActiveTab('map')}
          >
            🗺️ Safety Map
          </button>
          <button
            id="tab-trip"
            className={`header-tab ${activeTab === 'trip' ? 'active' : ''}`}
            onClick={() => setActiveTab('trip')}
          >
            ✈️ Trip Planner
          </button>
        </div>

        <div 
          className="data-notice" 
          title="Data Sources: NCRB Crime in India (District-level IPC cognizable offences), MoH Health Infrastructure, NDMA/BIS Hazard Classifications"
        >
          📊 <span>Real Data: <strong>NCRB</strong> · <strong>MoH</strong> · <strong>NDMA</strong></span>
        </div>
      </header>

      {activeTab === 'map' ? (
        <>
          {/* ── Sidebar ── */}
          <aside className="sidebar">
            {/* Stats strip */}
            <div className="stats-strip">
              <div className="stat-card">
                <div className="stat-value" style={{ color: 'var(--safety-blue)' }}>{districts.length}</div>
                <div className="stat-label">Districts Scored</div>
              </div>
              <div className="stat-card">
                <div className="stat-value" style={{ color: '#0f172a' }}>{avgScore}</div>
                <div className="stat-label">National Avg</div>
              </div>
              <div className="stat-card">
                <div className="stat-value" style={{ color: 'var(--score-safe)', fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {safest?.name?.split(' ')[0] || '—'}
                </div>
                <div className="stat-label">Top Safest</div>
              </div>
            </div>

            {/* Location Search */}
            <div className="sidebar-section">
              <div className="sidebar-section-title">🔍 Search Destination</div>
              <SearchBar onSelectLocation={handleSearchSelect} placeholder="Search city, town, or district…" />
            </div>

            {/* Filter by State */}
            {states.length > 0 && (
              <div className="sidebar-section">
                <div className="sidebar-section-title">📍 Filter by State / UT</div>
                <div className="state-filter">
                  <button
                    className={`state-pill ${stateFilter === null ? 'active' : ''}`}
                    onClick={() => setStateFilter(null)}
                  >
                    All India ({districts.length})
                  </button>
                  {states.map(s => (
                    <button
                      key={s}
                      className={`state-pill ${stateFilter === s ? 'active' : ''}`}
                      onClick={() => setStateFilter(prev => prev === s ? null : s)}
                    >
                      {s.replace(/\*/g, '').trim().split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Weight Sliders */}
            <div className="sidebar-section">
              <div className="sidebar-section-title">⚖️ Pillar Weights (Custom Model)</div>
              <WeightSliders weights={weights} onChange={handleWeightChange} />
            </div>

            {/* Top Districts List */}
            <div className="sidebar-section" style={{ flex: 1 }}>
              <div className="sidebar-section-title">
                🏆 {stateFilter ? `${stateFilter.replace(/\*/g,'').trim()} Top Districts` : 'Safest Ranked Districts'}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                {topDistricts.map(d => {
                  const score = d.composite_score;
                  const pillStyle = getScorePillStyle(score);
                  const isSelected = selectedDistrict?.id === d.id;

                  return (
                    <div
                      key={d.id}
                      id={`district-row-${d.id}`}
                      onClick={() => setSelectedDistrict(d)}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-md)',
                        background: isSelected ? '#eff6ff' : 'var(--bg-card)',
                        border: isSelected ? '2px solid var(--safety-blue-lt)' : '1.5px solid rgba(203,213,225,0.6)',
                        cursor: 'pointer',
                        boxShadow: isSelected ? 'var(--clay-shadow-md)' : 'var(--clay-shadow-sm)',
                        transition: 'all 200ms cubic-bezier(0.34,1.56,0.64,1)',
                        transform: isSelected ? 'translateY(-1px)' : 'none',
                      }}
                      onMouseEnter={e => { if (!isSelected) { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.background = '#f8fafc'; } }}
                      onMouseLeave={e => { if (!isSelected) { e.currentTarget.style.transform = 'none'; e.currentTarget.style.background = 'var(--bg-card)'; } }}
                    >
                      <div>
                        <div style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--text-primary)' }}>{d.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600, marginTop: 1 }}>{d.state}</div>
                      </div>
                      <div style={{
                        fontFamily: 'Nunito',
                        fontSize: 14,
                        fontWeight: 900,
                        color: pillStyle.text,
                        background: pillStyle.bg,
                        borderRadius: 'var(--radius-pill)',
                        padding: '3px 12px',
                        minWidth: 46,
                        textAlign: 'center',
                        boxShadow: pillStyle.shadow,
                        flexShrink: 0,
                      }}>
                        {score.toFixed(0)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Data Source Footer */}
            <div style={{
              padding: '12px 18px',
              fontSize: 10,
              color: 'var(--text-muted)',
              borderTop: '1.5px solid rgba(203,213,225,0.5)',
              fontWeight: 600,
              lineHeight: 1.5,
              background: '#f8fafc'
            }}>
              🛡️ NCRB District Cognizable IPC Crime · MoH Beds/Capita · NDMA Seismic & Flood Zonation
            </div>
          </aside>

          {/* ── Main Map Canvas ── */}
          <main style={{ position: 'relative', overflow: 'hidden' }}>
            {loading && (
              <div className="loading-overlay">
                <div className="spinner" />
                <div className="loading-text">Analyzing safety parameters…</div>
              </div>
            )}
            {error && (
              <div className="loading-overlay">
                <div style={{ fontSize: 36 }}>⚠️</div>
                <div style={{ color: 'var(--score-risky)', fontSize: 16, fontWeight: 800 }}>Backend Service Offline</div>
                <div style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 4, fontWeight: 600 }}>
                  Start backend with: <code style={{ background: 'var(--bg-card)', padding: '3px 8px', borderRadius: 8, border: '1px solid #cbd5e1' }}>node server.js</code>
                </div>
              </div>
            )}
            {!loading && !error && (
              <MapView
                districts={deferredDistricts}
                flyTarget={flyTarget}
                onSelectDistrict={setSelectedDistrict}
                selectedDistrict={selectedDistrict}
              />
            )}
            {selectedDistrict && (
              <DistrictPanel
                district={selectedDistrict}
                onClose={() => setSelectedDistrict(null)}
              />
            )}
          </main>
        </>
      ) : (
        /* ── Trip Planner View ── */
        <div style={{ gridColumn: '1 / -1' }}>
          <TripPlanner districts={deferredDistricts} />
        </div>
      )}
    </div>
  );
}
