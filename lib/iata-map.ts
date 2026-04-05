const CITY_TO_IATA: Record<string, string> = {
  // Israel
  "תל אביב": "TLV",
  "אילת": "ETH",
  "חיפה": "HFA",

  // Europe
  "לונדון": "LHR",
  "פריז": "CDG",
  "רומא": "FCO",
  "ברצלונה": "BCN",
  "מדריד": "MAD",
  "ברלין": "BER",
  "אמסטרדם": "AMS",
  "וינה": "VIE",
  "פראג": "PRG",
  "בודפשט": "BUD",
  "ורשה": "WAW",
  "אתונה": "ATH",
  "איסטנבול": "IST",
  "ליסבון": "LIS",
  "דבלין": "DUB",
  "ציריך": "ZRH",
  "ברוסל": "BRU",
  "קופנהגן": "CPH",
  "סטוקהולם": "ARN",
  "אוסלו": "OSL",
  "הלסינקי": "HEL",
  "מילאנו": "MXP",
  "ניס": "NCE",
  "קרקוב": "KRK",
  "בוקרשט": "OTP",
  "סופיה": "SOF",

  // Asia
  "טוקיו": "NRT",
  "בנגקוק": "BKK",
  "סינגפור": "SIN",
  "דובאי": "DXB",
  "אבו דאבי": "AUH",
  "הונג קונג": "HKG",
  "בייג'ינג": "PEK",
  "שנגחאי": "PVG",
  "סיאול": "ICN",
  "מומבאי": "BOM",
  "ניו דלהי": "DEL",
  "קואלה לומפור": "KUL",
  "ג'קרטה": "CGK",
  "בלי": "DPS",
  "פוקט": "HKT",
  "קטמנדו": "KTM",
  "קולומבו": "CMB",

  // Americas
  "ניו יורק": "JFK",
  "לוס אנג'לס": "LAX",
  "מיאמי": "MIA",
  "שיקגו": "ORD",
  "טורונטו": "YYZ",
  "ונקובר": "YVR",
  "מקסיקו סיטי": "MEX",
  "קנקון": "CUN",
  "בוגוטה": "BOG",
  "בואנוס איירס": "EZE",
  "סאו פאולו": "GRU",
  "ריו דה ז'נרו": "GIG",
  "ליאמה": "LIM",
  "סנטיאגו": "SCL",

  // Africa & Middle East
  "קהיר": "CAI",
  "עמאן": "AMM",
  "בירות": "BEY",
  "קזבלנקה": "CMN",
  "נאירובי": "NBO",
  "יוהנסבורג": "JNB",
  "כייפטאון": "CPT",

  // Australia
  "סידני": "SYD",
  "מלבורן": "MEL",
  "בריסבן": "BNE",
};

export function cityToIata(city: string): string {
  // Exact match
  if (CITY_TO_IATA[city]) return CITY_TO_IATA[city];

  // Partial match
  const lower = city.toLowerCase();
  for (const [key, code] of Object.entries(CITY_TO_IATA)) {
    if (key.includes(city) || city.includes(key)) return code;
    if (lower.includes(key.toLowerCase())) return code;
  }

  // Default: assume user typed an IATA code already (uppercase 3 letters)
  if (/^[A-Z]{3}$/.test(city)) return city;

  return "TLV"; // fallback to origin
}

export const DEFAULT_ORIGIN = "TLV";
