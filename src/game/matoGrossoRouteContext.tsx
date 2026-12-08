import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { APIProvider, useMapsLibrary } from '@vis.gl/react-google-maps';
import { MATO_GROSSO_MISSIONS } from '../data/missions';

export interface LatLngPoint {
  lat: number;
  lng: number;
}

export interface GmpPolyline {
  setOptions: (options: Record<string, unknown>) => void;
  setMap: (map: unknown | null) => void;
}

export type GmpLatLngBounds = unknown;

export interface RouteLegStat {
  fromCityId: string;
  toCityId: string;
  toCityName: string;
  distanceMeters: number;
  durationMillis: number;
}

export interface ResolvedMatoGrossoRoute {
  cityCoords: Record<string, LatLngPoint>;
  legPaths: Record<string, LatLngPoint[]>;
  legStats: Record<string, RouteLegStat>;
  fullPath: LatLngPoint[];
  distanceMeters: number;
  durationMillis: number;
  viewport: GmpLatLngBounds | null;
  createPolylines: (() => GmpPolyline[]) | null;
}

export interface LiveLegDistanceInfo {
  fromCityId: string;
  fromCityName: string;
  toCityId: string;
  toCityName: string;
  isFinalCity: boolean;
  totalLegKm: number;
  traveledKm: number;
  remainingKm: number;
  estimatedMinutes: number;
  remainingMinutes: number;
  isRealGoogleRoute: boolean;
}

export interface MatoGrossoMapsContextValue {
  hasApiKey: boolean;
  quotaExceeded: boolean;
  routeLoading: boolean;
  routeError: string | null;
  routeData: ResolvedMatoGrossoRoute | null;
}

const MatoGrossoMapsContext = createContext<MatoGrossoMapsContextValue>({
  hasApiKey: false,
  quotaExceeded: false,
  routeLoading: false,
  routeError: null,
  routeData: null,
});

const ROUTE_CITY_QUERIES: ReadonlyArray<{ cityId: string; shortName: string; query: string }> = [
  { cityId: 'itauba', shortName: 'Itaúba', query: 'Itaúba, Mato Grosso, Brasil' },
  { cityId: 'sinop', shortName: 'Sinop', query: 'Sinop, Mato Grosso, Brasil' },
  { cityId: 'sorriso', shortName: 'Sorriso', query: 'Sorriso, Mato Grosso, Brasil' },
  { cityId: 'nobres', shortName: 'Nobres', query: 'Nobres, Mato Grosso, Brasil' },
  {
    cityId: 'chapada',
    shortName: 'Chapada dos Guimarães',
    query: 'Chapada dos Guimarães, Mato Grosso, Brasil',
  },
  { cityId: 'cuiaba', shortName: 'Cuiabá', query: 'Cuiabá, Mato Grosso, Brasil' },
];

const SESSION_ROUTE_KEY = ROUTE_CITY_QUERIES.map((c) => c.query).join('->') + ':DRIVING';

export function toLatLngPoint(raw: unknown): LatLngPoint | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  if ('latLng' in obj && obj.latLng) {
    return toLatLngPoint(obj.latLng);
  }
  if ('location' in obj && obj.location) {
    return toLatLngPoint(obj.location);
  }

  const latVal = typeof obj.lat === 'function' ? (obj.lat as () => number)() : obj.lat;
  const lngVal = typeof obj.lng === 'function' ? (obj.lng as () => number)() : obj.lng;
  const latitudeVal = obj.latitude;
  const longitudeVal = obj.longitude;

  const lat =
    typeof latVal === 'number'
      ? latVal
      : typeof latitudeVal === 'number'
        ? latitudeVal
        : null;
  const lng =
    typeof lngVal === 'number'
      ? lngVal
      : typeof longitudeVal === 'number'
        ? longitudeVal
        : null;

  if (lat !== null && lng !== null && Number.isFinite(lat) && Number.isFinite(lng)) {
    return { lat, lng };
  }
  return null;
}

function extractPathPoints(rawPath: unknown): LatLngPoint[] {
  if (!Array.isArray(rawPath)) return [];
  const points: LatLngPoint[] = [];
  for (const item of rawPath) {
    const pt = toLatLngPoint(item);
    if (pt) points.push(pt);
  }
  return points;
}

function parseDurationMillis(rawMillis: unknown, rawDuration: unknown): number {
  if (typeof rawMillis === 'number' && Number.isFinite(rawMillis) && rawMillis > 0) {
    return rawMillis;
  }
  if (typeof rawDuration === 'string') {
    const match = rawDuration.match(/^(\d+(?:\.\d+)?)s$/);
    if (match) return Math.round(Number(match[1]) * 1000);
  }
  return 0;
}

export function isGoogleMapsQuotaError(err: unknown): boolean {
  const msg =
    err instanceof Error
      ? `${err.name} ${err.message}`
      : typeof err === 'object' && err !== null
        ? JSON.stringify(err)
        : String(err ?? '');
  return /429|RESOURCE_EXHAUSTED|OVER_QUERY_LIMIT|OverQuota|QuotaExceeded/i.test(msg);
}

interface RouteBootstrapProps {
  quotaExceeded: boolean;
  onRouteResolved: (data: ResolvedMatoGrossoRoute | null) => void;
  onLoadingChange: (loading: boolean) => void;
  onErrorChange: (error: string | null) => void;
}

/**
 * Headless session-scoped route fetcher that calls `Route.computeRoutes()` ONCE
 * per session using Google's official Maps JS SDK `routes` library.
 * Resolves real Mato Grosso city coordinates, per-leg BR-163 distances/durations,
 * and highway polyline geometry.
 */
function RouteBootstrap({
  quotaExceeded,
  onRouteResolved,
  onLoadingChange,
  onErrorChange,
}: RouteBootstrapProps) {
  const routesLib = useMapsLibrary('routes');
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{
    key: string;
    promise: Promise<{ routes?: unknown[] }>;
  } | null>(null);

  useEffect(() => {
    if (quotaExceeded || !routesLib) return;
    if (lastFetchedKeyRef.current === SESSION_ROUTE_KEY) return;

    const RouteClass = (routesLib as unknown as {
      Route?: {
        computeRoutes: (req: Record<string, unknown>) => Promise<{ routes?: unknown[] }>;
      };
    }).Route;

    if (!RouteClass || typeof RouteClass.computeRoutes !== 'function') {
      lastFetchedKeyRef.current = SESSION_ROUTE_KEY;
      onErrorChange('Serviço de rotas do Google Maps indisponível.');
      onLoadingChange(false);
      return;
    }

    let cancelled = false;
    let activePromise: Promise<{ routes?: unknown[] }>;

    if (inFlightRef.current?.key === SESSION_ROUTE_KEY) {
      activePromise = inFlightRef.current.promise;
    } else {
      const origin = ROUTE_CITY_QUERIES[0].query;
      const destination = ROUTE_CITY_QUERIES[ROUTE_CITY_QUERIES.length - 1].query;
      const intermediates = ROUTE_CITY_QUERIES.slice(1, -1).map((item) => ({
        location: item.query,
      }));

      activePromise = RouteClass.computeRoutes({
        origin,
        intermediates,
        destination,
        travelMode: 'DRIVING',
        fields: ['path', 'distanceMeters', 'durationMillis', 'viewport', 'legs'],
      });
      inFlightRef.current = { key: SESSION_ROUTE_KEY, promise: activePromise };
    }

    onLoadingChange(true);
    onErrorChange(null);

    activePromise
      .then((response) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === SESSION_ROUTE_KEY) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = SESSION_ROUTE_KEY;
        onLoadingChange(false);

        const routes = response?.routes;
        if (!routes || routes.length === 0) {
          onRouteResolved(null);
          onErrorChange('Não foi possível calcular a rota real de Mato Grosso.');
          return;
        }

        const primaryRoute = routes[0] as {
          path?: unknown[];
          distanceMeters?: number;
          durationMillis?: number;
          viewport?: GmpLatLngBounds;
          legs?: Array<{
            startLocation?: unknown;
            endLocation?: unknown;
            path?: unknown[];
            distanceMeters?: number;
            durationMillis?: number;
            duration?: string;
          }>;
          createPolylines?: () => GmpPolyline[];
        };

        const fullPath = extractPathPoints(primaryRoute.path);
        const legs = Array.isArray(primaryRoute.legs) ? primaryRoute.legs : [];
        const cityCoords: Record<string, LatLngPoint> = {};
        const legPaths: Record<string, LatLngPoint[]> = {};
        const legStats: Record<string, RouteLegStat> = {};

        for (let i = 0; i < ROUTE_CITY_QUERIES.length; i++) {
          const cityEntry = ROUTE_CITY_QUERIES[i];
          const cityId = cityEntry.cityId;
          let pt: LatLngPoint | null = null;

          if (i < legs.length) {
            const leg = legs[i];
            pt = toLatLngPoint(leg?.startLocation);
            const lp = extractPathPoints(leg?.path);
            if (lp.length > 0) {
              legPaths[cityId] = lp;
            }
            const nextEntry = ROUTE_CITY_QUERIES[i + 1];
            if (nextEntry && typeof leg?.distanceMeters === 'number' && leg.distanceMeters > 0) {
              legStats[cityId] = {
                fromCityId: cityId,
                toCityId: nextEntry.cityId,
                toCityName: nextEntry.shortName,
                distanceMeters: leg.distanceMeters,
                durationMillis: parseDurationMillis(leg.durationMillis, leg.duration),
              };
            }
          } else if (legs.length > 0) {
            pt = toLatLngPoint(legs[legs.length - 1]?.endLocation);
          }

          if (!pt && fullPath.length > 0) {
            const frac = i / Math.max(1, ROUTE_CITY_QUERIES.length - 1);
            pt = fullPath[Math.min(fullPath.length - 1, Math.round(frac * (fullPath.length - 1)))];
          }
          if (pt) {
            cityCoords[cityId] = pt;
          }
        }

        const lastCityId = ROUTE_CITY_QUERIES[ROUTE_CITY_QUERIES.length - 1].cityId;
        const prevLegPoints = legPaths[ROUTE_CITY_QUERIES[ROUTE_CITY_QUERIES.length - 2].cityId];
        if (!legPaths[lastCityId] && prevLegPoints && prevLegPoints.length > 2) {
          legPaths[lastCityId] = prevLegPoints.slice(Math.floor(prevLegPoints.length * 0.65));
        }

        onRouteResolved({
          cityCoords,
          legPaths,
          legStats,
          fullPath,
          distanceMeters: primaryRoute.distanceMeters ?? 0,
          durationMillis: primaryRoute.durationMillis ?? 0,
          viewport: primaryRoute.viewport ?? null,
          createPolylines:
            typeof primaryRoute.createPolylines === 'function'
              ? () => primaryRoute.createPolylines!()
              : null,
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === SESSION_ROUTE_KEY) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = SESSION_ROUTE_KEY;
        onLoadingChange(false);
        onRouteResolved(null);
        if (isGoogleMapsQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        onErrorChange('Mapa de satélite temporariamente indisponível; usando atlas ilustrado.');
      });

    return () => {
      cancelled = true;
    };
  }, [routesLib, quotaExceeded, onRouteResolved, onLoadingChange, onErrorChange]);

  return null;
}

/**
 * Computes real-time BR-163 highway distance & estimated travel time to the next city
 * from the active Google Routes API leg data, updating smoothly with flight progressRatio.
 */
export function getLiveLegDistanceInfo(
  routeData: ResolvedMatoGrossoRoute | null,
  cityIndex: number,
  progressRatio: number,
): LiveLegDistanceInfo {
  const clamped = Math.max(0, Math.min(1, progressRatio));
  const currentMission = MATO_GROSSO_MISSIONS[cityIndex] || MATO_GROSSO_MISSIONS[0];
  const nextMission = MATO_GROSSO_MISSIONS[cityIndex + 1] ?? null;
  const isFinalCity = !nextMission;

  const googleLeg = routeData?.legStats[currentMission.id] ?? null;

  // On the final city (Cuiabá), measure approach over the final stretch into Cuiabá Centro Histórico
  const prevLeg =
    isFinalCity && cityIndex > 0
      ? routeData?.legStats[MATO_GROSSO_MISSIONS[cityIndex - 1].id] ?? null
      : null;

  const fallbackKm = nextMission
    ? Math.max(25, nextMission.kmFromItauba - currentMission.kmFromItauba)
    : 50;

  let totalLegKm: number;
  let estimatedMinutes: number;
  let isRealGoogleRoute = false;

  if (googleLeg && googleLeg.distanceMeters > 0) {
    totalLegKm = Math.max(1, Math.round(googleLeg.distanceMeters / 1000));
    estimatedMinutes =
      googleLeg.durationMillis > 0
        ? Math.max(10, Math.round(googleLeg.durationMillis / 60000))
        : Math.max(15, Math.round((totalLegKm / 80) * 60));
    isRealGoogleRoute = true;
  } else if (isFinalCity && prevLeg && prevLeg.distanceMeters > 0) {
    totalLegKm = Math.max(12, Math.round(prevLeg.distanceMeters / 1000));
    estimatedMinutes =
      prevLeg.durationMillis > 0
        ? Math.max(12, Math.round(prevLeg.durationMillis / 60000))
        : Math.max(15, Math.round((totalLegKm / 75) * 60));
    isRealGoogleRoute = true;
  } else {
    totalLegKm = fallbackKm;
    estimatedMinutes = Math.max(20, Math.round((totalLegKm / 80) * 60));
  }

  const remainingKm = Math.max(0, Math.round(totalLegKm * (1 - clamped)));
  const traveledKm = Math.max(0, totalLegKm - remainingKm);
  const remainingMinutes = Math.max(0, Math.round(estimatedMinutes * (1 - clamped)));

  const fromShort =
    ROUTE_CITY_QUERIES[cityIndex]?.shortName || currentMission.name;
  const toShort = nextMission
    ? ROUTE_CITY_QUERIES[cityIndex + 1]?.shortName || nextMission.name
    : 'Centro Histórico de Cuiabá';

  return {
    fromCityId: currentMission.id,
    fromCityName: fromShort,
    toCityId: nextMission ? nextMission.id : currentMission.id,
    toCityName: toShort,
    isFinalCity,
    totalLegKm,
    traveledKm,
    remainingKm,
    estimatedMinutes,
    remainingMinutes,
    isRealGoogleRoute,
  };
}

/**
 * Interpolates the sleigh's live geographic position along the Google-resolved
 * Mato Grosso highway path for the active city and progressRatio [0..1].
 */
export function interpolateSleighCoordinate(
  routeData: ResolvedMatoGrossoRoute | null,
  cityIndex: number,
  progressRatio: number,
): LatLngPoint | null {
  if (!routeData) return null;
  const clamped = Math.max(0, Math.min(1, progressRatio));
  const mission = MATO_GROSSO_MISSIONS[cityIndex] || MATO_GROSSO_MISSIONS[0];
  const leg = routeData.legPaths[mission.id];

  if (leg && leg.length >= 2) {
    const exactIdx = clamped * (leg.length - 1);
    const i0 = Math.floor(exactIdx);
    const i1 = Math.min(leg.length - 1, i0 + 1);
    const t = exactIdx - i0;
    return {
      lat: leg[i0].lat + (leg[i1].lat - leg[i0].lat) * t,
      lng: leg[i0].lng + (leg[i1].lng - leg[i0].lng) * t,
    };
  }

  const full = routeData.fullPath;
  if (full.length >= 2) {
    const segCount = MATO_GROSSO_MISSIONS.length;
    const globalProgress = Math.max(0, Math.min(1, (cityIndex + clamped) / segCount));
    const exactIdx = globalProgress * (full.length - 1);
    const i0 = Math.floor(exactIdx);
    const i1 = Math.min(full.length - 1, i0 + 1);
    const t = exactIdx - i0;
    return {
      lat: full[i0].lat + (full[i1].lat - full[i0].lat) * t,
      lng: full[i0].lng + (full[i1].lng - full[i0].lng) * t,
    };
  }

  return routeData.cityCoords[mission.id] ?? null;
}

interface MatoGrossoMapsProviderProps {
  quotaExceeded: boolean;
  children: ReactNode;
}

export function MatoGrossoMapsProvider({
  quotaExceeded,
  children,
}: MatoGrossoMapsProviderProps) {
  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() || '';
  const hasApiKey = Boolean(apiKey);

  const [routeData, setRouteData] = useState<ResolvedMatoGrossoRoute | null>(null);
  const [routeLoading, setRouteLoading] = useState<boolean>(false);
  const [routeError, setRouteError] = useState<string | null>(null);

  const contextValue = useMemo<MatoGrossoMapsContextValue>(
    () => ({
      hasApiKey,
      quotaExceeded,
      routeLoading,
      routeError,
      routeData,
    }),
    [hasApiKey, quotaExceeded, routeLoading, routeError, routeData],
  );

  if (!hasApiKey) {
    return (
      <MatoGrossoMapsContext.Provider value={contextValue}>
        {children}
      </MatoGrossoMapsContext.Provider>
    );
  }

  return (
    <APIProvider
      apiKey={apiKey}
      language="pt-BR"
      region="BR"
      libraries={['marker', 'routes', 'streetView', 'places']}
    >
      <RouteBootstrap
        quotaExceeded={quotaExceeded}
        onRouteResolved={setRouteData}
        onLoadingChange={setRouteLoading}
        onErrorChange={setRouteError}
      />
      <MatoGrossoMapsContext.Provider value={contextValue}>
        {children}
      </MatoGrossoMapsContext.Provider>
    </APIProvider>
  );
}

export function useMatoGrossoMaps(): MatoGrossoMapsContextValue {
  return useContext(MatoGrossoMapsContext);
}
