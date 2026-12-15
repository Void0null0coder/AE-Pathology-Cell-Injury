import React from "react";
import { ThreeCanvas } from "@remotion/three";

/* Animated 3D cell visualisation, one mode per scene.
   Deterministic (frame-based) so Remotion renders are reproducible. */

export const VISUALS: { label: string; caption: string }[] = [
  { label: "THE CELL", caption: "Membrane · Mitochondria · Lysosome · Nucleus" },
  { label: "ADAPTATION LIMIT", caption: "Stress beyond adjustment begins injury" },
  { label: "7 CATEGORIES OF CAUSES", caption: "Seven injurious influences around the cell" },
  { label: "OXYGEN & BLOOD FLOW", caption: "Hypoxia: oxygen ↓ · Ischaemia: flow stops" },
  { label: "REVERSIBLE vs IRREVERSIBLE", caption: "Recovery possible — or cell death" },
  { label: "FATTY CHANGE & SWELLING", caption: "Lipid droplets accumulate, cell swells" },
  { label: "CELLULAR ADAPTATION", caption: "Size and number change with stress" },
  { label: "ORGANELLES", caption: "Lysosome · Smooth ER · Mitochondria" },
  { label: "REVERSIBLE INJURY", caption: "Swollen cell, ATP falling, membrane intact" },
  { label: "IRREVERSIBLE INJURY", caption: "Membrane breaks, lysosomes rupture" },
  { label: "POINT OF NO RETURN", caption: "Mitochondria and membrane fail together" },
  { label: "4 TARGETS", caption: "Mitochondria · Membrane · Protein · DNA" },
  { label: "MECHANISMS", caption: "Calcium and ROS flood the injured cell" },
  { label: "ATP DEPLETION", caption: "Energy orbs fade as ATP falls to 5–10%" },
  { label: "MEMBRANE DAMAGE", caption: "Lipid bilayer breaks apart" },
  { label: "CALCIUM INFLUX", caption: "Ca²⁺ streams in and activates enzymes" },
  { label: "ISCHAEMIC SEQUENCE", caption: "Swelling progresses to membrane failure" },
  { label: "MORPHOLOGY", caption: "Pale swollen cell vs eosinophilic dead cell" },
  { label: "REPERFUSION", caption: "Oxygen returns — ROS burst damages further" },
  { label: "FREE RADICAL", caption: "One unpaired electron in the outer orbit" },
  { label: "LIPID PEROXIDATION", caption: "Chain reaction spreads along the membrane" },
  { label: "ANTIOXIDANT DEFENCE", caption: "Antioxidants and enzymes neutralise radicals" },
];

type Params = {
  mode: "cell" | "two" | "atom" | "mito" | "flow";
  swell: number; damage: number; lipid: number; calcium: number;
  ros: number; oxygen: number; atp: number; orbiters: number;
  shield: number; nucleus: number;
};

const BASE: Params = {
  mode: "cell", swell: 0, damage: 0, lipid: 0, calcium: 0, ros: 0,
  oxygen: 0.6, atp: 0.9, orbiters: 0, shield: 0, nucleus: 1,
};

const paramsFor = (scene: number, p: number): Params => {
  const b = { ...BASE };
  switch (scene) {
    case 0: return b;
    case 1: return { ...b, orbiters: 4, swell: 0.25 * p, oxygen: 0.4 };
    case 2: return { ...b, orbiters: 7, damage: 0.25 };
    case 3: return { ...b, mode: "flow", oxygen: 1 - 0.75 * p, atp: 0.9 - 0.55 * p, swell: 0.3 * p };
    case 4: return { ...b, mode: "two" };
    case 5: return { ...b, lipid: 1, swell: 0.55, atp: 0.45, damage: 0.2 };
    case 6: return { ...b, swell: 0.5 + 0.5 * Math.sin(p * Math.PI * 2), atp: 0.85 };
    case 7: return { ...b, mode: "mito", atp: 0.95 };
    case 8: return { ...b, swell: 0.8, atp: 0.3, oxygen: 0.25 };
    case 9: return { ...b, swell: 1, damage: 0.9, atp: 0.08, ros: 0.5, nucleus: 0.65 };
    case 10: return { ...b, swell: 0.7, damage: 0.75, atp: 0.12, nucleus: 0.75 };
    case 11: return { ...b, orbiters: 4, damage: 0.4, ros: 0.3 };
    case 12: return { ...b, damage: 0.55, calcium: 0.8, ros: 0.85, atp: 0.25, swell: 0.6 };
    case 13: return { ...b, mode: "mito", atp: Math.max(0.06, 0.95 - 0.9 * p), damage: 0.3 * p };
    case 14: return { ...b, damage: 0.35 + 0.6 * p, ros: 0.7, calcium: 0.5, swell: 0.5, atp: 0.3 };
    case 15: return { ...b, calcium: 1, orbiters: 4, damage: 0.45, atp: 0.35, swell: 0.45 };
    case 16: return { ...b, swell: 0.25 + 0.75 * p, damage: Math.max(0, (p - 0.55) * 2), atp: 0.85 - 0.8 * p, oxygen: 0.1, calcium: p > 0.6 ? 0.8 : 0.15, nucleus: 1 - 0.3 * p };
    case 17: return { ...b, mode: "two" };
    case 18: return { ...b, oxygen: 0.15 + 0.85 * p, ros: 0.3 + 0.7 * p, damage: 0.5, calcium: 0.6, swell: 0.6, atp: 0.3 };
    case 19: return { ...b, mode: "atom" };
    case 20: return { ...b, damage: 0.4 + 0.45 * p, ros: 1, swell: 0.4, atp: 0.4 };
    case 21: return { ...b, shield: 1, ros: 0.55 * (1 - p), damage: 0.25 * (1 - p), atp: 0.75 };
    default: return b;
  }
};

const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const Mito: React.FC<{ pos: [number, number, number]; rot: [number, number, number]; s?: number; dark?: number }> = ({ pos, rot, s = 1, dark = 0 }) => (
  <group position={pos} rotation={rot} scale={s}>
    <mesh>
      <capsuleGeometry args={[0.22, 0.55, 4, 10]} />
      <meshStandardMaterial color={dark > 0.5 ? "#7a4a3a" : "#d97742"} emissive="#5c2408" emissiveIntensity={0.35 * (1 - dark)} roughness={0.45} />
    </mesh>
    {[-0.22, 0, 0.22].map((y, i) => (
      <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.2, 0.035, 8, 20]} />
        <meshStandardMaterial color="#f2b880" roughness={0.5} />
      </mesh>
    ))}
  </group>
);

const Cell: React.FC<{ t: number; pr: Params; pos?: [number, number, number]; scale?: number; tint?: string }> = ({
  t, pr, pos = [0, 0, 0], scale = 1, tint,
}) => {
  const swellS = (1 + pr.swell * 0.22 + Math.sin(t * 1.6) * 0.012) * scale;
  const memColor = tint ?? (pr.damage > 0.55 ? "#c96a6a" : pr.swell > 0.5 ? "#e8b4a0" : "#e39a8b");
  const mitoPos: [number, number, number][] = [
    [1.25, 0.75, 0.55], [-1.35, 0.55, 0.35], [0.95, -1.15, 0.5],
    [-1.0, -1.05, 0.65], [1.55, -0.25, -0.4], [-1.6, -0.35, -0.3],
  ];
  return (
    <group position={pos} rotation={[0.12 * Math.sin(t * 0.3), t * 0.16, 0]} scale={swellS}>
      {/* cytoplasm */}
      <mesh>
        <sphereGeometry args={[2.28, 24, 18]} />
        <meshStandardMaterial color="#f6d9c8" transparent opacity={0.16} roughness={0.9} depthWrite={false} />
      </mesh>
      {/* membrane */}
      <mesh>
        <sphereGeometry args={[2.34, 28, 20]} />
        <meshStandardMaterial color={memColor} transparent opacity={0.34 - pr.damage * 0.13} roughness={0.32} metalness={0.05} depthWrite={false} />
      </mesh>
      {pr.damage > 0.3 ? (
        <mesh rotation={[0.4, t * 0.1, 0.2]}>
          <sphereGeometry args={[2.38, 18, 12]} />
          <meshStandardMaterial color="#8a2436" wireframe transparent opacity={0.16 + pr.damage * 0.2} />
        </mesh>
      ) : null}
      {/* nucleus */}
      <mesh position={[-0.25, 0.15, 0.15]} scale={pr.nucleus}>
        <sphereGeometry args={[0.92, 22, 16]} />
        <meshStandardMaterial color={pr.damage > 0.55 ? "#4a0f1c" : "#7b1e2b"} emissive="#2c060d" emissiveIntensity={0.5} roughness={0.42} />
      </mesh>
      <mesh position={[-0.45, 0.38, 0.72]} scale={pr.nucleus}>
        <sphereGeometry args={[0.3, 18, 14]} />
        <meshStandardMaterial color="#c19a3d" emissive="#6b4e10" emissiveIntensity={0.55} roughness={0.4} />
      </mesh>
      {mitoPos.map((p, i) => (
        <Mito key={i} pos={p} rot={[rand(i) * 2, rand(i + 9) * 2, rand(i + 20) * 2]} dark={pr.damage} />
      ))}
      {/* lysosomes */}
      {Array.from({ length: 7 }).map((_, i) => {
        const a = rand(i + 40) * Math.PI * 2, r = 1.35 + rand(i + 50) * 0.6;
        const burst = pr.damage > 0.6 ? (pr.damage - 0.6) * 1.6 : 0;
        return (
          <mesh key={i} position={[Math.cos(a) * (r + burst), Math.sin(a * 1.7) * 1.25, Math.sin(a) * 0.85]}>
            <sphereGeometry args={[0.17, 14, 12]} />
            <meshStandardMaterial color="#c19a3d" emissive="#7a5a10" emissiveIntensity={0.6} roughness={0.4} />
          </mesh>
        );
      })}
      {/* lipid droplets */}
      {pr.lipid > 0 ? Array.from({ length: 12 }).map((_, i) => {
        const a = rand(i + 70) * Math.PI * 2, r = 0.8 + rand(i + 80) * 1.15;
        return (
          <mesh key={i} position={[Math.cos(a) * r, (rand(i + 90) - 0.5) * 2.6, Math.sin(a) * r * 0.55]}>
            <sphereGeometry args={[0.2 + rand(i + 95) * 0.17, 16, 12]} />
            <meshStandardMaterial color="#f2c94c" emissive="#8a6508" emissiveIntensity={0.45} roughness={0.3} />
          </mesh>
        );
      }) : null}
      {/* ATP orbs */}
      {Array.from({ length: 14 }).map((_, i) => {
        if (i / 14 > pr.atp) return null;
        const a = t * (0.5 + rand(i + 110) * 0.5) + i * 2.4;
        const r = 1.15 + rand(i + 120) * 0.85;
        return (
          <mesh key={i} position={[Math.cos(a) * r, Math.sin(a * 1.3 + i) * 1.25, Math.sin(a) * r * 0.6]}>
            <sphereGeometry args={[0.085, 10, 8]} />
            <meshStandardMaterial color="#ffe08a" emissive="#c99612" emissiveIntensity={1.6} />
          </mesh>
        );
      })}
      {/* membrane fragments */}
      {pr.damage > 0.35 ? Array.from({ length: Math.round(pr.damage * 20) }).map((_, i) => {
        const a = rand(i + 140) * Math.PI * 2, r = 2.55 + rand(i + 150) * 0.85;
        return (
          <mesh key={i} position={[Math.cos(a) * r, (rand(i + 160) - 0.5) * 3.6, Math.sin(a) * r * 0.5]}
            rotation={[t * 0.4 + i, i * 1.7, 0]}>
            <tetrahedronGeometry args={[0.13]} />
            <meshStandardMaterial color="#b85450" roughness={0.6} />
          </mesh>
        );
      }) : null}
    </group>
  );
};

const Particles: React.FC<{ t: number; pr: Params }> = ({ t, pr }) => (
  <>
    {/* calcium influx: streams inward */}
    {pr.calcium > 0 ? Array.from({ length: Math.round(26 * pr.calcium) }).map((_, i) => {
      const cycle = (t * 0.14 + rand(i + 200)) % 1;
      const r = 4.3 - cycle * 2.5;
      const a = rand(i + 210) * Math.PI * 2 + t * 0.05;
      const y = (rand(i + 220) - 0.5) * 4.4;
      return (
        <mesh key={`ca${i}`} position={[Math.cos(a) * r, y * (r / 4.3), Math.sin(a) * r * 0.55]}>
          <sphereGeometry args={[0.09, 10, 8]} />
          <meshStandardMaterial color="#7fd4ff" emissive="#1c6f9e" emissiveIntensity={1.3} />
        </mesh>
      );
    }) : null}
    {/* ROS sparks around membrane */}
    {pr.ros > 0 ? Array.from({ length: Math.round(30 * pr.ros) }).map((_, i) => {
      const a = rand(i + 240) * Math.PI * 2 + t * (0.25 + rand(i + 250) * 0.4);
      const r = 2.45 + Math.sin(t * 3 + i * 2.1) * 0.22;
      return (
        <mesh key={`ros${i}`} position={[Math.cos(a) * r, Math.sin(a * 1.4 + i) * 1.9, Math.sin(a) * r * 0.55]}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <meshStandardMaterial color="#ffb347" emissive="#d96c00" emissiveIntensity={2} />
        </mesh>
      );
    }) : null}
    {/* oxygen orbiting outside */}
    {pr.oxygen > 0.05 ? Array.from({ length: Math.round(18 * pr.oxygen) }).map((_, i) => {
      const a = t * 0.22 + (i / 18) * Math.PI * 2;
      return (
        <mesh key={`o2${i}`} position={[Math.cos(a) * 3.35, Math.sin(a * 2 + i) * 1.5, Math.sin(a) * 1.5]}>
          <sphereGeometry args={[0.1, 10, 8]} />
          <meshStandardMaterial color="#a8e6ff" emissive="#2b7fa8" emissiveIntensity={1.1} />
        </mesh>
      );
    }) : null}
    {/* orbiters: causes / conditions / targets / enzymes */}
    {pr.orbiters > 0 ? Array.from({ length: pr.orbiters }).map((_, i) => {
      const a = t * 0.3 + (i / pr.orbiters) * Math.PI * 2;
      const pulse = 1 + Math.sin(t * 2.4 + i * 1.9) * 0.16;
      return (
        <mesh key={`orb${i}`} position={[Math.cos(a) * 3.55, Math.sin(a) * 2.35, Math.sin(a) * 1.1]} scale={pulse}>
          <sphereGeometry args={[0.21, 16, 12]} />
          <meshStandardMaterial color={i % 2 ? "#c19a3d" : "#a52a3c"} emissive={i % 2 ? "#6b4e10" : "#4a0f1c"} emissiveIntensity={0.8} roughness={0.35} />
        </mesh>
      );
    }) : null}
    {/* antioxidant shield ring */}
    {pr.shield > 0 ? (
      <>
        <mesh rotation={[Math.PI / 2.25, 0, t * 0.18]}>
          <torusGeometry args={[3.15, 0.05, 10, 90]} />
          <meshStandardMaterial color="#c19a3d" emissive="#8a6508" emissiveIntensity={1.1} metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh rotation={[Math.PI / 1.7, t * 0.13, 0]}>
          <torusGeometry args={[3.45, 0.035, 10, 90]} />
          <meshStandardMaterial color="#ffe08a" emissive="#a87c10" emissiveIntensity={0.9} metalness={0.7} roughness={0.25} />
        </mesh>
      </>
    ) : null}
  </>
);

const Atom: React.FC<{ t: number }> = ({ t }) => (
  <group rotation={[0.25, t * 0.22, 0]}>
    <mesh>
      <sphereGeometry args={[0.85, 30, 24]} />
      <meshStandardMaterial color="#7b1e2b" emissive="#38060f" emissiveIntensity={0.7} roughness={0.35} />
    </mesh>
    {Array.from({ length: 7 }).map((_, i) => {
      const a = rand(i + 300) * Math.PI * 2;
      return (
        <mesh key={i} position={[Math.cos(a) * 0.55, Math.sin(a * 1.6) * 0.55, Math.sin(a) * 0.55]}>
          <sphereGeometry args={[0.3, 16, 12]} />
          <meshStandardMaterial color={i % 2 ? "#c19a3d" : "#a52a3c"} roughness={0.4} />
        </mesh>
      );
    })}
    {[1.55, 2.25, 2.95].map((r, ring) => (
      <group key={ring} rotation={[ring * 0.65, ring * 0.4, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[r, 0.022, 8, 80]} />
          <meshStandardMaterial color="#d9c08a" transparent opacity={0.55} />
        </mesh>
        {Array.from({ length: ring === 2 ? 3 : 4 }).map((_, i) => {
          const a = t * (1.5 - ring * 0.35) + (i / (ring === 2 ? 3 : 4)) * Math.PI * 2;
          const unpaired = ring === 2 && i === 0;
          return (
            <mesh key={i} position={[Math.cos(a) * r, 0, Math.sin(a) * r]} scale={unpaired ? 1.7 : 1}>
              <sphereGeometry args={[0.13, 14, 10]} />
              <meshStandardMaterial color={unpaired ? "#ffb347" : "#7fd4ff"}
                emissive={unpaired ? "#d96c00" : "#1c6f9e"} emissiveIntensity={unpaired ? 2.2 : 1.2} />
            </mesh>
          );
        })}
      </group>
    ))}
  </group>
);

const Scene3D: React.FC<{ scene: number; t: number; progress: number }> = ({ scene, t, progress }) => {
  const pr = paramsFor(scene, progress);
  return (
    <>
      <ambientLight intensity={0.85} />
      <directionalLight position={[5, 6, 7]} intensity={2.2} color="#fff2dd" />
      <pointLight position={[-6, -3, 5]} intensity={55} color="#c19a3d" />
      <pointLight position={[6, -4, 3]} intensity={30} color="#8a2436" />
      {pr.mode === "atom" ? <Atom t={t} /> : null}
      {pr.mode === "mito" ? (
        <group rotation={[0, t * 0.2, 0]}>
          <Mito pos={[0, 0, 0]} rot={[0.5, 0.4, 1.1]} s={3.1} dark={pr.damage} />
          <Particles t={t} pr={{ ...pr, calcium: 0, ros: 0, oxygen: 0, orbiters: 0, shield: 0 }} />
          {Array.from({ length: 16 }).map((_, i) => {
            if (i / 16 > pr.atp) return null;
            const a = t * 0.7 + i * 2.2;
            return (
              <mesh key={i} position={[Math.cos(a) * 2.6, Math.sin(a * 1.4) * 1.9, Math.sin(a) * 1.2]}>
                <sphereGeometry args={[0.13, 12, 10]} />
                <meshStandardMaterial color="#ffe08a" emissive="#c99612" emissiveIntensity={1.8} />
              </mesh>
            );
          })}
        </group>
      ) : null}
      {pr.mode === "two" ? (
        <>
          <Cell t={t} pr={{ ...BASE, swell: 0.55, atp: 0.35, oxygen: 0.3 }} pos={[-1.62, 0.55, 0]} scale={0.58} tint="#e8b4a0" />
          <Cell t={t} pr={{ ...BASE, swell: 0.85, damage: 0.9, atp: 0.05, ros: 0.4, nucleus: 0.6 }} pos={[1.62, -0.65, 0]} scale={0.58} tint="#c96a6a" />
        </>
      ) : null}
      {pr.mode === "cell" || pr.mode === "flow" ? (
        <>
          <Cell t={t} pr={pr} />
          <Particles t={t} pr={pr} />
          {pr.mode === "flow" ? Array.from({ length: 22 }).map((_, i) => {
            const x = (((t * 0.55 + rand(i + 400)) % 1) * 9) - 4.5;
            const speedFade = pr.oxygen;
            return (
              <mesh key={i} position={[x, 2.75 + Math.sin(i * 2.7) * 0.28, Math.cos(i * 1.9) * 0.7]} scale={0.4 + speedFade * 0.6}>
                <sphereGeometry args={[0.11, 10, 8]} />
                <meshStandardMaterial color="#d94f4f" emissive="#7a1010" emissiveIntensity={0.9} />
              </mesh>
            );
          }) : null}
        </>
      ) : null}
    </>
  );
};

export const Cell3DPanel: React.FC<{ scene: number; t: number; progress: number; width: number; height: number }> = ({
  scene, t, progress, width, height,
}) => (
  <ThreeCanvas width={width} height={height} camera={{ position: [0, 0.4, 9.2], fov: 44 }} gl={{ antialias: false, alpha: true, stencil: false, depth: true }} dpr={1}>
    <Scene3D scene={scene} t={t} progress={progress} />
  </ThreeCanvas>
);
