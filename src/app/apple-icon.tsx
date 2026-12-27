import { ImageResponse } from "next/og";
import { LOCKED_TOKENS } from "@/lib/contrast";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  const t = LOCKED_TOKENS.dark;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: t.bgCanvas,
          border: `6px solid ${t.borderHud}`,
          borderRadius: "36px",
          fontFamily: "sans-serif",
          fontSize: "76px",
          fontWeight: 800,
          letterSpacing: "-2px",
        }}
      >
        <span style={{ color: t.textPrimary }}>D</span>
        <span style={{ color: t.accentGold }}>D</span>
      </div>
    ),
    { ...size },
  );
}
