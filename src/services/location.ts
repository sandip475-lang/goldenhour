import { formatCoords } from '../utils/format';

const NOMINATIM_CACHE_KEY = 'goldenhour-nominatim-cache-v1';

interface CachedGeocode {
  address: string;
  ts: number;
}

function readGeocodeCache(): Record<string, CachedGeocode> {
  try {
    const raw = localStorage.getItem(NOMINATIM_CACHE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, CachedGeocode>) : {};
  } catch {
    return {};
  }
}

function writeGeocodeCache(cache: Record<string, CachedGeocode>): void {
  try {
    localStorage.setItem(NOMINATIM_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore storage quota errors
  }
}

export async function reverseGeocode(lat: number, lng: number): Promise<string> {
  const key = `${lat.toFixed(3)},${lng.toFixed(3)}`;
  const cache = readGeocodeCache();
  const hit = cache[key];
  if (hit && Date.now() - hit.ts < 1000 * 60 * 60 * 24 * 7) {
    return hit.address;
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return formatCoords(lat, lng);
  }

  try {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
      lat
    )}&lon=${encodeURIComponent(lng)}&zoom=17&addressdetails=1`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    });
    window.clearTimeout(timeoutId);

    if (!res.ok) {
      return formatCoords(lat, lng);
    }
    const data = (await res.json()) as {
      display_name?: string;
      address?: Record<string, string>;
    };

    const parts: string[] = [];
    const addr = data.address ?? {};
    const road = addr.road || addr.highway || addr.pedestrian;
    const suburb = addr.suburb || addr.neighbourhood || addr.village || addr.town;
    const city = addr.city || addr.state_district || addr.county;
    if (road) parts.push(road);
    if (suburb) parts.push(suburb);
    if (city && city !== suburb) parts.push(city);

    const formatted =
      parts.length > 0
        ? parts.join(', ')
        : data.display_name?.split(',').slice(0, 3).join(',').trim() || formatCoords(lat, lng);

    cache[key] = { address: formatted, ts: Date.now() };
    writeGeocodeCache(cache);
    return formatted;
  } catch {
    return formatCoords(lat, lng);
  }
}

export type GpsErrorKind = 'permission' | 'timeout' | 'unsupported';

export function getCurrentPositionAsync(): Promise<{
  lat: number;
  lng: number;
  accuracyMeters: number;
}> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('unsupported' satisfies GpsErrorKind));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracyMeters: Math.max(1, Math.round(pos.coords.accuracy || 10)),
        });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          reject(new Error('permission' satisfies GpsErrorKind));
        } else {
          reject(new Error('timeout' satisfies GpsErrorKind));
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 15000,
      }
    );
  });
}
