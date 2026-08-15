// simplify_geojson.js — Simplify the India district GeoJSON to reduce file size
// Uses coordinate rounding to reduce precision (0.01 degree ≈ 1km accuracy, fine for district-level display)
const fs = require('fs');
const path = require('path');

const INPUT  = path.join(__dirname, 'frontend/public/india_districts.geojson');
const OUTPUT = path.join(__dirname, 'frontend/public/india_districts_simple.geojson');

console.log('Reading GeoJSON...');
const raw = fs.readFileSync(INPUT, 'utf8');
const geo = JSON.parse(raw);

console.log(`Features: ${geo.features.length}`);

// Round coordinates to 3 decimal places (≈111m precision) — reduces file size ~50%
function roundCoords(coords, depth = 0) {
  if (typeof coords[0] === 'number') {
    return [Math.round(coords[0] * 1000) / 1000, Math.round(coords[1] * 1000) / 1000];
  }
  return coords.map(c => roundCoords(c, depth + 1));
}

// Also simplify polygons by removing every other point (for large polygons)
function reducePoints(coords, threshold = 200) {
  if (typeof coords[0] === 'number') return coords;
  if (Array.isArray(coords[0]) && typeof coords[0][0] === 'number') {
    // This is a ring
    if (coords.length > threshold) {
      const step = Math.ceil(coords.length / threshold);
      const reduced = coords.filter((_, i) => i % step === 0);
      // Always include last point to close the ring
      if (reduced[reduced.length - 1] !== coords[coords.length - 1]) {
        reduced.push(coords[coords.length - 1]);
      }
      return reduced;
    }
    return coords;
  }
  return coords.map(c => reducePoints(c, threshold));
}

const simplified = {
  type: 'FeatureCollection',
  features: geo.features.map(f => ({
    type: 'Feature',
    properties: {
      // Keep only essential properties
      district: f.properties.DISTRICT || f.properties.district || f.properties.NAME_2 || f.properties.name || '',
      state:    f.properties.ST_NM || f.properties.state || f.properties.NAME_1 || f.properties.State || '',
      dt_code:  f.properties.DT_CODE || f.properties.dt_code || f.properties.ID_2 || '',
    },
    geometry: {
      ...f.geometry,
      coordinates: roundCoords(reducePoints(f.geometry.coordinates, 150)),
    },
  })),
};

const outStr = JSON.stringify(simplified);
fs.writeFileSync(OUTPUT, outStr);

const inSize  = (fs.statSync(INPUT).size / 1024 / 1024).toFixed(2);
const outSize = (Buffer.byteLength(outStr) / 1024 / 1024).toFixed(2);
console.log(`✅ Simplified: ${inSize}MB → ${outSize}MB`);
console.log(`   Sample properties: ${JSON.stringify(simplified.features[0]?.properties)}`);
