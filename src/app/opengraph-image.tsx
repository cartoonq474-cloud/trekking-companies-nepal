import { readFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";
export const alt =
  "Trekking Companies Nepal — Independent Comparison, Verification & Intelligence";

function loadLogoDataUri(): string | null {
  try {
    const logoBuffer = readFileSync(
      path.join(process.cwd(), "public", "images", "tcn-logo.png")
    );
    return `data:image/png;base64,${logoBuffer.toString("base64")}`;
  } catch {
    return null;
  }
}

export default function OpenGraphImage() {
  const logoDataUri = loadLogoDataUri();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0F2942",
          color: "#FFFFFF",
          padding: "64px 72px",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
            {logoDataUri ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "#FFFFFF",
                  borderRadius: "16px",
                  padding: "12px 22px",
                }}
              >
                <img
                  src={logoDataUri}
                  width={202}
                  height={58}
                  alt="Trekking Companies Nepal"
                />
              </div>
            ) : (
              <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                <div
                  style={{
                    width: "56px",
                    height: "56px",
                    borderRadius: "12px",
                    backgroundColor: "#0D6E6E",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "20px",
                    fontWeight: 800,
                    letterSpacing: "1px",
                    color: "#FFFFFF",
                  }}
                >
                  TCN
                </div>
                <span style={{ fontSize: "24px", fontWeight: 700, color: "#FFFFFF" }}>
                  Trekking Companies Nepal
                </span>
              </div>
            )}
            <span style={{ fontSize: "16px", color: "#99F6E4", fontWeight: 600 }}>
              Discover · Research · Compare · Choose
            </span>
          </div>

          <div
            style={{
              display: "flex",
              padding: "10px 20px",
              borderRadius: "999px",
              backgroundColor: "rgba(13, 110, 110, 0.35)",
              border: "1px solid rgba(153, 246, 228, 0.4)",
              fontSize: "16px",
              color: "#CCFBF1",
              fontWeight: 600,
            }}
          >
            Zero Pay-to-Rank
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "980px" }}>
          <div style={{ fontSize: "62px", fontWeight: 800, lineHeight: 1.08, color: "#FFFFFF" }}>
            Independent Comparison &amp; Verification
          </div>
          <div style={{ fontSize: "26px", color: "#CBD5E1", lineHeight: 1.4 }}>
            Compare local Nepali operators and international agencies using 14-point normalized
            all-in costs and public-records registry checks.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "2px solid rgba(255,255,255,0.14)",
            paddingTop: "28px",
          }}
        >
          <div style={{ display: "flex", gap: "36px", fontSize: "20px", fontWeight: 700 }}>
            <span style={{ color: "#5EEAD4" }}>106 Audited Operators</span>
            <span style={{ color: "#FFFFFF" }}>131 Multi-Route Packages</span>
            <span style={{ color: "#FDBA74" }}>Formula 2027-v1</span>
          </div>
          <div
            style={{
              width: "120px",
              height: "8px",
              borderRadius: "999px",
              backgroundColor: "#C85A32",
            }}
          />
        </div>
      </div>
    ),
    size
  );
}
