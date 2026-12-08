import type { AvatarConfig, EngineRenderMode, MissionCity, SleighConfig } from '../types/game';
import { FlightEngine } from './FlightEngine';
import { FlightEngine2D } from './FlightEngine2D';
import type { FlightEngineCallbacks, FlightEngineController } from './flightEngineTypes';

export interface WebGLProbeResult {
  supported: boolean;
  reason?: string;
}

/**
 * Safely probes whether a WebGL context can be created without throwing an uncaught error
 * or triggering Three.js WebGLRenderer constructor failures in GPU-less / WebGL-disabled browsers.
 */
export function detectWebGLSupport(): WebGLProbeResult {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { supported: false, reason: 'Ambiente sem DOM' };
  }

  try {
    // Allow explicit 2D mode via query param (?mode=2d) or global test hook
    const params = new URLSearchParams(window.location.search);
    if (params.get('mode') === '2d' || params.get('webgl') === '0') {
      return { supported: false, reason: 'Modo 2D solicitado pela URL' };
    }
    const win = window as Window & { __FORCE_2D_FALLBACK__?: boolean };
    if (win.__FORCE_2D_FALLBACK__) {
      return { supported: false, reason: 'Modo 2D forçado para compatibilidade' };
    }

    const probeCanvas = document.createElement('canvas');
    const gl =
      (probeCanvas.getContext('webgl2', {
        failIfMajorPerformanceCaveat: false,
      }) as WebGL2RenderingContext | null) ||
      (probeCanvas.getContext('webgl', {
        failIfMajorPerformanceCaveat: false,
      }) as WebGLRenderingContext | null) ||
      (probeCanvas.getContext('experimental-webgl') as WebGLRenderingContext | null);

    if (!gl) {
      return { supported: false, reason: 'Contexto WebGL indisponível no navegador' };
    }

    try {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      // Ignore probe cleanup errors
    }

    return { supported: true };
  } catch (err) {
    return {
      supported: false,
      reason: err instanceof Error ? err.message : 'Falha ao verificar WebGL',
    };
  }
}

export interface CreateEngineResult {
  engine: FlightEngineController;
  renderMode: EngineRenderMode;
  fallbackReason: string | null;
}

/**
 * Instantiates the 3D Three.js FlightEngine when WebGL is available, and automatically falls back
 * to the playable 2D Canvas FlightEngine2D if WebGL is unavailable or Three.js throws during init.
 */
export function createResilientFlightEngine(
  container: HTMLElement,
  initialMission: MissionCity,
  initialSleigh: SleighConfig,
  initialAvatar: AvatarConfig,
  callbacks: FlightEngineCallbacks,
  options?: { force2D?: boolean },
): CreateEngineResult {
  if (options?.force2D) {
    container.innerHTML = '';
    return {
      engine: new FlightEngine2D(
        container,
        initialMission,
        initialSleigh,
        initialAvatar,
        callbacks,
      ),
      renderMode: '2d',
      fallbackReason: 'Modo 2D ativado automaticamente',
    };
  }

  const probe = detectWebGLSupport();
  if (probe.supported) {
    try {
      container.innerHTML = '';
      const engine3d = new FlightEngine(
        container,
        initialMission,
        initialSleigh,
        initialAvatar,
        callbacks,
      );
      return {
        engine: engine3d,
        renderMode: '3d',
        fallbackReason: null,
      };
    } catch (err) {
      const reason =
        err instanceof Error ? err.message : 'Falha ao iniciar o renderizador 3D (WebGL)';
      console.warn(
        '[Natal no Mato Grosso] WebGL/Three.js indisponível; ativando modo jogável 2D:',
        reason,
      );
      container.innerHTML = '';
      return {
        engine: new FlightEngine2D(
          container,
          initialMission,
          initialSleigh,
          initialAvatar,
          callbacks,
        ),
        renderMode: '2d',
        fallbackReason: reason,
      };
    }
  }

  console.warn(
    '[Natal no Mato Grosso] WebGL indisponível; abrindo versão jogável em 2D:',
    probe.reason,
  );
  container.innerHTML = '';
  return {
    engine: new FlightEngine2D(
      container,
      initialMission,
      initialSleigh,
      initialAvatar,
      callbacks,
    ),
    renderMode: '2d',
    fallbackReason: probe.reason ?? 'WebGL indisponível',
  };
}
