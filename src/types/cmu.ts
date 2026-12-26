export type AppRoute =
  | 'simulator'
  | 'architecture'
  | 'budget'
  | 'matrix'
  | 'workspace'
  | 'guide'
  | 'about';

export type HmiScreen =
  | 'home'
  | 'entertainment'
  | 'camera'
  | 'projection'
  | 'map'
  | 'vehicle'
  | 'settings';

export type GearState = 'P' | 'R' | 'D';

export type AudioSource = 'fm' | 'am' | 'bt_a2dp' | 'phone';

export type ProjectionProtocol = 'android_auto' | 'carplay';

export type FeasibilityLevel = 'feasible' | 'hard' | 'blocked';

export type StrategyMode = 'full_rust' | 'hybrid_linux';

export type SlintRenderer = 'software_dirty_rect' | 'etnaviv_gles2';

export type TargetProfile = 'baremetal_full' | 'linux30_musl';

export interface FlashPathOption {
  id: string;
  title: string;
  targetScope: string;
  status: FeasibilityLevel;
  statusLabel: string;
  entryVector: string;
  displayPath: string;
  brickRisk: string;
  summary: string;
}

export interface BudgetConfig {
  renderer: SlintRenderer;
  doubleBuffer: boolean;
  mapCacheMb: number;
  projectionBufferMb: number;
  mediaAudioPoolMb: number;
  serialDebugLog: boolean;
  enableV850Watchdog: boolean;
  enableWifiBtStack: boolean;
}

export interface RadioStation {
  freq: string;
  band: 'FM' | 'AM';
  name: string;
  genre: string;
}

export interface AudioTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationSec: number;
}

export interface VehicleTelemetry {
  gear: GearState;
  steeringAngleDeg: number; // -35 to +35
  speedKmh: number;
  rpm: number;
  coolantC: number;
  batteryV: number;
  fuelPercent: number;
  outsideTempC: number;
  headlightsOn: boolean;
  doorOpen: boolean;
  rearDistanceCm: number;
}

export interface VehicleSettings {
  autoThemeWithLights: boolean;
  chimeVolume: number; // 1..5
  autoLockDoors: boolean;
  hudBrightness: number; // 20..100
  guideLinesDynamic: boolean;
  showDirtyRectOverlay: boolean;
}

export interface HmiState {
  screen: HmiScreen;
  previousScreen: HmiScreen;
  focusIndex: number;
  volume: number; // 0..40
  muted: boolean;
  audioSource: AudioSource;
  stationIndex: number;
  trackIndex: number;
  isPlaying: boolean;
  trackElapsedSec: number;
  incomingCall: boolean;
  callActive: boolean;
  callSeconds: number;
  projectionProtocol: ProjectionProtocol;
  projectionConnected: boolean;
  projectionHandshaking: boolean;
  mapZoom: number; // 1..4
  mapPanX: number;
  mapPanY: number;
  settings: VehicleSettings;
}

export interface StackNode {
  id: string;
  layer: 1 | 2 | 3 | 4;
  layerLabel: string;
  title: string;
  subtitle: string;
  hardwareBus: string;
  crates: string[];
  ramEstimateMb: number;
  bootMs: number;
  status: FeasibilityLevel;
  statusLabel: string;
  summary: string;
  risks: string[];
  fileHint: string;
  codeSample: string;
}

export interface HardwareBlock {
  id: string;
  name: string;
  chipset: string;
  interfaceBus: string;
  fullRustStatus: FeasibilityLevel;
  fullRustLabel: string;
  fullRustNote: string;
  hybridStatus: FeasibilityLevel;
  hybridLabel: string;
  hybridNote: string;
  fw59Blocker: string;
  mitigation: string;
}

export interface BootStage {
  id: string;
  label: string;
  subsystem: string;
  startMs: number;
  durationMs: number;
  detail: string;
}

export interface DirtyRectBox {
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
}
