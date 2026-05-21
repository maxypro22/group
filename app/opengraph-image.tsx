import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "NMJ Group — Diversified Business Group in Doha, Qatar";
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
          justifyContent: "center",
          alignItems: "flex-start",
          padding: "80px",
          background:
            "linear-gradient(135deg, #0f172a 0%, #1e293b 60%, #0b1220 100%)",
          color: "#ffffff",
          fontFamily:
            "system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif",
        }}
      >
        <div
          style={{
            fontSize: 28,
            letterSpacing: "0.2em",
            color: "#2563eb",
            fontWeight: 600,
            textTransform: "uppercase",
          }}
        >
          NMJ Group
        </div>
        <div
          style={{
            marginTop: 24,
            fontSize: 72,
            fontWeight: 700,
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
            maxWidth: 980,
          }}
        >
          Diversified Business Group in Doha, Qatar
        </div>
        <div
          style={{
            marginTop: 28,
            fontSize: 28,
            color: "#cbd5e1",
            maxWidth: 980,
          }}
        >
          Hospitality · Real Estate · Construction · Events · Services ·
          Technology · AI
        </div>
        <div
          style={{
            position: "absolute",
            bottom: 60,
            left: 80,
            right: 80,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            color: "#94a3b8",
            fontSize: 22,
          }}
        >
          <span>www.nmj-group.qa</span>
          <span style={{ color: "#2563eb" }}>● Doha, Qatar</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
