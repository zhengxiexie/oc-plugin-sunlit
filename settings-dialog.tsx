/** @jsxImportSource @opentui/solid */
import { createSignal, For, type Accessor } from "solid-js";

export type Field = "enabled" | "time" | "intensity" | "angle" | "speed";
export type ToggleField = "enabled";
export type NumberField = "intensity" | "angle" | "speed";
export type SelectField = "time";

export type SettingsState = {
  enabled: boolean;
  time: string;
  intensity: number;
  angle: number;
  speed: number;
};

export const createSettingKey = (pluginId: string) => {
  const prefix = `${pluginId}.`;
  return {
    enabled: `${prefix}enabled`,
    time: `${prefix}time`,
    intensity: `${prefix}intensity`,
    angle: `${prefix}angle`,
    speed: `${prefix}speed`,
  };
};

const timeOptions = [
  { value: "day", label: "☀️ Day" },
  { value: "sunset", label: "🌇 Sunset" },
  { value: "night", label: "🌙 Night" },
  { value: "sunrise", label: "🌅 Sunrise" },
];

export const SettingsDialog = (props: {
  api: any;
  value: Accessor<SettingsState>;
  flip: (key: ToggleField) => void;
  tune: (key: NumberField, dir: -1 | 1) => void;
  select: (key: SelectField, value: string) => void;
}) => {
  return (
    <div style={{
      padding: "16px",
      "background-color": "var(--background)",
      color: "var(--text)",
      "font-family": "system-ui, sans-serif",
    }}>
      <div style={{
        "font-size": "18px",
        "font-weight": "bold",
        "margin-bottom": "20px",
        "text-align": "center",
      }}>
        ☀️ Sunlit Settings
      </div>

      <div style={{ "margin-bottom": "16px" }}>
        <label style={{ display: "flex", "align-items": "center", gap: "8px" }}>
          <input
            type="checkbox"
            checked={props.value().enabled}
            onChange={() => props.flip("enabled")}
          />
          <span>Enabled</span>
        </label>
      </div>

      <div style={{ "margin-bottom": "16px" }}>
        <label style={{ display: "block", "margin-bottom": "8px" }}>
          Time of Day
        </label>
        <select
          value={props.value().time}
          onChange={(e: any) => props.select("time", e.target.value)}
          style={{
            width: "100%",
            padding: "8px",
            background: "var(--background-element)",
            color: "var(--text)",
            border: "1px solid var(--text-muted)",
            "border-radius": "4px",
          }}
        >
          <For each={timeOptions}>
            {(opt) => <option value={opt.value}>{opt.label}</option>}
          </For>
        </select>
      </div>

      <div style={{ "margin-bottom": "16px" }}>
        <label style={{ display: "block", "margin-bottom": "8px" }}>
          Intensity: {props.value().intensity.toFixed(2)}
        </label>
        <div style={{ display: "flex", gap: "8px", "align-items": "center" }}>
          <button
            onClick={() => props.tune("intensity", -1)}
            style={{
              padding: "4px 12px",
              background: "var(--primary)",
              color: "var(--background)",
              border: "none",
              "border-radius": "4px",
              cursor: "pointer",
            }}
          >
            -
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={props.value().intensity}
            style={{ flex: 1 }}
          />
          <button
            onClick={() => props.tune("intensity", 1)}
            style={{
              padding: "4px 12px",
              background: "var(--primary)",
              color: "var(--background)",
              border: "none",
              "border-radius": "4px",
              cursor: "pointer",
            }}
          >
            +
          </button>
        </div>
      </div>

      <div style={{ "margin-bottom": "16px" }}>
        <label style={{ display: "block", "margin-bottom": "8px" }}>
          Angle: {props.value().angle}°
        </label>
        <div style={{ display: "flex", gap: "8px", "align-items": "center" }}>
          <button
            onClick={() => props.tune("angle", -1)}
            style={{
              padding: "4px 12px",
              background: "var(--primary)",
              color: "var(--background)",
              border: "none",
              "border-radius": "4px",
              cursor: "pointer",
            }}
          >
            -
          </button>
          <input
            type="range"
            min="0"
            max="90"
            step="5"
            value={props.value().angle}
            style={{ flex: 1 }}
          />
          <button
            onClick={() => props.tune("angle", 1)}
            style={{
              padding: "4px 12px",
              background: "var(--primary)",
              color: "var(--background)",
              border: "none",
              "border-radius": "4px",
              cursor: "pointer",
            }}
          >
            +
          </button>
        </div>
      </div>

      <div style={{ "margin-bottom": "16px" }}>
        <label style={{ display: "block", "margin-bottom": "8px" }}>
          Speed: {props.value().speed.toFixed(3)}
        </label>
        <div style={{ display: "flex", gap: "8px", "align-items": "center" }}>
          <button
            onClick={() => props.tune("speed", -1)}
            style={{
              padding: "4px 12px",
              background: "var(--primary)",
              color: "var(--background)",
              border: "none",
              "border-radius": "4px",
              cursor: "pointer",
            }}
          >
            -
          </button>
          <input
            type="range"
            min="0"
            max="0.01"
            step="0.001"
            value={props.value().speed}
            style={{ flex: 1 }}
          />
          <button
            onClick={() => props.tune("speed", 1)}
            style={{
              padding: "4px 12px",
              background: "var(--primary)",
              color: "var(--background)",
              border: "none",
              "border-radius": "4px",
              cursor: "pointer",
            }}
          >
            +
          </button>
        </div>
      </div>

      <div style={{
        "text-align": "center",
        "margin-top": "20px",
        "font-size": "12px",
        color: "var(--text-muted)",
      }}>
        Press Ctrl+Shift+L to toggle day/night
      </div>
    </div>
  );
};