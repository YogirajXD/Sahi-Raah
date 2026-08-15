// components/TripPlanner.jsx — Compare safety scores for planned destinations
import { useState, useMemo } from 'react';
import SearchBar from './SearchBar';

function scoreColor(score) {
  if (score >= 70) return { color: '#ffffff', bg: '#059669', border: '#047857', label: 'Safe / Low Risk' };
  if (score >= 50) return { color: '#ffffff', bg: '#0d9488', border: '#0f766e', label: 'Good Safety' };
  if (score >= 35) return { color: '#ffffff', bg: '#d97706', border: '#b45309', label: 'Moderate' };
  return { color: '#ffffff', bg: '#dc2626', border: '#991b1b', label: 'Higher Risk' };
}

function MiniBar({ value, color }) {
  return (
    <div className="score-bar-mini">
      <div className="score-bar-mini-bg">
        <div className="score-bar-mini-fill" style={{ width: `${value}%`, background: color }} />
      </div>
      <span style={{ fontSize: 11.5, fontFamily: 'Nunito', fontWeight: 800, color: 'var(--text-secondary)', minWidth: 28, textAlign: 'right' }}>
        {value.toFixed(0)}
      </span>
    </div>
  );
}

export default function TripPlanner({ districts }) {
  const [destinations, setDestinations] = useState([]);

  // Find district by name (fuzzy match against our DB)
  const findDistrict = (name) => {
    if (!name) return null;
    const q = name.toLowerCase().trim();
    return districts.find(d =>
      d.name.toLowerCase().trim().includes(q) ||
      q.includes(d.name.toLowerCase().trim())
    ) || null;
  };

  const handleSelectLocation = (result) => {
    if (destinations.length >= 6) return;
    const name = result.shortName || result.displayName.split(',')[0];
    if (destinations.find(d => d.searchName === name)) return;

    const matched = findDistrict(name);
    setDestinations(prev => [...prev, {
      searchName: name,
      district: matched,
      key: result.id,
    }]);
  };

  const removeDestination = (key) => {
    setDestinations(prev => prev.filter(d => d.key !== key));
  };

  const matchedDestinations = useMemo(() =>
    destinations.filter(d => d.district),
    [destinations]
  );

  return (
    <div className="trip-view">
      <div className="trip-header">
        <h1 className="trip-title">✈️ Multi-Destination Trip Safety Evaluator</h1>
        <p className="trip-subtitle">
          Add up to 6 Indian destinations to compare composite safety, crime incidence, healthcare facilities, and disaster hazard vulnerability side by side.
        </p>
      </div>

      <div className="trip-search-row">
        <SearchBar
          onSelectLocation={handleSelectLocation}
          placeholder="Search and add a destination (e.g., Jaipur, Kochi, Manali)…"
        />
        <button
          className="btn-primary"
          disabled={destinations.length >= 6}
          style={{ cursor: 'default', opacity: destinations.length >= 6 ? 0.6 : 1 }}
        >
          {destinations.length} / 6 Added
        </button>
      </div>

      {destinations.length > 0 && (
        <div className="trip-destinations">
          {destinations.map(d => (
            <div className="trip-chip" key={d.key}>
              <span>{d.district ? '📍' : '❓'}</span>
              <span>{d.searchName}</span>
              {!d.district && <span style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>(district not mapped)</span>}
              <span
                className="trip-chip-remove"
                onClick={() => removeDestination(d.key)}
                role="button"
                aria-label={`Remove ${d.searchName}`}
              >×</span>
            </div>
          ))}
        </div>
      )}

      {matchedDestinations.length > 0 ? (
        <div className="trip-table-wrapper">
          <table className="trip-table">
            <thead>
              <tr>
                <th>Destination</th>
                <th>Overall Safety Score</th>
                <th>🔒 Crime Safety</th>
                <th>🏥 Healthcare</th>
                <th>⚠️ Disaster Safety</th>
                <th>Population</th>
              </tr>
            </thead>
            <tbody>
              {matchedDestinations.map(({ district: d, key }) => {
                const badge = scoreColor(d.composite_score);
                return (
                  <tr key={key}>
                    <td>
                      <div className="td-name">{d.name}</div>
                      <div className="td-state">📍 {d.state}</div>
                    </td>
                    <td>
                      <span
                        className="score-pill"
                        style={{ background: badge.bg, color: badge.color, borderColor: badge.border }}
                      >
                        {d.composite_score.toFixed(0)} / 100 — {badge.label}
                      </span>
                    </td>
                    <td>
                      <MiniBar value={d.crime_score} color="#3b82f6" />
                    </td>
                    <td>
                      <MiniBar value={d.health_score} color="#059669" />
                    </td>
                    <td>
                      <MiniBar value={d.disaster_score} color="#d97706" />
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontWeight: 700 }}>
                      {d.population ? (d.population / 1e6).toFixed(1) + 'M' : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="trip-empty">
          <div className="trip-empty-icon">🗺️</div>
          <div className="trip-empty-text">No destinations added to trip yet</div>
          <div className="trip-empty-sub">Search cities above to build your safety comparison table</div>
        </div>
      )}
    </div>
  );
}
