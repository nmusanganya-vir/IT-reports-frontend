'use client';

import { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Secteur, Site } from '@/types';

interface MapViewProps {
  secteurs: Secteur[];
  sites: Site[];
}

// --- Icône Secteur (orange, plus grande, icône carte) ---
const secteurIcon = L.divIcon({
  className: 'custom-marker-secteur',
  html: `<div style="background:#ea580c;border-radius:50%;width:40px;height:40px;display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.35);">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/>
      <line x1="8" y1="2" x2="8" y2="18"/>
      <line x1="16" y1="6" x2="16" y2="22"/>
    </svg>
  </div>`,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
  popupAnchor: [0, -22],
});

// --- Icône Site (bleu, plus petite, icône pin) ---
const siteIcon = L.divIcon({
  className: 'custom-marker-site',
  html: `<div style="background:#0ea5e9;border-radius:50%;width:32px;height:32px;display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.35);">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
      <circle cx="12" cy="10" r="3"/>
    </svg>
  </div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

// Composant utilitaire pour ajuster la vue à l'ensemble des marqueurs
function FitBounds({ bounds }: { bounds: L.LatLngBoundsExpression | null }) {
  const map = useMap();
  useEffect(() => {
    if (bounds) {
      map.fitBounds(bounds, { padding: [60, 60], maxZoom: 15 });
    }
  }, [bounds, map]);
  return null;
}

export default function MapView({ secteurs, sites }: MapViewProps) {
  const secteursValides = useMemo(
    () => secteurs.filter(s => s.latitude != null && s.longitude != null),
    [secteurs]
  );
  const sitesValides = useMemo(
    () => sites.filter(s => s.latitude != null && s.longitude != null),
    [sites]
  );

  const bounds = useMemo(() => {
    const points: [number, number][] = [
      ...secteursValides.map(s => [Number(s.latitude), Number(s.longitude)] as [number, number]),
      ...sitesValides.map(s => [Number(s.latitude), Number(s.longitude)] as [number, number]),
    ];
    if (points.length === 0) return null;
    return L.latLngBounds(points);
  }, [secteursValides, sitesValides]);

  const center: [number, number] = bounds
    ? [bounds.getCenter().lat, bounds.getCenter().lng]
    : [48.8566, 2.3522]; // Paris par défaut si aucune donnée

  if (secteursValides.length === 0 && sitesValides.length === 0) {
    return (
      <div className="flex items-center justify-center h-full bg-slate-50 rounded-lg border">
        <div className="text-center text-slate-500">
          <p className="font-medium">Aucune coordonnée disponible</p>
          <p className="text-sm mt-1">Les secteurs et sites n'ont pas encore de coordonnées définies.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={center}
        zoom={12}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds bounds={bounds} />

        {secteursValides.map(s => (
          <Marker
            key={`secteur-${s.id}`}
            position={[Number(s.latitude), Number(s.longitude)]}
            icon={secteurIcon}
          >
            <Popup>
              <div className="min-w-[180px]">
                <div className="text-[10px] uppercase font-bold text-orange-600 mb-1">Secteur</div>
                <div className="font-bold text-slate-900 text-base">{s.nom}</div>
                {s.description && <div className="text-xs text-slate-600 mt-1">{s.description}</div>}
                <div className="text-[10px] text-slate-400 mt-2 font-mono">
                  {Number(s.latitude).toFixed(4)}, {Number(s.longitude).toFixed(4)}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}

        {sitesValides.map(s => (
          <Marker
            key={`site-${s.id}`}
            position={[Number(s.latitude), Number(s.longitude)]}
            icon={siteIcon}
          >
            <Popup>
              <div className="min-w-[180px]">
                <div className="text-[10px] uppercase font-bold text-sky-600 mb-1">Site</div>
                <div className="font-bold text-slate-900 text-base">{s.nom}</div>
                {s.description && <div className="text-xs text-slate-600 mt-1">{s.description}</div>}
                <div className="text-[10px] text-slate-400 mt-2 font-mono">
                  {Number(s.latitude).toFixed(4)}, {Number(s.longitude).toFixed(4)}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Légende en overlay */}
      <div className="absolute right-2 top-2 z-[1000] max-w-[calc(100%-1rem)] rounded-lg border bg-white/95 px-3 py-2 text-xs shadow-lg sm:right-4 sm:top-4 sm:px-4 sm:py-3 sm:text-sm">
        <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-800 sm:mb-2 sm:text-xs">Légende</div>
        <div className="flex items-center gap-2 mb-1.5">
          <div className="w-4 h-4 rounded-full bg-[#ea580c] border-2 border-white shadow"></div>
          <span className="text-slate-700">Secteur ({secteursValides.length})</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-[#0ea5e9] border-2 border-white shadow"></div>
          <span className="text-slate-700">Site ({sitesValides.length})</span>
        </div>
      </div>
    </div>
  );
}
