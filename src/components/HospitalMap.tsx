import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { HospitalPlace } from '../types/goldenhour';

interface HospitalMapProps {
  centerLat: number;
  centerLng: number;
  hospitals: HospitalPlace[];
  selectedHospitalId: string | null;
  onSelectHospital: (id: string) => void;
}

export function HospitalMap({
  centerLat,
  centerLng,
  hospitals,
  selectedHospitalId,
  onSelectHospital,
}: HospitalMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [centerLat, centerLng],
      zoom: 13,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 18,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();
    map.setView([centerLat, centerLng], 12);

    // User location marker
    L.circleMarker([centerLat, centerLng], {
      radius: 8,
      color: '#FFFFFF',
      weight: 3,
      fillColor: '#D62828',
      fillOpacity: 1,
    })
      .bindPopup('Your location')
      .addTo(group);

    // Hospital markers
    hospitals.forEach((h) => {
      const selected = h.id === selectedHospitalId;
      const marker = L.circleMarker([h.lat, h.lng], {
        radius: selected ? 10 : 7,
        color: '#FFFFFF',
        weight: 2,
        fillColor: selected ? '#111111' : '#2A9D4A',
        fillOpacity: 0.95,
      });
      marker.bindPopup(`<strong>${h.name}</strong><br/>${h.distanceKm} km`);
      marker.on('click', () => onSelectHospital(h.id));
      marker.addTo(group);
    });
  }, [centerLat, centerLng, hospitals, selectedHospitalId, onSelectHospital]);

  return (
    <div
      ref={containerRef}
      aria-label="Nearby hospitals map"
      className="w-full h-52 rounded-lg overflow-hidden border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container z-10"
    />
  );
}
