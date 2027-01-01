import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#4B0A14", color: "#F7E7CE", fontSize: 36, fontWeight: 800, fontFamily: "Georgia, serif" }}>
        K
      </div>
    ),
    { ...size },
  );
}
