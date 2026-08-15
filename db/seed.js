// db/seed.js — Seeds the SQLite database with ~150 representative Indian districts
const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'safety.db');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

const db = new Database(DB_PATH);
const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
db.exec(schema);

// [name, state, crimes_per_100k, hospital_beds_per_1000, seismic_zone, flood_risk, cyclone_risk, population, lat, lon]
const rawDistricts = [
  // Maharashtra (10)
  ['Mumbai',            'Maharashtra', 420, 3.2, 'III', 'Low',      'Low',    12478447, 18.94,  72.84],
  ['Pune',              'Maharashtra', 280, 2.8, 'III', 'Low',      'None',   3124458,  18.52,  73.86],
  ['Nashik',            'Maharashtra', 210, 1.8, 'III', 'Medium',   'None',   1486053,  19.99,  73.79],
  ['Nagpur',            'Maharashtra', 380, 2.1, 'II',  'Medium',   'None',   2405421,  21.15,  79.09],
  ['Aurangabad',        'Maharashtra', 290, 1.5, 'II',  'Low',      'None',   1175116,  19.88,  75.34],
  ['Thane',             'Maharashtra', 350, 2.4, 'III', 'Low',      'Low',    1840823,  19.22,  72.98],
  ['Kolhapur',          'Maharashtra', 200, 1.6, 'II',  'High',     'None',   1952245,  16.71,  74.24],
  ['Solapur',           'Maharashtra', 260, 1.4, 'II',  'Low',      'None',   4317756,  17.69,  75.90],
  ['Amravati',          'Maharashtra', 310, 1.2, 'II',  'Medium',   'None',   2887826,  20.94,  77.76],
  ['Nanded',            'Maharashtra', 280, 1.1, 'II',  'Medium',   'None',   3363801,  19.15,  77.32],

  // Delhi (3)
  ['New Delhi',         'Delhi',       650, 4.5, 'IV',  'Medium',   'None',   1100783,  28.61,  77.21],
  ['North West Delhi',  'Delhi',       580, 3.8, 'IV',  'Medium',   'None',   3656824,  28.70,  77.10],
  ['South Delhi',       'Delhi',       490, 4.1, 'IV',  'Low',      'None',   2731929,  28.52,  77.22],

  // Karnataka (8)
  ['Bengaluru',         'Karnataka',   310, 3.5, 'II',  'Low',      'None',   9621551,  12.97,  77.59],
  ['Mysuru',            'Karnataka',   180, 2.2, 'II',  'Low',      'None',   900745,   12.30,  76.64],
  ['Dakshina Kannada',  'Karnataka',   200, 2.0, 'III', 'Low',      'Medium', 2083625,  12.84,  74.99],
  ['Belagavi',          'Karnataka',   240, 1.5, 'II',  'Medium',   'None',   4779661,  15.85,  74.50],
  ['Dharwad',           'Karnataka',   210, 1.8, 'II',  'Low',      'None',   1847023,  15.46,  75.01],
  ['Kalaburagi',        'Karnataka',   290, 1.0, 'II',  'Medium',   'None',   2564892,  17.33,  76.82],
  ['Tumakuru',          'Karnataka',   190, 1.4, 'II',  'Low',      'None',   2681449,  13.34,  77.10],
  ['Hassan',            'Karnataka',   160, 1.3, 'II',  'Low',      'None',   1776421,  13.00,  76.10],

  // Tamil Nadu (8)
  ['Chennai',           'Tamil Nadu',  390, 4.0, 'II',  'High',     'High',   7088000,  13.08,  80.27],
  ['Coimbatore',        'Tamil Nadu',  240, 2.5, 'II',  'Low',      'None',   1601438,  11.02,  76.96],
  ['Madurai',           'Tamil Nadu',  320, 1.9, 'II',  'Medium',   'None',   1017865,  9.93,   78.12],
  ['Salem',             'Tamil Nadu',  280, 1.7, 'II',  'Low',      'None',   3479936,  11.67,  78.15],
  ['Tiruchirappalli',   'Tamil Nadu',  260, 2.0, 'II',  'Medium',   'Low',    2713858,  10.79,  78.70],
  ['Tirunelveli',       'Tamil Nadu',  230, 1.5, 'II',  'Low',      'Medium', 1665253,  8.73,   77.70],
  ['Erode',             'Tamil Nadu',  210, 1.6, 'II',  'Low',      'None',   2251744,  11.34,  77.73],
  ['Vellore',           'Tamil Nadu',  270, 1.4, 'II',  'Medium',   'None',   3936331,  12.92,  79.13],

  // Uttar Pradesh (10)
  ['Lucknow',           'Uttar Pradesh', 480, 1.8, 'III', 'Medium',   'None', 4589838,  26.85,  80.95],
  ['Agra',              'Uttar Pradesh', 560, 1.2, 'III', 'Medium',   'None', 4418797,  27.18,  78.01],
  ['Varanasi',          'Uttar Pradesh', 420, 1.4, 'III', 'High',     'None', 3676841,  25.32,  82.97],
  ['Gorakhpur',         'Uttar Pradesh', 510, 1.0, 'III', 'Very High','None', 4440895,  26.76,  83.37],
  ['Kanpur Nagar',      'Uttar Pradesh', 530, 1.6, 'III', 'Medium',   'None', 4573122,  26.46,  80.33],
  ['Allahabad',         'Uttar Pradesh', 490, 1.3, 'III', 'High',     'None', 5959798,  25.44,  81.84],
  ['Meerut',            'Uttar Pradesh', 550, 1.5, 'IV',  'Medium',   'None', 3447405,  28.98,  77.71],
  ['Ghaziabad',         'Uttar Pradesh', 520, 2.0, 'IV',  'Low',      'None', 4661452,  28.67,  77.45],
  ['Muzaffarnagar',     'Uttar Pradesh', 560, 0.9, 'IV',  'High',     'None', 4143512,  29.47,  77.70],
  ['Bareilly',          'Uttar Pradesh', 500, 1.1, 'IV',  'Medium',   'None', 4465344,  28.36,  79.42],

  // Rajasthan (8)
  ['Jaipur',            'Rajasthan',   360, 1.6, 'II',  'Low',      'None',   6663971,  26.91,  75.79],
  ['Jodhpur',           'Rajasthan',   280, 1.3, 'II',  'Low',      'None',   3685760,  26.24,  73.02],
  ['Bikaner',           'Rajasthan',   240, 0.9, 'II',  'Low',      'None',   2363937,  28.02,  73.31],
  ['Udaipur',           'Rajasthan',   220, 1.1, 'II',  'Low',      'None',   3068420,  24.58,  73.69],
  ['Ajmer',             'Rajasthan',   310, 1.4, 'II',  'Low',      'None',   2583052,  26.45,  74.64],
  ['Kota',              'Rajasthan',   350, 1.5, 'II',  'Medium',   'None',   1950491,  25.18,  75.84],
  ['Alwar',             'Rajasthan',   400, 0.8, 'III', 'Low',      'None',   3671999,  27.56,  76.60],
  ['Bharatpur',         'Rajasthan',   370, 0.9, 'III', 'Medium',   'None',   2548462,  27.22,  77.49],

  // West Bengal (7)
  ['Kolkata',           'West Bengal', 420, 3.6, 'III', 'High',     'Medium', 4496694,  22.57,  88.36],
  ['Darjeeling',        'West Bengal', 190, 1.1, 'IV',  'Medium',   'None',   1846823,  27.04,  88.26],
  ['Murshidabad',       'West Bengal', 380, 0.8, 'III', 'Very High','None',   7103807,  24.18,  88.27],
  ['Bardhaman',         'West Bengal', 320, 1.5, 'III', 'High',     'None',   7717563,  23.23,  87.86],
  ['Howrah',            'West Bengal', 400, 2.2, 'III', 'High',     'Low',    4850029,  22.58,  88.30],
  ['Jalpaiguri',        'West Bengal', 290, 1.0, 'IV',  'Very High','None',   3869675,  26.54,  88.73],
  ['North 24 Parganas', 'West Bengal', 370, 1.8, 'III', 'High',     'Medium', 10009781, 22.86,  88.55],

  // Gujarat (7)
  ['Ahmedabad',         'Gujarat',     290, 2.8, 'III', 'Low',      'Low',    7650000,  23.02,  72.57],
  ['Surat',             'Gujarat',     260, 2.4, 'III', 'Medium',   'Low',    6081322,  21.17,  72.83],
  ['Kutch',             'Gujarat',     140, 0.7, 'V',   'Low',      'Medium', 2092371,  23.73,  69.86],
  ['Vadodara',          'Gujarat',     280, 2.2, 'III', 'Medium',   'None',   4157568,  22.31,  73.18],
  ['Rajkot',            'Gujarat',     250, 1.8, 'III', 'Low',      'Low',    3804558,  22.30,  70.80],
  ['Gandhinagar',       'Gujarat',     200, 2.5, 'III', 'Low',      'None',   1391753,  23.22,  72.64],
  ['Anand',             'Gujarat',     220, 1.7, 'III', 'Medium',   'None',   2090276,  22.56,  72.95],

  // Madhya Pradesh (7)
  ['Bhopal',            'Madhya Pradesh', 350, 2.0, 'II', 'Medium', 'None',  1883381,  23.26,  77.41],
  ['Indore',            'Madhya Pradesh', 410, 2.3, 'II', 'Low',    'None',  3272335,  22.72,  75.86],
  ['Jabalpur',          'Madhya Pradesh', 430, 1.5, 'II', 'Medium', 'None',  2463289,  23.18,  79.99],
  ['Gwalior',           'Madhya Pradesh', 470, 1.3, 'III','Low',    'None',  2031834,  26.22,  78.18],
  ['Rewa',              'Madhya Pradesh', 390, 0.9, 'II', 'Medium', 'None',  2365106,  24.53,  81.30],
  ['Sagar',             'Madhya Pradesh', 360, 1.0, 'II', 'Low',    'None',  2339939,  23.84,  78.74],
  ['Ujjain',            'Madhya Pradesh', 340, 1.4, 'II', 'Low',    'None',  1986864,  23.18,  75.78],

  // Kerala (8)
  ['Thiruvananthapuram','Kerala',      180, 3.8, 'III', 'Medium',   'Medium', 3301427, 8.52,   76.94],
  ['Ernakulam',         'Kerala',      210, 4.2, 'III', 'High',     'Low',    3282388,  9.93,   76.27],
  ['Wayanad',           'Kerala',      130, 1.5, 'III', 'Medium',   'None',   817420,   11.69,  76.13],
  ['Kozhikode',         'Kerala',      200, 2.8, 'III', 'Medium',   'Low',    3086293,  11.25,  75.78],
  ['Thrissur',          'Kerala',      190, 3.0, 'III', 'Medium',   'Low',    3121200,  10.52,  76.22],
  ['Palakkad',          'Kerala',      170, 2.1, 'III', 'Low',      'None',   2809934,  10.78,  76.66],
  ['Kollam',            'Kerala',      200, 2.5, 'III', 'High',     'Medium', 2635375,  8.89,   76.59],
  ['Malappuram',        'Kerala',      160, 1.8, 'III', 'Medium',   'None',   4112920,  11.07,  76.07],

  // Himachal Pradesh (4)
  ['Shimla',            'Himachal Pradesh', 150, 1.2, 'IV', 'Low',  'None',  814010,   31.10,  77.17],
  ['Kangra',            'Himachal Pradesh', 120, 0.8, 'V',  'Low',  'None',  1507223,  32.10,  76.27],
  ['Kullu',             'Himachal Pradesh', 100, 0.7, 'IV', 'Low',  'None',  437903,   31.96,  77.10],
  ['Mandi',             'Himachal Pradesh', 130, 0.9, 'IV', 'Medium','None', 999518,   31.71,  76.92],

  // Uttarakhand (4)
  ['Dehradun',          'Uttarakhand', 280, 2.0, 'IV', 'High',     'None',   1696694,  30.32,  78.03],
  ['Haridwar',          'Uttarakhand', 340, 1.4, 'IV', 'Very High','None',   1890422,  29.95,  78.16],
  ['Nainital',          'Uttarakhand', 220, 1.1, 'IV', 'Medium',   'None',   954605,   29.38,  79.46],
  ['Udham Singh Nagar', 'Uttarakhand', 300, 1.3, 'IV', 'High',     'None',   1648902,  28.99,  79.52],

  // Assam (5)
  ['Kamrup Metro',      'Assam',       390, 1.5, 'V',  'Very High','None',   1260419,  26.14,  91.74],
  ['Jorhat',            'Assam',       280, 0.9, 'V',  'Very High','None',   1099643,  26.75,  94.20],
  ['Dibrugarh',         'Assam',       310, 1.0, 'V',  'Very High','None',   1326335,  27.49,  94.90],
  ['Nagaon',            'Assam',       350, 0.7, 'V',  'Very High','None',   2823768,  26.35,  92.68],
  ['Sonitpur',          'Assam',       330, 0.8, 'V',  'Very High','None',   1924110,  26.63,  92.80],

  // Odisha (5)
  ['Bhubaneswar',       'Odisha',      310, 2.1, 'III', 'Medium',  'Very High', 950270, 20.30,  85.82],
  ['Puri',              'Odisha',      260, 1.3, 'III', 'High',    'Very High', 1497888, 19.81,  85.83],
  ['Cuttack',           'Odisha',      320, 1.8, 'III', 'Very High','High',   2618708,  20.46,  85.88],
  ['Ganjam',            'Odisha',      280, 1.0, 'III', 'High',    'Very High', 3520151, 19.39,  84.86],
  ['Koraput',           'Odisha',      240, 0.7, 'III', 'Medium',  'None',   1376934,  18.81,  82.71],

  // Punjab (5)
  ['Ludhiana',          'Punjab',      320, 2.6, 'IV', 'High',     'None',   3498739,  30.90,  75.86],
  ['Amritsar',          'Punjab',      290, 2.2, 'IV', 'Medium',   'None',   2490891,  31.63,  74.87],
  ['Jalandhar',         'Punjab',      300, 2.0, 'IV', 'Medium',   'None',   2193590,  31.33,  75.58],
  ['Patiala',           'Punjab',      270, 1.8, 'IV', 'High',     'None',   1892282,  30.34,  76.39],
  ['Mohali',            'Punjab',      240, 2.4, 'IV', 'Low',      'None',   994628,   30.71,  76.69],

  // Telangana (5)
  ['Hyderabad',         'Telangana',   350, 3.4, 'II', 'Medium',   'None',   6809970,  17.39,  78.49],
  ['Warangal',          'Telangana',   290, 1.8, 'II', 'Medium',   'None',   3506868,  17.98,  79.59],
  ['Ranga Reddy',       'Telangana',   310, 2.8, 'II', 'Low',      'None',   5296396,  17.37,  78.32],
  ['Karimnagar',        'Telangana',   270, 1.4, 'II', 'Medium',   'None',   3811738,  18.44,  79.13],
  ['Khammam',           'Telangana',   260, 1.2, 'II', 'High',     'None',   2799397,  17.25,  80.15],

  // Andhra Pradesh (6)
  ['Visakhapatnam',     'Andhra Pradesh', 310, 2.0, 'II', 'High',  'High',   5336013,  17.69,  83.22],
  ['Guntur',            'Andhra Pradesh', 280, 1.7, 'II', 'Medium','Low',    4889230,  16.30,  80.44],
  ['Krishna',           'Andhra Pradesh', 260, 1.9, 'II', 'High',  'Medium', 4529009,  16.51,  80.90],
  ['Kurnool',           'Andhra Pradesh', 300, 1.1, 'II', 'Medium','None',   4046601,  15.83,  78.04],
  ['Nellore',           'Andhra Pradesh', 270, 1.3, 'II', 'High',  'High',   2966082,  14.44,  79.99],
  ['East Godavari',     'Andhra Pradesh', 250, 1.6, 'II', 'Very High','Medium',5154296, 17.00,  81.80],

  // Bihar (6)
  ['Patna',             'Bihar',       540, 1.1, 'III', 'Very High','None',  5838465,  25.59,  85.14],
  ['Gaya',              'Bihar',       490, 0.8, 'III', 'High',     'None',  4391418,  24.80,  84.99],
  ['Muzaffarpur',       'Bihar',       510, 0.7, 'III', 'Very High','None',  4778610,  26.12,  85.39],
  ['Bhagalpur',         'Bihar',       470, 0.9, 'III', 'Very High','None',  3032226,  25.25,  86.97],
  ['Darbhanga',         'Bihar',       500, 0.6, 'IV', 'Very High', 'None',  3937385,  26.16,  85.90],
  ['Purnia',            'Bihar',       480, 0.7, 'IV', 'Very High', 'None',  3264619,  25.78,  87.47],

  // Jharkhand (4)
  ['Ranchi',            'Jharkhand',   380, 1.3, 'II', 'Medium',   'None',   2914253,  23.34,  85.31],
  ['Dhanbad',           'Jharkhand',   440, 1.5, 'II', 'Low',      'None',   2684487,  23.80,  86.45],
  ['Jamshedpur',        'Jharkhand',   400, 1.8, 'II', 'Medium',   'None',   1339438,  22.80,  86.18],
  ['Hazaribagh',        'Jharkhand',   350, 0.9, 'II', 'Low',      'None',   1734005,  24.00,  85.36],

  // Haryana (5)
  ['Gurugram',          'Haryana',     410, 3.0, 'IV', 'Low',      'None',   1514432,  28.46,  77.03],
  ['Faridabad',         'Haryana',     480, 2.1, 'IV', 'Low',      'None',   1809733,  28.41,  77.32],
  ['Ambala',            'Haryana',     350, 1.8, 'IV', 'Medium',   'None',   1128350,  30.38,  76.78],
  ['Rohtak',            'Haryana',     390, 1.4, 'IV', 'Low',      'None',   1058683,  28.90,  76.58],
  ['Hisar',             'Haryana',     370, 1.1, 'II', 'Low',      'None',   1743931,  29.15,  75.72],

  // Chhattisgarh (4)
  ['Raipur',            'Chhattisgarh', 330, 1.5, 'II', 'Medium',  'None',  1010087,  21.25,  81.63],
  ['Durg',              'Chhattisgarh', 360, 1.3, 'II', 'Low',     'None',  3343872,  21.19,  81.28],
  ['Bilaspur',          'Chhattisgarh', 300, 1.1, 'II', 'Medium',  'None',  2663629,  22.09,  82.14],
  ['Korba',             'Chhattisgarh', 290, 0.9, 'II', 'Low',     'None',  1206640,  22.35,  82.68],

  // Goa (2)
  ['North Goa',         'Goa',         190, 2.5, 'III', 'Low',     'Medium', 818008,  15.50,  73.85],
  ['South Goa',         'Goa',         150, 2.2, 'III', 'Low',     'Medium', 586591,  15.17,  74.00],

  // Jammu & Kashmir (3)
  ['Srinagar',          'Jammu & Kashmir', 240, 2.0, 'V', 'Medium','None',  1269751,  34.08,  74.80],
  ['Jammu',             'Jammu & Kashmir', 260, 1.7, 'IV','Low',   'None',  1516000,  32.73,  74.87],
  ['Anantnag',          'Jammu & Kashmir', 200, 1.0, 'V', 'Medium','None',  1069749,  33.73,  75.15],

  // Manipur (2)
  ['Imphal West',       'Manipur',     230, 0.8, 'V',  'Medium',   'None',   517992,   24.82,  93.94],
  ['Bishnupur',         'Manipur',     200, 0.6, 'V',  'High',     'None',   240363,   24.63,  93.77],

  // Tripura (2)
  ['West Tripura',      'Tripura',     270, 1.2, 'V',  'Medium',   'None',   1724619,  23.84,  91.28],
  ['Sepahijala',        'Tripura',     240, 0.9, 'V',  'High',     'None',   634835,   23.59,  91.48],

  // Nagaland (1)
  ['Kohima',            'Nagaland',    150, 0.8, 'V',  'Low',      'None',   267988,   25.67,  94.11],

  // Mizoram (1)
  ['Aizawl',            'Mizoram',     120, 1.0, 'V',  'Low',      'None',   391372,   23.73,  92.72],

  // Meghalaya (2)
  ['East Khasi Hills',  'Meghalaya',   210, 1.1, 'V',  'Medium',   'None',   824059,   25.58,  91.88],
  ['Ri Bhoi',           'Meghalaya',   180, 0.7, 'V',  'High',     'None',   258380,   25.85,  91.95],

  // Arunachal Pradesh (1)
  ['Papum Pare',        'Arunachal Pradesh', 140, 0.6, 'V', 'Medium','None', 176385,  27.10,  93.61],

  // Sikkim (1)
  ['East Sikkim',       'Sikkim',      100, 0.9, 'IV', 'Medium',   'None',   283583,   27.34,  88.59],
];

// ── Score normalization ──────────────────────────────────────
function seismicScore(z)  { return {'II':95,'III':70,'IV':45,'V':20}[z]||50; }
function floodScore(r)    { return {'Low':90,'Medium':65,'High':35,'Very High':10}[r]||50; }
function cycloneScore(r)  { return {'None':100,'Low':75,'Medium':50,'High':20,'Very High':5}[r]||70; }

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

const crimes = rawDistricts.map(d => d[2]);
const beds   = rawDistricts.map(d => d[3]);
const minC = Math.min(...crimes), maxC = Math.max(...crimes);
const minB = Math.min(...beds),   maxB = Math.max(...beds);

function calcScores([,, crimes_per_100k, hosp_beds, seismic, flood, cyclone]) {
  const crime_score   = 100 - ((clamp(crimes_per_100k, minC, maxC) - minC) / (maxC - minC)) * 100;
  const health_score  = ((clamp(hosp_beds, minB, maxB) - minB) / (maxB - minB)) * 100;
  const disaster_score = (seismicScore(seismic) + floodScore(flood) + cycloneScore(cyclone)) / 3;
  const composite_score = crime_score * 0.4 + health_score * 0.3 + disaster_score * 0.3;
  return { crime_score, health_score, disaster_score, composite_score };
}

// ── Seed ────────────────────────────────────────────────────
db.exec('DELETE FROM district_safety;');

const insert = db.prepare(`
  INSERT INTO district_safety
    (name, state, crimes_per_100k, hospital_beds_per_1000, seismic_zone, flood_risk, cyclone_risk,
     population, lat, lon, crime_score, health_score, disaster_score, composite_score, data_year)
  VALUES
    (@name, @state, @crimes_per_100k, @hospital_beds_per_1000, @seismic_zone, @flood_risk, @cyclone_risk,
     @population, @lat, @lon, @crime_score, @health_score, @disaster_score, @composite_score, @data_year)
`);

const seedAll = db.transaction(rows => {
  for (const row of rows) {
    const [name, state, crimes_per_100k, hosp_beds, seismic, flood, cyclone, population, lat, lon] = row;
    const scores = calcScores(row);
    insert.run({
      name, state, crimes_per_100k,
      hospital_beds_per_1000: hosp_beds,
      seismic_zone: seismic, flood_risk: flood, cyclone_risk: cyclone,
      population, lat, lon,
      data_year: '2022-2023',
      ...scores,
    });
  }
});

seedAll(rawDistricts);

const { n } = db.prepare('SELECT COUNT(*) as n FROM district_safety').get();
console.log(`✅ Seeded ${n} districts into ${DB_PATH}`);
db.close();
