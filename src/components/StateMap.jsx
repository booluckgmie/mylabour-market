import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import coords from '../data/state-coords.json';

const ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services';
const OSM_CREDIT = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
const LAYERS = {
  'Esri Streets': () => L.tileLayer(`${ESRI}/World_Street_Map/MapServer/tile/{z}/{y}/{x}`, { maxZoom: 18, attribution: 'Tiles &copy; Esri' }),
  'Esri Light Gray': () => L.layerGroup(['Base', 'Reference'].map((part) => L.tileLayer(
    `${ESRI}/Canvas/World_Light_Gray_${part}/MapServer/tile/{z}/{y}/{x}`, { maxZoom: 16, attribution: 'Tiles &copy; Esri' },
  ))),
  OpenTopoMap: () => L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
    maxZoom: 17, attribution: `${OSM_CREDIT}, SRTM | &copy; <a href="https://opentopomap.org">OpenTopoMap</a> (CC-BY-SA)`,
  }),
  'OSM Standard': () => L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: OSM_CREDIT }),
};
const DEFAULT = 'Esri Streets';
const savedLayer = () => { try { const n = localStorage.getItem('basemap'); return n in LAYERS ? n : DEFAULT; } catch { return DEFAULT; } };
const MALAYSIA = L.latLngBounds(Object.values(coords));

export default function StateMap({ states, selected, alertState, onSelect }) {
  const el = useRef(null);
  const map = useRef(null);
  const markers = useRef({});
  const select = useRef(onSelect);
  select.current = onSelect;

  useEffect(() => {
    // Wheel zoom stays off until the map is clicked, so the page still scrolls.
    const m = L.map(el.current, { scrollWheelZoom: false, zoomSnap: 0.25 }).fitBounds(MALAYSIA, { padding: [24, 24] });
    map.current = m;
    m.on('focus click', () => m.scrollWheelZoom.enable());
    m.on('blur mouseout', () => m.scrollWheelZoom.disable());

    const layers = Object.fromEntries(Object.entries(LAYERS).map(([name, make]) => [name, make()]));
    layers[savedLayer()].addTo(m);
    L.control.layers(layers, null, { position: 'topright' }).addTo(m);
    m.on('baselayerchange', (e) => { try { localStorage.setItem('basemap', e.name); } catch { /* private mode */ } });

    const max = Math.max(...states.map((s) => s.median));
    // Small markers are added last so they stay on top where states crowd together.
    for (const s of [...states].sort((a, b) => b.median - a.median)) {
      if (!coords[s.state]) continue;
      const marker = L.circleMarker(coords[s.state], { radius: 6 + (s.median / max) * 8 })
        .bindTooltip(`<strong>${s.state}</strong><br>RM${s.median.toLocaleString('en-MY')} · ${s.u_rate.toFixed(1)}% unemployed`)
        .on('click', () => select.current(s.state))
        .addTo(m);
      markers.current[s.state] = marker;
    }

    const resize = new ResizeObserver(() => m.invalidateSize());
    resize.observe(el.current);
    return () => { resize.disconnect(); markers.current = {}; m.remove(); };
  }, [states]);

  useEffect(() => {
    for (const [name, marker] of Object.entries(markers.current)) {
      const on = name === selected;
      marker.setStyle({ color: on ? '#111725' : '#fff', weight: on ? 4 : 2, fillColor: name === alertState ? '#c2540a' : '#34466c', fillOpacity: 0.9 });
      marker.getElement()?.setAttribute('data-state', name);
      if (on) marker.bringToFront();
    }
  }, [selected, alertState, states]);

  return <div ref={el} className="map" role="region" aria-label="Map of Malaysia with one marker per state. The same states are listed below as buttons." />;
}
