import { useEffect, useMemo, useRef } from 'react';
import {
  AdvancedMarker,
  Map as GoogleMap,
  useMap,
} from '@vis.gl/react-google-maps';
import { CheckCircle2, Landmark, Lock, Navigation, Star } from 'lucide-react';
import { MATO_GROSSO_TREASURES } from '../data/treasureMapData';
import {
  interpolateSleighCoordinate,
  useMatoGrossoMaps,
  type GmpPolyline,
  type LatLngPoint,
} from '../game/matoGrossoRouteContext';

export type GoogleMapDisplayType = 'hybrid' | 'satellite' | 'terrain';

interface MatoGrossoGoogleMapProps {
  mode: 'treasure_atlas' | 'flight_radar';
  mapType: GoogleMapDisplayType;
  selectedCityId?: string;
  visitedCityIds?: string[];
  completedCityIds?: string[];
  readTreasureIds?: string[];
  activeCityIndex: number;
  progressRatio?: number;
  onSelectCity?: (cityId: string) => void;
}

// Broad regional view of Central-West Brazil used strictly before Google Routes viewport resolves
const INITIAL_REGIONAL_CENTER: LatLngPoint = { lat: -13.1, lng: -55.8 };

interface RoutePolylineLayerProps {
  mode: 'treasure_atlas' | 'flight_radar';
  selectedCityId?: string;
  sleighPosition: LatLngPoint | null;
}

/**
 * Renders the Google Routes API polyline via `primaryRoute.createPolylines()`,
 * cleans up on unmount, and keeps the camera framed smoothly on the active city or sleigh.
 */
function RoutePolylineLayer({
  mode,
  selectedCityId,
  sleighPosition,
}: RoutePolylineLayerProps) {
  const map = useMap();
  const { routeData } = useMatoGrossoMaps();
  const polylinesRef = useRef<GmpPolyline[]>([]);
  const hasFittedInitialBoundsRef = useRef(false);
  const lastPannedCityRef = useRef<string | null>(null);
  const lastRadarPanMsRef = useRef<number>(0);

  // Render native Google Routes polylines and clean up on unmount
  useEffect(() => {
    if (!map || !routeData) return;

    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];

    let created: GmpPolyline[] = [];
    if (routeData.createPolylines) {
      created = routeData.createPolylines();
      created.forEach((polyline) => {
        polyline.setOptions({
          strokeColor: '#f59e0b',
          strokeOpacity: 0.92,
          strokeWeight: mode === 'flight_radar' ? 4 : 5,
          geodesic: true,
        });
        polyline.setMap(map);
      });
    }

    polylinesRef.current = created;

    if (mode === 'treasure_atlas' && routeData.viewport && !hasFittedInitialBoundsRef.current) {
      hasFittedInitialBoundsRef.current = true;
      (map as unknown as { fitBounds: (bounds: unknown, padding?: number) => void }).fitBounds(
        routeData.viewport,
        38,
      );
    }

    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, [map, routeData, mode]);

  // Smoothly pan to selected city in Treasure Atlas when the user clicks a landmark
  useEffect(() => {
    if (mode !== 'treasure_atlas' || !map || !routeData || !selectedCityId) return;
    if (lastPannedCityRef.current === selectedCityId) return;
    const coord = routeData.cityCoords[selectedCityId];
    if (!coord) return;

    // On initial mount keep the full Mato Grosso route visible; pan on subsequent selections
    if (lastPannedCityRef.current !== null) {
      map.panTo(coord);
      const currentZoom = map.getZoom() ?? 6;
      if (currentZoom < 8) {
        map.setZoom(9);
      }
    }
    lastPannedCityRef.current = selectedCityId;
  }, [map, mode, routeData, selectedCityId]);

  // Keep live satellite flight radar centered smoothly on the sleigh (throttled to ~2Hz)
  useEffect(() => {
    if (mode !== 'flight_radar' || !map || !sleighPosition) return;
    const now = performance.now();
    if (now - lastRadarPanMsRef.current < 450) return;
    lastRadarPanMsRef.current = now;
    map.panTo(sleighPosition);
  }, [map, mode, sleighPosition]);

  return null;
}

export function MatoGrossoGoogleMap({
  mode,
  mapType,
  selectedCityId,
  visitedCityIds = ['itauba'],
  completedCityIds = [],
  readTreasureIds = [],
  activeCityIndex,
  progressRatio = 0,
  onSelectCity,
}: MatoGrossoGoogleMapProps) {
  const { routeData, routeLoading, routeError, quotaExceeded } = useMatoGrossoMaps();

  const sleighPosition = useMemo(
    () => interpolateSleighCoordinate(routeData, activeCityIndex, progressRatio),
    [routeData, activeCityIndex, progressRatio],
  );

  const isCityVisited = (cityId: string, idx: number) =>
    visitedCityIds.includes(cityId) ||
    completedCityIds.includes(cityId) ||
    idx === activeCityIndex ||
    idx === 0;

  if (quotaExceeded || routeError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-[#0f1c33] text-slate-300 text-xs">
        <p className="font-semibold text-amber-300">Visão de Satélite Indisponível</p>
        <p className="mt-1 text-slate-400 max-w-xs">
          {routeError || 'Limite diário de mapas de demonstração atingido. Use o Mapa Ilustrado.'}
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-[#0b1324]">
      <GoogleMap
        defaultCenter={sleighPosition ?? INITIAL_REGIONAL_CENTER}
        defaultZoom={mode === 'flight_radar' ? 10 : 6}
        mapId="DEMO_MAP_ID"
        mapTypeId={mapType}
        gestureHandling={mode === 'flight_radar' ? 'none' : 'greedy'}
        disableDefaultUI={mode === 'flight_radar'}
        streetViewControl={false}
        mapTypeControl={false}
        fullscreenControl={false}
        zoomControl={mode === 'treasure_atlas'}
        clickableIcons={false}
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%' }}
      >
        <RoutePolylineLayer
          mode={mode}
          selectedCityId={selectedCityId}
          sleighPosition={sleighPosition}
        />

        {/* Google Maps Platform AdvancedMarkers for the 6 Mato Grosso cities */}
        {routeData &&
          MATO_GROSSO_TREASURES.map((item, idx) => {
            const coord = routeData.cityCoords[item.cityId];
            if (!coord) return null;

            const visited = isCityVisited(item.cityId, idx);
            const completed = completedCityIds.includes(item.cityId);
            const read = readTreasureIds.includes(item.cityId);
            const isSelected = item.cityId === selectedCityId;

            if (mode === 'flight_radar') {
              return (
                <AdvancedMarker
                  key={item.cityId}
                  position={coord}
                  title={item.cityName}
                >
                  <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#0b1324]/92 border border-amber-400/70 text-[10px] font-semibold text-slate-100 shadow-md whitespace-nowrap">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                    {item.shortLabel}
                  </div>
                </AdvancedMarker>
              );
            }

            return (
              <AdvancedMarker
                key={item.cityId}
                position={coord}
                title={item.cityName}
                onClick={() => onSelectCity?.(item.cityId)}
              >
                <div className="group relative flex items-center cursor-pointer select-none">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-transform duration-150 group-hover:scale-110 shadow-xl ${
                      completed
                        ? 'bg-emerald-400 border-emerald-100 text-slate-950'
                        : visited
                          ? 'bg-amber-400 border-amber-100 text-slate-950'
                          : 'bg-slate-900/95 border-slate-500 text-slate-300'
                    } ${
                      isSelected
                        ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0b1324] scale-110'
                        : ''
                    }`}
                  >
                    {completed ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : visited ? (
                      <Landmark className="w-4 h-4" />
                    ) : (
                      <Lock className="w-3.5 h-3.5" />
                    )}
                  </div>
                  <div
                    className={`ml-1.5 px-2 py-0.5 rounded-md text-[11px] font-bold whitespace-nowrap border shadow-lg ${
                      isSelected
                        ? 'bg-[#0b1324] border-amber-400 text-amber-200'
                        : visited
                          ? 'bg-[#0b1324]/92 border-slate-700 text-slate-50'
                          : 'bg-[#0b1324]/88 border-slate-800 text-slate-300'
                    }`}
                  >
                    {item.shortLabel}
                    {read && (
                      <Star className="inline-block w-3 h-3 ml-1 -mt-0.5 fill-amber-400 text-amber-400" />
                    )}
                  </div>
                </div>
              </AdvancedMarker>
            );
          })}

        {/* Live Sleigh Position Marker on Real Mato Grosso Satellite Map */}
        {sleighPosition && (
          <AdvancedMarker
            position={sleighPosition}
            title="Trenó de Natal em voo sobre Mato Grosso"
            zIndex={40}
          >
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-rose-600 border-2 border-amber-300 text-amber-100 shadow-2xl">
              <Navigation className="w-4 h-4 fill-amber-300 text-amber-300 rotate-180" />
            </div>
          </AdvancedMarker>
        )}
      </GoogleMap>

      {/* Quiet loading overlay while Routes API resolves real BR-163 geometry */}
      {routeLoading && (
        <div className="absolute top-3 left-3 pointer-events-none px-2.5 py-1 rounded-md bg-[#0b1324]/92 border border-slate-700/80 text-[11px] font-medium text-amber-300">
          Carregando rota real BR-163...
        </div>
      )}
    </div>
  );
}
