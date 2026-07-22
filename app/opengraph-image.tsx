import { ImageResponse } from "next/og";

export const alt = "8848 — Speak your way up the mountain. Meet your match at the summit.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background: "#fbfbf8",
          color: "#17191d",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 32,
            letterSpacing: 14,
            fontWeight: 700,
            color: "#17191d",
          }}
        >
          8848
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 80, fontWeight: 700, lineHeight: 1.02 }}>
            Speak your way up
          </div>
          <div style={{ display: "flex", fontSize: 80, fontWeight: 700, lineHeight: 1.02 }}>
            the mountain.
          </div>
          <div style={{ display: "flex", fontSize: 38, color: "#767b85", marginTop: 22 }}>
            Meet your match at the summit.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 26,
            color: "#767b85",
            borderTop: "1px solid rgba(23,25,29,0.16)",
            paddingTop: 24,
          }}
        >
          <div style={{ display: "flex" }}>AI voice coaching · mind-twin matching</div>
          <div style={{ display: "flex", color: "#a4531f", fontWeight: 600 }}>8,848 m</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
