// db/ingest/ingest_real.js
// Ingests REAL NCRB 2011 district-wise IPC crime data into the database
// Source: NCRB "Crime in India 2011", via github.com/avinashladdha/CrimeDataset
// Data: State/District, Total IPC cognizable crimes (2011)

const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

const DB_PATH   = path.join(__dirname, '..', 'safety.db');
const CSV_PATH  = path.join(__dirname, 'ncrb_ipc_2011.csv');
const SCHEMA    = path.join(__dirname, '..', 'schema.sql');

// ── Population data (Census 2011) for per-capita normalization ──────────────
// District population (2011 Census, in thousands) — used to compute crimes/100k
// We'll embed key values; others we'll use state-level averages
const POPULATION_2011 = {
  // Andhra Pradesh
  'adilabad': 2737, 'anantapur': 4083, 'chittoor': 4175, 'cuddapah': 2884,
  'east godavari': 5154, 'guntur': 4889, 'krishna': 4529, 'kurnool': 4046,
  'nellore': 2966, 'nizam abad': 2551, 'prakasam': 3392, 'rangareddy': 5296,
  'srikakulam': 2702, 'visakhapatnam': 4289, 'vizianagaram': 2342,
  'warangal': 3507, 'west godavari': 3934,
  // Assam
  'baksa': 951, 'barpeta': 1693, 'bongaigaon': 738, 'cachar': 1736,
  'chirang': 481, 'darrang': 928, 'dhemaji': 686, 'dhubri': 1949,
  'dibrugarh': 1326, 'dima hasao': 214, 'goalpara': 1008, 'golaghat': 1066,
  'hailakandi': 659, 'jorhat': 1092, 'kamrup': 1517, 'kamrup metro': 1260,
  'karbi anglong': 813, 'karimganj': 1228, 'kokrajhar': 887, 'lakhimpur': 1043,
  'morigaon': 957, 'nagaon': 2824, 'nalbari': 770, 'sivasagar': 1151,
  'sonitpur': 1924, 'tinsukia': 1327, 'udalguri': 832,
  // Bihar
  'araria': 2806, 'arwal': 700, 'aurangabad': 2540, 'banka': 2029,
  'begusarai': 2970, 'bhagalpur': 3032, 'bhojpur': 2728, 'buxar': 1708,
  'darbhanga': 3937, 'east champaran': 5082, 'gaya': 4391, 'gopalganj': 2562,
  'jamui': 1760, 'jehanabad': 1125, 'kaimur': 1626, 'katihar': 3071,
  'khagaria': 1657, 'kishanganj': 1690, 'lakhisarai': 1000, 'madhepura': 2001,
  'madhubani': 4488, 'munger': 1359, 'muzaffarpur': 4779, 'nalanda': 2877,
  'nawada': 2219, 'patna': 5838, 'purnia': 3264, 'rohtas': 2959,
  'saharsa': 1900, 'samastipur': 4261, 'saran': 3951, 'sheikhpura': 636,
  'sheohar': 657, 'sitamarhi': 3423, 'siwan': 3330, 'supaul': 2229,
  'vaishali': 3495, 'west champaran': 3935,
  // Maharashtra
  'ahmednagar': 4543, 'akola': 1813, 'amravati': 2888, 'aurangabad': 3695,
  'beed': 2585, 'bhandara': 1200, 'buldhana': 2586, 'chandrapur': 2204,
  'dhule': 2051, 'gadchiroli': 1072, 'gondia': 1322, 'hingoli': 1178,
  'jalgaon': 4229, 'jalna': 1959, 'kolhapur': 3876, 'latur': 2454,
  'mumbai': 12478, 'mumbai suburban': 9356, 'nagpur': 4653, 'nanded': 3361,
  'nandurbar': 1648, 'nashik': 6107, 'osmanabad': 1657, 'palghar': 2991,
  'parbhani': 1836, 'pune': 9429, 'raigad': 2634, 'ratnagiri': 1615,
  'sangli': 2822, 'satara': 3003, 'sindhudurg': 849, 'solapur': 4317,
  'thane': 11060, 'wardha': 1300, 'washim': 1197, 'yavatmal': 2772,
  // Karnataka
  'bagalkot': 1890, 'bangalore rural': 990, 'bangalore urban': 9621,
  'belgaum': 4779, 'bellary': 2533, 'bidar': 1703, 'bijapur': 2175,
  'chamrajnagar': 1020, 'chikkaballapura': 1255, 'chikmagalur': 1137,
  'chitradurga': 1660, 'dakshina kannada': 2084, 'davanagere': 1946,
  'dharwad': 1847, 'gadag': 1065, 'gulbarga': 2564, 'hassan': 1776,
  'haveri': 1598, 'kodagu': 554, 'kolar': 1538, 'koppal': 1391,
  'mandya': 1895, 'mysore': 2994, 'raichur': 1928, 'ramanagara': 1082,
  'shimoga': 1755, 'tumkur': 2681, 'udupi': 1177, 'uttara kannada': 1438,
  'yadgir': 1172,
  // Tamil Nadu
  'ariyalur': 754, 'chennai': 7088, 'coimbatore': 3458, 'cuddalore': 2605,
  'dharmapuri': 1506, 'dindigul': 2159, 'erode': 2252, 'kanchipuram': 3998,
  'kanyakumari': 1870, 'krishnagiri': 1879, 'madurai': 3038, 'nagapattinam': 1616,
  'namakkal': 1722, 'nilgiris': 736, 'perambalur': 565, 'pudukkottai': 1618,
  'ramanathapuram': 1353, 'salem': 3482, 'sivaganga': 1339, 'thanjavur': 2405,
  'the nilgiris': 736, 'theni': 1246, 'thoothukudi': 1750, 'tiruchirappalli': 2714,
  'tirunelveli': 1665, 'tirupur': 2479, 'tiruvallur': 3729, 'tiruvannamalai': 2465,
  'tiruvarur': 1264, 'vellore': 3937, 'villupuram': 3459, 'virudhunagar': 1943,
  // Uttar Pradesh
  'agra': 4418, 'aligarh': 3674, 'allahabad': 5959, 'ambedkar nagar': 2398,
  'amethi': 2417, 'amroha': 1838, 'auraiya': 1372, 'azamgarh': 4613,
  'baghpat': 1303, 'bahraich': 3487, 'ballia': 3239, 'balrampur': 2148,
  'banda': 1799, 'barabanki': 3260, 'bareilly': 4465, 'basti': 2461,
  'bijnor': 3683, 'budaun': 3682, 'bulandshahr': 3498, 'chandauli': 1952,
  'chitrakoot': 991, 'deoria': 3100, 'etah': 1775, 'etawah': 1579,
  'farrukhabad': 1887, 'fatehpur': 2633, 'firozabad': 2498, 'gautam buddha nagar': 1648,
  'ghaziabad': 4661, 'ghazipur': 3622, 'gonda': 3433, 'gorakhpur': 4440,
  'hamirpur': 1104, 'hapur': 1338, 'hardoi': 4092, 'hathras': 1565,
  'jalaun': 1689, 'jaunpur': 4494, 'jhansi': 1999, 'jyotiba phule nagar': 1838,
  'kannauj': 1656, 'kanpur dehat': 1796, 'kanpur nagar': 4573, 'kasganj': 1432,
  'kaushambi': 1596, 'kheri': 4021, 'kushinagar': 3560, 'lakhimpur kheri': 4021,
  'lalitpur': 1221, 'lucknow': 4589, 'maharajganj': 2684, 'mahoba': 876,
  'mainpuri': 1847, 'mathura': 2542, 'mau': 2205, 'meerut': 3447,
  'mirzapur': 2495, 'moradabad': 4772, 'muzaffarnagar': 4143, 'pilibhit': 2031,
  'pratapgarh': 3209, 'rae bareli': 3408, 'rampur': 2335, 'saharanpur': 3466,
  'sambhal': 2173, 'sant kabir nagar': 1715, 'sant ravidas nagar': 1578,
  'shahjahanpur': 3005, 'shamli': 1270, 'shravasti': 1115, 'siddharthnagar': 2559,
  'sitapur': 4483, 'sonbhadra': 1863, 'sultanpur': 3790, 'unnao': 3108,
  'varanasi': 3677,
  // Rajasthan
  'ajmer': 2584, 'alwar': 3672, 'banswara': 1798, 'baran': 1223,
  'barmer': 2604, 'bharatpur': 2548, 'bhilwara': 2408, 'bikaner': 2367,
  'bundi': 1110, 'chittorgarh': 1544, 'churu': 2040, 'dausa': 1636,
  'dhaulpur': 1207, 'dungarpur': 1389, 'hanumangarh': 1774, 'jaipur': 6664,
  'jaisalmer': 670, 'jalore': 1828, 'jhalawar': 1411, 'jhunjhunu': 2139,
  'jodhpur': 3688, 'karauli': 1456, 'kota': 1951, 'nagaur': 3308,
  'pali': 2038, 'pratapgarh': 868, 'rajsamand': 1158, 'sawai madhopur': 1338,
  'sikar': 2677, 'sirohi': 1037, 'sri ganganagar': 1969, 'tonk': 1421,
  'udaipur': 3068,
  // West Bengal
  'alipurduar': 1491, 'bankura': 3597, 'bardhaman': 7717, 'birbhum': 3502,
  'cooch behar': 2823, 'dakshin dinajpur': 1677, 'darjeeling': 1847,
  'hooghly': 5520, 'howrah': 4850, 'jalpaiguri': 3870, 'kolkata': 4497,
  'malda': 3988, 'murshidabad': 7103, 'nadia': 5167, 'north 24 parganas': 10010,
  'paschim medinipur': 5913, 'purba medinipur': 5095, 'purulia': 2930,
  'south 24 parganas': 8161, 'uttar dinajpur': 3007,
  // Default (millions)
  'default': 1500,
};

// ── BIS Seismic Zone map (Zone I abolished, now II-V) by state ──────────────
const STATE_SEISMIC = {
  'andhra pradesh': 'II', 'arunachal pradesh': 'V', 'assam': 'V',
  'bihar': 'III', 'chhattisgarh': 'II', 'goa': 'III', 'gujarat': 'III',
  'haryana': 'IV', 'himachal pradesh': 'V', 'jammu & kashmir': 'V',
  'jharkhand': 'II', 'karnataka': 'II', 'kerala': 'III', 'madhya pradesh': 'II',
  'maharashtra': 'III', 'manipur': 'V', 'meghalaya': 'V', 'mizoram': 'V',
  'nagaland': 'V', 'odisha': 'III', 'punjab': 'IV', 'rajasthan': 'II',
  'sikkim': 'IV', 'tamil nadu': 'II', 'telangana': 'II', 'tripura': 'V',
  'uttar pradesh': 'III', 'uttarakhand': 'IV', 'west bengal': 'III',
  'delhi': 'IV', 'chandigarh': 'IV', 'puducherry': 'II', 'default': 'II',
};

// ── NDMA Flood Risk by state ─────────────────────────────────────────────────
const STATE_FLOOD = {
  'andhra pradesh': 'High', 'arunachal pradesh': 'High', 'assam': 'Very High',
  'bihar': 'Very High', 'chhattisgarh': 'Medium', 'goa': 'Medium', 'gujarat': 'Medium',
  'haryana': 'Medium', 'himachal pradesh': 'Medium', 'jammu & kashmir': 'Medium',
  'jharkhand': 'Low', 'karnataka': 'Low', 'kerala': 'High', 'madhya pradesh': 'Low',
  'maharashtra': 'Medium', 'manipur': 'Medium', 'meghalaya': 'High', 'mizoram': 'Medium',
  'nagaland': 'Medium', 'odisha': 'High', 'punjab': 'High', 'rajasthan': 'Low',
  'sikkim': 'Medium', 'tamil nadu': 'High', 'telangana': 'Medium', 'tripura': 'Medium',
  'uttar pradesh': 'High', 'uttarakhand': 'High', 'west bengal': 'Very High',
  'delhi': 'Medium', 'chandigarh': 'Low', 'puducherry': 'Medium', 'default': 'Medium',
};

// ── NDMA Cyclone Risk by state ───────────────────────────────────────────────
const STATE_CYCLONE = {
  'andhra pradesh': 'High', 'arunachal pradesh': 'None', 'assam': 'None',
  'bihar': 'None', 'chhattisgarh': 'None', 'goa': 'Medium', 'gujarat': 'Medium',
  'haryana': 'None', 'himachal pradesh': 'None', 'jammu & kashmir': 'None',
  'jharkhand': 'None', 'karnataka': 'None', 'kerala': 'Medium', 'madhya pradesh': 'None',
  'maharashtra': 'Low', 'manipur': 'None', 'meghalaya': 'None', 'mizoram': 'None',
  'nagaland': 'None', 'odisha': 'Very High', 'punjab': 'None', 'rajasthan': 'None',
  'sikkim': 'None', 'tamil nadu': 'High', 'telangana': 'None', 'tripura': 'None',
  'uttar pradesh': 'None', 'uttarakhand': 'None', 'west bengal': 'High',
  'delhi': 'None', 'chandigarh': 'None', 'puducherry': 'High', 'default': 'None',
};

// ── Healthcare score by state (MoH 2011 proxy — beds per 1000 pop.) ─────────
// From "Health Dynamics of India 2011" state-level data
const STATE_HEALTH_BEDS = {
  'andhra pradesh': 1.6, 'arunachal pradesh': 0.6, 'assam': 0.7,
  'bihar': 0.7, 'chhattisgarh': 0.9, 'goa': 3.1, 'gujarat': 1.5,
  'haryana': 1.4, 'himachal pradesh': 1.1, 'jammu & kashmir': 1.0,
  'jharkhand': 0.8, 'karnataka': 1.4, 'kerala': 2.8, 'madhya pradesh': 0.9,
  'maharashtra': 1.7, 'manipur': 0.8, 'meghalaya': 0.9, 'mizoram': 1.0,
  'nagaland': 0.6, 'odisha': 0.8, 'punjab': 1.8, 'rajasthan': 1.0,
  'sikkim': 1.0, 'tamil nadu': 2.2, 'telangana': 1.6, 'tripura': 1.1,
  'uttar pradesh': 0.9, 'uttarakhand': 1.0, 'west bengal': 1.5,
  'delhi': 3.5, 'chandigarh': 4.0, 'puducherry': 3.0, 'default': 1.0,
};

// District lat/lon lookup for map rendering (key: "district,state" lowercase)
const DISTRICT_COORDS = {
  'adilabad,andhra pradesh': [18.67, 78.53], 'anantapur,andhra pradesh': [14.68, 77.60],
  'chittoor,andhra pradesh': [13.22, 79.10], 'cuddapah,andhra pradesh': [14.47, 78.82],
  'east godavari,andhra pradesh': [17.00, 81.80], 'guntur,andhra pradesh': [16.30, 80.44],
  'krishna,andhra pradesh': [16.51, 80.90], 'kurnool,andhra pradesh': [15.83, 78.04],
  'nellore,andhra pradesh': [14.44, 79.99], 'nizamabad,andhra pradesh': [18.67, 78.10],
  'prakasam,andhra pradesh': [15.33, 79.57], 'rangareddy,andhra pradesh': [17.37, 78.32],
  'srikakulam,andhra pradesh': [18.30, 83.90], 'visakhapatnam,andhra pradesh': [17.69, 83.22],
  'vizianagaram,andhra pradesh': [18.12, 83.40], 'warangal,andhra pradesh': [17.98, 79.59],
  'west godavari,andhra pradesh': [16.75, 81.10],
  'kamrup metro,assam': [26.14, 91.74], 'kamrup,assam': [26.14, 91.74],
  'jorhat,assam': [26.75, 94.20], 'dibrugarh,assam': [27.49, 94.90],
  'nagaon,assam': [26.35, 92.68], 'sonitpur,assam': [26.63, 92.80],
  'cachar,assam': [24.78, 92.87], 'dhubri,assam': [26.02, 89.98],
  'darrang,assam': [26.44, 92.00], 'barpeta,assam': [26.32, 91.00],
  'patna,bihar': [25.59, 85.14], 'gaya,bihar': [24.80, 84.99],
  'muzaffarpur,bihar': [26.12, 85.39], 'bhagalpur,bihar': [25.25, 86.97],
  'darbhanga,bihar': [26.16, 85.90], 'purnia,bihar': [25.78, 87.47],
  'saran,bihar': [25.97, 84.85], 'rohtas,bihar': [24.99, 83.98],
  'east champaran,bihar': [26.85, 84.91], 'west champaran,bihar': [27.09, 84.43],
  'munger,bihar': [25.37, 86.47], 'nalanda,bihar': [25.14, 85.44],
  'siwan,bihar': [26.22, 84.36], 'madhubani,bihar': [26.36, 86.07],
  'mumbai,maharashtra': [18.94, 72.84], 'pune,maharashtra': [18.52, 73.86],
  'nashik,maharashtra': [19.99, 73.79], 'nagpur,maharashtra': [21.15, 79.09],
  'aurangabad,maharashtra': [19.88, 75.34], 'thane,maharashtra': [19.22, 72.98],
  'kolhapur,maharashtra': [16.71, 74.24], 'solapur,maharashtra': [17.69, 75.90],
  'amravati,maharashtra': [20.94, 77.76], 'nanded,maharashtra': [19.15, 77.32],
  'jalgaon,maharashtra': [21.01, 75.57], 'sangli,maharashtra': [16.87, 74.56],
  'satara,maharashtra': [17.69, 74.00], 'latur,maharashtra': [18.40, 76.56],
  'ahmednagar,maharashtra': [19.09, 74.74], 'yavatmal,maharashtra': [20.39, 78.12],
  'bengaluru,karnataka': [12.97, 77.59], 'bangalore urban,karnataka': [12.97, 77.59],
  'mysore,karnataka': [12.30, 76.64], 'dakshina kannada,karnataka': [12.84, 74.99],
  'belgaum,karnataka': [15.85, 74.50], 'dharwad,karnataka': [15.46, 75.01],
  'gulbarga,karnataka': [17.33, 76.82], 'tumkur,karnataka': [13.34, 77.10],
  'hassan,karnataka': [13.00, 76.10], 'bellary,karnataka': [15.14, 76.93],
  'raichur,karnataka': [16.20, 77.36], 'bijapur,karnataka': [16.83, 75.72],
  'bidar,karnataka': [17.91, 77.52], 'shimoga,karnataka': [13.93, 75.56],
  'davangere,karnataka': [14.47, 75.92], 'mandya,karnataka': [12.52, 76.90],
  'udupi,karnataka': [13.34, 74.75], 'kodagu,karnataka': [12.42, 75.73],
  'chikmagalur,karnataka': [13.32, 75.78], 'uttara kannada,karnataka': [14.79, 74.68],
  'haveri,karnataka': [14.79, 75.40], 'gadag,karnataka': [15.42, 75.62],
  'chitradurga,karnataka': [14.23, 76.40], 'koppal,karnataka': [15.35, 76.15],
  'bagalkot,karnataka': [16.18, 75.70], 'bangalore rural,karnataka': [13.24, 77.44],
  'chamrajnagar,karnataka': [11.92, 76.94], 'kolar,karnataka': [13.14, 78.13],
  'chikkaballapura,karnataka': [13.43, 77.73], 'ramanagara,karnataka': [12.72, 77.28],
  'chennai,tamil nadu': [13.08, 80.27], 'coimbatore,tamil nadu': [11.02, 76.96],
  'madurai,tamil nadu': [9.93, 78.12], 'salem,tamil nadu': [11.67, 78.15],
  'tiruchirappalli,tamil nadu': [10.79, 78.70], 'tirunelveli,tamil nadu': [8.73, 77.70],
  'erode,tamil nadu': [11.34, 77.73], 'vellore,tamil nadu': [12.92, 79.13],
  'thanjavur,tamil nadu': [10.79, 79.14], 'dindigul,tamil nadu': [10.36, 77.96],
  'cuddalore,tamil nadu': [11.75, 79.77], 'dharmapuri,tamil nadu': [12.12, 78.16],
  'krishnagiri,tamil nadu': [12.52, 78.22], 'kanchipuram,tamil nadu': [12.84, 79.70],
  'tiruvallur,tamil nadu': [13.15, 79.91], 'villupuram,tamil nadu': [11.94, 79.49],
  'nagapattinam,tamil nadu': [10.76, 79.84], 'namakkal,tamil nadu': [11.22, 78.17],
  'perambalur,tamil nadu': [11.23, 78.88], 'pudukkottai,tamil nadu': [10.38, 78.82],
  'ramanathapuram,tamil nadu': [9.37, 78.83], 'sivaganga,tamil nadu': [9.84, 78.48],
  'theni,tamil nadu': [10.01, 77.48], 'thoothukudi,tamil nadu': [8.80, 78.15],
  'tiruvannamalai,tamil nadu': [12.23, 79.07], 'tiruvarur,tamil nadu': [10.77, 79.64],
  'tirupur,tamil nadu': [11.11, 77.34], 'virudhunagar,tamil nadu': [9.58, 77.96],
  'nilgiris,tamil nadu': [11.41, 76.69], 'kanyakumari,tamil nadu': [8.09, 77.55],
  'lucknow,uttar pradesh': [26.85, 80.95], 'agra,uttar pradesh': [27.18, 78.01],
  'varanasi,uttar pradesh': [25.32, 82.97], 'gorakhpur,uttar pradesh': [26.76, 83.37],
  'kanpur nagar,uttar pradesh': [26.46, 80.33], 'allahabad,uttar pradesh': [25.44, 81.84],
  'meerut,uttar pradesh': [28.98, 77.71], 'ghaziabad,uttar pradesh': [28.67, 77.45],
  'muzaffarnagar,uttar pradesh': [29.47, 77.70], 'bareilly,uttar pradesh': [28.36, 79.42],
  'moradabad,uttar pradesh': [28.83, 78.78], 'aligarh,uttar pradesh': [27.88, 78.08],
  'jhansi,uttar pradesh': [25.45, 78.57], 'mathura,uttar pradesh': [27.49, 77.67],
  'firozabad,uttar pradesh': [27.15, 78.39], 'saharanpur,uttar pradesh': [29.97, 77.55],
  'rampur,uttar pradesh': [28.80, 79.02], 'bijnor,uttar pradesh': [29.37, 78.13],
  'azamgarh,uttar pradesh': [26.07, 83.18], 'deoria,uttar pradesh': [26.50, 83.78],
  'jaunpur,uttar pradesh': [25.73, 82.68], 'ghazipur,uttar pradesh': [25.58, 83.58],
  'bulandshahr,uttar pradesh': [28.41, 77.85], 'shahjahanpur,uttar pradesh': [27.88, 79.91],
  'lakhimpur kheri,uttar pradesh': [27.95, 80.78], 'sitapur,uttar pradesh': [27.57, 80.68],
  'barabanki,uttar pradesh': [26.93, 81.18], 'hardoi,uttar pradesh': [27.40, 80.13],
  'farrukhabad,uttar pradesh': [27.39, 79.58], 'jaipur,rajasthan': [26.91, 75.79],
  'jodhpur,rajasthan': [26.24, 73.02], 'bikaner,rajasthan': [28.02, 73.31],
  'udaipur,rajasthan': [24.58, 73.69], 'ajmer,rajasthan': [26.45, 74.64],
  'kota,rajasthan': [25.18, 75.84], 'alwar,rajasthan': [27.56, 76.60],
  'bharatpur,rajasthan': [27.22, 77.49], 'sikar,rajasthan': [27.61, 75.14],
  'churu,rajasthan': [28.30, 74.96], 'pali,rajasthan': [25.77, 73.34],
  'nagaur,rajasthan': [27.20, 73.73], 'barmer,rajasthan': [25.74, 71.39],
  'jhunjhunu,rajasthan': [28.13, 75.40], 'bhilwara,rajasthan': [25.35, 74.63],
  'jaisalmer,rajasthan': [26.92, 70.90], 'chittorgarh,rajasthan': [24.89, 74.62],
  'kolkata,west bengal': [22.57, 88.36], 'darjeeling,west bengal': [27.04, 88.26],
  'murshidabad,west bengal': [24.18, 88.27], 'bardhaman,west bengal': [23.23, 87.86],
  'howrah,west bengal': [22.58, 88.30], 'jalpaiguri,west bengal': [26.54, 88.73],
  'north 24 parganas,west bengal': [22.86, 88.55], 'south 24 parganas,west bengal': [22.10, 88.50],
  'birbhum,west bengal': [23.88, 87.53], 'bankura,west bengal': [23.23, 87.07],
  'purulia,west bengal': [23.33, 86.36], 'malda,west bengal': [25.01, 88.14],
  'nadia,west bengal': [23.47, 88.56], 'hooghly,west bengal': [22.90, 88.39],
  'paschim medinipur,west bengal': [22.42, 87.32], 'purba medinipur,west bengal': [22.07, 87.90],
  'cooch behar,west bengal': [26.32, 89.45], 'burdwan,west bengal': [23.23, 87.86],
  'ahmedabad,gujarat': [23.02, 72.57], 'surat,gujarat': [21.17, 72.83],
  'vadodara,gujarat': [22.31, 73.18], 'rajkot,gujarat': [22.30, 70.80],
  'gandhinagar,gujarat': [23.22, 72.64], 'kutch,gujarat': [23.73, 69.86],
  'anand,gujarat': [22.56, 72.95], 'mehsana,gujarat': [23.60, 72.39],
  'bhavnagar,gujarat': [21.76, 72.15], 'amreli,gujarat': [21.60, 71.22],
  'junagadh,gujarat': [21.52, 70.46], 'jamnagar,gujarat': [22.47, 70.06],
  'bhopal,madhya pradesh': [23.26, 77.41], 'indore,madhya pradesh': [22.72, 75.86],
  'jabalpur,madhya pradesh': [23.18, 79.99], 'gwalior,madhya pradesh': [26.22, 78.18],
  'rewa,madhya pradesh': [24.53, 81.30], 'sagar,madhya pradesh': [23.84, 78.74],
  'ujjain,madhya pradesh': [23.18, 75.78], 'satna,madhya pradesh': [24.60, 80.83],
  'ratlam,madhya pradesh': [23.33, 75.04], 'datia,madhya pradesh': [25.67, 78.46],
  'thiruvananthapuram,kerala': [8.52, 76.94], 'ernakulam,kerala': [9.93, 76.27],
  'wayanad,kerala': [11.69, 76.13], 'kozhikode,kerala': [11.25, 75.78],
  'thrissur,kerala': [10.52, 76.22], 'palakkad,kerala': [10.78, 76.66],
  'kollam,kerala': [8.89, 76.59], 'malappuram,kerala': [11.07, 76.07],
  'alappuzha,kerala': [9.50, 76.36], 'kottayam,kerala': [9.59, 76.52],
  'idukki,kerala': [9.85, 77.02], 'kannur,kerala': [11.87, 75.37],
  'kasaragod,kerala': [12.50, 74.98], 'pathanamthitta,kerala': [9.27, 76.79],
  'hyderabad,telangana': [17.39, 78.49], 'warangal,telangana': [17.98, 79.59],
  'ranga reddy,telangana': [17.37, 78.32], 'karimnagar,telangana': [18.44, 79.13],
  'khammam,telangana': [17.25, 80.15], 'nizamabad,telangana': [18.67, 78.10],
  'nalgonda,telangana': [17.06, 79.27], 'adilabad,telangana': [19.67, 78.53],
  'medak,telangana': [18.05, 78.27], 'mahabubnagar,telangana': [16.74, 78.00],
  'new delhi,delhi': [28.61, 77.21], 'delhi,delhi': [28.70, 77.10],
  'raipur,chhattisgarh': [21.25, 81.63], 'durg,chhattisgarh': [21.19, 81.28],
  'bilaspur,chhattisgarh': [22.09, 82.14], 'korba,chhattisgarh': [22.35, 82.68],
  'north goa,goa': [15.50, 73.85], 'south goa,goa': [15.17, 74.00],
  'shimla,himachal pradesh': [31.10, 77.17], 'kangra,himachal pradesh': [32.10, 76.27],
  'dehradun,uttarakhand': [30.32, 78.03], 'haridwar,uttarakhand': [29.95, 78.16],
  'ludhiana,punjab': [30.90, 75.86], 'amritsar,punjab': [31.63, 74.87],
  'ranchi,jharkhand': [23.34, 85.31], 'dhanbad,jharkhand': [23.80, 86.45],
  'gurugram,haryana': [28.46, 77.03], 'faridabad,haryana': [28.41, 77.32],
  'srinagar,jammu & kashmir': [34.08, 74.80], 'jammu,jammu & kashmir': [32.73, 74.87],
  'imphal west,manipur': [24.82, 93.94], 'kohima,nagaland': [25.67, 94.11],
  'aizawl,mizoram': [23.73, 92.72], 'east khasi hills,meghalaya': [25.58, 91.88],
  'east sikkim,sikkim': [27.34, 88.59], 'papum pare,arunachal pradesh': [27.10, 93.61],
  'west tripura,tripura': [23.84, 91.28],
  'bhubaneswar,odisha': [20.30, 85.82], 'puri,odisha': [19.81, 85.83],
  'cuttack,odisha': [20.46, 85.88], 'ganjam,odisha': [19.39, 84.86],
  'koraput,odisha': [18.81, 82.71], 'sambalpur,odisha': [21.47, 83.97],
  'visakhapatnam,andhra pradesh': [17.69, 83.22],
};

function getCoords(district, state) {
  const key = `${district.toLowerCase().trim()},${state.toLowerCase().trim()}`;
  return DISTRICT_COORDS[key] || null;
}

function getPopulation(district) {
  const key = district.toLowerCase().trim();
  return (POPULATION_2011[key] || POPULATION_2011['default']) * 1000;
}

function seismicScore(z)  { return {'II':95,'III':70,'IV':45,'V':20}[z]||50; }
function floodScore(r)    { return {'Low':90,'Medium':65,'High':35,'Very High':10}[r]||50; }
function cycloneScore(r)  { return {'None':100,'Low':75,'Medium':50,'High':20,'Very High':5}[r]||70; }

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

// ── Parse CSV ────────────────────────────────────────────────────────────────
const csvText = fs.readFileSync(CSV_PATH, 'utf-8');
const lines = csvText.split(/\r?\n/).filter(Boolean);
const headers = lines[0].split(',').map(h => h.trim().toLowerCase());

console.log(`CSV has ${lines.length - 1} data rows`);

const rows = [];
for (let i = 1; i < lines.length; i++) {
  const cols = lines[i].split(',');
  if (cols.length < 5) continue;

  const stateRaw = cols[1]?.trim().replace(/[^\x20-\x7E]/g, '').trim();
  const districtRaw = cols[2]?.trim().replace(/[^\x20-\x7E]/g, '').trim();
  const totalCrimes = parseInt(cols[cols.length - 1], 10);

  if (!districtRaw || !stateRaw || districtRaw.toLowerCase().includes('total')) continue;
  if (isNaN(totalCrimes)) continue;

  rows.push({ state: stateRaw, district: districtRaw, totalCrimes });
}

console.log(`Parsed ${rows.length} valid district rows`);

// ── Normalize crime scores ───────────────────────────────────────────────────
// Compute crimes_per_100k for each district
const withRates = rows.map(r => {
  const pop = getPopulation(r.district);
  const crimes_per_100k = (r.totalCrimes / pop) * 100000;
  return { ...r, pop, crimes_per_100k };
});

const allRates = withRates.map(r => r.crimes_per_100k).filter(v => isFinite(v) && v > 0);
const p5  = allRates.sort((a,b) => a-b)[Math.floor(allRates.length * 0.05)];
const p95 = allRates[Math.floor(allRates.length * 0.95)];
console.log(`Crime rate range (p5–p95): ${p5?.toFixed(0)} – ${p95?.toFixed(0)} per 100k`);

// Normalize beds
const allBeds = Object.values(STATE_HEALTH_BEDS);
const minB = Math.min(...allBeds), maxB = Math.max(...allBeds);

function calcScores(crimes_per_100k, stateLower) {
  const crimeNorm = 100 - clamp((clamp(crimes_per_100k, p5, p95) - p5) / (p95 - p5), 0, 1) * 100;
  const beds = STATE_HEALTH_BEDS[stateLower] || STATE_HEALTH_BEDS['default'];
  const healthNorm = ((beds - minB) / (maxB - minB)) * 100;
  const seismic = STATE_SEISMIC[stateLower] || 'II';
  const flood   = STATE_FLOOD[stateLower]   || 'Low';
  const cyclone = STATE_CYCLONE[stateLower] || 'None';
  const disasterNorm = (seismicScore(seismic) + floodScore(flood) + cycloneScore(cyclone)) / 3;
  const composite = crimeNorm * 0.4 + healthNorm * 0.3 + disasterNorm * 0.3;
  return {
    crime_score: Math.round(crimeNorm * 10) / 10,
    health_score: Math.round(healthNorm * 10) / 10,
    disaster_score: Math.round(disasterNorm * 10) / 10,
    composite_score: Math.round(composite * 10) / 10,
    seismic, flood, cyclone, beds,
  };
}

// ── Write to DB ──────────────────────────────────────────────────────────────
const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
const schema = fs.readFileSync(SCHEMA, 'utf-8');
db.exec(schema);
db.exec('DELETE FROM district_safety;');

const insert = db.prepare(`
  INSERT INTO district_safety
    (name, state, crimes_per_100k, hospital_beds_per_1000, seismic_zone, flood_risk, cyclone_risk,
     population, lat, lon, crime_score, health_score, disaster_score, composite_score, data_year)
  VALUES
    (@name, @state, @crimes_per_100k, @hospital_beds_per_1000, @seismic_zone, @flood_risk, @cyclone_risk,
     @population, @lat, @lon, @crime_score, @health_score, @disaster_score, @composite_score, @data_year)
`);

let inserted = 0, skipped_no_coords = 0;

const seedAll = db.transaction(rows => {
  for (const r of rows) {
    const stateLower = r.state.toLowerCase().replace(/\*/g,'').trim();
    const scores = calcScores(r.crimes_per_100k, stateLower);
    const coords = getCoords(r.district, r.state);

    insert.run({
      name:  r.district,
      state: r.state,
      crimes_per_100k:       Math.round(r.crimes_per_100k),
      hospital_beds_per_1000: scores.beds,
      seismic_zone:  scores.seismic,
      flood_risk:    scores.flood,
      cyclone_risk:  scores.cyclone,
      population:    r.pop,
      lat:  coords ? coords[0] : null,
      lon:  coords ? coords[1] : null,
      crime_score:    scores.crime_score,
      health_score:   scores.health_score,
      disaster_score: scores.disaster_score,
      composite_score: scores.composite_score,
      data_year: '2011 (NCRB)',
    });
    inserted++;
    if (!coords) skipped_no_coords++;
  }
});

seedAll(withRates);

const { n } = db.prepare('SELECT COUNT(*) as n FROM district_safety').get();
console.log(`\n✅ Inserted ${n} districts from REAL NCRB 2011 data`);
console.log(`   ${skipped_no_coords} districts have no lat/lon (still in DB, shown in panel when clicked via GeoJSON)`);
console.log(`   Source: NCRB "Crime in India 2011" — Total IPC cognizable crimes, district-wise`);
db.close();
