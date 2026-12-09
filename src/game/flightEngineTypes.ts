import type {
  AvatarConfig,
  CameraMode,
  EngineRenderMode,
  FlightHUDState,
  GradeLevel,
  KnowledgeCollectibleFact,
  MissionCity,
  SleighConfig,
} from '../types/game';

export interface VirtualInputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  boost: boolean;
}

export interface FlightEngineCallbacks {
  onHudUpdate: (state: FlightHUDState) => void;
  onRequestDeliveryChallenge: (houseId: string, houseLabel: string) => void;
  onRequestPortalChallenge: (portalId: string, portalLabel: string) => void;
  onGiftDeliveredDirect: (houseId: string) => void;
  onKnowledgeCollected: (fact: KnowledgeCollectibleFact) => void;
  onMissionReachedEnd: (stats: { presentsDelivered: number; portalsUnlocked: number }) => void;
  onWebGLContextLost?: () => void;
}

export interface FlightEngineController {
  readonly renderMode: EngineRenderMode;
  setMode(mode: 'showcase' | 'flight'): void;
  setPaused(paused: boolean): void;
  setCameraMode(mode: CameraMode): void;
  setVirtualInput(patch: Partial<VirtualInputState>): void;
  updateCustomization(sleigh: SleighConfig, avatar: AvatarConfig): void;
  setGrade(grade: GradeLevel): void;
  setBaseSpeedMultiplier(multiplier: number): void;
  loadMission(city: MissionCity, mode?: 'showcase' | 'flight', grade?: GradeLevel): void;
  triggerGiftDrop(): boolean;
  jumpToNextChallenge(): boolean;
  queueEnergyDrain(amount: number): void;
  completeDeliveryChallenge(houseId: string, wasCorrect: boolean, wrongAttempts?: number): void;
  unlockPortal(portalId: string, wrongAttempts?: number): void;
  dispose(): void;
}

/**
 * Returns true when keyboard focus is currently on an interactive UI control
 * so game hotkeys (Space, Enter, arrows) do not hijack Tab + Enter/Space activation.
 */
export function isInteractiveElementFocused(): boolean {
  if (typeof document === 'undefined') return false;
  const el = document.activeElement as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  if (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    tag === 'BUTTON' ||
    tag === 'A'
  ) {
    return true;
  }
  if (el.isContentEditable) return true;
  const role = el.getAttribute('role');
  if (
    role &&
    ['button', 'link', 'radio', 'checkbox', 'switch', 'tab', 'menuitem', 'slider'].includes(role)
  ) {
    return true;
  }
  return false;
}

/**
 * Returns true only when text-entry fields are focused (so single-letter shortcuts like H/M/F don't interfere).
 */
export function isTextEntryFocused(): boolean {
  if (typeof document === 'undefined') return false;
  const el = document.activeElement as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}
