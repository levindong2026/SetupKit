import { ImageResponse } from "next/og";
import { getAppById, loadCatalog } from "@/lib/catalog";
import { formatCategoryLabel } from "@/lib/format";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return loadCatalog().map((app) => ({ id: app.id }));
}

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const app = getAppById(id);

  const name = app?.name ?? "SetupKit";
  const summary =
    app?.summary ?? "Every app. Official source. One setup command.";
  const category = formatCategoryLabel(app?.categories[0] ?? "utilities");
  const tierLabel =
    app?.tier === "A"
      ? "Verified install"
      : app?.tier === "B"
        ? "Official download"
        : "Curated app";
  const initials = name.slice(0, 2).toUpperCase();

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        backgroundColor: "#0e1116",
        color: "#f8fafc",
        padding: "64px",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            fontSize: "28px",
            fontWeight: 600,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "44px",
              height: "44px",
              borderRadius: "10px",
              border: "2px solid #6ea8fe",
              color: "#6ea8fe",
              fontSize: "22px",
            }}
          >
            &gt;_
          </div>
          <span>SetupKit</span>
        </div>
        <div
          style={{
            display: "flex",
            padding: "8px 18px",
            borderRadius: "999px",
            border: "1px solid #2b4a37",
            backgroundColor: "#14261c",
            color: "#7dd3a0",
            fontSize: "20px",
            fontWeight: 600,
          }}
        >
          {tierLabel}
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "32px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "120px",
            height: "120px",
            borderRadius: "24px",
            backgroundColor: "#f1f5f9",
            color: "#0e1116",
            fontSize: "48px",
            fontWeight: 700,
          }}
        >
          {initials}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <div style={{ fontSize: "64px", fontWeight: 700, lineHeight: 1.05 }}>
            {name}
          </div>
          <div style={{ fontSize: "24px", color: "#94a3b8" }}>{category}</div>
        </div>
      </div>

      <div style={{ fontSize: "26px", color: "#cbd5e1", lineHeight: 1.4 }}>
        {summary}
      </div>
    </div>,
    size,
  );
}
