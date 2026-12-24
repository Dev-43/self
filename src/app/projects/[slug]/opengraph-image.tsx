import { ImageResponse } from "next/og";
import { getProjectBySlug, getPublishedProjects } from "@/lib/content";
import { LOCKED_TOKENS } from "@/lib/contrast";
import { STATUS_META } from "@/lib/project-status";

export const alt = "Project Mission Dossier — Devesh Dolas";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  const projects = await getPublishedProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

export default async function ProjectOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  const t = LOCKED_TOKENS.dark;

  const title = project?.title ?? "Mission Dossier";
  const summary =
    project?.summary ?? "Agentic AI and LLM systems built end to end.";
  const statusLabel = project ? STATUS_META[project.status].label : "Portfolio";
  const metric = project?.metric
    ? project.metric.replaceAll(" · ", " / ")
    : null;
  const stack = (project?.stack ?? []).slice(0, 6);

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
        {/* Outer HUD frame */}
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
            padding: "44px 48px",
          }}
        >
          {/* Top bar */}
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
                gap: "12px",
                fontSize: "20px",
                color: t.textMuted,
              }}
            >
              <span
                style={{
                  padding: "6px 12px",
                  borderRadius: "10px",
                  backgroundColor: t.bgElevated,
                  border: `1px solid ${t.borderHud}`,
                  color: t.textPrimary,
                  fontWeight: 700,
                }}
              >
                DD
              </span>
              <span>Devesh Dolas / Mission Dossier</span>
            </div>

            <div
              style={{
                padding: "6px 16px",
                borderRadius: "10px",
                backgroundColor: t.bgElevated,
                border: `1px solid ${t.accentGold}`,
                color: t.accentGold,
                fontSize: "18px",
                fontWeight: 600,
              }}
            >
              {statusLabel}
            </div>
          </div>

          {/* Title & summary */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "16px",
            }}
          >
            <div
              style={{
                fontSize: "52px",
                fontWeight: 700,
                lineHeight: 1.15,
                color: t.textPrimary,
              }}
            >
              {title}
            </div>
            <div
              style={{
                fontSize: "24px",
                lineHeight: 1.4,
                color: t.textMuted,
                maxWidth: "960px",
              }}
            >
              {summary}
            </div>
          </div>

          {/* Bottom metric + stack */}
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
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "10px",
              }}
            >
              {stack.map((item) => (
                <span
                  key={item}
                  style={{
                    padding: "6px 14px",
                    borderRadius: "8px",
                    backgroundColor: t.bgCanvas,
                    border: `1px solid ${t.borderHud}`,
                    color: t.textMuted,
                    fontSize: "17px",
                  }}
                >
                  {item}
                </span>
              ))}
            </div>

            {metric ? (
              <div
                style={{
                  fontSize: "18px",
                  color: t.accentBlue,
                  fontWeight: 600,
                }}
              >
                {metric}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
