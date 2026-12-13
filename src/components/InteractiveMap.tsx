import React, { useEffect, useRef, useState, useMemo } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Quest, GeorgiaCity } from '../types';
import { CITIES_DATA } from '../data/citiesData';
import { 
  REAL_WORLD_COORDINATE_DICTIONARY, 
  getNeighborhoodCenter, 
  getNeighborhoodBounds 
} from '../data/mapData';
import {
  Compass,
  Layers,
  Crosshair,
  Navigation,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  MapPin,
  CheckCircle,
  HelpCircle
} from 'lucide-react';
import { playClayClick, playStepComplete } from '../utils/audio';

// Ensure Leaflet instance (using bundled or CDN-loaded window.L if present)
const leaflet: typeof L = typeof window !== 'undefined' && (window as unknown as { L?: typeof L }).L
  ? (window as unknown as { L: typeof L }).L
  : L;

// Fix Leaflet default icon paths (fallback if default markers ever used)
delete (leaflet.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
leaflet.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Tile Layer configurations (100% Free, Zero API Keys, Zero Token Authentication)
const TILE_PROVIDERS = {
  voyager: {
    name: 'Claymorphic Pastel',
    sub: 'CartoDB Voyager',
    url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    maxZoom: 19,
    subdomains: 'abcd',
  },
  osm: {
    name: 'Classic OpenStreetMap',
    sub: 'Standard OSM',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
    subdomains: 'abc',
  },
  positron: {
    name: 'Clean Parchment',
    sub: 'CartoDB Positron',
    url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    maxZoom: 19,
    subdomains: 'abcd',
  },
};

type TileStyleKey = keyof typeof TILE_PROVIDERS;

interface InteractiveMapProps {
  quest: Quest;
  selectedStepId?: string;
  onSelectStep: (stepId: string) => void;
  onToggleCompleteStep?: (stepId: string) => void;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  quest,
  selectedStepId,
  onSelectStep,
  onToggleCompleteStep,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const currentTileLayerRef = useRef<L.TileLayer | null>(null);
  const markersRef = useRef<Record<string, L.Marker>>({});
  const circlesRef = useRef<Record<string, L.Circle>>({});
  const userMarkerRef = useRef<L.Marker | null>(null);

  const [activeTileStyle, setActiveTileStyle] = useState<TileStyleKey>('osm');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [activeStepId, setActiveStepId] = useState<string>(
    selectedStepId || quest.steps[0]?.id || ''
  );

  // Compute fallback center based on real-world coordinate dictionary or first step
  const defaultNeighborhoodCenter: [number, number] = useMemo(() => {
    // 1. First step location if present
    if (quest.steps[0]?.location) {
      return [quest.steps[0].location.lat, quest.steps[0].location.lng];
    }
    // 2. Exact neighborhood center from the Real-World Coordinate Dictionary
    return getNeighborhoodCenter(quest.city as GeorgiaCity, quest.district);
  }, [quest.city, quest.district, quest.steps]);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Tear down existing map if present before creating a fresh one
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = leaflet.map(mapContainerRef.current, {
      center: defaultNeighborhoodCenter,
      zoom: 15,
      zoomControl: false, // Custom clay buttons used instead
      attributionControl: false, // Clean custom badge
      dragging: true,
      touchZoom: true,
      doubleClickZoom: true,
      scrollWheelZoom: true,
      boxZoom: true,
      fadeAnimation: true,
      zoomAnimation: true,
    });

    const activeProvider = TILE_PROVIDERS[activeTileStyle];
    const initialLayer = leaflet
      .tileLayer(activeProvider.url, {
        maxZoom: activeProvider.maxZoom,
        subdomains: activeProvider.subdomains,
      })
      .addTo(map);

    currentTileLayerRef.current = initialLayer;
    mapInstanceRef.current = map;

    // Invalidate container dimensions on initial mount and after DOM reflow
    const timers = [
      setTimeout(() => map.invalidateSize(), 50),
      setTimeout(() => map.invalidateSize(), 250),
      setTimeout(() => map.invalidateSize(), 600),
    ];

    return () => {
      timers.forEach(clearTimeout);
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Switch Tile Provider Layer without re-creating map
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (currentTileLayerRef.current) {
      map.removeLayer(currentTileLayerRef.current);
    }

    const activeProvider = TILE_PROVIDERS[activeTileStyle];
    const newLayer = leaflet
      .tileLayer(activeProvider.url, {
        maxZoom: activeProvider.maxZoom,
        subdomains: activeProvider.subdomains,
      })
      .addTo(map);

    currentTileLayerRef.current = newLayer;
  }, [activeTileStyle]);

  // Synchronize Markers & Search Radius Circles & Fit Bounds to Accepted Quest
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear previous markers & search radius circles
    Object.values(markersRef.current).forEach((marker) => marker.remove());
    Object.values(circlesRef.current).forEach((circle) => circle.remove());
    markersRef.current = {};
    circlesRef.current = {};

    const bounds = leaflet.latLngBounds([]);

    quest.steps.forEach((step, idx) => {
      if (!step.location) return;

      const { lat, lng, zoneName, radiusMeters } = step.location;
      bounds.extend([lat, lng]);

      const isSelected = step.id === activeStepId;
      const isCompleted = step.completed;

      // 1. Claymorphic Search Radius Circle (Semi-transparent radar zone)
      const radiusCircle = leaflet
        .circle([lat, lng], {
          radius: radiusMeters || 120,
          color: isCompleted ? '#81B29A' : isSelected ? '#E07A5F' : '#F4A261',
          fillColor: isCompleted ? '#81B29A' : '#E07A5F',
          fillOpacity: isSelected ? 0.28 : isCompleted ? 0.16 : 0.12,
          weight: isSelected ? 3 : 1.5,
          dashArray: isSelected ? '6, 6' : undefined,
        })
        .addTo(map);

      circlesRef.current[step.id] = radiusCircle;

      // 2. Custom 3D Clay Marker Pin
      const iconHtml = `
        <div class="clay-map-marker ${isCompleted ? 'completed' : ''} ${isSelected ? 'selected' : ''}">
          <div class="clay-pin-body">
            <span class="pin-number">${isCompleted ? '✓' : idx + 1}</span>
          </div>
          <div class="clay-pin-shadow"></div>
          ${
            isSelected
              ? `<div class="clay-pin-label">Objective ${idx + 1}: ${step.tag}</div>`
              : ''
          }
        </div>
      `;

      const customClayIcon = leaflet.divIcon({
        className: 'clay-div-icon',
        html: iconHtml,
        iconSize: [38, 46],
        iconAnchor: [19, 44],
        popupAnchor: [0, -40],
      });

      const marker = leaflet.marker([lat, lng], { icon: customClayIcon }).addTo(map);

      // 3. Tactile Leaflet Popup with open-source OSM navigation link
      const osmDirectionUrl = `https://www.openstreetmap.org/directions?engine=fossgis_osrm_foot&route=%3B${lat}%2C${lng}#map=17/${lat}/${lng}`;

      const popupHtml = `
        <div class="p-2 space-y-2 text-xs min-w-[210px]">
          <div class="flex items-center justify-between gap-2">
            <span class="font-display font-black text-xs uppercase tracking-wider ${
              isCompleted ? 'text-[#406855] dark:text-[#99C5B0]' : 'text-[#E07A5F] dark:text-[#F4A261]'
            }">
              Step ${idx + 1} • ${step.tag}
            </span>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${
              isCompleted ? 'bg-[#81B29A]/20 text-[#406855] dark:text-[#99C5B0]' : 'bg-[#E07A5F]/20 text-[#D46247] dark:text-[#F4A261]'
            }">
              ${isCompleted ? '✓ Done' : `+${step.xp} XP`}
            </span>
          </div>

          <div class="font-display font-extrabold text-sm leading-snug">
            ${step.title}
          </div>

          <div class="text-[11px] font-semibold flex items-center gap-1 opacity-90">
            <span>📍</span>
            <span>${step.location?.approxAddress || zoneName || quest.district}</span>
          </div>

          <div class="text-[10px] text-emerald-800 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-lg border border-emerald-200/80 dark:border-emerald-500/30 font-mono flex items-center justify-between">
            <span>GPS: ${lat.toFixed(4)}°, ${lng.toFixed(4)}°</span>
            <span class="font-bold text-emerald-700 dark:text-emerald-300">Real Street Pin</span>
          </div>

          ${
            step.hint
              ? `<div class="text-[11px] bg-[#FFF5EE] dark:bg-[#2B1B17] p-1.5 rounded-xl border border-[#F4A261]/30 text-[#D46247] dark:text-[#F4A261] italic">
                   💡 ${step.hint}
                 </div>`
              : ''
          }

          <div class="pt-1 flex items-center justify-between gap-2 border-t border-gray-100 dark:border-white/10 text-[11px]">
            <a href="${osmDirectionUrl}" target="_blank" rel="noopener noreferrer" 
               class="font-bold text-[#E07A5F] dark:text-[#F4A261] hover:underline flex items-center gap-1">
              <span>Open in OSM</span>
              <span>↗</span>
            </a>
            <span class="text-[10px] text-gray-400 font-semibold">~${radiusMeters || 120}m zone</span>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml, {
        closeButton: true,
        className: 'clay-leaflet-popup',
      });

      marker.on('click', () => {
        playClayClick();
        setActiveStepId(step.id);
        onSelectStep(step.id);
      });

      markersRef.current[step.id] = marker;
    });

    // Automatically center and zoom to the specific neighborhood/coordinates of accepted quest
    if (bounds.isValid() && quest.steps.length > 0) {
      map.fitBounds(bounds, {
        padding: [50, 50],
        maxZoom: 16,
        animate: true,
        duration: 0.8,
      });
    } else {
      map.setView(defaultNeighborhoodCenter, 15, { animate: true });
    }
  }, [quest.id, quest.steps, quest.district, quest.city]);

  // Synchronize when active step is selected from parent checklist
  useEffect(() => {
    if (selectedStepId && selectedStepId !== activeStepId) {
      setActiveStepId(selectedStepId);
    }

    const targetStep = quest.steps.find((s) => s.id === selectedStepId);
    const map = mapInstanceRef.current;
    if (targetStep?.location && map) {
      map.flyTo([targetStep.location.lat, targetStep.location.lng], 16, {
        duration: 0.8,
      });
      const marker = markersRef.current[selectedStepId || ''];
      if (marker) {
        marker.openPopup();
      }
    }
  }, [selectedStepId]);

  // Squad GPS Locator (Standard browser Geolocation, Zero 3P token needed)
  const handleLocateSquad = () => {
    playClayClick();
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        const { latitude, longitude } = pos.coords;
        setUserLocation({ lat: latitude, lng: longitude });

        const map = mapInstanceRef.current;
        if (!map) return;

        map.flyTo([latitude, longitude], 16, { duration: 1.2 });

        if (userMarkerRef.current) {
          userMarkerRef.current.setLatLng([latitude, longitude]);
        } else {
          const userIcon = leaflet.divIcon({
            className: 'clay-user-gps-marker',
            html: `
              <div class="relative flex items-center justify-center">
                <div class="w-9 h-9 rounded-full bg-[#2A9D8F]/30 animate-ping absolute"></div>
                <div class="w-6 h-6 rounded-full bg-[#2A9D8F] border-2 border-white shadow-lg z-10 flex items-center justify-center text-white text-[9px] font-black tracking-tighter">
                  YOU
                </div>
              </div>
            `,
            iconSize: [36, 36],
            iconAnchor: [18, 18],
          });

          userMarkerRef.current = leaflet
            .marker([latitude, longitude], { icon: userIcon })
            .addTo(map);

          userMarkerRef.current
            .bindPopup(
              `<div class="p-1 font-bold text-xs text-[#2B2D42]">
                <strong class="text-[#2A9D8F]">Squad GPS Location</strong><br/>
                Current position in Georgia!
              </div>`
            )
            .openPopup();
        }
      },
      (err) => {
        setIsLocating(false);
        console.warn('Geolocation warning:', err.message);
        alert('Could not retrieve current GPS position. Please check browser permissions.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // Recenter map back to the quest objectives
  const handleRecenterBounds = () => {
    playClayClick();
    const map = mapInstanceRef.current;
    if (!map) return;

    const bounds = leaflet.latLngBounds([]);
    quest.steps.forEach((s) => {
      if (s.location) bounds.extend([s.location.lat, s.location.lng]);
    });

    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16, animate: true });
    } else {
      map.setView(defaultNeighborhoodCenter, 15, { animate: true });
    }
  };

  const activeStep = quest.steps.find((s) => s.id === activeStepId) || quest.steps[0];
  const activeStepIndex = quest.steps.findIndex((s) => s.id === activeStep?.id);

  return (
    <div className="w-full clay-card p-4 sm:p-5 bg-white/95 dark:bg-[#161E32]/95 space-y-3.5">
      {/* Map Header with District Label & Zero-API-Key Controls */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[#E07A5F]/15 text-[#E07A5F] flex items-center justify-center clay-badge shrink-0">
            <Compass className="w-5 h-5 stroke-[2.3]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-display font-black text-sm sm:text-base text-[#2B2D42] dark:text-white">
                {quest.district} Tactical Street Map
              </h4>
              <span className="text-[10px] font-black uppercase text-[#4F7D67] dark:text-[#99C5B0] bg-[#81B29A]/15 px-2.5 py-0.5 rounded-full border border-[#81B29A]/30">
                Leaflet & OSM
              </span>
            </div>
            <p className="text-[11px] text-[#6C757D] dark:text-slate-300 font-medium">
              Zero-API-key open-source mapping for {quest.city.toUpperCase()}, Georgia
            </p>
          </div>
        </div>

        {/* Tactical Control Bar */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Tile Layer Selector (OpenStreetMap vs CartoDB Pastel) */}
          <div className="flex items-center bg-[#F5EFE6] dark:bg-[#0D1324] p-1 rounded-2xl clay-badge text-xs font-bold text-[#3D405B] dark:text-slate-200">
            <button
              onClick={() => {
                playClayClick();
                setActiveTileStyle('osm');
              }}
              className={`px-2.5 py-1 rounded-xl transition-all cursor-pointer ${
                activeTileStyle === 'osm'
                  ? 'bg-white dark:bg-[#1E2942] text-[#E07A5F] dark:text-[#F4A261] shadow-sm font-black'
                  : 'text-[#6C757D] dark:text-slate-400 hover:text-[#2B2D42] dark:hover:text-white'
              }`}
              title="Standard OpenStreetMap (OSM) Tiles"
            >
              OSM
            </button>
            <button
              onClick={() => {
                playClayClick();
                setActiveTileStyle('voyager');
              }}
              className={`px-2.5 py-1 rounded-xl transition-all cursor-pointer ${
                activeTileStyle === 'voyager'
                  ? 'bg-white dark:bg-[#1E2942] text-[#E07A5F] dark:text-[#F4A261] shadow-sm font-black'
                  : 'text-[#6C757D] dark:text-slate-400 hover:text-[#2B2D42] dark:hover:text-white'
              }`}
              title="CartoDB Voyager (Warm Clay Pastel)"
            >
              Pastel
            </button>
            <button
              onClick={() => {
                playClayClick();
                setActiveTileStyle('positron');
              }}
              className={`px-2.5 py-1 rounded-xl transition-all cursor-pointer ${
                activeTileStyle === 'positron'
                  ? 'bg-white dark:bg-[#1E2942] text-[#E07A5F] dark:text-[#F4A261] shadow-sm font-black'
                  : 'text-[#6C757D] dark:text-slate-400 hover:text-[#2B2D42] dark:hover:text-white'
              }`}
              title="Parchment Light View"
            >
              Clean
            </button>
          </div>

          {/* Locate Squad GPS */}
          <button
            onClick={handleLocateSquad}
            disabled={isLocating}
            className={`clay-btn-secondary px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
              isLocating ? 'opacity-70 animate-pulse' : 'text-[#2A9D8F] dark:text-teal-300'
            }`}
            title="Locate Squad using browser GPS"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">{isLocating ? 'Locating...' : 'GPS Me'}</span>
          </button>

          {/* Recenter View */}
          <button
            onClick={handleRecenterBounds}
            className="clay-btn-secondary p-2 rounded-xl text-[#E07A5F]"
            title="Recenter map to all quest coordinates"
          >
            <Crosshair className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Interactive Leaflet Map Container */}
      <div className="relative w-full h-[320px] sm:h-[420px] rounded-3xl overflow-hidden border-2 border-[#EFE8DC] dark:border-white/10 shadow-inner bg-[#FBF7F0] dark:bg-[#0D1324]">
        <div ref={mapContainerRef} className="w-full h-full z-0 touch-pan-x touch-pan-y" />

        {/* Floating Custom Clay Zoom Controls */}
        <div className="absolute top-3 right-3 z-[400] flex flex-col gap-2">
          <button
            onClick={() => {
              playClayClick();
              mapInstanceRef.current?.zoomIn();
            }}
            className="clay-btn-secondary w-9 h-9 rounded-2xl text-[#2B2D42] dark:text-slate-100 shadow-md flex items-center justify-center hover:scale-105 active:scale-95"
            title="Zoom In"
            aria-label="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => {
              playClayClick();
              mapInstanceRef.current?.zoomOut();
            }}
            className="clay-btn-secondary w-9 h-9 rounded-2xl text-[#2B2D42] dark:text-slate-100 shadow-md flex items-center justify-center hover:scale-105 active:scale-95"
            title="Zoom Out"
            aria-label="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
        </div>

        {/* Clay Legend Overlay */}
        <div className="absolute bottom-3 left-3 z-[400] bg-white/95 dark:bg-[#161E32]/95 backdrop-blur-sm px-3.5 py-1.5 rounded-2xl clay-badge text-[11px] font-bold text-[#555B6E] dark:text-slate-200 flex items-center gap-3 shadow-md border border-[#F0EAE1] dark:border-white/10">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[#E07A5F] shadow-sm" />
            <span>Target Zone</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-[#81B29A] shadow-sm" />
            <span>Completed</span>
          </span>
          {userLocation && (
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#2A9D8F] animate-ping" />
              <span>Squad GPS</span>
            </span>
          )}
        </div>

        {/* OpenStreetMap Attribution Badge */}
        <div className="absolute bottom-1 right-2 z-[400] text-[9px] text-[#8C92AC] dark:text-slate-300 bg-white/80 dark:bg-[#161E32]/85 px-2 py-0.5 rounded-md backdrop-blur-xs font-semibold">
          Map data © OpenStreetMap
        </div>
      </div>

      {/* Selected Objective Inspector Card */}
      {activeStep && (
        <div className="bg-[#FFFDF9] dark:bg-[#111829] border border-[#F0EAE1] dark:border-white/10 rounded-2xl p-3.5 space-y-2.5 clay-badge">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <span
                className={`w-7 h-7 rounded-xl font-display font-black text-xs flex items-center justify-center shrink-0 ${
                  activeStep.completed
                    ? 'bg-[#81B29A] text-white shadow-sm'
                    : 'bg-[#E07A5F]/20 text-[#D46247] dark:text-[#F4A261]'
                }`}
              >
                {activeStep.completed ? '✓' : activeStepIndex + 1}
              </span>
              <div>
                <span className="text-[10px] font-black uppercase text-[#E07A5F] dark:text-[#F4A261] tracking-wider block">
                  Objective {activeStepIndex + 1} • {activeStep.tag}
                </span>
                <h5 className="font-display font-bold text-sm text-[#2B2D42] dark:text-white leading-tight">
                  {activeStep.title}
                </h5>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* OpenStreetMap Directions link */}
              {activeStep.location && (
                <a
                  href={`https://www.openstreetmap.org/directions?engine=fossgis_osrm_foot&route=%3B${activeStep.location.lat}%2C${activeStep.location.lng}#map=17/${activeStep.location.lat}/${activeStep.location.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="clay-btn-secondary px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 text-[#3D405B] dark:text-slate-100"
                  title="Open pedestrian walking route in OpenStreetMap"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-[#E07A5F]" />
                  <span>OSM Directions</span>
                </a>
              )}

              {onToggleCompleteStep && (
                <button
                  onClick={() => {
                    if (!activeStep.completed) {
                      playStepComplete();
                    } else {
                      playClayClick();
                    }
                    onToggleCompleteStep(activeStep.id);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeStep.completed
                      ? 'bg-[#81B29A] text-white shadow-sm'
                      : 'clay-btn-sage'
                  }`}
                >
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>{activeStep.completed ? 'Completed' : 'Mark Done'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Zone and Tip */}
          <div className="flex items-center justify-between gap-3 text-xs text-[#6C757D] dark:text-slate-300 flex-wrap pt-0.5 border-t border-[#F0EAE1] dark:border-white/10">
            <div className="flex items-center gap-1.5 flex-wrap">
              <MapPin className="w-3.5 h-3.5 text-[#E07A5F]" />
              <span className="font-semibold text-[#2B2D42] dark:text-slate-100">
                {activeStep.location?.approxAddress || activeStep.location?.zoneName || `${quest.district} Target Zone`}
              </span>
              {activeStep.location && (
                <span className="text-[10px] font-mono font-bold text-emerald-800 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-500/30">
                  {activeStep.location.lat.toFixed(4)}° N, {activeStep.location.lng.toFixed(4)}° E
                </span>
              )}
              <span className="text-[11px] text-[#8C92AC] dark:text-slate-400">
                (~{activeStep.location?.radiusMeters || 120}m zone)
              </span>
            </div>

            {activeStep.hint && (
              <div className="text-[#D46247] dark:text-[#F4A261] font-semibold italic flex items-center gap-1 text-[11px]">
                <HelpCircle className="w-3 h-3 shrink-0" />
                <span className="truncate max-w-xs">{activeStep.hint}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
