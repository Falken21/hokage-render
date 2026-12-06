import React from "react";
import * as THREE from "three";
import { ctex, clamp01, type V3 } from "./rig";
import { DynTex, genLogoTexture } from "./screens2";
import { drawDocH, drawWorldMap, drawFlag, rr, type FlagKind } from "./screensH";

// ============================================================
// SET HOKAGE IJAZAH (API kit fans-render): kantor pendaftaran,
// ruang sidang, ruang peta, vignette Jerman/Amerika/Filipina.
// Plakat Gen kecil di TENGAH papan nama tempat adegan.
// Semua teks diegetik generik — tanpa nama orang/kota/
// universitas/partai nyata.
// ============================================================

const FONT = "Arial, Helvetica, sans-serif";

const B: React.FC<{ p: V3; s: V3; c?: string; tex?: THREE.Texture; r?: V3; rough?: number }> = ({ p, s, c = "#888", tex, r, rough = 0.92 }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <boxGeometry args={s} />
    {tex ? <meshStandardMaterial map={tex} roughness={rough} /> : <meshStandardMaterial color={c} roughness={rough} />}
  </mesh>
);
const Cyl: React.FC<{ p: V3; a: [number, number, number]; c: string; r?: V3 }> = ({ p, a, c, r }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <cylinderGeometry args={[a[0], a[1], a[2], 14]} />
    <meshStandardMaterial color={c} roughness={0.92} flatShading />
  </mesh>
);

/* plakat Gen bundar (pola world2 WarungSet: cakram kayu + logo tak-tercahaya) */
export const GenPlaque: React.FC<{ size?: number }> = ({ size = 0.6 }) => (
  <group>
    <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[size * 0.56, size * 0.56, 0.035, 28]} />
      <meshStandardMaterial color="#5d4630" roughness={0.9} />
    </mesh>
    <mesh position={[0, 0, 0.02]}>
      <circleGeometry args={[size / 2, 40]} />
      <meshBasicMaterial map={genLogoTexture()} toneMapped={false} transparent />
    </mesh>
  </group>
);

/* ---------- BENDERA NEGARA di tiang kecil (berkibar, dua sisi) ---------- */
const FlagPlane: React.FC<{ kind: FlagKind; t: number; size: [number, number] }> = ({ kind, t, size }) => {
  const { cv, tex } = React.useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 256; cv.height = 168;
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return { cv, tex };
  }, []);
  const g = cv.getContext("2d")!;
  g.clearRect(0, 0, 256, 168);
  drawFlag(g, 256, 168, kind, t);
  tex.needsUpdate = true;
  return (
    <mesh>
      <planeGeometry args={size} />
      <meshBasicMaterial map={tex} toneMapped={false} side={THREE.DoubleSide} transparent />
    </mesh>
  );
};

export const FlagProp: React.FC<{
  p: V3; kind: FlagKind; t: number;
  poleH?: number; fw?: number; fh?: number; appear?: number; desk?: boolean;
}> = ({ p, kind, t, poleH = 2.3, fw = 0.8, fh = 0.53, appear = 1, desk = false }) => {
  const a = Math.max(0.001, appear);
  return (
    <group position={p} scale={[a, a, a]}>
      {desk ? (
        <Cyl p={[0, 0.015, 0]} a={[0.05, 0.065, 0.03]} c="#3a2c1c" />
      ) : (
        <Cyl p={[0, 0.025, 0]} a={[0.09, 0.12, 0.05]} c="#3a2c1c" />
      )}
      <Cyl p={[0, poleH / 2, 0]} a={[0.014, 0.018, poleH]} c="#7a6248" />
      <mesh position={[0, poleH + 0.03, 0]} castShadow>
        <sphereGeometry args={[0.03, 10, 8]} />
        <meshStandardMaterial color="#c9a44c" metalness={0.6} roughness={0.35} />
      </mesh>
      <group position={[0.014, poleH - fh - 0.015, 0]}>
        <group position={[fw / 2, fh / 2, 0]}>
          <FlagPlane kind={kind} t={t} size={[fw, fh]} />
        </group>
      </group>
    </group>
  );
};

const woodTexH = (key: string, base = "#6d4c2f") =>
  ctex(`hok-wood-${key}`, 256, 256, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 26; i++) {
      g.strokeStyle = `rgba(40,24,10,${0.10 + (i % 4) * 0.04})`;
      g.lineWidth = 1 + (i % 3);
      const y = (i * 37) % 256;
      g.beginPath(); g.moveTo(0, y);
      g.bezierCurveTo(80, y + 5, 170, y - 5, 256, y + 3); g.stroke();
    }
  });
const wallTexH = (key: string, base = "#e8e0cc") =>
  ctex(`hok-wall-${key}`, 256, 256, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    let seed = 99; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < 700; i++) {
      g.fillStyle = `rgba(120,100,70,${rnd() * 0.06})`;
      g.fillRect(rnd() * 256, rnd() * 256, 3, 3);
    }
  });

const Room: React.FC<{ p: V3; w?: number; floor?: string; wall?: string }> = ({ p, w = 16, floor = "#9b7b52", wall = "#e8e0cc" }) => (
  <group position={p}>
    <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[w, 14]} />
      <meshStandardMaterial color={floor} roughness={0.95} />
    </mesh>
    <B p={[0, 2.4, -5.4]} s={[w, 4.8, 0.25]} tex={wallTexH(wall, wall)} />
    <B p={[-w / 2 + 0.12, 2.4, 0]} s={[0.25, 4.8, 14]} c="#ddd2b8" />
    <B p={[w / 2 - 0.12, 2.4, 0]} s={[0.25, 4.8, 14]} c="#ddd2b8" />
  </group>
);

/* ---------- TEKSTUR LOKAL ---------- */
const officeSignTex = () =>
  ctex("hok-osign", 1024, 288, (g) => {
    g.fillStyle = "#274b73"; g.fillRect(0, 0, 1024, 288);
    g.strokeStyle = "#f2c94c"; g.lineWidth = 10; g.strokeRect(14, 14, 996, 260);
    g.fillStyle = "#ffffff"; g.font = `900 74px ${FONT}`;
    g.textBaseline = "middle";
    g.textAlign = "right"; g.fillText("KANTOR", 392, 128);
    g.textAlign = "left"; g.fillText("PENDAFTARAN", 632, 122);
    g.fillStyle = "#f2c94c"; g.font = `700 32px ${FONT}`;
    g.textAlign = "center";
    g.fillText("— PELAYANAN CALON —", 512, 256);
    g.textBaseline = "alphabetic";
  });

export const TIERS: [string, string][] = [
  ["WALI KOTA", "2005 – 2012"],
  ["GUBERNUR", "2012 – 2014"],
  ["HOKAGE I", "2014 – 2019"],
  ["HOKAGE II", "2019 – 2024"],
];
const drawSteps = (g: CanvasRenderingContext2D, W: number, H: number, done: number) => {
  const u = W / 512;
  g.fillStyle = "#22303f"; g.fillRect(0, 0, W, H);
  g.strokeStyle = "#c9a44c"; g.lineWidth = 5 * u; g.strokeRect(12 * u, 12 * u, W - 24 * u, H - 24 * u);
  g.fillStyle = "#f2e7c8"; g.textAlign = "center";
  g.font = `900 ${33 * u}px ${FONT}`;
  g.fillText("JENJANG", W / 2, 62 * u);
  g.fillText("PENDAFTARAN", W / 2, 102 * u);
  g.fillStyle = "#c9a44c"; g.fillRect(70 * u, 122 * u, W - 140 * u, 3 * u);
  TIERS.forEach(([name, years], i) => {
    const y = 152 * u + i * 108 * u;
    const isDone = i < done;
    const isLatest = i === done - 1;
    g.fillStyle = isLatest ? "#c9a44c" : isDone ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.06)";
    rr(g, 36 * u, y, W - 72 * u, 92 * u, 12 * u); g.fill();
    g.fillStyle = isLatest ? "#22303f" : "#e8e2d4";
    g.textAlign = "left";
    g.font = `900 ${34 * u}px ${FONT}`;
    g.fillText(name, 62 * u, y + 42 * u);
    g.font = `700 ${27 * u}px ${FONT}`;
    g.fillStyle = isLatest ? "#4a3a08" : "#b9c4cf";
    g.fillText(years, 62 * u, y + 76 * u);
    if (isDone) {
      g.fillStyle = isLatest ? "#22303f" : "#7fc97f";
      g.font = `900 ${40 * u}px ${FONT}`; g.textAlign = "right";
      g.fillText("✓", W - 58 * u, y + 58 * u);
      g.textAlign = "left";
    }
  });
};

const drawCalendar = (g: CanvasRenderingContext2D, W: number, H: number, year: number) => {
  const u = W / 512;
  g.fillStyle = "#fdfcf6"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#b03a2e"; g.fillRect(0, 0, W, 92 * u);
  g.fillStyle = "#fff"; g.textAlign = "center";
  g.font = `900 ${40 * u}px ${FONT}`;
  g.fillText("KALENDER", W / 2, 60 * u);
  g.fillStyle = "#26314B";
  g.font = `900 ${150 * u}px ${FONT}`;
  g.fillText(String(Math.round(year)), W / 2, 300 * u);
  g.fillStyle = "#c3cdd8";
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 7; c++) { rr(g, (52 + c * 62) * u, (360 + r * 52) * u, 44 * u, 34 * u, 6 * u); g.fill(); }
  g.strokeStyle = "#8a94a2"; g.lineWidth = 3 * u; g.strokeRect(8 * u, 8 * u, W - 16 * u, H - 16 * u);
};

const drawLetter = (g: CanvasRenderingContext2D, W: number, H: number, signed: number) => {
  const u = W / 512;
  g.fillStyle = "#fdfcf6"; g.fillRect(0, 0, W, H);
  g.strokeStyle = "#a8a294"; g.lineWidth = 3 * u; g.strokeRect(8 * u, 8 * u, W - 16 * u, H - 16 * u);
  g.fillStyle = "#26314B"; g.textAlign = "center";
  g.font = `900 ${30 * u}px ${FONT}`;
  g.fillText("SURAT", W / 2, 66 * u);
  g.fillText("PENGUNDURAN DIRI", W / 2, 104 * u);
  g.fillStyle = "#26314B"; g.fillRect(70 * u, 122 * u, W - 140 * u, 3 * u);
  g.fillStyle = "#9aa4ae";
  for (let i = 0; i < 5; i++) { rr(g, 56 * u, (152 + i * 34) * u, (400 - (i % 3) * 60) * u, 12 * u, 6 * u); g.fill(); }
  if (signed > 0) {
    const pts = 26, n = Math.max(2, Math.floor(pts * clamp01(signed)));
    g.strokeStyle = "#1d3fbf"; g.lineWidth = 4.5 * u; g.lineCap = "round";
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const tt = i / pts;
      const x = (300 + tt * 150) * u;
      const y = (368 + Math.sin(tt * 9) * 16 - tt * 22) * u;
      i === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
    }
    g.stroke();
    g.fillStyle = "#5a6a80"; g.font = `700 ${18 * u}px ${FONT}`; g.textAlign = "left";
    g.fillText("Hormat saya,", 56 * u, 356 * u);
  }
};

const CV_LINES = ["Lulusan universitas ternama", "Pernah belajar di kampus kota besar", "Bekerja di bank terkenal", "Bekerja di bank terkenal lain"];
const drawCV = (g: CanvasRenderingContext2D, W: number, H: number, erased: number) => {
  const u = W / 512;
  g.fillStyle = "#2e4a3a"; g.fillRect(0, 0, W, H);
  g.strokeStyle = "#8a6a42"; g.lineWidth = 8 * u; g.strokeRect(6 * u, 6 * u, W - 12 * u, H - 12 * u);
  g.fillStyle = "#f4efe0"; g.textAlign = "center";
  g.font = `900 ${38 * u}px ${FONT}`;
  g.fillText("RIWAYAT HIDUP", W / 2, 70 * u);
  g.font = `700 ${22 * u}px ${FONT}`; g.fillStyle = "#cfe0d2";
  g.fillText("seperti yang ia ceritakan", W / 2, 106 * u);
  CV_LINES.forEach((line, i) => {
    const y = (168 + i * 92) * u;
    g.fillStyle = "#f4efe0";
    g.font = `700 ${26 * u}px ${FONT}`; g.textAlign = "left";
    g.fillText("• " + line, 44 * u, y);
    if (erased > i) {
      const k = clamp01(erased - i);
      g.strokeStyle = "rgba(244,239,224,0.92)"; g.lineCap = "round";
      for (let s = 0; s < 3; s++) {
        g.lineWidth = (10 - s * 2) * u;
        g.beginPath();
        const wob = s * 7 * u;
        g.moveTo(40 * u, y - 8 * u + wob);
        g.lineTo((40 + 428 * k) * u, y - 10 * u + wob);
        g.stroke();
      }
      if (k >= 1) {
        g.fillStyle = "#ff9d8a"; g.font = `900 ${24 * u}px ${FONT}`;
        g.fillText("✗ TIDAK ADA CATATANNYA", 44 * u, y + 34 * u);
      }
    }
  });
};

const folderCoverTex = (label: string, sub: string, color: string, ditolak = false) =>
  ctex(`hok-fc-${label}-${ditolak ? "x" : "o"}`, 512, 640, (g) => {
    const u = 1;
    g.fillStyle = color; g.fillRect(0, 0, 512, 640);
    g.fillStyle = "rgba(255,255,255,0.16)"; g.fillRect(0, 0, 512, 64);
    g.fillStyle = "#fff"; g.textAlign = "center";
    g.font = `900 44px ${FONT}`;
    const words = label.split(" ");
    if (words.length > 1 && label.length > 10) {
      g.fillText(words[0], 256, 640 * 0.42);
      g.fillText(words.slice(1).join(" "), 256, 640 * 0.42 + 54);
    } else {
      g.fillText(label, 256, 640 * 0.46);
    }
    g.font = `700 24px ${FONT}`; g.fillStyle = "rgba(255,255,255,0.8)";
    g.fillText(sub, 256, 640 * 0.46 + (words.length > 1 && label.length > 10 ? 108 : 54));
    g.strokeStyle = "rgba(0,0,0,0.3)"; g.lineWidth = 4; g.strokeRect(6, 6, 500, 628);
    if (ditolak) {
      g.save();
      g.translate(256, 640 * 0.78); g.rotate(-0.12);
      g.strokeStyle = "#d42a20"; g.lineWidth = 6;
      rr(g, -120, -38, 240, 76, 10); g.stroke();
      g.lineWidth = 2.5;
      rr(g, -110, -30, 220, 60, 7); g.stroke();
      g.fillStyle = "#d42a20"; g.font = `900 46px ${FONT}`; g.textBaseline = "middle";
      g.fillText("DITOLAK", 0, 2);
      g.restore(); g.textBaseline = "alphabetic";
    }
    void u;
  });

const folderInsideTex = (filled: boolean) =>
  ctex(`hok-fi-${filled ? "isi" : "kosong"}`, 512, 640, (g) => {
    g.fillStyle = "#f4efe0"; g.fillRect(0, 0, 512, 640);
    g.strokeStyle = "#b8ab84"; g.lineWidth = 3; g.strokeRect(10, 10, 492, 620);
    if (filled) {
      g.fillStyle = "#26314B"; g.textAlign = "center";
      g.font = `900 36px ${FONT}`;
      g.fillText("DIPLOMA KHUSUS", 256, 92);
      g.font = `700 20px ${FONT}`; g.fillStyle = "#5a6a80";
      g.fillText("PROGRAM STUDI SOSIAL", 256, 126);
      g.fillStyle = "#9aa4ae";
      for (let i = 0; i < 4; i++) { rr(g, 70, 168 + i * 36, 360 - (i % 2) * 70, 13, 6); g.fill(); }
      g.strokeStyle = "#b8860b"; g.lineWidth = 5;
      g.beginPath(); g.arc(256, 640 - 108, 46, 0, Math.PI * 2); g.stroke();
      g.lineWidth = 2;
      g.beginPath(); g.arc(256, 640 - 108, 36, 0, Math.PI * 2); g.stroke();
      g.fillStyle = "#b8860b"; g.font = `900 22px ${FONT}`;
      g.fillText("SAH", 256, 640 - 100);
    } else {
      g.fillStyle = "#b9b2a0"; g.textAlign = "center";
      g.font = `700 30px ${FONT}`;
      g.fillText("— belum ada dokumen —", 256, 320);
    }
  });

const degreeTex = () =>
  ctex("hok-degree", 384, 512, (g) => {
    g.fillStyle = "#31456b"; g.fillRect(0, 0, 384, 512);
    g.strokeStyle = "#c9a44c"; g.lineWidth = 6; g.strokeRect(16, 16, 352, 480);
    g.lineWidth = 2; g.strokeRect(30, 30, 324, 452);
    g.fillStyle = "#f2e7c8"; g.textAlign = "center";
    g.font = `900 44px ${FONT}`;
    g.fillText("GELAR", 192, 190);
    g.fillText("DOKTOR", 192, 244);
    g.font = `700 24px ${FONT}`; g.fillStyle = "#c9a44c";
    g.fillText("— UNIVERSITAS —", 192, 300);
    g.beginPath(); g.arc(192, 386, 40, 0, Math.PI * 2);
    g.strokeStyle = "#c9a44c"; g.lineWidth = 4; g.stroke();
  });

const bookTex = () =>
  ctex("hok-book", 384, 512, (g) => {
    g.fillStyle = "#5d2e2e"; g.fillRect(0, 0, 384, 512);
    g.strokeStyle = "#c9a44c"; g.lineWidth = 4; g.strokeRect(14, 14, 356, 484);
    g.fillStyle = "#f2e7c8"; g.textAlign = "center";
    g.font = `900 46px ${FONT}`;
    g.fillText("DISERTASI", 192, 220);
    g.font = `700 23px ${FONT}`; g.fillStyle = "#d8c9a0";
    g.fillText("TULISAN DOKTORAL", 192, 268);
    g.fillText("TEBAL · PENELITIAN", 192, 306);
  });

const announceTex = () =>
  ctex("hok-announce", 512, 640, (g) => {
    g.fillStyle = "#31456b"; g.fillRect(0, 0, 512, 640);
    g.strokeStyle = "#f2c94c"; g.lineWidth = 6; g.strokeRect(12, 12, 488, 616);
    g.fillStyle = "#fff"; g.textAlign = "center";
    g.font = `900 40px ${FONT}`;
    g.fillText("PENGUMUMAN", 256, 76);
    g.fillText("RESMI", 256, 124);
    g.fillStyle = "#f2c94c"; g.fillRect(76, 148, 360, 4);
    g.fillStyle = "#cfe0f2"; g.font = `700 25px ${FONT}`;
    g.fillText("Dua dokumen ini BERBEDA:", 256, 208);
    g.fillStyle = "#c9a44c"; rr(g, 56, 248, 400, 74, 12); g.fill();
    g.fillStyle = "#22303f"; g.font = `900 30px ${FONT}`;
    g.fillText("DIPLOMA KHUSUS", 256, 294);
    g.fillStyle = "#fff"; g.font = `900 34px ${FONT}`;
    g.fillText("≠", 256, 362);
    g.fillStyle = "#7b8a99"; rr(g, 56, 392, 400, 74, 12); g.fill();
    g.fillStyle = "#fff"; g.font = `900 30px ${FONT}`;
    g.fillText("GELAR SARJANA", 256, 438);
    g.fillStyle = "#cfe0f2"; g.font = `600 22px ${FONT}`;
    g.fillText("Diploma khusus bukan", 256, 528);
    g.fillText("gelar sarjana.", 256, 560);
  });

/* ---------- DOKUMEN IJAZAH di atas meja (INTI) ---------- */
export const DocumentProp: React.FC<{
  p: V3; ry?: number; scale?: number; stamps: number;
}> = ({ p, ry = 0, scale = 1, stamps }) => (
  <group position={p} rotation={[0, ry, 0]} scale={scale}>
    <B p={[0, 0.012, 0]} s={[0.64, 0.024, 0.8]} c="#e8e0c8" />
    <DynTex w={512} h={640} size={[0.62, 0.78]} pos={[0, 0.027, 0]} rot={[-Math.PI / 2, 0, 0]}
      draw={(g, W, H) => drawDocH(g, W, H, { stamps, hiStamp: stamps - 1 })} />
  </group>
);

/* ---------- PROP STEMPEL ---------- */
export const StampProp: React.FC<{ p: V3; press: number }> = ({ p, press }) => {
  const y = 0.34 + (0.045 - 0.34) * press;
  return (
    <group position={[p[0], p[1] + y, p[2]]}>
      <Cyl p={[0, 0.16, 0]} a={[0.028, 0.034, 0.22]} c="#7a4a26" />
      <mesh position={[0, 0.30, 0]} castShadow>
        <sphereGeometry args={[0.052, 14, 12]} />
        <meshStandardMaterial color="#8a5a30" roughness={0.6} />
      </mesh>
      <B p={[0, 0.028, 0]} s={[0.16, 0.05, 0.11]} c="#5d3a1e" />
      <B p={[0, 0.004, 0]} s={[0.15, 0.012, 0.10]} c="#2b2b33" />
    </group>
  );
};

/* ---------- SET KANTOR PENDAFTARAN ---------- */
export const OfficeSet: React.FC<{ p: V3; done: number; year: number }> = ({ p, done, year }) => (
  <group position={p}>
    <Room p={[0, 0, 0]} floor="#a0855c" />
    {/* papan nama + plakat Gen di TENGAH */}
    <group position={[0, 3.30, -5.24]}>
      <B p={[0, 0, -0.03]} s={[3.4, 0.98, 0.06]} c="#1d3a5c" />
      <mesh position={[0, 0, 0.005]}>
        <planeGeometry args={[3.3, 0.93]} />
        <meshBasicMaterial map={officeSignTex()} toneMapped={false} />
      </mesh>
      <group position={[0, 0.02, 0.05]}><GenPlaque size={0.60} /></group>
    </group>
    {/* loket depan */}
    <group position={[0, 0, -0.4]}>
      <B p={[0, 0.55, 0]} s={[5.6, 1.1, 0.7]} tex={woodTexH("counter")} />
      <B p={[0, 1.13, 0]} s={[5.9, 0.07, 0.95]} tex={woodTexH("ctop", "#7d5a36")} />
    </group>
    {/* panggung + meja utama + tangga (meja digeser maju agar petugas
        punya ruang berdiri DI BELAKANG meja) */}
    <group position={[0, 0, -3.9]}>
      <B p={[0, 0.18, 0]} s={[6.4, 0.36, 2.6]} tex={woodTexH("stage", "#7d6242")} />
      <B p={[0, 0.75, -0.2]} s={[4.6, 0.78, 0.9]} tex={woodTexH("desk")} />
      <B p={[0, 1.17, -0.2]} s={[4.9, 0.06, 1.1]} tex={woodTexH("dtop", "#7d5a36")} />
      <B p={[0, 0.06, 1.62]} s={[1.7, 0.12, 0.42]} c="#8a6c46" />
      <B p={[0, 0.18, 1.42]} s={[1.7, 0.12, 0.42]} c="#8a6c46" />
      <B p={[0, 0.30, 1.22]} s={[1.7, 0.12, 0.42]} c="#8a6c46" />
    </group>
    {/* papan jenjang (tahun diegetik) — menempel di dinding belakang,
        di atas meja utama agar terbaca dalam bidikan meja */}
    <group position={[-0.35, 1.95, -5.24]}>
      <B p={[0, 0, -0.03]} s={[1.06, 1.61, 0.05]} c="#3a2c1c" />
      <DynTex w={512} h={800} size={[1.0, 1.55]} pos={[0, 0, 0.005]}
        draw={(g, W, H) => drawSteps(g, W, H, done)} />
    </group>
    {/* kalender dinding kiri */}
    <group position={[-2.6, 2.15, -5.24]}>
      <B p={[0, 0, -0.03]} s={[0.78, 1.0, 0.05]} c="#8a94a2" />
      <DynTex w={512} h={640} size={[0.72, 0.94]} pos={[0, 0, 0.005]}
        draw={(g, W, H) => drawCalendar(g, W, H, year)} />
    </group>
    {/* properti */}
    <B p={[-1.9, 1.22, -0.45]} s={[0.34, 0.09, 0.44]} c="#f0ead6" />
    <B p={[-1.85, 1.30, -0.42]} s={[0.3, 0.07, 0.4]} c="#e6dfca" />
    <B p={[2.0, 1.20, -0.4]} s={[0.2, 0.05, 0.15]} c="#31456b" />
    <B p={[2.0, 1.20, -0.15]} s={[0.2, 0.05, 0.15]} c="#7a2e2e" />
    <group position={[3.1, 0, -4.4]}>
      <Cyl p={[0, 0.75, 0]} a={[0.03, 0.03, 0.75]} c="#3a3f4a" />
      <mesh position={[0.12, 1.52, 0]} rotation={[0, 0, -0.5]}>
        <coneGeometry args={[0.14, 0.2, 14, 1, true]} />
        <meshStandardMaterial color="#2e6b4f" roughness={0.5} side={THREE.DoubleSide} />
      </mesh>
    </group>
    {[-3.4, -2.5].map((x) => (
      <group key={x} position={[x, 0, 1.6]}>
        <B p={[0, 0.46, 0]} s={[0.55, 0.06, 0.5]} c="#5d7a8a" />
        <B p={[0, 0.23, 0]} s={[0.5, 0.46, 0.08]} c="#4c6575" />
        <B p={[0, 0.72, -0.24]} s={[0.55, 0.55, 0.06]} c="#5d7a8a" />
      </group>
    ))}
    <group position={[4.6, 0, 0.8]}>
      <Cyl p={[0, 0.22, 0]} a={[0.24, 0.19, 0.44]} c="#a8643c" />
      <mesh position={[0, 0.85, 0]} castShadow>
        <icosahedronGeometry args={[0.42, 1]} />
        <meshStandardMaterial color="#3f7a3a" roughness={0.9} flatShading />
      </mesh>
    </group>
    <B p={[-4.8, 0.5, -2.0]} s={[0.8, 1.0, 0.5]} c="#707a68" />
    <B p={[-4.8, 1.05, -2.0]} s={[0.7, 0.1, 0.42]} c="#5f6957" />
  </group>
);

/* ---------- SET RUANG SIDANG ---------- */
export const CourtSet: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Room p={[0, 0, 0]} floor="#8a6c46" />
    <B p={[0, 2.6, -5.2]} s={[4.4, 2.2, 0.1]} tex={woodTexH("panel")} />
    <group position={[0, 3.15, -5.12]}><GenPlaque size={0.55} /></group>
    {/* meja hakim + kursi hakim */}
    <B p={[0, 0.85, -3.6]} s={[4.8, 1.7, 0.9]} tex={woodTexH("bench")} />
    <B p={[0, 1.74, -3.6]} s={[5.1, 0.08, 1.15]} tex={woodTexH("btop", "#7d5a36")} />
    <B p={[0.2, 0.35, -4.35]} s={[0.7, 0.7, 0.6]} c="#4a3520" />
    {/* meja para pihak + bangku duduk */}
    <B p={[-1.9, 0.5, 0.6]} s={[1.9, 1.0, 0.8]} tex={woodTexH("side")} />
    <B p={[1.9, 0.5, 0.6]} s={[1.9, 1.0, 0.8]} tex={woodTexH("side")} />
    <B p={[-1.9, 0.22, 1.5]} s={[0.6, 0.45, 0.5]} c="#5d4020" />
    <B p={[1.9, 0.22, 1.5]} s={[0.6, 0.45, 0.5]} c="#5d4020" />
    {/* bangku penonton */}
    {[2.6, 3.6].map((z) => (
      <group key={z}>
        <B p={[0, 0.45, z]} s={[5.4, 0.08, 0.5]} tex={woodTexH("pew", "#7d5a36")} />
        <B p={[0, 0.85, z + 0.3]} s={[5.4, 0.7, 0.07]} tex={woodTexH("pew", "#7d5a36")} />
        {[-2.4, 0, 2.4].map((x) => (
          <B key={x} p={[x, 0.22, z]} s={[0.09, 0.45, 0.4]} c="#5d4020" />
        ))}
      </group>
    ))}
    <B p={[-4.6, 0.6, -3.4]} s={[0.7, 1.2, 0.5]} c="#707a68" />
  </group>
);

export const Gavel: React.FC<{ p: V3; knock: number }> = ({ p, knock }) => (
  <group position={p} rotation={[0, 0.4, 0]}>
    <group rotation={[0, 0, -0.25 - knock * 0.55]} position={[0, 0.05, 0]}>
      <Cyl p={[0.14, 0.05, 0]} a={[0.016, 0.016, 0.3]} c="#7a4a26" r={[0, 0, Math.PI / 2.4]} />
      <Cyl p={[0.27, 0.13, 0]} a={[0.045, 0.045, 0.11]} c="#5d3a1e" r={[0, 0, Math.PI / 2]} />
    </group>
    <Cyl p={[0.05, 0.012, 0]} a={[0.09, 0.1, 0.025]} c="#4a2f18" />
  </group>
);

/* ---------- MAP BERDIRI (sampul berengsel, tekstur statis) ---------- */
export const FolderProp: React.FC<{
  p: V3; ry?: number; scale?: number;
  label: string; sub: string; color: string; ditolak?: boolean;
  openK: number; filled?: boolean;
}> = ({ p, ry = 0, scale = 1, label, sub, color, ditolak, openK, filled }) => (
  <group position={p} rotation={[0, ry, 0]} scale={scale}>
    {/* halaman dalam */}
    <mesh position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[0.4, 0.52]} />
      <meshStandardMaterial map={folderInsideTex(!!filled)} roughness={0.9} />
    </mesh>
    <B p={[0, 0.004, 0]} s={[0.42, 0.008, 0.54]} c="#d8cfb2" />
    {/* sampul berengsel di tepi kiri */}
    <group position={[-0.2, 0.016, 0]} rotation={[0, 0, -openK * 2.55]}>
      <group position={[0.2, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.4, 0.018, 0.52]} />
          <meshStandardMaterial map={folderCoverTex(label, sub, color, ditolak)} roughness={0.85} />
        </mesh>
      </group>
    </group>
  </group>
);

/* ---------- SET RUANG PETA ---------- */
export const MapRoomSet: React.FC<{ p: V3; lit: [number, number, number]; pulse: number }> = ({ p, lit, pulse }) => (
  <group position={p}>
    <Room p={[0, 0, 0]} floor="#7d6242" />
    <group position={[0, 2.35, -5.2]}>
      <B p={[0, 0, -0.05]} s={[6.6, 3.5, 0.09]} tex={woodTexH("mapframe")} />
      <DynTex w={1024} h={640} size={[6.3, 3.2]} pos={[0, 0, 0.005]}
        draw={(g, W, H) => drawWorldMap(g, W, H, lit, pulse)} />
      {/* v2: TANPA plakat Gen di segmen peta/asing (perintah Falken).
          Bendera kecil di titik tiap negara, muncul mengikuti lit. */}
      <FlagProp p={[-0.10, 1.10, 0.14]} kind="DE" t={pulse} poleH={0.44} fw={0.48} fh={0.29} appear={lit[0]} />
      <FlagProp p={[-2.30, 0.85, 0.14]} kind="US" t={pulse + 0.7} poleH={0.44} fw={0.48} fh={0.29} appear={lit[1]} />
      <FlagProp p={[1.61, 0.08, 0.14]} kind="PH" t={pulse + 1.4} poleH={0.44} fw={0.48} fh={0.29} appear={lit[2]} />
    </group>
    <B p={[-3.6, 0.45, -2.6]} s={[0.8, 0.9, 0.6]} c="#707a68" />
    <group position={[3.8, 0, -2.2]}>
      <Cyl p={[0, 0.22, 0]} a={[0.24, 0.19, 0.44]} c="#a8643c" />
      <mesh position={[0, 0.85, 0]} castShadow>
        <icosahedronGeometry args={[0.42, 1]} />
        <meshStandardMaterial color="#3f7a3a" roughness={0.9} flatShading />
      </mesh>
    </group>
  </group>
);

/* ---------- SET VIGNETTE JERMAN ---------- */
export const GermanySet: React.FC<{ p: V3; signed: number; tapes: number; frameK: number; t?: number }> = ({ p, signed, tapes, frameK, t = 0 }) => (
  <group position={p}>
    <Room p={[0, 0, 0]} floor="#8a7350" />
    <B p={[0, 0.52, -1.2]} s={[3.6, 1.04, 1.1]} tex={woodTexH("gdesk")} />
    <B p={[0, 1.07, -1.2]} s={[3.9, 0.06, 1.3]} tex={woodTexH("gdtop", "#7d5a36")} />
    {/* bendera Jerman kecil di atas meja (v2) */}
    <FlagProp p={[1.52, 1.10, -1.58]} kind="DE" t={t} poleH={0.52} fw={0.46} fh={0.30} desk />
    {/* surat pengunduran diri */}
    <group position={[-0.5, 1.115, -1.1]} rotation={[0, 0.15, 0]}>
      <B p={[0, 0.008, 0]} s={[0.42, 0.016, 0.54]} c="#f4efe0" />
      <DynTex w={512} h={640} size={[0.4, 0.52]} pos={[0, 0.018, 0]} rot={[-Math.PI / 2, 0, 0]}
        draw={(g, W, H) => drawLetter(g, W, H, signed)} />
    </group>
    {/* buku disertasi + selotip merah */}
    <group position={[0.85, 1.10, -1.35]} rotation={[0, -0.3, 0]}>
      <B p={[0, 0.05, 0]} s={[0.34, 0.1, 0.44]} c="#5d2e2e" />
      <mesh position={[0, 0.104, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.32, 0.42]} />
        <meshStandardMaterial map={bookTex()} roughness={0.85} />
      </mesh>
      {[0, 1, 2].map((i) =>
        tapes > i ? (
          <B key={i} p={[-0.1 + i * 0.1, 0.115, -0.12 + i * 0.11]} s={[0.09, 0.012, 0.05]} c="#d42a20" />
        ) : null,
      )}
    </group>
    {/* bingkai gelar — sampul ditarik keluar (frameK) */}
    <group position={[2.6, 2.3, -5.2]}>
      <B p={[0, 0, 0]} s={[0.95, 1.25, 0.07]} tex={woodTexH("frame", "#8a6a42")} />
      <B p={[0, 0, 0.02]} s={[0.8, 1.1, 0.02]} c="#2c2c33" />
      <group position={[0, -frameK * 1.5, 0.06 + frameK * 0.25]} rotation={[frameK * 0.5, 0, frameK * 0.12]}>
        <mesh>
          <planeGeometry args={[0.72, 0.96]} />
          <meshStandardMaterial map={degreeTex()} roughness={0.85} />
        </mesh>
      </group>
    </group>
    {/* ambang pintu terbuka */}
    <group position={[4.9, 0, -3.4]} rotation={[0, -0.5, 0]}>
      <B p={[-0.55, 1.25, 0]} s={[0.12, 2.5, 0.14]} tex={woodTexH("door")} />
      <B p={[0.55, 1.25, 0]} s={[0.12, 2.5, 0.14]} tex={woodTexH("door")} />
      <B p={[0, 2.56, 0]} s={[1.22, 0.14, 0.14]} tex={woodTexH("door")} />
      <B p={[0, 1.25, -0.09]} s={[1.0, 2.5, 0.03]} c="#20242c" />
    </group>
    <B p={[-2.8, 0.5, -3.8]} s={[0.8, 1.0, 0.5]} c="#707a68" />
    <B p={[-3.9, 1.3, -5.0]} s={[1.1, 0.08, 0.35]} tex={woodTexH("shelf", "#7d5a36")} />
    <B p={[-3.9, 1.38, -5.0]} s={[0.9, 0.14, 0.28]} c="#4a5d7a" />
  </group>
);

/* ---------- SET VIGNETTE AMERIKA ---------- */
export const AmericaSet: React.FC<{ p: V3; erased: number; doorK: number; t?: number }> = ({ p, erased, doorK, t = 0 }) => (
  <group position={p}>
    <Room p={[0, 0, 0]} floor="#7d6242" />
    {/* bendera Amerika (v2): kecil di atas kiri papan riwayat untuk
        bidikan S25 + berdiri di samping pintu untuk bidikan S26 */}
    <FlagProp p={[-2.35, 1.45, -4.72]} kind="US" t={t} poleH={2.1} fw={0.56} fh={0.37} />
    <FlagProp p={[3.55, 0, -3.35]} kind="US" t={t + 0.9} poleH={2.3} fw={0.8} fh={0.53} />
    <group position={[-1.5, 0, -4.6]} rotation={[0, 0.15, 0]}>
      <B p={[0, 1.45, -0.05]} s={[2.5, 2.9, 0.09]} tex={woodTexH("cvframe")} />
      <DynTex w={512} h={600} size={[2.36, 2.76]} pos={[0, 1.45, 0.005]}
        draw={(g, W, H) => drawCV(g, W, H, erased)} />
      <B p={[-1.0, 0.35, 0.15]} s={[0.08, 0.75, 0.08]} c="#3a2c1c" />
      <B p={[1.0, 0.35, 0.15]} s={[0.08, 0.75, 0.08]} c="#3a2c1c" />
    </group>
    {/* mikrofon berdiri */}
    <group position={[1.8, 0, -1.6]}>
      <Cyl p={[0, 0.75, 0]} a={[0.02, 0.02, 1.5]} c="#2c2c33" />
      <Cyl p={[0, 0.02, 0]} a={[0.16, 0.19, 0.04]} c="#2c2c33" />
      <group position={[0, 1.56, 0]} rotation={[0.5, 0, 0]}>
        <Cyl p={[0, 0, 0]} a={[0.045, 0.05, 0.17]} c="#3a3f4a" />
        <mesh position={[0, 0.02, 0]}>
          <sphereGeometry args={[0.055, 12, 10]} />
          <meshStandardMaterial color="#22242a" roughness={0.9} />
        </mesh>
      </group>
    </group>
    {/* pintu (doorK: 0 terbuka → 1 tertutup) */}
    <group position={[4.6, 0, -2.6]} rotation={[0, -0.4, 0]}>
      <B p={[-0.58, 1.25, 0]} s={[0.12, 2.5, 0.14]} tex={woodTexH("door2")} />
      <B p={[0.58, 1.25, 0]} s={[0.12, 2.5, 0.14]} tex={woodTexH("door2")} />
      <B p={[0, 2.56, 0]} s={[1.28, 0.14, 0.14]} tex={woodTexH("door2")} />
      <B p={[0, 1.25, -0.32]} s={[1.05, 2.5, 0.03]} c="#20242c" />
      <group position={[-0.5, 0, 0]} rotation={[0, -(1 - doorK) * 1.85, 0]}>
        <group position={[0.5, 0, 0]}>
          <B p={[0, 1.25, 0]} s={[1.0, 2.42, 0.06]} tex={woodTexH("panel2")} />
          <mesh position={[0.38, 1.25, 0.06]}>
            <sphereGeometry args={[0.045, 10, 8]} />
            <meshStandardMaterial color="#c9a44c" metalness={0.6} roughness={0.35} />
          </mesh>
        </group>
      </group>
    </group>
    <B p={[-4.4, 0.45, -1.4]} s={[0.8, 0.9, 0.6]} c="#707a68" />
    <group position={[3.4, 0, 1.2]}>
      <Cyl p={[0, 0.22, 0]} a={[0.24, 0.19, 0.44]} c="#a8643c" />
      <mesh position={[0, 0.85, 0]} castShadow>
        <icosahedronGeometry args={[0.42, 1]} />
        <meshStandardMaterial color="#3f7a3a" roughness={0.9} flatShading />
      </mesh>
    </group>
  </group>
);

/* ---------- SET VIGNETTE FILIPINA ---------- */
export const PhilippinesSet: React.FC<{ p: V3; t?: number }> = ({ p, t = 0 }) => (
  <group position={p}>
    <Room p={[0, 0, 0]} floor="#93a06b" />
    {/* bendera Filipina di depan gerbang kampus, kiri lulusan (v2) */}
    <FlagProp p={[-1.05, 0, -4.35]} kind="PH" t={t} poleH={2.3} fw={0.85} fh={0.56} />
    <group position={[0, 0, -4.4]}>
      {[-2.3, 2.3].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <B p={[0, 1.5, 0]} s={[0.55, 3.0, 0.55]} c="#b8ab90" />
          <B p={[0, 3.12, 0]} s={[0.75, 0.24, 0.7]} c="#8a7a5c" />
          <B p={[0, 0.1, 0]} s={[0.7, 0.2, 0.7]} c="#8a7a5c" />
        </group>
      ))}
      <B p={[0, 3.35, 0]} s={[5.4, 0.42, 0.6]} c="#a3936f" />
      <mesh position={[0, 3.35, 0.33]}>
        <circleGeometry args={[0.19, 24]} />
        <meshStandardMaterial color="#c9a44c" metalness={0.5} roughness={0.4} />
      </mesh>
    </group>
    {/* papan pengumuman (v2: plakat Gen DIHAPUS dari segmen asing) */}
    <group position={[3.6, 0, -3.2]} rotation={[0, -0.3, 0]}>
      <B p={[0, 1.35, -0.04]} s={[1.05, 1.5, 0.07]} c="#22303f" />
      <mesh position={[0, 1.35, 0]}>
        <planeGeometry args={[0.98, 1.42]} />
        <meshStandardMaterial map={announceTex()} roughness={0.85} />
      </mesh>
      <B p={[-0.35, 0.3, 0.05]} s={[0.06, 0.62, 0.06]} c="#3a2c1c" />
      <B p={[0.35, 0.3, 0.05]} s={[0.06, 0.62, 0.06]} c="#3a2c1c" />
    </group>
    {/* meja dudukan dua map */}
    <B p={[0, 0.42, -0.9]} s={[2.2, 0.84, 0.8]} tex={woodTexH("stand")} />
    <B p={[0, 0.87, -0.9]} s={[2.4, 0.06, 0.95]} tex={woodTexH("standtop", "#7d5a36")} />
    {[-4.2, 4.4].map((x) => (
      <mesh key={x} position={[x, 0.35, -1.8]} castShadow>
        <icosahedronGeometry args={[0.55, 1]} />
        <meshStandardMaterial color="#4a7a3f" roughness={0.95} flatShading />
      </mesh>
    ))}
    <B p={[-3.8, 0.4, 1.4]} s={[0.7, 0.8, 0.55]} c="#707a68" />
  </group>
);
