/** @jsxImportSource @opentui/solid */
import { TargetChannel, type OptimizedBuffer } from "@opentui/core";
import type { TuiPlugin, TuiPluginModule } from "@opencode-ai/plugin/tui";
import { createSignal, type Accessor, type Setter } from "solid-js";
import { LogoScreen } from "./logo-screen";
import {
  SettingsDialog,
  createSettingKey,
  type Field,
  type NumberField,
  type SettingsState,
  type ToggleField,
} from "./settings-dialog";

const id = "tui-sunlit";
const defaultIntensity = 0.15;
const defaultAngle = 25;
const defaultSpeed = 0.003;
const defaultTime = "day";
const keybindToggle = "ctrl+shift+l";

type TimeOfDay = "day" | "night" | "sunset" | "sunrise";

type SunlitConfig = {
  enabled: boolean;
  time: TimeOfDay;
  intensity: number;
  angle: number;
  speed: number;
};

type SunlitState = {
  time: TimeOfDay;
  timePhase: number;
  enabled: boolean;
  intensity: number;
  angle: number;
  speed: number;
};

type Api = Parameters<TuiPlugin>[0];
type Cfg = SunlitConfig;

const createSettingKey = (pluginId: string) => {
  const prefix = `${pluginId}.`;
  return {
    enabled: `${prefix}enabled`,
    time: `${prefix}time`,
    intensity: `${prefix}intensity`,
    angle: `${prefix}angle`,
    speed: `${prefix}speed`,
  };
};

const setting = createSettingKey(id);

const clamp = (value: number, min: number, max: number) => {
  if (value < min) return min;
  if (value > max) return max;
  return value;
};

const num = (value: unknown, fallback: number) => {
  if (typeof value !== "number") return fallback;
  return value;
};

const bool = (value: unknown, fallback: boolean) => {
  if (typeof value !== "boolean") return fallback;
  return value;
};

const str = (value: unknown, fallback: string) => {
  if (typeof value !== "string") return fallback;
  return value;
};

const cfg = (opts: Record<string, unknown> | undefined): Cfg => {
  return {
    enabled: bool(opts?.enabled, true),
    time: str(opts?.time, defaultTime) as TimeOfDay,
    intensity: clamp(num(opts?.intensity, defaultIntensity), 0, 1),
    angle: clamp(num(opts?.angle, defaultAngle), 0, 90),
    speed: clamp(num(opts?.speed, defaultSpeed), 0, 0.01),
  };
};

const load = (api: Api, value: Cfg): Cfg => {
  return {
    enabled: bool(api.kv.get(setting.enabled, value.enabled), value.enabled),
    time: str(api.kv.get(setting.time, value.time), value.time) as TimeOfDay,
    intensity: clamp(num(api.kv.get(setting.intensity, value.intensity), value.intensity), 0, 1),
    angle: clamp(num(api.kv.get(setting.angle, value.angle), value.angle), 0, 90),
    speed: clamp(num(api.kv.get(setting.speed, value.speed), value.speed), 0, 0.01),
  };
};

const timeColors = {
  day: {
    light: [0.996, 0.988, 0.980],  // #fffdfa
    glow: [0.961, 0.843, 0.651],   // #f5d7a6
    shadow: [0.102, 0.098, 0.090], // #1a1917
  },
  night: {
    light: [0.059, 0.075, 0.110],  // #0f131c
    glow: [0.106, 0.161, 0.247],   // #1b293f
    shadow: [0.012, 0.012, 0.027], // #030307
  },
  sunset: {
    light: [0.925, 0.800, 0.514],  // #fccc83
    glow: [0.859, 0.478, 0.165],   // #db7a2a
    shadow: [0.102, 0.098, 0.090], // #1a1917
  },
  sunrise: {
    light: [0.620, 0.702, 0.745],  // #9fb3bf
    glow: [0.859, 0.478, 0.165],   // #db7a2a
    shadow: [0.102, 0.098, 0.090], // #1a1917
  },
};

const getBlinds = (state: SunlitState) => {
  const angleRad = (state.angle * Math.PI) / 180;
  const cosA = Math.cos(angleRad);
  const sinA = Math.sin(angleRad);

  return { cosA, sinA, angle: state.angle };
};

const glowStrength = (
  x: number, y: number,
  width: number, height: number,
  phase: number,
  cosA: number, sinA: number
) => {
  const t = (x * cosA + y * sinA) * 0.005;
  const sinVal = Math.sin(t + phase);
  const cosVal = Math.cos(t + phase * 0.7);

  const d = Math.sqrt(
    Math.pow((x / width - 0.7) * 2, 2) +
    Math.pow((y / height - 0.3) * 2, 2)
  );

  const glow = Math.max(0, 1 - d) * (0.3 + 0.7 * sinVal * sinVal) * (0.8 + 0.2 * cosVal);

  return glow;
};

const createSunlitPostProcess = (
  theme: () => any,
  state: () => SunlitState,
) => {
  let time = 0;
  const cache = {
    ready: false,
    colors: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    palette: [0, 0, 0],
    paletteCount: 1,
    bgMarks: [] as number[],
  };

  const syncTheme = (skin: any) => {
    const cfg = state();
    const tc = timeColors[cfg.time];

    cache.colors[0] = skin.text?.r ?? 1;
    cache.colors[1] = skin.text?.g ?? 1;
    cache.colors[2] = skin.text?.b ?? 1;
    cache.colors[3] = skin.background?.r ?? tc.shadow[0];
    cache.colors[4] = skin.background?.g ?? tc.shadow[1];
    cache.colors[5] = skin.background?.b ?? tc.shadow[2];
    cache.colors[6] = tc.light[0];
    cache.colors[7] = tc.light[1];
    cache.colors[8] = tc.light[2];
    cache.colors[9] = tc.glow[0];
    cache.colors[10] = tc.glow[1];
    cache.colors[11] = tc.glow[2];

    cache.ready = true;
  };

  return (buffer: any, delta: number) => {
    const cfg = state();
    if (!cfg.enabled) return;

    time += delta * cfg.speed;
    const skin = theme();
    syncTheme(skin);

    const width = buffer.width;
    const height = buffer.height;
    const fg = buffer.buffers.fg;
    const bg = buffer.buffers.bg;
    const char = buffer.buffers.char;

    const { cosA, sinA } = getBlinds(cfg);
    const intensity = cfg.intensity;

    const textR = cache.colors[0];
    const textG = cache.colors[1];
    const textB = cache.colors[2];
    const bgR = cache.colors[3];
    const bgG = cache.colors[4];
    const bgB = cache.colors[5];
    const lightR = cache.colors[6];
    const lightG = cache.colors[7];
    const lightB = cache.colors[8];
    const glowR = cache.colors[9];
    const glowG = cache.colors[10];
    const glowB = cache.colors[11];

    const blindCount = 12;
    const blindGap = 8;
    const blindHeight = 30;
    const blindThickness = 4;
    const barWidth = 3;

    const timePhase = (time * 0.5) % (Math.PI * 2);
    const lightFlicker = 0.8 + 0.2 * Math.sin(timePhase * 3);
    const lightIntensity = intensity * lightFlicker;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const slot = (y * width + x) * 4;

        const px = (x / width - 0.5) * 2;
        const py = (y / height - 0.5) * 2;

        const blindY = (y % (blindHeight + blindGap));
        const isBlind = blindY < blindThickness;
        const isBar = (x % (barWidth + barWidth)) < barWidth;

        const isBlindOrBar = isBlind || isBar;

        if (!isBlindOrBar) {
          const t = (x * cosA + y * sinA) * 0.01;
          const phase = (t + timePhase) % (Math.PI * 2);
          const sunAngle = Math.sin(phase);
          const sunStrength = Math.max(0, sunAngle);

          const mask = sunStrength * lightIntensity;
          const fade = Math.max(0, 1 - Math.abs(px) * 0.5);

          const r = fg[slot];
          const g = fg[slot + 1];
          const b = fg[slot + 2];
          const br = bg[slot];
          const bgg = bg[slot + 1];
          const bb = bg[slot + 2];

          const isText =
            (Math.abs(r - textR) <= 0.01 && Math.abs(g - textG) <= 0.01 && Math.abs(b - textB) <= 0.01);

          if (isText) {
            fg[slot] = r + (lightR - r) * mask * 0.2 * fade;
            fg[slot + 1] = g + (lightG - g) * mask * 0.2 * fade;
            fg[slot + 2] = b + (lightB - b) * mask * 0.2 * fade;
          }

          const isBg =
            (Math.abs(br - bgR) <= 0.01 && Math.abs(bgg - bgG) <= 0.01 && Math.abs(bb - bgB) <= 0.01);

          if (isBg) {
            bg[slot] = br + (lightR - br) * mask * 0.3 * fade;
            bg[slot + 1] = bgg + (lightG - bgg) * mask * 0.3 * fade;
            bg[slot + 2] = bb + (lightB - bb) * mask * 0.3 * fade;
          }

          if (char && (char[y * width + x] === 0 || char[y * width + x] === undefined)) {
            const glow = glowStrength(x, y, width, height, timePhase, cosA, sinA);
            if (glow > 0) {
              bg[slot] = br + (glowR - br) * glow * 0.15;
              bg[slot + 1] = bgg + (glowG - bgg) * glow * 0.15;
              bg[slot + 2] = bb + (glowB - bb) * glow * 0.15;
            }
          }
        }
      }
    }
  };
};

type SelectField = "time";

const tui: TuiPlugin = async (api, options) => {
  if (options?.enabled === false) return;

  const [state, setState] = createSignal<SunlitState>({
    enabled: true,
    time: "day",
    timePhase: 0,
    intensity: defaultIntensity,
    angle: defaultAngle,
    speed: defaultSpeed,
  });

  const apply = createSunlitPostProcess(
    () => api.theme.current,
    state,
  );

  let live = false;
  let disposed = false;
  let animTimer: ReturnType<typeof setTimeout> | undefined;
  let startTime = Date.now();

  const sync = () => {
    const s = state();
    if (s.enabled && !live) {
      api.renderer.requestLive();
      live = true;
    }
    if (!s.enabled && live) {
      api.renderer.dropLive();
      live = false;
    }

    if (animTimer !== undefined) {
      clearTimeout(animTimer);
      animTimer = undefined;
    }

    if (s.enabled && s.speed > 0) {
      animTimer = setTimeout(() => {
        if (disposed) return;
        setState(prev => ({
          ...prev,
          timePhase: prev.timePhase + prev.speed * 0.1,
        }));
        api.renderer.requestRender();
        animTimer = setTimeout(() => {
          if (disposed) return;
          sync();
        }, 1000 / 24);
      }, 1000 / 24);
    }
  };

  const toggleDayNight = () => {
    const s = state();
    const times: TimeOfDay[] = ["day", "sunset", "night", "sunrise"];
    const currentIdx = times.indexOf(s.time);
    const nextIdx = (currentIdx + 1) % times.length;
    const nextTime = times[nextIdx];
    
    setState(prev => ({ ...prev, time: nextTime }));
    api.kv.set(setting.time, nextTime);
    sync();
    api.renderer.requestRender();
  };

  const updateConfig = (key: string, value: any) => {
    setState(prev => ({ ...prev, [key]: value }));
    api.kv.set(setting[key], value);
    sync();
    api.renderer.requestRender();
  };

  const flip = (key: ToggleField) => {
    updateConfig(key, !state()[key]);
  };

  const tune = (key: NumberField, dir: -1 | 1) => {
    const step = key === "speed" ? 0.001 : key === "intensity" ? 0.01 : 5;
    const min = key === "speed" ? 0 : key === "intensity" ? 0 : 0;
    const max = key === "speed" ? 0.01 : key === "intensity" ? 1 : 90;
    const digits = key === "speed" ? 3 : key === "intensity" ? 2 : 0;
    updateConfig(key, Number(clamp(state()[key] + step * dir, min, max).toFixed(digits)));
  };

  const selectTime = (key: SelectField, value: string) => {
    updateConfig(key, value);
  };

  api.renderer.addPostProcessFn(apply);
  sync();

  api.command.register(() => [
    {
      title: "Toggle day/night mode",
      value: `${id}.toggle`,
      keybind: keybindToggle,
      category: "Plugin",
      description: "Cycle through day/sunset/night/sunrise lighting",
      onSelect() {
        toggleDayNight();
      },
    },
    {
      title: "Sunlit settings",
      value: `${id}.settings`,
      category: "Plugin",
      slash: {
        name: "sunlit-settings",
      },
      onSelect() {
        api.ui.dialog.setSize("medium");
        api.ui.dialog.replace(() => (
          <SettingsDialog
            api={api}
            value={state}
            flip={flip}
            tune={tune}
            select={selectTime}
          />
        ));
      },
    },
  ]);

  api.lifecycle.onDispose(() => {
    disposed = true;
    if (animTimer !== undefined) {
      clearTimeout(animTimer);
    }
    api.renderer.removePostProcessFn(apply);
    if (live) {
      api.renderer.dropLive();
      live = false;
    }
  });
};

const plugin: TuiPluginModule & { id: string } = {
  id,
  tui,
};

export default plugin;
