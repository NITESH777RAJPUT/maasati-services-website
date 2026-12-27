import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const alt =
  "Maasati Services — Manpower Supply & Staffing Solutions";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

// Exact natural aspect ratio of public/images/maasati-logo.jpg is 1600x533 (~3:1).
const LOGO_HEIGHT = 84;
const LOGO_WIDTH = 252;

export default async function OpenGraphImage() {
  const logoBuffer = await readFile(
    path.join(process.cwd(), "public", "images", "maasati-logo.jpg")
  );
  const logoDataUri = `data:image/jpeg;base64,${logoBuffer.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#062442",
          backgroundImage:
            "radial-gradient(circle at 90% 15%, rgba(255,133,0,0.3) 0%, rgba(6,36,66,0) 48%), linear-gradient(135deg, #04192e 0%, #062442 58%, #0d355e 100%)",
          padding: "56px 64px",
          fontFamily: "sans-serif",
          color: "#ffffff",
        }}
      >
        {/* Top Row: Official Logo with explicit Satori pixel dimensions */}
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#ffffff",
              borderRadius: "10px",
              padding: "14px 22px",
              boxShadow: "0 12px 32px rgba(0,0,0,0.28)",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoDataUri}
              alt="Maasati Services"
              width={LOGO_WIDTH}
              height={LOGO_HEIGHT}
              style={{
                width: `${LOGO_WIDTH}px`,
                height: `${LOGO_HEIGHT}px`,
              }}
            />
          </div>
        </div>

        {/* Center Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              fontSize: "20px",
              fontWeight: 700,
              letterSpacing: "0.15em",
              textTransform: "uppercase",
              color: "#ffb05c",
            }}
          >
            <div
              style={{
                width: "36px",
                height: "4px",
                backgroundColor: "#ff8500",
              }}
            />
            <span>Manpower Supply &amp; Staffing Solutions</span>
          </div>

          <div
            style={{
              fontSize: "64px",
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: "-0.025em",
              color: "#ffffff",
            }}
          >
            Maasati Services
          </div>

          <div
            style={{
              fontSize: "30px",
              fontWeight: 700,
              color: "#ff941a",
            }}
          >
            Right People. Right Skills. Reliable Workforce.
          </div>
        </div>

        {/* Footer Bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "2px solid rgba(255,255,255,0.18)",
            paddingTop: "22px",
            fontSize: "20px",
            fontWeight: 600,
            color: "#cbd5e1",
          }}
        >
          <span>Commercial · Industrial · Corporate</span>
          <span>Boisar, Palghar, Maharashtra</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
