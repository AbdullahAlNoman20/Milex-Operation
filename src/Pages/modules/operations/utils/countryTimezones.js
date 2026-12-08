// src/Pages/modules/operations/utils/countryTimezones.js
// Main time zone of a country (the capital / business centre). Used to show the local time next to the pickup date.
const TZ = {
  Bangladesh: 'Asia/Dhaka', China: 'Asia/Shanghai', 'Hong Kong': 'Asia/Hong_Kong', Macau: 'Asia/Macau', Taiwan: 'Asia/Taipei', India: 'Asia/Kolkata', Pakistan: 'Asia/Karachi', 'Sri Lanka': 'Asia/Colombo',
  Nepal: 'Asia/Kathmandu', Bhutan: 'Asia/Thimphu', Maldives: 'Indian/Maldives', Afghanistan: 'Asia/Kabul', Iran: 'Asia/Tehran', Iraq: 'Asia/Baghdad', Israel: 'Asia/Jerusalem', Jordan: 'Asia/Amman',
  Lebanon: 'Asia/Beirut', Syria: 'Asia/Damascus', Turkey: 'Europe/Istanbul', 'Saudi Arabia': 'Asia/Riyadh', 'United Arab Emirates': 'Asia/Dubai', Qatar: 'Asia/Qatar', Kuwait: 'Asia/Kuwait', Bahrain: 'Asia/Bahrain',
  Oman: 'Asia/Muscat', Yemen: 'Asia/Aden', Japan: 'Asia/Tokyo', 'South Korea': 'Asia/Seoul', 'North Korea': 'Asia/Pyongyang', Mongolia: 'Asia/Ulaanbaatar', Thailand: 'Asia/Bangkok', Vietnam: 'Asia/Ho_Chi_Minh',
  Cambodia: 'Asia/Phnom_Penh', Laos: 'Asia/Vientiane', Myanmar: 'Asia/Yangon', Malaysia: 'Asia/Kuala_Lumpur', Singapore: 'Asia/Singapore', Indonesia: 'Asia/Jakarta', Philippines: 'Asia/Manila', Brunei: 'Asia/Brunei',
  Kazakhstan: 'Asia/Almaty', Uzbekistan: 'Asia/Tashkent', Russia: 'Europe/Moscow', Ukraine: 'Europe/Kyiv', Belarus: 'Europe/Minsk', Poland: 'Europe/Warsaw', Germany: 'Europe/Berlin', France: 'Europe/Paris',
  Italy: 'Europe/Rome', Spain: 'Europe/Madrid', Portugal: 'Europe/Lisbon', Netherlands: 'Europe/Amsterdam', Belgium: 'Europe/Brussels', Switzerland: 'Europe/Zurich', Austria: 'Europe/Vienna', Sweden: 'Europe/Stockholm',
  Norway: 'Europe/Oslo', Denmark: 'Europe/Copenhagen', Finland: 'Europe/Helsinki', Ireland: 'Europe/Dublin', 'United Kingdom': 'Europe/London', Greece: 'Europe/Athens', Romania: 'Europe/Bucharest', Bulgaria: 'Europe/Sofia',
  Hungary: 'Europe/Budapest', 'Czech Republic': 'Europe/Prague', Slovakia: 'Europe/Bratislava', Serbia: 'Europe/Belgrade', Croatia: 'Europe/Zagreb', Lithuania: 'Europe/Vilnius', Latvia: 'Europe/Riga', Estonia: 'Europe/Tallinn',
  Iceland: 'Atlantic/Reykjavik', Egypt: 'Africa/Cairo', Libya: 'Africa/Tripoli', Tunisia: 'Africa/Tunis', Algeria: 'Africa/Algiers', Morocco: 'Africa/Casablanca', Nigeria: 'Africa/Lagos', Ghana: 'Africa/Accra',
  Kenya: 'Africa/Nairobi', Ethiopia: 'Africa/Addis_Ababa', Tanzania: 'Africa/Dar_es_Salaam', Uganda: 'Africa/Kampala', 'South Africa': 'Africa/Johannesburg', Mauritius: 'Indian/Mauritius', Madagascar: 'Indian/Antananarivo',
  'United States': 'America/New_York', Canada: 'America/Toronto', Mexico: 'America/Mexico_City', Brazil: 'America/Sao_Paulo', Argentina: 'America/Argentina/Buenos_Aires', Chile: 'America/Santiago', Colombia: 'America/Bogota',
  Peru: 'America/Lima', Venezuela: 'America/Caracas', Ecuador: 'America/Guayaquil', Cuba: 'America/Havana', 'Dominican Republic': 'America/Santo_Domingo', Panama: 'America/Panama', Australia: 'Australia/Sydney',
  'New Zealand': 'Pacific/Auckland', Fiji: 'Pacific/Fiji',
};

export const timezoneOf = (country) => TZ[Object.keys(TZ).find((k) => k.toLowerCase() === String(country || '').trim().toLowerCase())] || null;

// "14:32 · UTC+8 (Asia/Shanghai)"
export const localTimeLabel = (country, now = new Date()) => {
  const tz = timezoneOf(country);
  if (!tz) return '';
  try {
    const time = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false }).format(now);
    const off = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'shortOffset' }).formatToParts(now).find((p) => p.type === 'timeZoneName')?.value || '';
    return `${time} · ${off.replace('GMT', 'UTC')} (${tz.split('/').pop().replace(/_/g, ' ')})`;
  } catch { return ''; }
};
