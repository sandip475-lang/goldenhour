import { HospitalPlace } from '../types/goldenhour';
import { haversineKm } from '../utils/format';

const HOSPITAL_CACHE_KEY = 'goldenhour-hospitals-cache-v1';

interface CachedHospitals {
  key: string;
  ts: number;
  items: HospitalPlace[];
}

export const DEMO_HOSPITALS: HospitalPlace[] = [
  {
    id: 'demo-hosp-1',
    name: 'Lokmanya Emergency & Trauma Care',
    lat: 18.6412,
    lng: 73.7764,
    distanceKm: 2.8,
    phone: '+912027651100',
    emergencyTag: 'yes',
  },
  {
    id: 'demo-hosp-2',
    name: 'Aditya Birla Memorial Hospital',
    lat: 18.6245,
    lng: 73.7745,
    distanceKm: 3.1,
    phone: '+912030717500',
    emergencyTag: 'yes',
  },
  {
    id: 'demo-hosp-3',
    name: 'Sterling Multispeciality Highway Unit',
    lat: 18.6531,
    lng: 73.7652,
    distanceKm: 4.5,
    phone: '+912027658900',
    emergencyTag: 'yes',
  },
  {
    id: 'demo-hosp-4',
    name: 'Yashwantrao Chavan Memorial Hospital (YCM)',
    lat: 18.6224,
    lng: 73.8168,
    distanceKm: 2.1,
    phone: '+912027421234',
    emergencyTag: 'yes',
  },
];

export function readCachedHospitals(lat?: number | null, lng?: number | null): HospitalPlace[] {
  try {
    const raw = localStorage.getItem(HOSPITAL_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CachedHospitals;
    if (!Array.isArray(parsed.items)) return [];
    if (lat != null && lng != null) {
      return parsed.items
        .map((h) => ({ ...h, distanceKm: haversineKm(lat, lng, h.lat, h.lng) }))
        .sort((a, b) => a.distanceKm - b.distanceKm);
    }
    return parsed.items;
  } catch {
    return [];
  }
}

function saveCachedHospitals(key: string, items: HospitalPlace[]): void {
  try {
    const payload: CachedHospitals = { key, ts: Date.now(), items };
    localStorage.setItem(HOSPITAL_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota issues
  }
}

async function queryOverpass(lat: number, lng: number, radiusMeters: number): Promise<HospitalPlace[]> {
  const query = `
    [out:json][timeout:12];
    (
      node["amenity"="hospital"](around:${radiusMeters},${lat},${lng});
      way["amenity"="hospital"](around:${radiusMeters},${lat},${lng});
      relation["amenity"="hospital"](around:${radiusMeters},${lat},${lng});
    );
    out center tags 30;
  `;

  const response = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
    body: `data=${encodeURIComponent(query)}`,
  });

  if (!response.ok) {
    throw new Error(`Overpass HTTP ${response.status}`);
  }

  const data = (await response.json()) as {
    elements?: Array<{
      id: number;
      type: string;
      lat?: number;
      lon?: number;
      center?: { lat: number; lon: number };
      tags?: Record<string, string>;
    }>;
  };

  const results: HospitalPlace[] = [];
  for (const el of data.elements ?? []) {
    const elLat = el.lat ?? el.center?.lat;
    const elLng = el.lon ?? el.center?.lon;
    if (typeof elLat !== 'number' || typeof elLng !== 'number') continue;

    const tags = el.tags ?? {};
    const name = tags.name || tags['name:en'] || 'Hospital';
    const phone = tags.phone || tags['contact:phone'] || tags['emergency:phone'] || null;
    results.push({
      id: `${el.type}-${el.id}`,
      name,
      lat: elLat,
      lng: elLng,
      distanceKm: haversineKm(lat, lng, elLat, elLng),
      phone,
      emergencyTag: tags.emergency ?? null,
    });
  }

  return results.sort((a, b) => a.distanceKm - b.distanceKm).slice(0, 20);
}

async function queryWithRetry(lat: number, lng: number, radiusMeters: number): Promise<HospitalPlace[]> {
  let lastErr: unknown;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      return await queryOverpass(lat, lng, radiusMeters);
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
    }
  }
  throw lastErr;
}

export async function fetchNearbyHospitals(
  lat: number,
  lng: number,
  onRadiusChange?: (radiusKm: number) => void
): Promise<{ hospitals: HospitalPlace[]; radiusKm: number; fromCache: boolean }> {
  const cacheKey = `${lat.toFixed(2)},${lng.toFixed(2)}`;

  onRadiusChange?.(10);
  let hospitals = await queryWithRetry(lat, lng, 10000);
  let radiusKm = 10;

  if (hospitals.length < 3) {
    onRadiusChange?.(25);
    hospitals = await queryWithRetry(lat, lng, 25000);
    radiusKm = 25;
  }

  saveCachedHospitals(cacheKey, hospitals);
  return { hospitals, radiusKm, fromCache: false };
}
