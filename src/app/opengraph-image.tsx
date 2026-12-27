import { ImageResponse } from "next/og";
import { getSiteSettings } from "@/lib/content";
import { LOCKED_TOKENS } from "@/lib/contrast";

export const alt = "Devesh Dolas — Agent Systems & Backend Engineer";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const CORE_STACK = [
  "LangGraph",
  "FastAPI",
  "Next.js",
  "TypeScript",
  "PostgreSQL",
  "MCP",
];

export default async function RootOpenGraphImage() {
  const settings = await getSiteSettings();
  const t = LOCKED_TOKENS.dark;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: t.bgCanvas,
          color: t.textPrimary,
          padding: "56px 64px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            backgroundColor: t.bgSurface,
            border: `2px solid ${t.borderHud}`,
            borderRadius: "24px",
            padding: "46px 52px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "14px",
                fontSize: "20px",
                color: t.textMuted,
              }}
            >
              <span
                style={{
                  padding: "8px 14px",
                  borderRadius: "10px",
                  backgroundColor: t.bgElevated,
                  border: `1px solid ${t.borderHud}`,
                  color: t.accentGold,
                  fontWeight: 700,
                }}
              >
                DD
              </span>
              <span>Status Window / Portfolio</span>
            </div>

            <div
              style={{
                padding: "6px 16px",
                borderRadius: "10px",
                backgroundColor: t.bgElevated,
                border: `1px solid ${t.accentBlue}`,
                color: t.accentBlue,
                fontSize: "18px",
                fontWeight: 600,
              }}
            >
              {settings.location}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "16px",
            }}
          >
            <div
              style={{
                fontSize: "62px",
                fontWeight: 700,
                lineHeight: 1.1,
                color: t.textPrimary,
              }}
            >
              {settings.name}
            </div>
            <div
              style={{
                fontSize: "28px",
                lineHeight: 1.35,
                color: t.textMuted,
                maxWidth: "940px",
              }}
            >
              {settings.valueLine}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
              borderTop: `1px solid ${t.borderHud}`,
              paddingTop: "24px",
            }}
          >
            <div style={{ display: "flex", gap: "10px" }}>
              {CORE_STACK.map((tech) => (
                <span
                  key={tech}
                  style={{
                    padding: "6px 14px",
                    borderRadius: "8px",
                    backgroundColor: t.bgCanvas,
                    border: `1px solid ${t.borderHud}`,
                    color: t.textMuted,
                    fontSize: "17px",
                  }}
                >
                  {tech}
                </span>
              ))}
            </div>

            <div
              style={{
                fontSize: "18px",
                color: t.accentGold,
                fontWeight: 600,
              }}
            >
              {settings.openTo}
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
