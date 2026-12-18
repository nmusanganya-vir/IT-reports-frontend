'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { GeoJSON as LeafletGeoJSON, MapContainer, Marker, Popup, ScaleControl, TileLayer, ZoomControl, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { GeoJsonObject } from 'geojson';
import virungaBoundary from '@/data/virunga-national-park.json';
import { Secteur, Site } from '@/types';

interface MapViewProps {
  secteurs: Secteur[];
  sites: Site[];
}

type BasemapId = 'hybrid' | 'satellite' | 'streets' | 'osm';

const MAPTILER_KEY = process.env.NEXT_PUBLIC_MAPTILER_KEY?.trim();
const OSM_TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const MAPTILER_STYLES: Record<Exclude<BasemapId, 'osm'>, string> = {
  hybrid: 'hybrid-v4',
  satellite: 'satellite-v4',
  streets: 'streets-v4',
};
const MAPTILER_ATTRIBUTION =
  '<a href="https://www.maptiler.com/copyright/" target="_blank" rel="noopener">© MapTiler</a> <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>';
const OSM_ATTRIBUTION =
  '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>';
const VIRUNGA_GEOJSON = virungaBoundary as unknown as GeoJsonObject;
const VIRUNGA_BOUNDS = L.geoJSON(VIRUNGA_GEOJSON).getBounds();
const VIRUNGA_STYLE: L.PathOptions = {
  color: '#166534',
  weight: 2.5,
  opacity: 0.95,
  fillColor: '#22c55e',
  fillOpacity: 0.24,
};

const BASEMAP_OPTIONS: { id: BasemapId; label: string }[] = [
  { id: 'hybrid', label: 'Hybride' },
  { id: 'satellite', label: 'Satellite' },
  { id: 'streets', label: 'Rues' },
  { id: 'osm', label: 'OSM' },
];

// Icône Secteur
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

// Icône Site
const siteIcon = L.divIcon({
  className: 'custom-marker-site',
  html: `<div style="background:#0284c7;border-radius:50%;width:34px;height:34px;display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.35);">
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
      <circle cx="12" cy="10" r="3"/>
    </svg>
  </div>`,
  iconSize: [34, 34],
  iconAnchor: [17, 34],
  popupAnchor: [0, -34],
});

function FitBounds({ bounds }: { bounds: L.LatLngBounds }) {
  const map = useMap();

  useEffect(() => {
    const southWest = bounds.getSouthWest();
    const northEast = bounds.getNorthEast();

    if (southWest.equals(northEast)) {
      map.setView(bounds.getCenter(), 16);
      return;
    }

    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 16 });
  }, [bounds, map]);

  return null;
}

function MapInstanceBridge({ onReady }: { onReady: (map: L.Map) => void }) {
  const map = useMap();
  useEffect(() => onReady(map), [map, onReady]);
  return null;
}

function hasValidCoordinates(latitude: number | null | undefined, longitude: number | null | undefined) {
  if (latitude == null || longitude == null) return false;
  return Number.isFinite(Number(latitude))
    && Number.isFinite(Number(longitude))
    && Number(latitude) >= -90
    && Number(latitude) <= 90
    && Number(longitude) >= -180
    && Number(longitude) <= 180;
}

export default function MapView({ secteurs, sites }: MapViewProps) {
  const secteursValides = useMemo(
    () => secteurs.filter((secteur) => hasValidCoordinates(secteur.latitude, secteur.longitude)),
    [secteurs],
  );
  const sitesValides = useMemo(
    () => sites.filter((site) => hasValidCoordinates(site.latitude, site.longitude)),
    [sites],
  );
  const [basemap, setBasemap] = useState<BasemapId>(MAPTILER_KEY ? 'hybrid' : 'osm');
  const [mapInstance, setMapInstance] = useState<L.Map | null>(null);
  const handleMapReady = useCallback((map: L.Map) => setMapInstance(map), []);

  const bounds = useMemo(() => {
    const points: L.LatLngExpression[] = [
      VIRUNGA_BOUNDS.getSouthWest(),
      VIRUNGA_BOUNDS.getNorthEast(),
      ...secteursValides.map((secteur) => [Number(secteur.latitude), Number(secteur.longitude)] as [number, number]),
      ...sitesValides.map((site) => [Number(site.latitude), Number(site.longitude)] as [number, number]),
    ];
    return points.length ? L.latLngBounds(points) : null;
  }, [secteursValides, sitesValides]);

  const activeBasemap = MAPTILER_KEY ? basemap : 'osm';
  const tileUrl = activeBasemap === 'osm'
    ? OSM_TILE_URL
    : `https://api.maptiler.com/maps/${MAPTILER_STYLES[activeBasemap]}/256/{z}/{x}/{y}@2x.png?key=${encodeURIComponent(MAPTILER_KEY ?? '')}`;
  const attribution = activeBasemap === 'osm' ? OSM_ATTRIBUTION : MAPTILER_ATTRIBUTION;

  const fitAllMarkers = () => {
    if (!mapInstance || !bounds) return;
    const southWest = bounds.getSouthWest();
    const northEast = bounds.getNorthEast();
    if (southWest.equals(northEast)) {
      mapInstance.setView(bounds.getCenter(), 16);
      return;
    }
    mapInstance.fitBounds(bounds, { padding: [48, 48], maxZoom: 16 });
  };

  if (!bounds) {
    return (
      <div className="flex h-full items-center justify-center rounded-lg border bg-slate-50 px-5">
        <div className="max-w-sm text-center text-slate-500">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-400 shadow-sm">
            <span aria-hidden="true" className="text-xl">⌖</span>
          </div>
          <p className="font-semibold text-slate-700">Aucune coordonnée disponible</p>
          <p className="mt-1 text-sm">Les secteurs et les sites n’ont pas encore de coordonnées valides.</p>
        </div>
      </div>
    );
  }

  const basemapButtons = BASEMAP_OPTIONS.map((option) => {
    const unavailable = !MAPTILER_KEY && option.id !== 'osm';
    const selected = activeBasemap === option.id;
    return (
      <button
        key={option.id}
        type="button"
        aria-pressed={selected}
        aria-label={`Afficher le fond ${option.label}`}
        title={unavailable ? 'Ajoutez NEXT_PUBLIC_MAPTILER_KEY pour activer ce fond.' : option.label}
        disabled={unavailable}
        onClick={() => setBasemap(option.id)}
        className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors sm:px-3 ${
          selected
            ? 'bg-slate-900 text-white shadow-sm'
            : unavailable
              ? 'cursor-not-allowed text-slate-300'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
        }`}
      >
        {option.label}
      </button>
    );
  });

  return (
    <div className="relative h-full w-full overflow-hidden rounded-lg bg-slate-100" role="region" aria-label="Carte des secteurs et sites">
      <MapContainer
        center={bounds.getCenter()}
        zoom={12}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom
        zoomControl={false}
        maxZoom={20}
      >
        <TileLayer
          key={activeBasemap}
          attribution={attribution}
          url={tileUrl}
          minZoom={1}
          maxZoom={20}
          maxNativeZoom={19}
          detectRetina
          updateWhenIdle
          keepBuffer={3}
        />
        <ZoomControl position="topleft" />
        <ScaleControl position="bottomleft" metric imperial={false} />
        <MapInstanceBridge onReady={handleMapReady} />
        <FitBounds bounds={bounds} />

        <LeafletGeoJSON data={VIRUNGA_GEOJSON} style={VIRUNGA_STYLE} interactive={false} />

        {secteursValides.map((secteur) => (
          <Marker
            key={`secteur-${secteur.id}`}
            position={[Number(secteur.latitude), Number(secteur.longitude)]}
            icon={secteurIcon}
          >
            <Popup>
              <div className="max-w-[240px]">
                <div className="mb-1 text-[10px] font-bold uppercase tracking-wide text-orange-600">Secteur</div>
                <div className="break-words text-base font-bold text-slate-900">{secteur.nom}</div>
                {secteur.description && <div className="mt-1 break-words text-xs text-slate-600">{secteur.description}</div>}
                <div className="mt-2 font-mono text-[10px] text-slate-400">
                  {Number(secteur.latitude).toFixed(5)}, {Number(secteur.longitude).toFixed(5)}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}

        {sitesValides.map((site) => (
          <Marker
            key={`site-${site.id}`}
            position={[Number(site.latitude), Number(site.longitude)]}
            icon={siteIcon}
          >
            <Popup>
              <div className="max-w-[240px]">
                <div className="mb-1 text-[10px] font-bold uppercase tracking-wide text-sky-700">Site</div>
                <div className="break-words text-base font-bold text-slate-900">{site.nom}</div>
                {site.description && <div className="mt-1 break-words text-xs text-slate-600">{site.description}</div>}
                <div className="mt-2 font-mono text-[10px] text-slate-400">
                  {Number(site.latitude).toFixed(5)}, {Number(site.longitude).toFixed(5)}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      <div className="absolute left-14 top-3 z-[1000] max-w-[calc(100%-4.5rem)] rounded-xl border border-white/80 bg-white/95 p-1 shadow-lg backdrop-blur-sm">
        <div role="group" aria-label="Choisir le fond de carte" className="flex flex-wrap items-center gap-0.5">
          {basemapButtons}
        </div>
        {!MAPTILER_KEY && (
          <p className="max-w-64 px-2 pb-1 pt-1 text-[11px] leading-snug text-amber-800">
            Ajoutez une clé MapTiler pour activer les fonds satellite et hybride.
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={fitAllMarkers}
        disabled={!mapInstance}
        className="absolute right-3 top-20 z-[1000] rounded-lg border border-white/80 bg-white/95 px-3 py-2 text-xs font-semibold text-slate-700 shadow-lg backdrop-blur-sm transition hover:bg-white disabled:opacity-60 sm:top-3"
        aria-label="Recentrer la carte sur tous les secteurs et sites"
      >
        Tout voir
      </button>

      <div className="absolute bottom-10 left-3 z-[1000] rounded-xl border border-white/80 bg-white/95 px-3 py-2.5 text-xs shadow-lg backdrop-blur-sm sm:bottom-11 sm:left-4 sm:px-4">
        <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">Éléments affichés</div>
        <div className="flex items-center gap-2 text-slate-700">
          <span className="h-3.5 w-3.5 rounded-full border-2 border-white bg-orange-600 shadow" />
          <span>Secteurs</span>
          <span className="ml-1 font-semibold tabular-nums text-slate-900">{secteursValides.length}</span>
        </div>
        <div className="mt-1.5 flex items-center gap-2 text-slate-700">
          <span className="h-3.5 w-3.5 rounded-full border-2 border-white bg-sky-600 shadow" />
          <span>Sites</span>
          <span className="ml-1 font-semibold tabular-nums text-slate-900">{sitesValides.length}</span>
        </div>
        <div className="mt-1.5 flex items-center gap-2 text-slate-700">
          <span className="h-3.5 w-3.5 rounded-sm border border-green-800/50 bg-green-600/70" />
          <span>Parc national des Virunga</span>
        </div>
        <a
          href="https://www.openstreetmap.org/relation/404784"
          target="_blank"
          rel="noreferrer"
          className="mt-2 block text-[10px] text-slate-500 underline underline-offset-2 hover:text-slate-800"
        >
          Limite indicative · © OpenStreetMap
        </a>
      </div>
    </div>
  );
}
