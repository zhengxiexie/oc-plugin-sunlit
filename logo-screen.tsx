/** @jsxImportSource @opentui/solid */
import type { Accessor } from "solid-js";

export const LogoScreen = (props: {
  theme: Accessor<any>;
  onExit: () => void;
}) => {
  return (
    <div
      style={{
        display: "flex",
        "flex-direction": "column",
        "align-items": "center",
        "justify-content": "center",
        height: "100%",
        width: "100%",
        "background-color": "var(--background)",
      }}
    >
      <div
        style={{
          color: "var(--text)",
          "font-size": "24px",
          "font-weight": "bold",
          "margin-bottom": "16px",
        }}
      >
        ☀️ Sunlit Plugin
      </div>
      <div
        style={{
          color: "var(--text-muted)",
          "font-size": "14px",
          "margin-bottom": "24px",
        }}
      >
        Light streaming through the blinds
      </div>
    </div>
  );
};