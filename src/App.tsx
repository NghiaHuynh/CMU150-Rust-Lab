/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Cpu,
  FileCode2,
  Gauge,
  Info,
  Layers,
  Menu,
  MonitorPlay,
  ShieldAlert,
  Terminal,
  X,
} from 'lucide-react';
import {
  AUDIO_TRACKS,
  DEFAULT_BUDGET_CONFIG,
  RADIO_STATIONS,
  calculateBudget,
} from './data/cmuKnowledge';
import { useLocalStorageState } from './hooks/useLocalStorageState';
import type {
  AppRoute,
  AudioSource,
  BudgetConfig,
  DirtyRectBox,
  GearState,
  HmiScreen,
  HmiState,
  ProjectionProtocol,
  VehicleSettings,
  VehicleTelemetry,
} from './types/cmu';
import { HOME_MENU_ITEMS } from './components/Screen800x480';
import { SimulatorView } from './components/SimulatorView';
import { ArchitectureView } from './components/ArchitectureView';
import { BudgetView } from './components/BudgetView';
import { MatrixView } from './components/MatrixView';
import { WorkspaceView } from './components/WorkspaceView';
import { BuildGuideView } from './components/BuildGuideView';
import { AboutView } from './components/AboutView';

const NAV_ITEMS: Array<{
  id: AppRoute;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'simulator', label: 'Mô phỏng 800×480', icon: MonitorPlay },
  { id: 'architecture', label: 'Kiến trúc Rust', icon: Layers },
  { id: 'budget', label: 'Ngân sách 1 GB RAM', icon: Gauge },
  { id: 'matrix', label: 'Ma trận rủi ro', icon: ShieldAlert },
  { id: 'workspace', label: 'Gói Workspace Rust', icon: FileCode2 },
  { id: 'guide', label: 'Tạo gói Rust', icon: Terminal },
  { id: 'about', label: 'Giới thiệu', icon: Info },
];

const DEFAULT_SETTINGS: VehicleSettings = {
  autoThemeWithLights: true,
  chimeVolume: 3,
  autoLockDoors: true,
  hudBrightness: 95,
  guideLinesDynamic: true,
  showDirtyRectOverlay: false,
};

const INITIAL_TELEMETRY: VehicleTelemetry = {
  gear: 'P',
  steeringAngleDeg: 0,
  speedKmh: 0,
  rpm: 780,
  coolantC: 88,
  batteryV: 12.6,
  fuelPercent: 68,
  outsideTempC: 27,
  headlightsOn: true,
  doorOpen: false,
  rearDistanceCm: 135,
};

export default function App() {
  const [route, setRoute] = useState<AppRoute>('simulator');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [budgetConfig, setBudgetConfig] = useLocalStorageState<BudgetConfig>(
    'cmu150_rust_budget_v1',
    DEFAULT_BUDGET_CONFIG,
  );
  const [savedSettings, setSavedSettings] = useLocalStorageState<VehicleSettings>(
    'cmu150_rust_settings_v1',
    DEFAULT_SETTINGS,
  );

  const [telemetry, setTelemetry] = useState<VehicleTelemetry>(INITIAL_TELEMETRY);
  const [hmi, setHmi] = useState<HmiState>(() => ({
    screen: 'home',
    previousScreen: 'home',
    focusIndex: 0,
    volume: 16,
    muted: false,
    audioSource: 'bt_a2dp',
    stationIndex: 0,
    trackIndex: 0,
    isPlaying: true,
    trackElapsedSec: 42,
    incomingCall: false,
    callActive: false,
    callSeconds: 0,
    projectionProtocol: 'android_auto',
    projectionConnected: false,
    projectionHandshaking: false,
    mapZoom: 2,
    mapPanX: 0,
    mapPanY: 0,
    settings: savedSettings,
  }));

  // Keep hmi.settings synced to persisted savedSettings
  useEffect(() => {
    setHmi((prev) => ({ ...prev, settings: savedSettings }));
  }, [savedSettings]);

  // Dirty-rect flash simulation
  const [dirtyRects, setDirtyRects] = useState<DirtyRectBox[]>([]);
  const dirtySeqRef = useRef(0);
  const dirtyTimerRef = useRef<number | null>(null);

  const flashDirtyRect = useCallback((x: number, y: number, w: number, h: number, label: string) => {
    dirtySeqRef.current += 1;
    const id = dirtySeqRef.current;
    setDirtyRects((prev) => [...prev.slice(-2), { id, x, y, w, h, label }]);
    if (dirtyTimerRef.current) {
      window.clearTimeout(dirtyTimerRef.current);
    }
    dirtyTimerRef.current = window.setTimeout(() => {
      setDirtyRects([]);
    }, 900);
  }, []);

  // Budget calculation & Cold boot simulation
  const budget = useMemo(() => calculateBudget(budgetConfig), [budgetConfig]);
  const [bootActive, setBootActive] = useState(false);
  const [bootElapsedMs, setBootElapsedMs] = useState(0);
  const [bootStageIndex, setBootStageIndex] = useState(0);

  const startColdBoot = useCallback(() => {
    setRoute('simulator');
    setBootActive(true);
    setBootElapsedMs(0);
    setBootStageIndex(0);
  }, []);

  useEffect(() => {
    if (!bootActive) return;
    const start = performance.now();
    const timer = window.setInterval(() => {
      const elapsed = performance.now() - start;
      setBootElapsedMs(Math.min(elapsed, budget.totalBootMs));
      const idx = budget.bootStages.findIndex(
        (s) => elapsed >= s.startMs && elapsed < s.startMs + s.durationMs,
      );
      if (idx !== -1) {
        setBootStageIndex(idx);
      } else if (elapsed >= budget.totalBootMs) {
        setBootStageIndex(budget.bootStages.length);
        setBootActive(false);
        window.clearInterval(timer);
      }
    }, 45);
    return () => window.clearInterval(timer);
  }, [bootActive, budget.bootStages, budget.totalBootMs]);

  // Playback progress & active call timers
  useEffect(() => {
    const id = window.setInterval(() => {
      setHmi((prev) => {
        let next = prev;
        if (prev.audioSource === 'bt_a2dp' && prev.isPlaying && !prev.callActive) {
          const track = AUDIO_TRACKS[prev.trackIndex] ?? AUDIO_TRACKS[0];
          const elapsed = prev.trackElapsedSec + 1;
          next =
            elapsed >= track.durationSec
              ? {
                  ...next,
                  trackIndex: (prev.trackIndex + 1) % AUDIO_TRACKS.length,
                  trackElapsedSec: 0,
                }
              : { ...next, trackElapsedSec: elapsed };
        }
        if (prev.callActive) {
          next = { ...next, callSeconds: prev.callSeconds + 1 };
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Handlers
  const selectScreen = useCallback(
    (screen: HmiScreen) => {
      setHmi((prev) => ({
        ...prev,
        previousScreen: prev.screen === 'camera' ? prev.previousScreen : prev.screen,
        screen,
      }));
      flashDirtyRect(0, 40, 800, 440, `screen:${screen}`);
    },
    [flashDirtyRect],
  );

  const handleBack = useCallback(() => {
    if (telemetry.gear === 'R') return;
    setHmi((prev) => ({
      ...prev,
      screen: prev.screen === 'home' ? 'home' : prev.previousScreen === prev.screen ? 'home' : prev.previousScreen,
    }));
    flashDirtyRect(0, 40, 800, 440, 'nav:back');
  }, [telemetry.gear, flashDirtyRect]);

  const handleRotate = useCallback(
    (delta: number) => {
      setHmi((prev) => {
        if (prev.screen === 'home') {
          const len = HOME_MENU_ITEMS.length;
          const nextIdx = (prev.focusIndex + delta + len) % len;
          flashDirtyRect(60, 140, 680, 220, 'arc-menu');
          return { ...prev, focusIndex: nextIdx };
        }
        if (prev.screen === 'entertainment' && (prev.audioSource === 'fm' || prev.audioSource === 'am')) {
          const len = RADIO_STATIONS.length;
          const nextIdx = (prev.stationIndex + delta + len) % len;
          flashDirtyRect(24, 96, 440, 310, 'tuner-freq');
          return { ...prev, stationIndex: nextIdx };
        }
        if (prev.screen === 'entertainment' && prev.audioSource === 'bt_a2dp') {
          const len = AUDIO_TRACKS.length;
          const nextIdx = (prev.trackIndex + delta + len) % len;
          flashDirtyRect(24, 96, 752, 300, 'bt-track');
          return { ...prev, trackIndex: nextIdx, trackElapsedSec: 0 };
        }
        if (prev.screen === 'map') {
          const nextZoom = Math.min(4, Math.max(1, prev.mapZoom + delta));
          flashDirtyRect(0, 40, 800, 440, 'map-zoom');
          return { ...prev, mapZoom: nextZoom };
        }
        return prev;
      });
    },
    [flashDirtyRect],
  );

  const handlePressCenter = useCallback(() => {
    setHmi((prev) => {
      if (prev.incomingCall) {
        flashDirtyRect(140, 48, 520, 72, 'hfp-answer');
        return { ...prev, incomingCall: false, callActive: true, callSeconds: 0, screen: 'entertainment', audioSource: 'phone' };
      }
      if (prev.screen === 'home') {
        const target = HOME_MENU_ITEMS[prev.focusIndex]?.id ?? 'entertainment';
        flashDirtyRect(0, 40, 800, 440, `open:${target}`);
        return { ...prev, previousScreen: 'home', screen: target };
      }
      if (prev.screen === 'entertainment' && prev.audioSource === 'bt_a2dp') {
        flashDirtyRect(260, 290, 240, 90, 'play-toggle');
        return { ...prev, isPlaying: !prev.isPlaying };
      }
      return prev;
    });
  }, [flashDirtyRect]);

  const handleTilt = useCallback(
    (dir: 'up' | 'down' | 'left' | 'right') => {
      if (hmi.screen === 'map') {
        const step = 36;
        setHmi((prev) => ({
          ...prev,
          mapPanX: prev.mapPanX + (dir === 'left' ? step : dir === 'right' ? -step : 0),
          mapPanY: prev.mapPanY + (dir === 'up' ? step : dir === 'down' ? -step : 0),
        }));
        flashDirtyRect(0, 40, 800, 440, 'map-pan');
        return;
      }
      if (dir === 'left') handleRotate(-1);
      if (dir === 'right') handleRotate(1);
    },
    [hmi.screen, handleRotate, flashDirtyRect],
  );

  const handleSetGear = useCallback(
    (gear: GearState) => {
      setTelemetry((prev) => ({
        ...prev,
        gear,
        speedKmh: gear === 'D' ? 42 : gear === 'R' ? 6 : 0,
        rpm: gear === 'D' ? 1650 : gear === 'R' ? 1100 : 780,
      }));
      if (gear === 'R') {
        setHmi((prev) => ({
          ...prev,
          previousScreen: prev.screen === 'camera' ? prev.previousScreen : prev.screen,
          screen: 'camera',
        }));
        flashDirtyRect(0, 0, 800, 480, 'irq:reverse-cam');
      } else {
        setHmi((prev) =>
          prev.screen === 'camera' ? { ...prev, screen: prev.previousScreen } : prev,
        );
        flashDirtyRect(0, 0, 800, 480, `gear:${gear}`);
      }
    },
    [flashDirtyRect],
  );

  const handleSetSteeringAngle = useCallback(
    (deg: number) => {
      const dist = Math.max(35, Math.min(180, Math.round(135 - Math.abs(deg) * 2.1)));
      setTelemetry((prev) => ({ ...prev, steeringAngleDeg: deg, rearDistanceCm: dist }));
      flashDirtyRect(120, 200, 560, 280, 'can:0x217-lines');
    },
    [flashDirtyRect],
  );

  const handleVolumeDelta = useCallback(
    (delta: number) => {
      setHmi((prev) => ({
        ...prev,
        muted: false,
        volume: Math.min(40, Math.max(0, prev.volume + delta)),
      }));
      flashDirtyRect(580, 0, 220, 40, 'status:vol');
    },
    [flashDirtyRect],
  );

  const handleConnectProjection = useCallback(() => {
    setHmi((prev) => ({ ...prev, projectionHandshaking: true }));
    window.setTimeout(() => {
      setHmi((prev) => ({
        ...prev,
        projectionHandshaking: false,
        projectionConnected: true,
      }));
      flashDirtyRect(340, 88, 440, 360, 'usb:h264-stream');
    }, 650);
  }, [flashDirtyRect]);

  const handleUpdateSettings = useCallback(
    (patch: Partial<VehicleSettings>) => {
      setSavedSettings((prev) => ({ ...prev, ...patch }));
      flashDirtyRect(24, 96, 752, 340, 'settings-update');
    },
    [setSavedSettings, flashDirtyRect],
  );

  // Global keyboard shortcuts when on Simulator view
  useEffect(() => {
    if (route !== 'simulator') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleRotate(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleRotate(-1);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handlePressCenter();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleBack();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleSetGear(telemetry.gear === 'R' ? 'P' : 'R');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [route, handleRotate, handlePressCenter, handleBack, handleSetGear, telemetry.gear]);

  const activeNav = NAV_ITEMS.find((i) => i.id === route) ?? NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-[#0B0E14] text-[#F1F5F9] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-[248px] shrink-0 flex-col border-r border-[#1F2937] bg-[#0F131C]">
        <div className="flex h-16 items-center gap-2.5 border-b border-[#1F2937] px-5">
          <Cpu className="h-5 w-5 text-[#E11D48] shrink-0" />
          <span className="font-display text-[15px] font-bold tracking-tight whitespace-nowrap">
            CMU150 Rust Lab
          </span>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = route === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setRoute(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#E11D48]/14 text-white'
                    : 'text-[#94A3B8] hover:bg-[#171D2A] hover:text-[#F1F5F9]'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#E11D48]' : ''}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#1F2937] p-4 text-[12px] text-[#94A3B8] space-y-1">
          <p className="font-medium text-[#E2E8F0]">Mazda Connect CMU150</p>
          <p>OS 59.00.545 4A N</p>
          <p className="font-mono text-[11px] text-[#64748B]">i.MX6 Dual · 800×480</p>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-[260px] flex-col border-r border-[#1F2937] bg-[#0F131C]">
            <div className="flex h-16 items-center justify-between border-b border-[#1F2937] px-5">
              <span className="font-display text-[15px] font-bold">CMU150 Rust Lab</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="text-[#94A3B8] hover:text-white cursor-pointer"
                aria-label="Đóng menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-3">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = route === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setRoute(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] font-medium cursor-pointer ${
                      active
                        ? 'bg-[#E11D48]/14 text-white'
                        : 'text-[#94A3B8] hover:bg-[#171D2A]'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${active ? 'text-[#E11D48]' : ''}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Clean single-row Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#1F2937] bg-[#0B0E14]/95 px-4 sm:px-6 backdrop-blur-sm">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#1F2937] text-[#CBD5E1] lg:hidden cursor-pointer"
              aria-label="Mở menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-[13px] min-w-0 whitespace-nowrap">
              <span className="hidden sm:inline text-[#64748B]">CMU150</span>
              <span className="hidden sm:inline text-[#334155]">/</span>
              <span className="font-medium text-[#F1F5F9] truncate">{activeNav.label}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={startColdBoot}
            className="rounded-lg bg-[#E11D48] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#BE123C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Mô phỏng khởi động
          </button>
        </header>

        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {route === 'simulator' && (
            <SimulatorView
              hmi={hmi}
              telemetry={telemetry}
              dirtyRects={dirtyRects}
              bootActive={bootActive}
              bootStageIndex={bootStageIndex}
              bootStages={budget.bootStages}
              bootElapsedMs={bootElapsedMs}
              usableRamMb={budget.usableRamMb}
              estimatedBootMs={budget.totalBootMs}
              onSkipBoot={() => setBootActive(false)}
              onSelectScreen={selectScreen}
              onChangeFocus={(idx) => {
                setHmi((prev) => ({ ...prev, focusIndex: idx }));
                flashDirtyRect(60, 140, 680, 220, 'arc-focus');
              }}
              onRotate={handleRotate}
              onPressCenter={handlePressCenter}
              onTilt={handleTilt}
              onHardButton={(target) => {
                if (target === 'back') handleBack();
                else selectScreen(target);
              }}
              onVolumeDelta={handleVolumeDelta}
              onToggleMute={() => {
                setHmi((prev) => ({ ...prev, muted: !prev.muted }));
                flashDirtyRect(580, 0, 220, 40, 'status:mute');
              }}
              onSetGear={handleSetGear}
              onSetSteeringAngle={handleSetSteeringAngle}
              onToggleHeadlights={() => {
                setTelemetry((prev) => ({ ...prev, headlightsOn: !prev.headlightsOn }));
                flashDirtyRect(0, 0, 800, 480, 'theme:lights');
              }}
              onSetAudioSource={(source: AudioSource) => {
                setHmi((prev) => ({ ...prev, audioSource: source }));
                flashDirtyRect(24, 96, 752, 340, `audio:${source}`);
              }}
              onStepStation={(delta) => {
                setHmi((prev) => ({
                  ...prev,
                  stationIndex:
                    (prev.stationIndex + delta + RADIO_STATIONS.length) % RADIO_STATIONS.length,
                }));
                flashDirtyRect(24, 96, 440, 310, 'radio-step');
              }}
              onTogglePlay={() => {
                setHmi((prev) => ({ ...prev, isPlaying: !prev.isPlaying }));
                flashDirtyRect(260, 290, 240, 90, 'play-toggle');
              }}
              onStepTrack={(delta) => {
                setHmi((prev) => ({
                  ...prev,
                  trackIndex: (prev.trackIndex + delta + AUDIO_TRACKS.length) % AUDIO_TRACKS.length,
                  trackElapsedSec: 0,
                }));
                flashDirtyRect(24, 96, 752, 300, 'bt-step');
              }}
              onTriggerIncomingCall={() => {
                setHmi((prev) => ({ ...prev, incomingCall: true, callActive: false }));
                flashDirtyRect(140, 48, 520, 72, 'hfp-ring');
              }}
              onAnswerCall={() => {
                setHmi((prev) => ({
                  ...prev,
                  incomingCall: false,
                  callActive: true,
                  callSeconds: 0,
                  screen: 'entertainment',
                  audioSource: 'phone',
                }));
                flashDirtyRect(0, 40, 800, 440, 'hfp-active');
              }}
              onEndCall={() => {
                setHmi((prev) => ({ ...prev, incomingCall: false, callActive: false, callSeconds: 0 }));
                flashDirtyRect(140, 48, 520, 320, 'hfp-end');
              }}
              onSetProjectionProtocol={(protocol: ProjectionProtocol) => {
                setHmi((prev) => ({
                  ...prev,
                  projectionProtocol: protocol,
                  projectionConnected: false,
                  projectionHandshaking: false,
                }));
                flashDirtyRect(24, 96, 752, 340, `proj:${protocol}`);
              }}
              onConnectProjection={handleConnectProjection}
              onDisconnectProjection={() => {
                setHmi((prev) => ({ ...prev, projectionConnected: false }));
                flashDirtyRect(340, 88, 440, 360, 'usb:disconnect');
              }}
              onMapZoom={(delta) => {
                setHmi((prev) => ({
                  ...prev,
                  mapZoom: Math.min(4, Math.max(1, prev.mapZoom + delta)),
                }));
                flashDirtyRect(0, 40, 800, 440, 'map-zoom');
              }}
              onMapPan={(dx, dy) => {
                setHmi((prev) => ({ ...prev, mapPanX: dx, mapPanY: dy }));
                flashDirtyRect(0, 40, 800, 440, 'map-reset');
              }}
              onUpdateSettings={handleUpdateSettings}
              onBack={handleBack}
            />
          )}

          {route === 'architecture' && <ArchitectureView />}

          {route === 'budget' && (
            <BudgetView
              config={budgetConfig}
              onChange={(patch) => setBudgetConfig((prev) => ({ ...prev, ...patch }))}
              onReset={() => setBudgetConfig(DEFAULT_BUDGET_CONFIG)}
              onRunBootPreview={startColdBoot}
            />
          )}

          {route === 'matrix' && <MatrixView />}

          {route === 'workspace' && (
            <WorkspaceView
              config={budgetConfig}
              onOpenGuide={() => setRoute('guide')}
            />
          )}

          {route === 'guide' && (
            <BuildGuideView
              config={budgetConfig}
              onOpenWorkspace={() => setRoute('workspace')}
              onOpenSimulator={() => setRoute('simulator')}
            />
          )}

          {route === 'about' && <AboutView />}
        </main>
      </div>
    </div>
  );
}
