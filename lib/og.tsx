// The 1200×630 preview image shown when a page is shared on X, LinkedIn or Slack.
import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

export function ogImage({ eyebrow, title, footer }: { eyebrow: string; title: string; footer: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#f8f7f4",
          color: "#1c1b19",
          borderTop: "14px solid #2f5d4e",
        }}
      >
        <div style={{ display: "flex", fontSize: 28, fontWeight: 600, letterSpacing: 3, color: "#2f5d4e", textTransform: "uppercase" }}>
          {eyebrow}
        </div>
        <div style={{ display: "flex", fontSize: title.length > 60 ? 60 : 72, fontWeight: 700, lineHeight: 1.1, letterSpacing: -2 }}>
          {title}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 30, color: "#6b6862" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 64,
              height: 64,
              borderRadius: 16,
              background: "#1c1b19",
              color: "#f8f7f4",
              fontSize: 26,
              fontWeight: 700,
            }}
          >
            MJ
          </div>
          <div style={{ display: "flex" }}>{footer}</div>
        </div>
      </div>
    ),
    ogSize,
  );
}
