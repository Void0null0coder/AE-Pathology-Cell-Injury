import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import data from "./data.json";
import { FONT } from "./fonts";
import { Cell3DPanel, VISUALS } from "./Cell3D";

const C = {
  bg: "#FAF6EE",
  burgundy: "#6E1423",
  burgundy2: "#8A2436",
  gold: "#C19A3D",
  goldSoft: "#F3E5C3",
  ink: "#2B2320",
  muted: "#6F6259",
  card: "#FFFDF8",
  border: "#E7DCC8",
  tint: "#F7EFE0",
};

type Item = { title: string; body?: string; at: number; highlight?: boolean };
type Row = { cells: string[]; at: number };
type PageRef = { page: number; crop: [number, number]; at: number };
type Scene = {
  index: number; start: number; end: number; title: string; kicker: string;
  layout: string; intro?: string; compact?: boolean;
  items?: Item[]; rows?: Row[]; columns?: string[]; pages: PageRef[];
  note?: { text: string; at: number };
  definition?: { text: string; hl?: boolean; at: number }[];
  flow?: string[]; flowAt?: number[];
};

const scenes = data.scenes as unknown as Scene[];
const subtitles = data.subtitles as { start: number; end: number; text: string }[];
export const DURATION = data.duration as number;

const reveal = (t: number, at: number): React.CSSProperties => {
  const p = interpolate(t, [at, at + 0.4], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  return { opacity: p, transform: `translateY(${(1 - p) * 14}px)` };
};


const ItemRow: React.FC<{ it: Item; t: number; active: boolean; compact?: boolean; big?: boolean; dense?: boolean }> = ({
  it, t, active, compact, big, dense,
}) => (
  <div
    style={{
      ...reveal(t, it.at),
      background: it.highlight && t >= it.at ? C.goldSoft : active ? C.tint : C.card,
      border: `1px solid ${C.border}`,
      borderLeft: `6px solid ${active || it.highlight ? C.gold : C.border}`,
      borderRadius: 10,
      padding: dense ? "7px 16px" : compact ? "10px 18px" : big ? "20px 24px" : "14px 20px",
    }}
  >
    <div style={{ fontSize: big ? 38 : dense ? 27 : compact ? 29 : 32, fontWeight: 700, color: C.burgundy, lineHeight: 1.15 }}>
      {it.title}
    </div>
    {it.body ? (
      <div style={{ fontSize: dense ? 22 : compact ? 24 : 26, color: C.ink, lineHeight: 1.3, marginTop: 4 }}>{it.body}</div>
    ) : null}
  </div>
);

const activeIndex = (ats: number[], t: number) => {
  let a = -1;
  ats.forEach((at, i) => { if (t >= at) a = i; });
  return a;
};

const SceneBody: React.FC<{ sc: Scene; t: number }> = ({ sc, t }) => {
  const items = sc.items ?? [];
  const ai = activeIndex(items.map((i) => i.at), t);
  const note = sc.note && t >= sc.note.at - 0.01 ? (
    <div style={{ ...reveal(t, sc.note.at), marginTop: "auto", background: C.burgundy, color: "#FBF3E4", borderRadius: 10, padding: "14px 20px", fontSize: 26, lineHeight: 1.35 }}>
      {sc.note.text}
    </div>
  ) : sc.note ? <div style={{ marginTop: "auto", height: 4 }} /> : null;

  if (sc.layout === "title") {
    return (
      <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
        <div style={{ fontSize: 30, letterSpacing: 6, color: C.gold, fontWeight: 700 }}>AE PATHOLOGY</div>
        <div style={{ fontSize: 100, fontWeight: 700, color: C.burgundy, lineHeight: 1.05, marginTop: 10 }}>Cell Injury</div>
        <div style={{ width: 120, height: 6, background: C.gold, margin: "26px 0" }} />
        <div style={{ fontSize: 32, lineHeight: 1.45, color: C.ink }}>{sc.intro}</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 42 }}>
          {items.map((it, i) => <ItemRow key={i} it={it} t={t} active={i === ai} />)}
        </div>
      </div>
    );
  }

  const header = (
    <>
      <div style={{ fontSize: 24, letterSpacing: 4, color: C.gold, fontWeight: 700, textTransform: "uppercase" }}>{sc.kicker}</div>
      <div style={{ fontSize: sc.title.length > 42 ? 44 : 50, fontWeight: 700, color: C.burgundy, lineHeight: 1.12, marginTop: 6 }}>{sc.title}</div>
      <div style={{ width: 84, height: 5, background: C.gold, margin: "12px 0 16px" }} />
      {sc.intro ? <div style={{ fontSize: 29, lineHeight: 1.4, color: C.ink, marginBottom: 18 }}>{sc.intro}</div> : null}
    </>
  );

  if (sc.layout === "definition") {
    return (
      <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
        {header}
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderLeft: `8px solid ${C.burgundy}`, borderRadius: 10, padding: "20px 26px", fontSize: 32, lineHeight: 1.5, color: C.ink }}>
          {(sc.definition ?? []).map((seg, i) => (
            <span key={i} style={seg.hl ? {
              fontWeight: 700, color: C.burgundy,
              background: t >= seg.at ? C.goldSoft : "transparent",
              padding: "0 4px", borderRadius: 4,
            } : undefined}>{seg.text}</span>
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 16 }}>
          {items.map((it, i) => <ItemRow key={i} it={it} t={t} active={i === ai} compact />)}
        </div>
      </div>
    );
  }

  if (sc.layout === "table") {
    const rows = sc.rows ?? [];
    const ri = activeIndex(rows.map((r) => r.at), t);
    const cols = sc.columns ?? [];
    const grid = cols.length === 2 ? "1fr 1.4fr" : "0.55fr 1.2fr 1.2fr";
    return (
      <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
        {header}
        <div style={{ display: "grid", gridTemplateColumns: grid, background: C.burgundy, color: "#FBF3E4", borderRadius: "10px 10px 0 0", padding: "14px 20px", fontSize: 29, fontWeight: 700 }}>
          {cols.map((c, i) => <div key={i}>{c}</div>)}
        </div>
        {rows.map((r, i) => (
          <div key={i} style={{
            ...reveal(t, r.at), display: "grid", gridTemplateColumns: grid, gap: 16,
            background: i === ri ? C.tint : C.card, border: `1px solid ${C.border}`, borderTop: "none",
            padding: "16px 20px", fontSize: 27, lineHeight: 1.32, color: C.ink,
          }}>
            {r.cells.map((c, j) => (
              <div key={j} style={j === 0 ? { fontWeight: 700, color: C.burgundy } : undefined}>{c}</div>
            ))}
          </div>
        ))}
        {items.length ? (
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${items.length}, 1fr)`, gap: 14, marginTop: 20 }}>
            {items.map((it, i) => <ItemRow key={i} it={it} t={t} active={i === ai} compact />)}
          </div>
        ) : null}
        {note}
      </div>
    );
  }

  if (sc.layout === "cards") {
    return (
      <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
        {header}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
          {items.map((it, i) => <ItemRow key={i} it={it} t={t} active={i === ai} big />)}
        </div>
        {note}
      </div>
    );
  }

  if (sc.layout === "flow") {
    return (
      <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
        {header}
        <div style={{ display: "flex", flexDirection: "column" }}>
          {items.map((it, i) => (
            <React.Fragment key={i}>
              {i > 0 ? (
                <div style={{ ...reveal(t, it.at), textAlign: "center", color: C.gold, fontSize: 20, lineHeight: 1, padding: "1px 0" }}>↓</div>
              ) : null}
              <ItemRow it={it} t={t} active={i === ai} compact dense />
            </React.Fragment>
          ))}
        </div>
        {note}
      </div>
    );
  }

  if (sc.layout === "flowadapt") {
    const flow = sc.flow ?? [];
    const flowAt = sc.flowAt ?? [];
    return (
      <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
        {header}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {items.map((it, i) => <ItemRow key={i} it={it} t={t} active={i === ai} />)}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 34 }}>
          {flow.map((f, i) => (
            <React.Fragment key={i}>
              {i > 0 ? <div style={{ ...reveal(t, flowAt[i]), color: C.gold, fontSize: 30, fontWeight: 700 }}>→</div> : null}
              <div style={{
                ...reveal(t, flowAt[i]), flex: 1, textAlign: "center",
                background: i === flow.length - 1 ? C.burgundy : C.card,
                color: i === flow.length - 1 ? "#FBF3E4" : C.burgundy,
                border: `2px solid ${i === flow.length - 1 ? C.burgundy : C.gold}`,
                borderRadius: 10, padding: "16px 4px", fontSize: 27, fontWeight: 700,
              }}>{f}</div>
            </React.Fragment>
          ))}
        </div>
        {note}
      </div>
    );
  }

  // list / big
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {header}
      <div style={{ display: "flex", flexDirection: "column", gap: sc.compact ? 10 : 14 }}>
        {items.map((it, i) => (
          <ItemRow key={i} it={it} t={t} active={i === ai} compact={sc.compact} big={sc.layout === "big"} />
        ))}
      </div>
      {note}
    </div>
  );
};

export const CellInjury: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const sc = scenes.find((s) => t >= s.start && t < s.end) ?? scenes[scenes.length - 1];
  const sceneFade = interpolate(t, [sc.start, sc.start + 0.3], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  let sub = "";
  for (const s of subtitles) {
    if (s.start <= t) sub = s.text; else break;
  }

  return (
    <AbsoluteFill style={{ background: C.bg, fontFamily: FONT, color: C.ink }}>
      <Audio src={staticFile("voice.wav")} />
      {/* header */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 72, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 64px", borderBottom: `2px solid ${C.gold}` }}>
        <div style={{ fontSize: 27, fontWeight: 700, letterSpacing: 4, color: C.burgundy }}>AE PATHOLOGY</div>
        <div style={{ fontSize: 23, color: C.muted }}>{sc.index + 1} / {scenes.length}</div>
        <div style={{ fontSize: 27, fontWeight: 600, color: C.burgundy2 }}>Cell Injury</div>
      </div>
      {/* content */}
      <div style={{ position: "absolute", top: 96, left: 64, width: 1024, height: 848, opacity: sceneFade }}>
        <SceneBody sc={sc} t={t} />
      </div>
      <div style={{ position: "absolute", top: 96, left: 1128, width: 728, height: 848, opacity: sceneFade }}>
        <div style={{
          position: "relative", width: 728, height: 848, borderRadius: 16, overflow: "hidden",
          border: `2px solid ${C.gold}`,
          background: "radial-gradient(ellipse at 50% 42%, #5c1a28 0%, #3d0f1a 55%, #2a0a12 100%)",
        }}>
          <div style={{ position: "absolute", top: 0, left: 0, width: 364, height: 424, transform: "scale(2)", transformOrigin: "top left" }}>
            <Cell3DPanel scene={sc.index} t={t} progress={Math.min(1, Math.max(0, (t - sc.start) / (sc.end - sc.start)))} width={364} height={424} />
          </div>
          <div style={{ position: "absolute", top: 26, left: 0, right: 0, textAlign: "center", fontSize: 25, letterSpacing: 5, fontWeight: 700, color: "#e8c87a" }}>
            {VISUALS[sc.index].label}
          </div>
          <div style={{ position: "absolute", bottom: 24, left: 36, right: 36, textAlign: "center", fontSize: 25, lineHeight: 1.35, color: "#f3e5c3" }}>
            {VISUALS[sc.index].caption}
          </div>
        </div>
      </div>
      {/* subtitle */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 6, height: 104, background: C.burgundy, display: "flex", alignItems: "center", justifyContent: "center", padding: "8px 120px" }}>
        <div style={{ fontSize: 34, lineHeight: 1.3, color: "#FBF3E4", textAlign: "center", fontWeight: 500 }}>{sub}</div>
      </div>
      {/* progress */}
      <div style={{ position: "absolute", left: 0, bottom: 0, height: 6, width: `${(t / DURATION) * 100}%`, background: C.gold }} />
    </AbsoluteFill>
  );
};
