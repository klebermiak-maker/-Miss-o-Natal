import { useEffect, useRef, useState } from 'react';
import {
  AdvancedMarker,
  Map as GoogleMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { Compass, Eye, Globe2, Landmark, Trees } from 'lucide-react';
import { getTreasureByCityId } from '../data/treasureMapData';
import {
  isGoogleMapsQuotaError,
  toLatLngPoint,
  useMatoGrossoMaps,
  type LatLngPoint,
} from '../game/matoGrossoRouteContext';

export interface CityPostcardProfile {
  cityId: string;
  spotLabel: string;
  landmarkQuery: string;
  biomeName: 'Amazônia' | 'Cerrado';
  biomeDetail: string;
  cityCuriosity: string;
  biomeCuriosity: string;
}

export const CITY_POSTCARD_PROFILES: Record<string, CityPostcardProfile> = {
  itauba: {
    cityId: 'itauba',
    spotLabel: 'Praça Central de Itaúba · Portal da Amazônia',
    landmarkQuery: 'Praça Central, Itaúba, Mato Grosso, Brasil',
    biomeName: 'Amazônia',
    biomeDetail: 'Floresta Amazônica de Transição',
    cityCuriosity:
      'O nome "Itaúba" vem do tupi e significa "árvore-pedra", homenagem à madeira resistente da floresta que acompanha as margens do Rio Teles Pires.',
    biomeCuriosity:
      'Na Amazônia mato-grossense vivem castanheiras gigantes que podem ultrapassar 45 metros de altura e produzir frutos por séculos.',
  },
  sinop: {
    cityId: 'sinop',
    spotLabel: 'Catedral Sagrado Coração de Jesus · Sinop',
    landmarkQuery: 'Catedral Sagrado Coração de Jesus, Sinop, Mato Grosso, Brasil',
    biomeName: 'Amazônia',
    biomeDetail: 'Bioma Amazônico · Nortão de MT',
    cityCuriosity:
      'Sinop foi planejada em formato de leque na década de 1970 e seu nome é uma sigla: Sociedade Imobiliária Noroeste do Paraná.',
    biomeCuriosity:
      'Mesmo no centro urbano, a floresta amazônica de Sinop abriga parques nativos com macacos-prego, cutias e centenas de ipês coloridos.',
  },
  sorriso: {
    cityId: 'sorriso',
    spotLabel: 'Praça da Juventude · Sorriso',
    landmarkQuery: 'Praça da Juventude, Sorriso, Mato Grosso, Brasil',
    biomeName: 'Cerrado',
    biomeDetail: 'Cerrado · Transição Médio-Norte',
    cityCuriosity:
      'Conhecida como a Capital Nacional do Agronegócio, Sorriso cresceu às margens da BR-163 com a chegada de famílias pioneiras nos anos 1980.',
    biomeCuriosity:
      'O Cerrado é chamado de "berço das águas" do Brasil porque suas raízes profundas ajudam a abastecer grandes nascentes e rios subterrâneos.',
  },
  nobres: {
    cityId: 'nobres',
    spotLabel: 'Praça Central de Nobres · Rota das Águas Cristalinas',
    landmarkQuery: 'Praça Central, Nobres, Mato Grosso, Brasil',
    biomeName: 'Cerrado',
    biomeDetail: 'Cerrado Calcário e Veredas de Buriti',
    cityCuriosity:
      'As rochas calcárias no subsolo de Nobres filtram naturalmente a água das chuvas, deixando rios e lagoas com transparência azul-turquesa.',
    biomeCuriosity:
      'Nas veredas do Cerrado, as palmeiras de buriti servem de abrigo para bandos de araras-canindé que se reúnem ao entardecer.',
  },
  chapada: {
    cityId: 'chapada',
    spotLabel: 'Praça Dom Wunibaldo e Igreja de Sant’Ana · Chapada',
    landmarkQuery: 'Igreja Nossa Senhora de Santana do Sacramento, Chapada dos Guimarães, Mato Grosso, Brasil',
    biomeName: 'Cerrado',
    biomeDetail: 'Cerrado de Altitude · Serra dos Paredões',
    cityCuriosity:
      'A histórica Igreja de Nossa Senhora de Sant’Ana foi erguida em 1779 em taipa de pilão e fica próxima ao Centro Geodésico da América do Sul.',
    biomeCuriosity:
      'O Cerrado de altitude guarda paredões avermelhados esculpidos há milhões de anos, cachoeiras imensas e plantas adaptadas ao clima seco de serra.',
  },
  cuiaba: {
    cityId: 'cuiaba',
    spotLabel: 'Igreja do Rosário e São Benedito · Centro Histórico',
    landmarkQuery: 'Igreja de Nossa Senhora do Rosário e São Benedito, Cuiabá, Mato Grosso, Brasil',
    biomeName: 'Cerrado',
    biomeDetail: 'Cerrado da Baixada Cuiabana · Portal do Pantanal',
    cityCuriosity:
      'Fundada em 1719, Cuiabá é conhecida como "Cidade Verde" e preserva a viola de cocho, o Siriri e o casario colorido do Centro Histórico.',
    biomeCuriosity:
      'Na Baixada Cuiabana, o Cerrado encontra as águas do Rio Cuiabá que descem rumo ao Pantanal, abrigando mangueiras, tuiuiús e peixes típicos.',
  },
};

export function getCityPostcardProfile(cityId: string): CityPostcardProfile {
  return CITY_POSTCARD_PROFILES[cityId] || CITY_POSTCARD_PROFILES.itauba;
}

interface ResolvedPostcardSpot {
  coord: LatLngPoint;
  panoId: string | null;
  placeLabel: string;
}

// Session-scoped in-memory cache so revisiting a city's postcard never duplicates Places/StreetView calls
const postcardSpotCache = new globalThis.Map<string, ResolvedPostcardSpot>();

interface CityPostcardStreetViewProps {
  cityId: string;
  cityName: string;
}

export function CityPostcardStreetView({
  cityId,
  cityName,
}: CityPostcardStreetViewProps) {
  const { hasApiKey, quotaExceeded, routeData } = useMatoGrossoMaps();
  const placesLib = useMapsLibrary('places');
  const streetViewLib = useMapsLibrary('streetView');

  const profile = getCityPostcardProfile(cityId);
  const treasure = getTreasureByCityId(cityId);

  const [viewMode, setViewMode] = useState<'street_view' | 'aerial'>('street_view');
  const [resolvedSpot, setResolvedSpot] = useState<ResolvedPostcardSpot | null>(
    () => postcardSpotCache.get(cityId) ?? null,
  );
  const [resolving, setResolving] = useState<boolean>(false);
  const [streetViewUnavailable, setStreetViewUnavailable] = useState<boolean>(false);

  const panoContainerRef = useRef<HTMLDivElement | null>(null);
  const panoramaInstanceRef = useRef<{ setVisible?: (v: boolean) => void } | null>(null);
  const lastFetchedCityRef = useRef<string | null>(null);

  const canUseGoogle = hasApiKey && !quotaExceeded;
  const routeCityCoord = routeData?.cityCoords[cityId] ?? null;
  const routeCoordKey = routeCityCoord
    ? `${routeCityCoord.lat.toFixed(4)},${routeCityCoord.lng.toFixed(4)}`
    : '';

  // Resolve real landmark coordinate (Places API New) + nearest outdoor Street View panorama (once per city)
  useEffect(() => {
    if (!canUseGoogle) return;

    const cached = postcardSpotCache.get(cityId);
    if (cached) {
      setResolvedSpot(cached);
      setStreetViewUnavailable(!cached.panoId);
      if (!cached.panoId) setViewMode('aerial');
      return;
    }

    if (!streetViewLib) return;
    const fetchKey = `${cityId}:${routeCoordKey}`;
    if (lastFetchedCityRef.current === fetchKey) return;

    let cancelled = false;
    lastFetchedCityRef.current = fetchKey;
    setResolving(true);

    const resolveSpot = async () => {
      let targetCoord: LatLngPoint | null = null;
      let placeLabel = profile.spotLabel;

      // 1. Try modern Places API (New) `Place.searchByText` to pinpoint the real landmark / central square
      const PlaceClass = (placesLib as unknown as {
        Place?: {
          searchByText: (req: Record<string, unknown>) => Promise<{
            places?: Array<{ location?: unknown; displayName?: string }>;
          }>;
        };
      } | null)?.Place;

      if (PlaceClass && typeof PlaceClass.searchByText === 'function') {
        try {
          const { places } = await PlaceClass.searchByText({
            textQuery: profile.landmarkQuery,
            fields: ['location', 'displayName'],
            maxResultCount: 1,
          });
          const first = places?.[0];
          const pt = toLatLngPoint(first?.location);
          if (pt) {
            targetCoord = pt;
            if (typeof first?.displayName === 'string' && first.displayName.trim()) {
              placeLabel = `${first.displayName} · ${cityName}`;
            }
          }
        } catch (err) {
          if (isGoogleMapsQuotaError(err)) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
        }
      }

      // Fallback to Google Routes API resolved city coordinate if Places returned no result
      if (!targetCoord && routeCityCoord) {
        targetCoord = routeCityCoord;
      }

      if (!targetCoord || cancelled) {
        if (!cancelled) setResolving(false);
        return;
      }

      // 2. Query StreetViewService for nearest outdoor 360° panorama near the landmark/square
      let panoId: string | null = null;
      const SVServiceCtor = (streetViewLib as unknown as {
        StreetViewService?: new () => {
          getPanorama: (req: Record<string, unknown>) => Promise<{
            data?: { location?: { pano?: string } };
          }>;
        };
      }).StreetViewService;

      if (SVServiceCtor) {
        const svService = new SVServiceCtor();
        for (const radius of [250, 1200, 3000]) {
          try {
            const resp = await svService.getPanorama({
              location: targetCoord,
              radius,
              preference: 'nearest',
              source: 'outdoor',
            });
            const foundPano = resp?.data?.location?.pano;
            if (typeof foundPano === 'string' && foundPano.length > 0) {
              panoId = foundPano;
              break;
            }
          } catch (err) {
            if (isGoogleMapsQuotaError(err)) {
              window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
              break;
            }
          }
        }
      }

      if (cancelled) return;

      const result: ResolvedPostcardSpot = {
        coord: targetCoord,
        panoId,
        placeLabel,
      };
      postcardSpotCache.set(cityId, result);
      setResolvedSpot(result);
      setStreetViewUnavailable(!panoId);
      if (!panoId) {
        setViewMode('aerial');
      }
      setResolving(false);
    };

    void resolveSpot();

    return () => {
      cancelled = true;
    };
  }, [canUseGoogle, cityId, cityName, placesLib, streetViewLib, profile.landmarkQuery, profile.spotLabel, routeCityCoord, routeCoordKey]);

  // Mount interactive Google StreetViewPanorama inside the dedicated container when in street_view mode
  useEffect(() => {
    if (
      !canUseGoogle ||
      viewMode !== 'street_view' ||
      !streetViewLib ||
      !resolvedSpot?.panoId ||
      !panoContainerRef.current
    ) {
      return;
    }

    const PanoramaCtor = (streetViewLib as unknown as {
      StreetViewPanorama?: new (
        el: HTMLElement,
        opts: Record<string, unknown>,
      ) => { setVisible?: (v: boolean) => void };
    }).StreetViewPanorama;

    if (!PanoramaCtor) return;

    const containerEl = panoContainerRef.current;
    containerEl.innerHTML = '';

    const pano = new PanoramaCtor(containerEl, {
      pano: resolvedSpot.panoId,
      pov: { heading: 20, pitch: 4 },
      zoom: 1,
      addressControl: true,
      linksControl: true,
      panControl: true,
      zoomControl: true,
      fullscreenControl: false,
      enableCloseButton: false,
      motionTracking: false,
      motionTrackingControl: false,
    });
    panoramaInstanceRef.current = pano;

    return () => {
      panoramaInstanceRef.current?.setVisible?.(false);
      panoramaInstanceRef.current = null;
      containerEl.innerHTML = '';
    };
  }, [canUseGoogle, viewMode, streetViewLib, resolvedSpot?.panoId]);

  const showInteractiveMaps = canUseGoogle && Boolean(resolvedSpot);
  const showingStreetView =
    showInteractiveMaps && viewMode === 'street_view' && Boolean(resolvedSpot?.panoId);

  return (
    <div className="space-y-3">
      {/* Postcard Viewer Header & Mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-slate-200 min-w-0">
          <Landmark className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span className="font-semibold truncate">
            {resolvedSpot?.placeLabel || profile.spotLabel}
          </span>
        </div>

        {showInteractiveMaps && (
          <div
            className="inline-flex items-center rounded-lg bg-[#0b1324] border border-slate-700/80 p-0.5 text-[11px] shrink-0"
            role="tablist"
            aria-label="Tipo de visualização do Cartão Postal"
          >
            {resolvedSpot?.panoId && (
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'street_view'}
                onClick={() => setViewMode('street_view')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                  viewMode === 'street_view'
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                Street View 360°
              </button>
            )}
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'aerial' || streetViewUnavailable}
              onClick={() => setViewMode('aerial')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap ${
                viewMode === 'aerial' || streetViewUnavailable
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Globe2 className="w-3.5 h-3.5" />
              Visão Aérea
            </button>
          </div>
        )}
      </div>

      {/* Explicit-Height Interactive Postcard Frame */}
      <div className="relative w-full h-[255px] sm:h-[295px] rounded-xl overflow-hidden border-2 border-amber-400/35 bg-[#0b1324] shadow-inner">
        {showingStreetView ? (
          <div
            ref={panoContainerRef}
            className="w-full h-full"
            aria-label={`Google Street View interativo de ${cityName}, Mato Grosso`}
          />
        ) : showInteractiveMaps && resolvedSpot ? (
          <GoogleMap
            defaultCenter={resolvedSpot.coord}
            defaultZoom={16}
            tilt={45}
            mapId="DEMO_MAP_ID"
            mapTypeId="hybrid"
            gestureHandling="greedy"
            streetViewControl={true}
            mapTypeControl={false}
            fullscreenControl={false}
            clickableIcons={false}
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            style={{ width: '100%', height: '100%' }}
          >
            <AdvancedMarker position={resolvedSpot.coord} title={resolvedSpot.placeLabel}>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0b1324]/94 border border-amber-400 text-amber-200 text-xs font-bold shadow-xl whitespace-nowrap">
                <Landmark className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                {cityName}
              </div>
            </AdvancedMarker>
          </GoogleMap>
        ) : (
          <div className="relative w-full h-full">
            <img
              src={treasure.photoUrl}
              alt={treasure.photoAlt}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#080e1c]/95 via-[#080e1c]/45 to-transparent px-4 pt-8 pb-3">
              <p className="text-xs text-slate-100">{treasure.photoCaption}</p>
            </div>
          </div>
        )}

        {/* Quiet Postcard Stamp Overlay (top-right, pointer-events-none) */}
        <div className="pointer-events-none absolute top-2.5 right-2.5 px-2.5 py-1 rounded-md bg-[#0b1324]/90 border border-amber-400/50 text-[10px] font-mono uppercase tracking-wider text-amber-300">
          Cartão Postal · MT
        </div>

        {/* Loading indicator while locating Street View panorama */}
        {resolving && canUseGoogle && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#0b1324]/75">
            <span className="px-3 py-1.5 rounded-lg bg-[#0e172a] border border-slate-700 text-xs font-medium text-amber-300">
              Carregando Street View real de {cityName}...
            </span>
          </div>
        )}
      </div>

      {/* Interactive Tip */}
      {showInteractiveMaps && (
        <p className="text-[11px] text-slate-400">
          {showingStreetView
            ? 'Arraste a imagem para girar 360° e explorar o ponto turístico real no Google Street View.'
            : 'Explore a visão aérea por satélite — você também pode arrastar o bonequinho amarelo para abrir ruas no Street View.'}
        </p>
      )}

      {/* Municipality Curiosity & Biome (Amazônia or Cerrado) Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-xl bg-[#131e36] border border-slate-800 p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
            <Compass className="w-3.5 h-3.5 shrink-0" />
            <span>Curiosidade de {cityName}</span>
          </div>
          <p className="mt-1.5 text-xs text-slate-200 leading-relaxed">
            {profile.cityCuriosity}
          </p>
        </div>

        <div className="rounded-xl bg-[#131e36] border border-slate-800 p-3.5">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold">
            <span
              className={`inline-flex items-center gap-1.5 ${
                profile.biomeName === 'Amazônia' ? 'text-emerald-300' : 'text-amber-300'
              }`}
            >
              <Trees className="w-3.5 h-3.5 shrink-0" />
              <span>Bioma: {profile.biomeName}</span>
            </span>
            <span className="text-[10px] font-normal text-slate-400 truncate">
              {profile.biomeDetail}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-200 leading-relaxed">
            {profile.biomeCuriosity}
          </p>
        </div>
      </div>
    </div>
  );
}
