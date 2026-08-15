// components/DistrictPanel.jsx — Safety-Oriented Clay District Detail Panel
import { useEffect, useState } from 'react';

function getSafetyBadge(score) {
  if (score >= 70) {
    return {
      label: 'Safe / Lower Risk',
      color: '#ffffff',
      bg: '#059669',
      shadow: '0 3px 0 #047857, 0 6px 16px rgba(5,150,105,0.3)',
      advisoryTitle: '✅ Generally Recommended for Travel',
      advisoryDesc: 'Favorable safety indicators across crime reporting and healthcare availability.',
      advisoryBg: '#f0fdf4',
      advisoryBorder: '#bbf7d0',
      advisoryColor: '#166534',
    };
  }
  if (score >= 50) {
    return {
      label: 'Good / Moderate Safety',
      color: '#ffffff',
      bg: '#0d9488',
      shadow: '0 3px 0 #0f766e, 0 6px 16px rgba(13,148,136,0.3)',
      advisoryTitle: '🟢 Normal Caution Recommended',
      advisoryDesc: 'Standard safety precautions advised during travel and night navigation.',
      advisoryBg: '#f0fdfa',
      advisoryBorder: '#99f6e4',
      advisoryColor: '#115e59',
    };
  }
  if (score >= 35) {
    return {
      label: 'Moderate / Caution',
      color: '#ffffff',
      bg: '#d97706',
      shadow: '0 3px 0 #b45309, 0 6px 16px rgba(217,119,6,0.3)',
      advisoryTitle: '🟡 Exercise Increased Caution',
      advisoryDesc: 'Plan routes ahead and avoid poorly lit or secluded areas at night.',
      advisoryBg: '#fffbeb',
      advisoryBorder: '#fde68a',
      advisoryColor: '#92400e',
    };
  }
  return {
    label: 'Higher Risk Advisory',
    color: '#ffffff',
    bg: '#dc2626',
    shadow: '0 3px 0 #991b1b, 0 6px 16px rgba(220,38,38,0.3)',
    advisoryTitle: '🔴 Extra Alert & Caution Advised',
    advisoryDesc: 'Elevated crime reporting or high natural hazard vulnerability.',
    advisoryBg: '#fef2f2',
    advisoryBorder: '#fecaca',
    advisoryColor: '#991b1b',
  };
}

function ScoreBar({ value, color, delay = 0 }) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setWidth(value), 60 + delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return (
    <div className="sub-score-bar-bg">
      <div className="sub-score-bar-fill" style={{ width: `${width}%`, background: color }} />
    </div>
  );
}

function RawCard({ label, value, unit, emoji }) {
  return (
    <div className="raw-data-card">
      <div className="rdl">{emoji} {label}</div>
      <div className="rdv">{value ?? '—'}</div>
      {unit && <div className="rdu">{unit}</div>}
    </div>
  );
}

const seismicInfo = {
  'II':  { label: 'Zone II — Low Risk',       color: '#059669' },
  'III': { label: 'Zone III — Moderate',       color: '#d97706' },
  'IV':  { label: 'Zone IV — High Risk',       color: '#ea580c' },
  'V':   { label: 'Zone V — Very High Risk',   color: '#dc2626' },
};

const floodColors = { 'Low': '#059669', 'Medium': '#d97706', 'High': '#ea580c', 'Very High': '#dc2626' };
const cycloneColors = { 'None': '#059669', 'Low': '#0d9488', 'Medium': '#d97706', 'High': '#ea580c', 'Very High': '#dc2626' };

export default function DistrictPanel({ district, onClose }) {
  if (!district) return null;

  const composite     = district.composite_score ?? 50;
  const crimeScore    = district.crime_score ?? 50;
  const healthScore   = district.health_score ?? 50;
  const disasterScore = district.disaster_score ?? 50;

  const badge = getSafetyBadge(composite);
  const seismic = seismicInfo[district.seismic_zone] || { label: district.seismic_zone || '—', color: '#64748b' };

  return (
    <aside className="district-panel" role="complementary" aria-label="District safety details">
      {/* Header */}
      <div className="panel-header">
        <button className="panel-close" onClick={onClose} aria-label="Close panel">✕</button>
        <div className="panel-district-name">{district.name}</div>
        <div className="panel-state-name">📍 {district.state}</div>

        {/* Score badge */}
        <div className="panel-score-badge">
          <span className="score-num">{composite.toFixed(0)}</span>
          <div>
            <div style={{ fontSize: 10, color: '#94a3b8', fontWeight: 700 }}>/ 100 SAFETY INDEX</div>
            <div style={{
              fontSize: 11.5,
              fontWeight: 800,
              color: badge.color,
              background: badge.bg,
              padding: '3px 10px',
              borderRadius: 'var(--radius-pill)',
              boxShadow: badge.shadow,
              marginTop: 3,
              display: 'inline-block'
            }}>
              {badge.label}
            </div>
          </div>
        </div>
      </div>

      <div className="panel-body">
        {/* Travel Advisory Callout */}
        <div style={{
          background: badge.advisoryBg,
          border: `1.5px solid ${badge.advisoryBorder}`,
          borderRadius: 'var(--radius-md)',
          padding: '12px 14px',
          boxShadow: 'var(--clay-shadow-sm)',
        }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: badge.advisoryColor }}>
            {badge.advisoryTitle}
          </div>
          <div style={{ fontSize: 11.5, color: '#475569', marginTop: 4, fontWeight: 500, lineHeight: 1.4 }}>
            {badge.advisoryDesc}
          </div>
        </div>

        {/* Sub-Score Breakdown */}
        <div>
          <div style={{ 
            fontSize: 10, 
            textTransform: 'uppercase', 
            letterSpacing: '0.08em', 
            color: 'var(--text-muted)', 
            marginBottom: 10, 
            fontWeight: 800 
          }}>
            🛡️ Pillar Safety Breakdown
          </div>
          <div className="sub-scores">
            {[
              { label: '🔒 Crime Safety Index',   value: crimeScore,    color: '#3b82f6', delay: 0 },
              { label: '🏥 Healthcare Access',     value: healthScore,   color: '#059669', delay: 50 },
              { label: '⚠️ Disaster Resilience',   value: disasterScore, color: '#d97706', delay: 100 },
            ].map(({ label, value, color, delay }) => (
              <div className="sub-score-row" key={label}>
                <div className="sub-score-label">
                  <span>{label}</span>
                  <span>{value.toFixed(0)} <small style={{ color: 'var(--text-muted)', fontSize: 10, fontWeight: 600 }}>/ 100</small></span>
                </div>
                <ScoreBar value={value} color={color} delay={delay} />
              </div>
            ))}
          </div>
        </div>

        {/* Raw Data Indicators */}
        <div>
          <div style={{ 
            fontSize: 10, 
            textTransform: 'uppercase', 
            letterSpacing: '0.08em', 
            color: 'var(--text-muted)', 
            marginBottom: 10, 
            fontWeight: 800 
          }}>
            📊 District Metrics
          </div>
          <div className="raw-data-grid">
            <RawCard
              emoji="🔒"
              label="Reported Crimes"
              value={district.crimes_per_100k ? Math.round(district.crimes_per_100k) : null}
              unit="per 100k people"
            />
            <RawCard
              emoji="🏥"
              label="Hospital Beds"
              value={district.hospital_beds_per_1000 ? district.hospital_beds_per_1000.toFixed(1) : null}
              unit="per 1k people (state avg)"
            />
            <div className="raw-data-card" style={{ borderColor: `${seismic.color}40` }}>
              <div className="rdl">⚡ Seismic Zone</div>
              <div className="rdv" style={{ color: seismic.color, fontSize: 13 }}>{seismic.label}</div>
            </div>
            <div className="raw-data-card" style={{ borderColor: `${floodColors[district.flood_risk] || '#64748b'}40` }}>
              <div className="rdl">🌊 Flood Risk</div>
              <div className="rdv" style={{ color: floodColors[district.flood_risk] || '#64748b', fontSize: 14 }}>{district.flood_risk || '—'}</div>
            </div>
            <div className="raw-data-card" style={{ borderColor: `${cycloneColors[district.cyclone_risk] || '#64748b'}40` }}>
              <div className="rdl">🌀 Cyclone Risk</div>
              <div className="rdv" style={{ color: cycloneColors[district.cyclone_risk] || '#64748b', fontSize: 14 }}>{district.cyclone_risk || '—'}</div>
            </div>
            <RawCard
              emoji="👥"
              label="Population"
              value={district.population ? (district.population / 1e6).toFixed(1) + 'M' : null}
            />
          </div>
        </div>

        {/* Caveat */}
        <div className="panel-caveat">
          ⚠️ Crime scores use <strong>real NCRB 2011 IPC data</strong>. Higher rates in metropolitan areas often reflect higher reporting rates. Use alongside current on-ground travel advisories.
        </div>

        <div className="panel-datasource">
          Data: NCRB {district.data_year} · MoH 2011 · NDMA / BIS Classifications
        </div>
      </div>
    </aside>
  );
}
