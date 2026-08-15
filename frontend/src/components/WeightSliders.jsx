// components/WeightSliders.jsx — Adjustable weights for the composite safety score
import { useCallback } from 'react';

const PILLARS = [
  { key: 'crime',    label: 'Crime Rate',    emoji: '🔒', color: '#ef4444', desc: 'Reported crimes per 100k population (NCRB data)' },
  { key: 'health',   label: 'Healthcare',    emoji: '🏥', color: '#10b981', desc: 'Hospital & PHC density per capita' },
  { key: 'disaster', label: 'Disaster Risk', emoji: '⚠️', color: '#f59e0b', desc: 'Flood, seismic, and cyclone zone classifications (NDMA)' },
];

export default function WeightSliders({ weights, onChange }) {
  const total = Object.values(weights).reduce((a, b) => a + b, 0);

  const handleChange = useCallback((key, rawVal) => {
    const val = Number(rawVal);
    onChange({ ...weights, [key]: val });
  }, [weights, onChange]);

  return (
    <div className="weight-sliders">
      {PILLARS.map(({ key, label, emoji, color, desc }) => (
        <div className="slider-row" key={key}>
          <div className="slider-header">
            <label htmlFor={`slider-${key}`} className="slider-label">
              <span>{emoji}</span>
              <span>{label}</span>
              <span className="info-tooltip" title={desc} style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                ⓘ
              </span>
            </label>
            <div className="slider-value">{Math.round((weights[key] / Math.max(total,1)) * 100)}%</div>
          </div>
          <input
            id={`slider-${key}`}
            type="range"
            min="0"
            max="10"
            step="1"
            value={weights[key]}
            onChange={e => handleChange(key, e.target.value)}
            className={`slider-track ${key}`}
            style={{ accentColor: color }}
          />
        </div>
      ))}
      <div className="weights-total">
        <span>Weights auto-normalized to 100%</span>
        <span>{Math.round((weights.crime / Math.max(total,1)) * 100)} / {Math.round((weights.health / Math.max(total,1)) * 100)} / {Math.round((weights.disaster / Math.max(total,1)) * 100)}</span>
      </div>
    </div>
  );
}
