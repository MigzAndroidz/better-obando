import { useEffect, useRef } from 'react';
import {
  LngLatBounds,
  Map,
  Marker,
  NavigationControl,
  setWorkerUrl,
} from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';

setWorkerUrl(maplibreWorkerUrl);

export interface MapMarker {
  id: string;
  latitude: number;
  longitude: number;
  title: string;
  detail: string;
}

const LIGHT_STYLE = 'https://tiles.openfreemap.org/styles/liberty';

export default function CivicMap({
  markers,
  selectedId,
  onSelect,
  label,
}: {
  markers: MapMarker[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  label: string;
}) {
  const holder = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Map | null>(null);
  const onSelectRef = useRef(onSelect);
  const skipFly = useRef(true);

  useEffect(() => {
    onSelectRef.current = onSelect;
  });

  useEffect(() => {
    const element = holder.current;
    if (!element) return;
    const color =
      getComputedStyle(document.documentElement)
        .getPropertyValue('--royal')
        .trim() || '#0038a8';
    const map = new Map({
      container: element,
      style: LIGHT_STYLE,
      center: [120.93, 14.72],
      zoom: 12,
    });
    map.addControl(new NavigationControl({ showCompass: false }), 'top-right');
    mapRef.current = map;

    const bounds = new LngLatBounds();
    markers.forEach(marker => {
      bounds.extend([marker.longitude, marker.latitude]);
    });
    map.once('load', () => {
      if (!bounds.isEmpty()) {
        map.fitBounds(bounds, { padding: 36, maxZoom: 13, duration: 0 });
      }
    });
    const pins = markers.map(marker => {
      const pin = new Marker({ color })
        .setLngLat([marker.longitude, marker.latitude])
        .addTo(map);
      const button = pin.getElement();
      button.setAttribute('role', 'button');
      button.setAttribute('tabindex', '0');
      button.setAttribute('aria-label', `${marker.title}. ${marker.detail}`);
      const choose = () => onSelectRef.current(marker.id);
      button.addEventListener('click', choose);
      button.addEventListener('keydown', (event: KeyboardEvent) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          choose();
        }
      });
      return pin;
    });

    return () => {
      pins.forEach(pin => pin.remove());
      map.remove();
      mapRef.current = null;
    };
  }, [markers]);

  useEffect(() => {
    if (skipFly.current) {
      skipFly.current = false;
      return;
    }
    const map = mapRef.current;
    const selected = markers.find(marker => marker.id === selectedId);
    if (!map || !selected) return;
    map.flyTo({
      center: [selected.longitude, selected.latitude],
      zoom: Math.max(map.getZoom(), 13),
    });
  }, [markers, selectedId]);

  return (
    <div
      ref={holder}
      role="application"
      aria-label={label}
      className="h-80 w-full overflow-hidden rounded-2xl border border-line sm:h-[26rem]"
    />
  );
}
