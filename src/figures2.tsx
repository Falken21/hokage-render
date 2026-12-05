import React from "react";
import * as THREE from "three";
import { ctex, clamp01, type V3 } from "./rig";

// ============================================================
// FANS TOKOH POLITIK — FIGUR STICKMAN 3D (keluarga model rumah:
// kepala bola putih besar + wajah garis di bola, torso kapsul +
// outline toon, tungkai stik; pola CicipFigures/JanganJawab).
// Berkas aditif: wajah baru untuk cerita ini + pose duduk main HP
// + ayun kaki berjalan + properti ponsel/stiker/perisai hati.
// ============================================================

const INK = "#26314B";
const STICK = "#20242E";
const SKIN = "#F2C29B";

export type FansFace =
  | "calm" | "smile" | "shock" | "angry" | "type" | "soft" | "proud"
  | "sneaky" | "victim" | "eater" | "keeper" | "sad" | "sleepy";

const faceTexF = (kind: FansFace) =>
  ctex(`fans-face-${kind}`, 1024, 512, (g) => {
    const grad = g.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, "#FFFFFF");
    grad.addColorStop(0.55, "#EEF0F3");
    grad.addColorStop(1, "#B3B8C3");
    g.fillStyle = grad; g.fillRect(0, 0, 1024, 512);
    const cx = 256;
    g.strokeStyle = INK; g.fillStyle = INK;
    g.lineCap = "round"; g.lineJoin = "round";
    const arc = (x: number, y: number, r: number, a0: number, a1: number, lw = 13) => {
      g.lineWidth = lw; g.beginPath(); g.arc(x, y, r, a0, a1); g.stroke();
    };
    const line = (x1: number, y1: number, x2: number, y2: number, lw = 12) => {
      g.lineWidth = lw; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    };
    const eyeOpen = (dx: number, r = 1, dy = 0) => {
      g.beginPath(); g.ellipse(cx + dx, 240 + dy, 13 * r, 18 * r, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#FFFFFF";
      g.beginPath(); g.arc(cx + dx - 4, 233 + dy, 4.5, 0, Math.PI * 2); g.fill();
      g.fillStyle = INK;
    };
    const blush = (col = "rgba(240,130,130,0.5)") => {
      g.fillStyle = col;
      g.beginPath(); g.ellipse(cx - 118, 284, 22, 12, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(cx + 118, 284, 22, 12, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = INK;
    };
    const browSoft = (dy = 0) => { arc(cx - 64, 192 + dy, 30, Math.PI * 1.12, Math.PI * 1.88, 13); arc(cx + 64, 192 + dy, 30, Math.PI * 1.12, Math.PI * 1.88, 13); };
    if (kind === "calm") {
      browSoft(); eyeOpen(-64); eyeOpen(64);
      arc(cx, 288, 19, Math.PI * 0.18, Math.PI * 0.82, 13);
    } else if (kind === "smile") {
      arc(cx - 64, 178, 30, Math.PI * 1.12, Math.PI * 1.88, 14);
      arc(cx + 64, 178, 30, Math.PI * 1.12, Math.PI * 1.88, 14);
      eyeOpen(-64, 1.1); eyeOpen(64, 1.1);
      arc(cx, 282, 27, Math.PI * 0.12, Math.PI * 0.88, 14);
      blush();
    } else if (kind === "shock") {
      arc(cx - 64, 166, 30, Math.PI * 1.12, Math.PI * 1.88, 13);
      arc(cx + 64, 166, 30, Math.PI * 1.12, Math.PI * 1.88, 13);
      eyeOpen(-64, 1.24); eyeOpen(64, 1.24);
      arc(cx, 302, 12, 0, Math.PI * 2, 12);
    } else if (kind === "angry") {
      // alis miring turun ke tengah, mata menyipit, mulut bergerigi marah
      line(cx - 96, 176, cx - 34, 200, 14);
      line(cx + 34, 200, cx + 96, 176, 14);
      line(cx - 88, 232, cx - 40, 232, 12); line(cx + 40, 232, cx + 88, 232, 12);
      g.beginPath(); g.ellipse(cx - 64, 242, 11, 7, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(cx + 64, 242, 11, 7, 0, 0, Math.PI * 2); g.fill();
      g.lineWidth = 12; g.beginPath();
      g.moveTo(cx - 30, 300);
      for (let i = 0; i < 4; i++) { g.lineTo(cx - 15 + i * 15, 290); g.lineTo(cx + i * 15, 300); }
      g.stroke();
      blush("rgba(232,72,77,0.45)");
      // urat marah kecil di pelipis
      g.strokeStyle = "#D23B3B"; g.lineWidth = 7;
      g.beginPath(); g.moveTo(cx + 128, 168); g.lineTo(cx + 128, 196); g.moveTo(cx + 114, 182); g.lineTo(cx + 142, 182); g.stroke();
      g.strokeStyle = INK;
    } else if (kind === "type") {
      line(cx - 94, 182, cx - 36, 196, 13);
      line(cx + 36, 196, cx + 94, 182, 13);
      eyeOpen(-64, 0.95, 12); eyeOpen(64, 0.95, 12); // pupil menunduk ke HP
      line(cx - 84, 222, cx - 44, 226, 9); line(cx + 44, 226, cx + 84, 222, 9);
      line(cx - 22, 302, cx + 22, 302, 12);
    } else if (kind === "soft") {
      browSoft(4); eyeOpen(-64, 1.02); eyeOpen(64, 1.02);
      arc(cx, 290, 21, Math.PI * 0.16, Math.PI * 0.84, 13);
      blush("rgba(240,150,130,0.42)");
    } else if (kind === "proud") {
      line(cx - 92, 188, cx - 36, 192, 13);
      line(cx + 36, 192, cx + 92, 188, 13);
      eyeOpen(-64); eyeOpen(64);
      arc(cx, 286, 23, Math.PI * 0.14, Math.PI * 0.86, 14);
    } else if (kind === "sneaky") {
      arc(cx - 64, 172, 30, Math.PI * 1.12, Math.PI * 1.88, 13);
      line(cx + 34, 200, cx + 94, 196, 13);
      // mata setengah terpejam melirik samping
      line(cx - 88, 234, cx - 40, 234, 12); line(cx + 40, 234, cx + 88, 234, 12);
      g.beginPath(); g.ellipse(cx - 58, 242, 10, 7, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(cx + 70, 242, 10, 7, 0, 0, Math.PI * 2); g.fill();
      arc(cx + 10, 292, 25, Math.PI * 0.08, Math.PI * 0.62, 13);
      line(cx + 32, 296, cx + 48, 282, 11);
    } else if (kind === "sad") {
      // alis naik di tengah (sedih), mata sayu, mulut melengkung ke bawah
      arc(cx - 64, 202, 28, Math.PI * 1.02, Math.PI * 1.68, 13);
      arc(cx + 64, 202, 28, Math.PI * 1.32, Math.PI * 1.98, 13);
      eyeOpen(-64, 0.9, 5); eyeOpen(64, 0.9, 5);
      arc(cx, 332, 17, Math.PI * 1.18, Math.PI * 1.82, 13);
    } else if (kind === "sleepy") {
      // kelopak berat setengah tertutup, pupil menunduk ke HP, mulut menguap
      browSoft(8);
      line(cx - 88, 230, cx - 40, 235, 12); line(cx + 40, 235, cx + 88, 230, 12);
      g.beginPath(); g.ellipse(cx - 64, 246, 10, 6, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(cx + 64, 246, 10, 6, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(cx, 306, 10, 13, 0, 0, Math.PI * 2);
      g.fillStyle = "#6E2A24"; g.fill(); g.fillStyle = INK;
    } else if (kind === "victim") {
      browSoft(6); eyeOpen(-64, 0.95, 12); eyeOpen(64, 0.95, 12);
      arc(cx, 292, 17, Math.PI * 0.2, Math.PI * 0.8, 12);
    } else if (kind === "eater") {
      arc(cx - 64, 246, 25, Math.PI * 1.08, Math.PI * 1.92, 14);
      arc(cx + 64, 246, 25, Math.PI * 1.08, Math.PI * 1.92, 14);
      browSoft(-2);
      arc(cx, 292, 20, Math.PI * 0.15, Math.PI * 0.85, 13);
      blush();
    } else {
      // keeper: ramah melayani
      browSoft(); eyeOpen(-64); eyeOpen(64);
      g.beginPath(); g.ellipse(cx, 300, 16, 20, 0, 0, Math.PI * 2); g.fillStyle = "#6E2A24"; g.fill();
      g.fillStyle = INK; blush();
    }
  });

const clothTexF = (base: string, stripe: string, key: string) =>
  ctex(`fans-cloth-${key}`, 256, 256, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    g.fillStyle = stripe;
    for (let i = 0; i < 4; i++) g.fillRect(0, i * 64 + 22, 256, 18);
    g.fillStyle = "rgba(0,0,0,0.13)";
    for (let i = 0; i <= 4; i++) { g.fillRect(i * 64 - 2, 0, 4, 256); g.fillRect(0, i * 64 - 2, 256, 4); }
  });

const B: React.FC<{ p: V3; s: V3; c: string; r?: V3; rough?: number }> = ({ p, s, c, r, rough = 0.92 }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={rough} />
  </mesh>
);
const Sph: React.FC<{ p: V3; r: number; c: string; sc?: V3 }> = ({ p, r, c, sc }) => (
  <mesh position={p} scale={sc} castShadow receiveShadow>
    <sphereGeometry args={[r, 12, 9]} />
    <meshStandardMaterial color={c} roughness={0.95} flatShading />
  </mesh>
);

export type GearF =
  | { kind: "none" } | { kind: "peci" } | { kind: "cap"; color: string } | { kind: "kerudung"; color: string };

const HeadF: React.FC<{ face: FansFace; gear: GearF; rx?: number; ry?: number }> = ({ face, gear, rx = 0, ry = 0 }) => (
  <group position={[0, 1.78, 0]} rotation={[rx, ry, 0]}>
    <mesh scale={1.055}>
      <sphereGeometry args={[0.46, 28, 22]} />
      <meshBasicMaterial color={INK} side={THREE.BackSide} />
    </mesh>
    <mesh castShadow>
      <sphereGeometry args={[0.46, 36, 26]} />
      <meshStandardMaterial map={faceTexF(face)} roughness={0.6} />
    </mesh>
    {gear.kind !== "kerudung" && (
      <mesh position={[0, 0.045, -0.04]} rotation={[-0.52, 0, 0]} castShadow>
        <sphereGeometry args={[0.468, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.46]} />
        <meshStandardMaterial color="#26221F" roughness={0.92} />
      </mesh>
    )}
    {gear.kind === "peci" && (
      <group position={[0, 0.335, 0]} rotation={[-0.03, 0, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.315, 0.345, 0.21, 20]} />
          <meshStandardMaterial color="#1E1E24" roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.108, 0]}>
          <cylinderGeometry args={[0.315, 0.315, 0.015, 20]} />
          <meshStandardMaterial color="#26262E" roughness={0.95} />
        </mesh>
      </group>
    )}
    {gear.kind === "cap" && (
      <group position={[0, 0.10, 0.01]} rotation={[-0.08, 0, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.478, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.44]} />
          <meshStandardMaterial color={gear.color} roughness={0.85} />
        </mesh>
        <mesh position={[0, -0.015, 0.30]} scale={[1.05, 1, 0.8]} castShadow>
          <cylinderGeometry args={[0.30, 0.32, 0.035, 18]} />
          <meshStandardMaterial color={gear.color} roughness={0.85} />
        </mesh>
      </group>
    )}
    {gear.kind === "kerudung" && (
      <group>
        <mesh position={[0, 0.05, -0.055]} rotation={[0.42, 0, 0]} castShadow>
          <sphereGeometry args={[0.505, 30, 22, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
          <meshStandardMaterial color={gear.color} roughness={0.95} side={THREE.DoubleSide} />
        </mesh>
        <B p={[0, -0.28, -0.40]} s={[0.58, 0.52, 0.07]} c={gear.color} r={[0.1, 0, 0]} />
        <B p={[-0.44, -0.22, -0.05]} s={[0.09, 0.44, 0.34]} c={gear.color} r={[0, 0, 0.06]} />
        <B p={[0.44, -0.22, -0.05]} s={[0.09, 0.44, 0.34]} c={gear.color} r={[0, 0, -0.06]} />
      </group>
    )}
  </group>
);

const ArmF: React.FC<{ x: number; y: number; rx?: number; rz?: number }> = ({ x, y, rx = 0, rz = 0 }) => (
  <group position={[x, y, 0]} rotation={[rx, 0, rz]}>
    <mesh position={[0, -0.3, 0]} castShadow>
      <cylinderGeometry args={[0.03, 0.028, 0.6, 8]} />
      <meshStandardMaterial color={STICK} roughness={0.85} />
    </mesh>
    <mesh position={[0, -0.62, 0]}>
      <sphereGeometry args={[0.052, 10, 8]} />
      <meshStandardMaterial color={SKIN} roughness={0.85} />
    </mesh>
  </group>
);

const LegF: React.FC<{ x: number; hipY: number; len: number; fwd?: number }> = ({ x, hipY, len, fwd = 0 }) => (
  <group position={[x, hipY, 0]} rotation={[fwd, 0, 0]}>
    <mesh position={[0, -len / 2, 0]} castShadow>
      <cylinderGeometry args={[0.032, 0.03, len, 8]} />
      <meshStandardMaterial color={STICK} roughness={0.85} />
    </mesh>
    <Sph p={[0, -len, 0.045]} r={0.058} c="#2E2A26" sc={[1, 0.5, 1.7]} />
  </group>
);

/* Kaki celana panjang (REVISI v2 — Falken 6 Des 01:42: celana v1 terbaca
   seperti rok karena satu kerucut melebar; kini dua kaki celana TERPISAH
   dengan celah terlihat, potongan lurus, manset terbaca di ujung bawah) */
const shadeOf = (hex: string, k: number) =>
  `#${new THREE.Color(hex).multiplyScalar(k).getHexString()}`;

const TrouserLeg: React.FC<{ x: number; fwd?: number; color: string }> = ({ x, fwd = 0, color }) => (
  <group position={[x, 0.80, 0]} rotation={[fwd, 0, 0]}>
    <mesh position={[0, -0.36, 0]} castShadow>
      <cylinderGeometry args={[0.088, 0.077, 0.72, 10]} />
      <meshStandardMaterial color={color} roughness={0.95} />
    </mesh>
    <mesh position={[0, -0.685, 0]} castShadow>
      <cylinderGeometry args={[0.085, 0.085, 0.07, 10]} />
      <meshStandardMaterial color={shadeOf(color, 0.68)} roughness={0.95} />
    </mesh>
    <Sph p={[0, -0.775, 0.045]} r={0.058} c="#2E2A26" sc={[1, 0.5, 1.7]} />
  </group>
);

/* ---------- FIGUR UTAMA ---------- */
export const Fig: React.FC<{
  p: V3; face: FansFace; gear?: GearF;
  shirt: string; lowerColor?: string;
  seated?: boolean; rotY?: number; s?: number;
  armR?: number; armL?: number; armRz?: number; armLz?: number;
  headRx?: number; headRy?: number;
  legRfwd?: number; legLfwd?: number; bobY?: number;
}> = ({
  p, face, gear = { kind: "none" }, shirt, lowerColor = "#5A4632",
  seated, rotY = 0, s = 1, armR = 0, armL = 0, armRz = 0, armLz = 0,
  headRx = 0, headRy = 0, legRfwd = 0, legLfwd = 0, bobY = 0,
}) => (
  <group position={[p[0], p[1] + bobY, p[2]]} rotation={[0, rotY, 0]} scale={s}>
    <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.55, 18]} />
      <meshBasicMaterial color="#000000" transparent opacity={0.26} depthWrite={false} />
    </mesh>
    {seated ? (
      <group>
        {/* duduk: pinggul lurus + paha & betis BAHAN CELANA (bukan stik),
            manset terbaca di atas sepatu — REVISI v2 */}
        {[-0.12, 0.12].map((x, i) => (
          <group key={i}>
            <mesh position={[x, 0.46, 0.15]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.082, 0.078, 0.32, 10]} />
              <meshStandardMaterial color={lowerColor} roughness={0.95} />
            </mesh>
            <mesh position={[x, 0.24, 0.31]} castShadow>
              <cylinderGeometry args={[0.072, 0.068, 0.40, 10]} />
              <meshStandardMaterial color={lowerColor} roughness={0.95} />
            </mesh>
            <mesh position={[x, 0.075, 0.31]} castShadow>
              <cylinderGeometry args={[0.08, 0.08, 0.07, 10]} />
              <meshStandardMaterial color={shadeOf(lowerColor, 0.68)} roughness={0.95} />
            </mesh>
            <Sph p={[x, 0.02, 0.38]} r={0.058} c="#2E2A26" sc={[1, 0.5, 1.7]} />
          </group>
        ))}
        <mesh position={[0, 0.55, 0]} castShadow>
          <cylinderGeometry args={[0.26, 0.27, 0.30, 16]} />
          <meshStandardMaterial color={lowerColor} roughness={0.95} />
        </mesh>
      </group>
    ) : (
      <group>
        {/* berdiri: pinggang celana lurus (BUKAN kerucut melebar) + dua
            kaki celana terpisah — REVISI v2, menggantikan "rok" v1.
            QA stills B2: radius pinggang 0,30 (lebar 0,63) tetap melebar
            seperti rok di layar — diperkecil ke 0,225/0,235 (≈ lebar torso
            0,21) agar siluet pinggang lurus menempel badan. */}
        <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.225, 0.235, 0.26, 16]} />
          <meshStandardMaterial color={lowerColor} roughness={0.95} />
        </mesh>
        <TrouserLeg x={-0.13} fwd={legLfwd} color={lowerColor} />
        <TrouserLeg x={0.13} fwd={legRfwd} color={lowerColor} />
      </group>
    )}
    <group position={[0, seated ? -0.4 : 0, 0]}>
      <group position={[0, 1.06, 0]}>
        <mesh scale={1.09}>
          <capsuleGeometry args={[0.21, 0.36, 6, 14]} />
          <meshBasicMaterial color={INK} side={THREE.BackSide} />
        </mesh>
        <mesh castShadow>
          <capsuleGeometry args={[0.21, 0.36, 6, 14]} />
          <meshStandardMaterial color={shirt} roughness={0.9} />
        </mesh>
      </group>
      <ArmF x={-0.25} y={1.3} rx={armL} rz={0.14 + armLz} />
      <ArmF x={0.25} y={1.3} rx={armR} rz={-0.14 + armRz} />
      <HeadF face={face} gear={gear} rx={headRx} ry={headRy} />
    </group>
  </group>
);

/* ---------- PONSEL (bodi + slot layar dinamis/statis) ---------- */
export const PhoneBody: React.FC<{ p: V3; r?: V3; s?: number }> = ({ p, r = [0, 0, 0], s = 1 }) => (
  <group position={p} rotation={r} scale={s}>
    <mesh castShadow>
      <boxGeometry args={[0.115, 0.235, 0.016]} />
      <meshStandardMaterial color="#14161c" roughness={0.4} metalness={0.3} />
    </mesh>
    <mesh position={[0, 0.075, -0.009]}>
      <boxGeometry args={[0.028, 0.028, 0.004]} />
      <meshStandardMaterial color="#2c313c" roughness={0.35} metalness={0.4} />
    </mesh>
  </group>
);

/* ---------- STIKER LABEL (diegetik, di punggung korban) ---------- */
export const stickerTex = (label: string, bg: string) =>
  ctex(`fans-sticker-${label}`, 256, 176, (g) => {
    g.fillStyle = bg; (g as any).roundRect(4, 4, 248, 168, 22); g.fill();
    g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 5; (g as any).roundRect(4, 4, 248, 168, 22); g.stroke();
    g.fillStyle = "#3a2c02"; g.font = "900 46px Arial, sans-serif";
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(label, 128, 92);
  });

export const Sticker: React.FC<{ label: string; bg: string; p: V3; r?: V3; pop?: number }> = ({ label, bg, p, r = [0, 0, 0], pop = 1 }) => (
  <group position={p} rotation={r} scale={Math.max(0.001, pop)}>
    <mesh>
      <planeGeometry args={[0.25, 0.172]} />
      <meshBasicMaterial map={stickerTex(label, bg)} toneMapped={false} transparent />
    </mesh>
  </group>
);

/* ---------- PERISAI HATI (E1 — proses di dada, digambar di kanvas) ---------- */
export const heartShieldTex = (k: number) =>
  ctex(`fans-heartshield-${Math.round(k * 20)}`, 256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    const cx = 128, cy = 132;
    // hati menyala
    const pulse = 1 + 0.05 * Math.sin(k * Math.PI * 4);
    g.save(); g.translate(cx, cy); g.scale(pulse, pulse); g.translate(-cx, -cy);
    const grd = g.createRadialGradient(cx, cy - 10, 8, cx, cy, 95);
    grd.addColorStop(0, "rgba(255,110,110,0.85)");
    grd.addColorStop(0.6, "rgba(229,72,77,0.55)");
    grd.addColorStop(1, "rgba(229,72,77,0)");
    g.fillStyle = grd; g.beginPath(); g.arc(cx, cy, 96, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#E5484D";
    g.beginPath();
    g.moveTo(cx, cy + 62);
    g.bezierCurveTo(cx - 88, cy + 6, cx - 56, cy - 66, cx, cy - 26);
    g.bezierCurveTo(cx + 56, cy - 66, cx + 88, cy + 6, cx, cy + 62);
    g.closePath(); g.fill();
    g.fillStyle = "rgba(255,255,255,0.5)";
    g.beginPath(); g.ellipse(cx - 30, cy - 26, 15, 9, -0.6, 0, Math.PI * 2); g.fill();
    g.restore();
    // garis perisai menggambar diri mengelilingi hati (proses)
    const pk = clamp01((k - 0.25) / 0.65);
    if (pk > 0) {
      g.strokeStyle = "#FFC94D"; g.lineWidth = 11; g.lineCap = "round";
      g.shadowColor = "#FFB52E"; g.shadowBlur = 16;
      const pts: [number, number][] = [];
      const N = 40;
      for (let i = 0; i <= N; i++) {
        const t = (i / N) * pk;
        // jalur perisai: mulai puncak tengah → kanan turun → ujung bawah → kiri naik
        const a = -Math.PI / 2 + t * Math.PI * 2;
        const rx = 96, ry = 104;
        pts.push([cx + Math.cos(a) * rx * (a > Math.PI / 2 && a < Math.PI * 1.5 ? 0.92 : 1), cy + 4 + Math.sin(a) * ry * (Math.sin(a) > 0.6 ? 1.12 : 1)]);
      }
      g.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y)));
      g.stroke();
      g.shadowBlur = 0;
    }
  });

export const HeartShield: React.FC<{ p: V3; k: number; s?: number }> = ({ p, k, s = 1 }) => {
  if (k <= 0) return null;
  const pop = k < 0.18 ? 0.4 + 0.6 * (k / 0.18) : 1;
  return (
    <mesh position={p} scale={s * pop}>
      <planeGeometry args={[0.42, 0.42]} />
      <meshBasicMaterial map={heartShieldTex(k)} transparent toneMapped={false} depthWrite={false} />
    </mesh>
  );
};
