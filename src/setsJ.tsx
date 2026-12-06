import React from "react";
import * as THREE from "three";
import { ctex, clamp01, seg, type V3 } from "./rig";
import { DynTex, genLogoTexture } from "./screens2";
import { GenPlaque } from "./setsH";

// ============================================================
// SET HOKAGE IJAZAH BAGIAN 1 v2 — PERJALANAN NAIK JENJANG
// (revisi Falken 6 Des 2026 08:44): halaman gedung → koridor →
// KANTOR WALIKOTA → KANTOR GUBERNUR → PENDAFTARAN HOKAGE →
// KANTOR HOKAGE. Tiap kantor beda zaman & perabot; papan tahun
// pembantu beranimasi di dalam dunia; SEMUA teks papan diukur
// dengan fitFont agar TIDAK PERNAH meluber keluar papan.
// Plakat Gen DIPERKECIL (0,42 halaman / 0,36 pendaftaran).
// Tanpa nama orang/kota/universitas/partai nyata.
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

/* ---------- PENGUKUR TEKS: font dikecilkan sampai MUAT ---------- */
export const fitFont = (
  g: CanvasRenderingContext2D, text: string, maxW: number, base: number, weight = 900,
): number => {
  let s = base;
  g.font = `${weight} ${s}px ${FONT}`;
  while (g.measureText(text).width > maxW && s > 12) {
    s -= 2;
    g.font = `${weight} ${s}px ${FONT}`;
  }
  return s;
};

const woodTexJ = (key: string, base = "#6d4c2f") =>
  ctex(`hokj-wood-${key}`, 256, 256, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 26; i++) {
      g.strokeStyle = `rgba(40,24,10,${0.10 + (i % 4) * 0.04})`;
      g.lineWidth = 1 + (i % 3);
      const y = (i * 37) % 256;
      g.beginPath(); g.moveTo(0, y);
      g.bezierCurveTo(80, y + 5, 170, y - 5, 256, y + 3); g.stroke();
    }
  });
const wallTexJ = (key: string, base = "#e8e0cc") =>
  ctex(`hokj-wall-${key}`, 256, 256, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < 700; i++) {
      g.fillStyle = `rgba(120,100,70,${rnd() * 0.06})`;
      g.fillRect(rnd() * 256, rnd() * 256, 3, 3);
    }
  });

/* ---------- PAPAN NAMA TERBELAH (teks kiri/kanan, plakat di tengah) ---------- */
const splitBoardTex = (key: string, left: string, right: string, bg = "#274b73") =>
  ctex(`hokj-split-${key}`, 1400, 300, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, 1400, 300);
    g.strokeStyle = "#f2c94c"; g.lineWidth = 9; g.strokeRect(13, 13, 1374, 274);
    g.fillStyle = "#ffffff"; g.textBaseline = "middle";
    // zona teks: kiri 40..600, kanan 800..1360 (tengah 600..800 untuk plakat)
    const sl = fitFont(g, left, 545, 118);
    g.font = `900 ${sl}px ${FONT}`; g.textAlign = "right";
    g.fillText(left, 600, 152);
    const sr = fitFont(g, right, 545, 118);
    g.font = `900 ${sr}px ${FONT}`; g.textAlign = "left";
    g.fillText(right, 800, 152);
    g.textBaseline = "alphabetic";
  });

/* ---------- PAPAN NAMA SATU BARIS (diukur) ---------- */
const lineBoardTex = (key: string, text: string, bg = "#31456b") =>
  ctex(`hokj-line-${key}`, 1024, 256, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, 1024, 256);
    g.strokeStyle = "#f2c94c"; g.lineWidth = 8; g.strokeRect(12, 12, 1000, 232);
    g.fillStyle = "#ffffff"; g.textBaseline = "middle"; g.textAlign = "center";
    const s = fitFont(g, text, 920, 118);
    g.font = `900 ${s}px ${FONT}`;
    g.fillText(text, 512, 130);
    g.textBaseline = "alphabetic";
  });

const noticeTex = () =>
  ctex("hokj-notice", 768, 960, (g) => {
    g.fillStyle = "#f7f2df"; g.fillRect(0, 0, 768, 960);
    g.strokeStyle = "#8a7a4d"; g.lineWidth = 5; g.strokeRect(14, 14, 740, 932);
    g.fillStyle = "#26314B"; g.textAlign = "center";
    const st = fitFont(g, "PENGUMUMAN", 640, 74);
    g.font = `900 ${st}px ${FONT}`;
    g.fillText("PENGUMUMAN", 384, 108);
    g.fillRect(120, 140, 528, 4);
    g.textAlign = "left"; g.fillStyle = "#4a4436";
    const lines = [
      "Pelayanan pendaftaran calon",
      "setiap hari kerja.",
      "Bawa berkas persyaratan",
      "yang lengkap dan sah.",
      "Periksa kembali dokumen",
      "sebelum diserahkan.",
      "Antri dengan tertib,",
      "petugas siap membantu.",
    ];
    lines.forEach((ln, i) => {
      const s = fitFont(g, ln, 600, 44, 700);
      g.font = `700 ${s}px ${FONT}`;
      g.fillText(ln, 84, 248 + i * 84);
    });
  });

const flagTex = () =>
  ctex("hokj-flag", 256, 170, (g) => {
    g.fillStyle = "#d43a2e"; g.fillRect(0, 0, 256, 85);
    g.fillStyle = "#f5f2ea"; g.fillRect(0, 85, 256, 85);
  });

const pictureTex = () =>
  ctex("hokj-picture", 512, 384, (g) => {
    const grd = g.createLinearGradient(0, 0, 0, 384);
    grd.addColorStop(0, "#a9cbe9"); grd.addColorStop(0.6, "#dcecf7"); grd.addColorStop(1, "#7a9a5f");
    g.fillStyle = grd; g.fillRect(0, 0, 512, 384);
    g.fillStyle = "#5f7a4a";
    g.beginPath(); g.moveTo(0, 300); g.lineTo(150, 190); g.lineTo(300, 300); g.closePath(); g.fill();
    g.fillStyle = "#6d8a58";
    g.beginPath(); g.moveTo(180, 310); g.lineTo(340, 180); g.lineTo(512, 310); g.closePath(); g.fill();
    g.fillStyle = "#f2c94c"; g.beginPath(); g.arc(420, 80, 34, 0, Math.PI * 2); g.fill();
  });

/* ---------- KALENDER (tahun bisa pecahan saat berganti) ---------- */
export const drawCalendarJ = (g: CanvasRenderingContext2D, W: number, H: number, year: number) => {
  const u = W / 512;
  g.fillStyle = "#fdfcf6"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#b03a2e"; g.fillRect(0, 0, W, 92 * u);
  g.fillStyle = "#fff"; g.textAlign = "center";
  g.font = `900 ${40 * u}px ${FONT}`;
  g.fillText("KALENDER", W / 2, 60 * u);
  g.fillStyle = "#26314B";
  const frac = year - Math.floor(year);
  g.font = `900 ${150 * u}px ${FONT}`;
  if (frac > 0.03 && frac < 0.97) {
    // dua angka bergeser vertikal (halaman sedang berganti)
    g.save(); g.beginPath(); g.rect(0, 120 * u, W, 240 * u); g.clip();
    g.globalAlpha = 1 - frac;
    g.fillText(String(Math.floor(year)), W / 2, (300 - frac * 190) * u);
    g.globalAlpha = frac;
    g.fillText(String(Math.floor(year) + 1), W / 2, (490 - frac * 190) * u);
    g.restore(); g.globalAlpha = 1;
  } else {
    g.fillText(String(Math.round(year)), W / 2, 300 * u);
  }
  g.fillStyle = "#c3cdd8";
  const rr2 = (x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); (g as any).roundRect(x, y, w, h, r); g.fill(); };
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 7; c++) rr2((52 + c * 62) * u, (360 + r * 52) * u, 44 * u, 34 * u, 6 * u);
  g.strokeStyle = "#8a94a2"; g.lineWidth = 3 * u; g.strokeRect(8 * u, 8 * u, W - 16 * u, H - 16 * u);
};

export const CalendarProp: React.FC<{ p: V3; year: number; s?: number }> = ({ p, year, s = 1 }) => (
  <group position={p} scale={s}>
    <B p={[0, 0, -0.03]} s={[0.78, 1.0, 0.05]} c="#8a94a2" />
    <DynTex w={512} h={640} size={[0.72, 0.94]} pos={[0, 0, 0.005]}
      draw={(g, W, H) => drawCalendarJ(g, W, H, year)} />
  </group>
);

/* ---------- PAPAN TAHUN PEMBANTU (beranimasi per tahap) ---------- */
export type YearStage = { text: string; at: number };
export const YearBoard: React.FC<{
  p: V3; size?: [number, number]; label: string; stages: YearStage[]; frame: number;
}> = ({ p, size = [2.3, 1.15], label, stages, frame }) => {
  let cur = stages[0], prev: YearStage | null = null;
  for (let i = 0; i < stages.length; i++) {
    if (frame >= stages[i].at) { prev = i > 0 ? stages[i - 1] : null; cur = stages[i]; }
  }
  const DUR = 26;
  const k = cur.at === 0 ? 1 : seg(frame, cur.at, cur.at + DUR);
  const flipEnd = cur.at + DUR;
  const glow = cur.at > 0 ? seg(frame, flipEnd, flipEnd + 6) * (1 - seg(frame, flipEnd + 6, flipEnd + 44)) : 0;
  const pop = cur.at > 0 ? 1 + 0.035 * Math.sin(Math.PI * seg(frame, flipEnd - 4, flipEnd + 26)) : 1;
  return (
    <group position={p} scale={pop}>
      <B p={[0, 0, -0.04]} s={[size[0] + 0.1, size[1] + 0.1, 0.06]} c="#3a2c1c" />
      <DynTex w={1024} h={512} size={size} pos={[0, 0, 0.005]}
        draw={(g, W, H) => {
          g.fillStyle = "#22303f"; g.fillRect(0, 0, W, H);
          g.strokeStyle = glow > 0.05 ? "#ffe9a8" : "#c9a44c";
          g.lineWidth = 6 + glow * 12; g.strokeRect(14, 14, W - 28, H - 28);
          g.fillStyle = "#c9a44c"; g.textAlign = "center";
          const sl = fitFont(g, label, W - 160, 54, 700);
          g.font = `700 ${sl}px ${FONT}`;
          g.fillText(label, W / 2, 96);
          g.fillRect(W * 0.3, 122, W * 0.4, 3);
          const drawBig = (txt: string, alpha: number, yOff: number) => {
            if (!txt) return;
            g.save();
            g.globalAlpha = clamp01(alpha);
            const sb = fitFont(g, txt, W - 140, 215);
            g.font = `900 ${sb}px ${FONT}`;
            g.fillStyle = "#f2e7c8";
            g.fillText(txt, W / 2, 330 + yOff);
            g.restore();
          };
          if (k >= 1) drawBig(cur.text, 1, 0);
          else {
            drawBig(prev ? prev.text : "", 1 - k, -k * 90);
            drawBig(cur.text, k, (1 - k) * 90);
          }
        }} />
    </group>
  );
};

/* ---------- PINTU (kusen + daun berengsel) ---------- */
export const DoorUnit: React.FC<{
  p: V3; ry?: number; openK: number; w?: number; h?: number; color?: string;
}> = ({ p, ry = 0, openK, w = 1.8, h = 2.9, color = "#7d5a36" }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <B p={[-w / 2 - 0.06, h / 2, 0]} s={[0.12, h, 0.16]} tex={woodTexJ("doorf")} />
    <B p={[w / 2 + 0.06, h / 2, 0]} s={[0.12, h, 0.16]} tex={woodTexJ("doorf")} />
    <B p={[0, h + 0.06, 0]} s={[w + 0.24, 0.12, 0.16]} tex={woodTexJ("doorf")} />
    <group position={[-w / 2, 0, 0]} rotation={[0, -openK * 1.85, 0]}>
      <group position={[w / 2, 0, 0]}>
        <B p={[0, h / 2 - 0.04, 0]} s={[w - 0.04, h - 0.08, 0.055]} tex={woodTexJ("doorp", color)} />
        <B p={[0, h * 0.62, 0]} s={[w * 0.62, h * 0.5, 0.02]} c="#5d4020" />
        <mesh position={[w / 2 - 0.14, 1.35, 0.055]}>
          <sphereGeometry args={[0.042, 10, 8]} />
          <meshStandardMaterial color="#c9a44c" metalness={0.6} roughness={0.35} />
        </mesh>
      </group>
    </group>
  </group>
);

/* ---------- BENDERA MERAH-PUTIH (tiang / meja) ---------- */
export const FlagId: React.FC<{ p: V3; frame: number; h?: number; s?: number }> = ({ p, frame, h = 5.6, s = 1 }) => (
  <group position={p} scale={s}>
    <Cyl p={[0, h / 2, 0]} a={[0.035, 0.045, h]} c="#8a8f99" />
    <mesh position={[0, h + 0.09, 0]}>
      <sphereGeometry args={[0.075, 10, 8]} />
      <meshStandardMaterial color="#c9a44c" metalness={0.6} roughness={0.35} />
    </mesh>
    <group position={[0.02, h - 0.55, 0]} rotation={[Math.sin(frame * 0.06) * 0.05, Math.sin(frame * 0.045) * 0.13, Math.sin(frame * 0.05 + 1) * 0.03]}>
      <mesh position={[0.78, 0, 0]} castShadow>
        <planeGeometry args={[1.55, 1.02]} />
        <meshStandardMaterial map={flagTex()} side={THREE.DoubleSide} roughness={0.9} />
      </mesh>
    </group>
  </group>
);
export const DeskFlag: React.FC<{ p: V3; frame: number }> = ({ p, frame }) => (
  <group position={p}>
    <Cyl p={[0, 0.02, 0]} a={[0.07, 0.09, 0.035]} c="#3a2c1c" />
    <Cyl p={[0, 0.3, 0]} a={[0.012, 0.012, 0.56]} c="#8a8f99" />
    <group position={[0.01, 0.52, 0]} rotation={[0, Math.sin(frame * 0.05) * 0.1, 0]}>
      <mesh position={[0.17, 0, 0]}>
        <planeGeometry args={[0.34, 0.22]} />
        <meshStandardMaterial map={flagTex()} side={THREE.DoubleSide} roughness={0.9} />
      </mesh>
    </group>
  </group>
);

/* ---------- KIPAS ANGIN BERDIRI (era walikota) ---------- */
export const FanUnit: React.FC<{ p: V3; ry?: number; frame: number }> = ({ p, ry = 0, frame }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Cyl p={[0, 0.03, 0]} a={[0.26, 0.3, 0.06]} c="#4a4f58" />
    <Cyl p={[0, 0.75, 0]} a={[0.03, 0.03, 1.45]} c="#5a6068" />
    <group position={[0, 1.52, 0]} rotation={[0, Math.sin(frame * 0.02) * 0.55, 0]}>
      <B p={[0, 0, -0.07]} s={[0.16, 0.2, 0.12]} c="#4a4f58" />
      <group position={[0, 0, 0.03]} rotation={[0, 0, frame * 0.85]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[Math.cos(i * 2.094) * 0.13, Math.sin(i * 2.094) * 0.13, 0]} rotation={[0, 0, i * 2.094 + 0.7]} castShadow>
            <boxGeometry args={[0.13, 0.24, 0.015]} />
            <meshStandardMaterial color="#9aa2ac" roughness={0.5} />
          </mesh>
        ))}
      </group>
      <mesh position={[0, 0, 0.055]}>
        <torusGeometry args={[0.27, 0.014, 8, 28]} />
        <meshStandardMaterial color="#c8ccd2" roughness={0.4} metalness={0.4} />
      </mesh>
      <Cyl p={[0, 0, 0.06]} a={[0.05, 0.05, 0.03]} c="#5a6068" r={[Math.PI / 2, 0, 0]} />
    </group>
  </group>
);

/* ---------- RAK BUKU ---------- */
export const Bookshelf: React.FC<{ p: V3; ry?: number; w?: number }> = ({ p, ry = 0, w = 2.2 }) => {
  const cols = ["#7a3b2e", "#31456b", "#3f6b4f", "#8a6d1f", "#5d4a68", "#2e6b6b", "#94502e"];
  const books: React.ReactNode[] = [];
  let seed = 41;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let sh = 0; sh < 3; sh++) {
    let x = -w / 2 + 0.16;
    while (x < w / 2 - 0.2) {
      const bw = 0.07 + rnd() * 0.06, bh = 0.3 + rnd() * 0.14;
      books.push(
        <B key={`${sh}-${x}`} p={[x + bw / 2, 0.35 + sh * 0.52 + bh / 2, 0]} s={[bw, bh, 0.2]} c={cols[Math.floor(rnd() * cols.length)]} />,
      );
      x += bw + 0.015;
    }
  }
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <B p={[0, 1.0, -0.13]} s={[w + 0.08, 2.0, 0.05]} tex={woodTexJ("shelf")} />
      {[0.33, 0.85, 1.37].map((y) => (
        <B key={y} p={[0, y, 0]} s={[w, 0.045, 0.26]} tex={woodTexJ("shelf")} />
      ))}
      <B p={[-w / 2, 1.0, 0]} s={[0.05, 2.0, 0.26]} tex={woodTexJ("shelf")} />
      <B p={[w / 2, 1.0, 0]} s={[0.05, 2.0, 0.26]} tex={woodTexJ("shelf")} />
      <B p={[0, 1.92, 0]} s={[w + 0.08, 0.06, 0.28]} tex={woodTexJ("shelf")} />
      {books}
    </group>
  );
};

/* ---------- CANGKANG RUANGAN (lantai + dinding belakang + dinding sisi) ---------- */
export const RoomShell: React.FC<{
  x0: number; x1: number; floor?: string; wall?: string;
  sideDoorL?: boolean; sideDoorR?: boolean;
}> = ({ x0, x1, floor = "#9b7b52", wall = "#e8e0cc", sideDoorL, sideDoorR }) => {
  const cx = (x0 + x1) / 2, w = x1 - x0;
  const sideWall = (x: number, withDoor: boolean | undefined, key: string) => {
    if (!withDoor) return <B key={key} p={[x, 2.3, -13.1]} s={[0.22, 4.6, 7.0]} tex={wallTexJ(`${key}w`, wall)} />;
    // celah pintu sisi di z -13.9..-12.7 (tengah -13.3)
    return (
      <group key={key}>
        <B p={[x, 2.3, -11.15]} s={[0.22, 4.6, 3.1]} tex={wallTexJ(`${key}w`, wall)} />
        <B p={[x, 2.3, -15.25]} s={[0.22, 4.6, 2.7]} tex={wallTexJ(`${key}w`, wall)} />
        <B p={[x, 3.75, -13.3]} s={[0.22, 1.7, 1.2]} tex={wallTexJ(`${key}w`, wall)} />
      </group>
    );
  };
  return (
    <group>
      <mesh position={[cx, -0.02, -13.1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[w, 7.0]} />
        <meshStandardMaterial color={floor} roughness={0.95} />
      </mesh>
      <B p={[cx, 2.3, -16.72]} s={[w, 4.6, 0.24]} tex={wallTexJ(`${x0}back`, wall)} />
      {sideWall(x0 + 0.11, sideDoorL, `L${x0}`)}
      {sideWall(x1 - 0.11, sideDoorR, `R${x1}`)}
    </group>
  );
};

/* ================================================================
   HALAMAN GEDUNG (S1–S2) — suasana BARU: halaman berpaving di
   depan fasad gedung pemerintahan, bukan warung.
   ================================================================ */
export const CourtyardSet: React.FC<{ frame: number }> = ({ frame }) => (
  <group>
    {/* paving halaman */}
    <mesh position={[13, -0.03, 4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[52, 21]} />
      <meshStandardMaterial color="#b3a78d" roughness={0.98} />
    </mesh>
    {[-3, 2, 7, 12, 17, 22, 27].map((x) => (
      <B key={x} p={[x, 0.005, 3.4]} s={[0.06, 0.012, 19]} c="#9a8f74" />
    ))}
    {/* fasad gedung (dinding z=-5.72, muka depan -5.60) */}
    <B p={[-3.2, 2.7, -5.72]} s={[7.6, 5.4, 0.24]} tex={wallTexJ("facade", "#e6dcc2")} />
    <B p={[19.2, 2.7, -5.72]} s={[33.6, 5.4, 0.24]} tex={wallTexJ("facade", "#e6dcc2")} />
    <B p={[1.5, 4.2, -5.72]} s={[1.8, 2.4, 0.24]} tex={wallTexJ("facade", "#e6dcc2")} />
    <B p={[13, 5.52, -5.72]} s={[54, 0.35, 0.5]} c="#c9b992" />
    <B p={[13, 0.18, -5.45]} s={[54, 0.36, 0.1]} c="#a08c5f" />
    {/* jendela fasad */}
    {[-3.6, 6.4, 10.4, 14.4, 18.4, 22.4, 26.4, 30.4].map((x) => (
      <group key={x} position={[x, 2.7, -5.58]}>
        <B p={[0, 0, 0]} s={[1.35, 1.9, 0.06]} c="#5d4a2e" />
        <B p={[0, 0, 0.02]} s={[1.18, 1.72, 0.03]} c="#33465e" />
        <B p={[0, 0, 0.035]} s={[0.05, 1.72, 0.012]} c="#5d4a2e" />
      </group>
    ))}
    {/* papan nama gedung + plakat Gen KECIL di tengah */}
    <group position={[1.5, 4.18, -5.5]}>
      <B p={[0, 0, -0.03]} s={[5.5, 1.14, 0.07]} c="#1d3a5c" />
      <mesh position={[0, 0, 0.008]}>
        <planeGeometry args={[5.4, 1.08]} />
        <meshBasicMaterial map={splitBoardTex("gedung", "GEDUNG", "PEMERINTAHAN")} toneMapped={false} />
      </mesh>
      <group position={[0, 0, 0.05]}><GenPlaque size={0.42} /></group>
    </group>
    {/* tiang bendera + bendera */}
    <FlagId p={[5.6, 0, -3.0]} frame={frame} />
    {/* bangku taman */}
    {([[-1.8, 1.7, 0], [3.4, 2.8, 0.5]] as [number, number, number][]).map(([x, z, ry], i) => (
      <group key={i} position={[x, 0, z]} rotation={[0, ry, 0]}>
        <B p={[0, 0.45, 0]} s={[2.3, 0.07, 0.5]} tex={woodTexJ("bench")} />
        <B p={[0, 0.78, -0.26]} s={[2.3, 0.55, 0.06]} tex={woodTexJ("bench")} />
        {[-0.95, 0.95].map((lx) => (
          <B key={lx} p={[lx, 0.22, 0]} s={[0.09, 0.45, 0.44]} c="#3f4650" />
        ))}
      </group>
    ))}
    {/* pot tanaman + pohon + lampu taman */}
    {([[-5.6, -2.2], [9.2, 1.2], [-6.4, 4.6], [11.5, -2.6]] as [number, number][]).map(([x, z], i) => (
      <group key={i} position={[x, 0, z]}>
        <Cyl p={[0, 0.24, 0]} a={[0.3, 0.24, 0.48]} c="#a8643c" />
        <mesh position={[0, 0.95, 0]} castShadow>
          <icosahedronGeometry args={[0.55, 1]} />
          <meshStandardMaterial color="#3f7a3a" roughness={0.95} flatShading />
        </mesh>
      </group>
    ))}
    <group position={[-7.6, 0, 2.2]}>
      <Cyl p={[0, 1.5, 0]} a={[0.09, 0.12, 3.0]} c="#6d4c2f" />
      <mesh position={[0, 3.6, 0]} castShadow>
        <icosahedronGeometry args={[1.5, 1]} />
        <meshStandardMaterial color="#477a3d" roughness={0.95} flatShading />
      </mesh>
    </group>
    {([[-4.6, 6.2], [8.2, 7.0]] as [number, number][]).map(([x, z], i) => (
      <group key={i} position={[x, 0, z]}>
        <Cyl p={[0, 1.5, 0]} a={[0.035, 0.045, 3.0]} c="#3f4650" />
        <mesh position={[0, 3.1, 0]}>
          <sphereGeometry args={[0.14, 12, 10]} />
          <meshStandardMaterial color="#ffe9b0" emissive="#ffca55" emissiveIntensity={0.35} roughness={0.4} />
        </mesh>
      </group>
    ))}
  </group>
);

/* ================================================================
   KORIDOR GEDUNG — dinding bersama z=-9.6 dengan 4 celah pintu
   kantor + papan nama terukur di atas tiap pintu + pilar.
   ================================================================ */
const DOORS: { cx: number; name: string; w: number }[] = [
  { cx: -1, name: "WALI KOTA", w: 2.2 },
  { cx: 7, name: "GUBERNUR", w: 2.2 },
  { cx: 15, name: "PENDAFTARAN HOKAGE", w: 3.6 },
  { cx: 25.25, name: "HOKAGE", w: 2.2 },
];
export const CorridorSet: React.FC = () => {
  // segmen dinding di antara celah pintu (celah selebar 1,8 di tiap cx)
  const segs: [number, number][] = [[-6, -1.9], [ -0.1, 6.1], [7.9, 14.1], [15.9, 24.35], [26.15, 33]];
  return (
    <group>
      <mesh position={[13.5, -0.015, -7.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[41, 4.2]} />
        <meshStandardMaterial map={woodTexJ("corrfloor", "#8a6c46")} roughness={0.95} />
      </mesh>
      {segs.map(([a, b], i) => (
        <B key={i} p={[(a + b) / 2, 2.3, -9.72]} s={[b - a, 4.6, 0.24]} tex={wallTexJ("corr", "#e2d8c0")} />
      ))}
      {DOORS.map((d) => (
        <group key={d.cx}>
          <B p={[d.cx, 3.75, -9.72]} s={[1.8, 1.7, 0.24]} tex={wallTexJ("corr", "#e2d8c0")} />
          <group position={[d.cx, 3.32, -9.56]}>
            <B p={[0, 0, -0.02]} s={[d.w + 0.08, 0.62, 0.05]} c="#22303f" />
            <mesh position={[0, 0, 0.01]}>
              <planeGeometry args={[d.w, 0.56]} />
              <meshBasicMaterial map={lineBoardTex(`door-${d.name}`, d.name)} toneMapped={false} />
            </mesh>
          </group>
        </group>
      ))}
      {/* dinding muka koridor (sisi dalam fasad) + celah pintu utama */}
      <B p={[-3.2, 2.3, -5.72]} s={[7.6, 4.6, 0.24]} tex={wallTexJ("corr", "#e2d8c0")} />
      <B p={[19.2, 2.3, -5.72]} s={[33.6, 4.6, 0.24]} tex={wallTexJ("corr", "#e2d8c0")} />
      <B p={[1.5, 3.8, -5.72]} s={[1.8, 1.6, 0.24]} tex={wallTexJ("corr", "#e2d8c0")} />
      {/* pilar koridor */}
      {[3.2, 11.2, 19.2, 29.5].map((x) => (
        <B key={x} p={[x, 2.3, -7.6]} s={[0.55, 4.6, 0.55]} tex={wallTexJ("pillar", "#d8ccb0")} />
      ))}
      {/* bangku tunggu + pot + lampu dinding */}
      <group position={[3.4, 0, -9.2]}>
        <B p={[0, 0.45, 0]} s={[1.9, 0.07, 0.45]} tex={woodTexJ("bench")} />
        {[-0.8, 0.8].map((lx) => (
          <B key={lx} p={[lx, 0.22, 0]} s={[0.08, 0.45, 0.4]} c="#3f4650" />
        ))}
      </group>
      <group position={[21.5, 0, -9.15]}>
        <Cyl p={[0, 0.22, 0]} a={[0.24, 0.19, 0.44]} c="#a8643c" />
        <mesh position={[0, 0.8, 0]} castShadow>
          <icosahedronGeometry args={[0.4, 1]} />
          <meshStandardMaterial color="#3f7a3a" roughness={0.95} flatShading />
        </mesh>
      </group>
      {[-3.5, 4.5, 12.5, 20.5, 28.5].map((x) => (
        <mesh key={x} position={[x, 3.6, -9.5]}>
          <boxGeometry args={[0.34, 0.16, 0.08]} />
          <meshStandardMaterial color="#ffe9b0" emissive="#ffca55" emissiveIntensity={0.5} roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
};

/* ---------- MEJA KERJA generik ---------- */
export const DeskUnit: React.FC<{ p: V3; w?: number; dark?: boolean }> = ({ p, w = 3.4, dark }) => (
  <group position={p}>
    <B p={[0, 0.57, 0]} s={[w, 1.14, 1.05]} tex={woodTexJ(dark ? "deskdark" : "desk", dark ? "#543824" : "#6d4c2f")} />
    <B p={[0, 1.17, 0]} s={[w + 0.3, 0.06, 1.3]} tex={woodTexJ("desktop", "#7d5a36")} />
    <B p={[-w / 2 + 0.3, 1.26, 0.1]} s={[0.36, 0.12, 0.46]} c="#f0ead6" />
    <B p={[-w / 2 + 0.32, 1.35, 0.12]} s={[0.32, 0.06, 0.42]} c="#e6dfca" />
    <B p={[w / 2 - 0.35, 1.24, -0.15]} s={[0.3, 0.08, 0.4]} c="#8a4a2e" />
    <B p={[w / 2 - 0.33, 1.31, -0.13]} s={[0.27, 0.06, 0.37]} c="#a87c3e" />
  </group>
);
export const FolderStack: React.FC<{ p: V3; n?: number; cols?: string[] }> = ({ p, n = 3, cols = ["#8a4a2e", "#a87c3e", "#5d6d4a"] }) => (
  <group position={p}>
    {Array.from({ length: n }).map((_, i) => (
      <B key={i} p={[0, 0.025 + i * 0.05, 0]} s={[0.42, 0.05, 0.54]} c={cols[i % cols.length]} r={[0, (i % 2 ? 0.06 : -0.05), 0]} />
    ))}
  </group>
);
export const OutTray: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <B p={[0, 0.02, 0]} s={[0.5, 0.04, 0.62]} c="#4a3b28" />
    <B p={[0, 0.05, -0.3]} s={[0.5, 0.1, 0.03]} c="#5d5040" />
    <B p={[-0.24, 0.05, 0]} s={[0.03, 0.1, 0.6]} c="#5d5040" />
    <B p={[0.24, 0.05, 0]} s={[0.03, 0.1, 0.6]} c="#5d5040" />
  </group>
);

/* ================================================================
   KANTOR WALIKOTA (era 2005–2012): meja kayu, tumpukan map,
   KIPAS ANGIN berdiri, lemari arsip, kalender + papan tahun.
   ================================================================ */
export const WalikotaOffice: React.FC<{ frame: number }> = ({ frame }) => (
  <group>
    <RoomShell x0={-5} x1={3} floor="#a0855c" wall="#e8e0cc" sideDoorR />
    <DeskUnit p={[-1, 0, -13.9]} w={3.4} />
    {/* nampan keluar di sisi kanan meja */}
    <OutTray p={[0.95, 1.2, -13.6]} />
    <FolderStack p={[-2.2, 1.2, -14.3]} n={4} />
    {/* kursi tamu */}
    {[-1.9, -0.1].map((x) => (
      <group key={x} position={[x, 0, -11.9]} rotation={[0, Math.PI, 0]}>
        <B p={[0, 0.46, 0]} s={[0.55, 0.06, 0.5]} c="#5d7a8a" />
        <B p={[0, 0.23, 0]} s={[0.5, 0.46, 0.08]} c="#4c6575" />
        <B p={[0, 0.75, -0.24]} s={[0.55, 0.6, 0.06]} c="#5d7a8a" />
      </group>
    ))}
    <FanUnit p={[2.1, 0, -15.9]} ry={-0.5} frame={frame} />
    {/* lemari arsip kiri */}
    <group position={[-4.2, 0, -14.6]}>
      <B p={[0, 1.0, 0]} s={[1.1, 2.0, 0.55]} c="#707a68" />
      <B p={[0, 1.06, 0.29]} s={[0.95, 0.09, 0.02]} c="#5f6957" />
      <B p={[0, 1.55, 0.29]} s={[0.95, 0.09, 0.02]} c="#5f6957" />
      <B p={[0, 0.55, 0.29]} s={[0.95, 0.09, 0.02]} c="#5f6957" />
    </group>
    {/* papan tahun + kalender + lukisan di dinding belakang */}
    <YearBoard p={[-1.3, 2.62, -16.55]} size={[2.3, 1.15]} label="WALI KOTA" frame={frame}
      stages={[{ text: "", at: 0 }, { text: "2005", at: 246 }, { text: "2012", at: 352 }]} />
    <CalendarProp p={[-4.0, 2.3, -16.55]} year={frame < 300 ? 2005 : frame < 360 ? 2005 + ((frame - 300) / 60) * 7 : 2012} />
    <group position={[2.2, 2.6, -16.55]}>
      <B p={[0, 0, -0.02]} s={[1.15, 0.9, 0.05]} c="#5d4020" />
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[1.05, 0.8]} />
        <meshStandardMaterial map={pictureTex()} roughness={0.9} />
      </mesh>
    </group>
  </group>
);

/* ================================================================
   KANTOR GUBERNUR (era 2012–2014): lebih besar & formal —
   meja lebar gelap, karpet merah, rak buku, bendera meja.
   ================================================================ */
export const GubernurOffice: React.FC<{ frame: number }> = ({ frame }) => (
  <group>
    <RoomShell x0={3} x1={11} floor="#8f7350" wall="#dfe0d2" sideDoorL />
    {/* karpet merah dari pintu ke meja */}
    <mesh position={[7, 0.005, -12.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[2.1, 5.6]} />
      <meshStandardMaterial color="#8e2f26" roughness={0.98} />
    </mesh>
    <DeskUnit p={[7, 0, -13.9]} w={4.3} dark />
    <DeskFlag p={[5.6, 1.2, -14.2]} frame={frame} />
    <DeskFlag p={[8.4, 1.2, -14.2]} frame={frame} />
    <FolderStack p={[8.6, 1.2, -13.5]} n={3} cols={["#31456b", "#7a3b2e", "#8a6d1f"]} />
    <Bookshelf p={[10.55, 0, -14.6]} ry={-Math.PI / 2} w={2.4} />
    {[-0.95, 0.95].map((dx) => (
      <group key={dx} position={[7 + dx, 0, -11.9]} rotation={[0, Math.PI, 0]}>
        <B p={[0, 0.46, 0]} s={[0.58, 0.07, 0.52]} c="#5d3226" />
        <B p={[0, 0.23, 0]} s={[0.52, 0.46, 0.08]} c="#4a281e" />
        <B p={[0, 0.78, -0.25]} s={[0.58, 0.64, 0.06]} c="#5d3226" />
      </group>
    ))}
    <group position={[3.9, 0, -15.9]}>
      <Cyl p={[0, 0.24, 0]} a={[0.28, 0.22, 0.48]} c="#7a4a3a" />
      <mesh position={[0, 0.92, 0]} castShadow>
        <icosahedronGeometry args={[0.5, 1]} />
        <meshStandardMaterial color="#3f7a3a" roughness={0.95} flatShading />
      </mesh>
    </group>
    <YearBoard p={[6.7, 2.62, -16.55]} size={[2.3, 1.15]} label="GUBERNUR" frame={frame}
      stages={[{ text: "", at: 0 }, { text: "2012", at: 442 }]} />
    <CalendarProp p={[4.3, 2.3, -16.55]} year={2012} />
  </group>
);

/* ================================================================
   KANTOR PENDAFTARAN HOKAGE: loket panjang, kursi antri,
   papan pengumuman, papan nama + plakat Gen KECIL di tengah.
   ================================================================ */
export const PendaftaranOffice: React.FC<{ frame: number }> = ({ frame }) => (
  <group>
    <RoomShell x0={11} x1={19} floor="#9b7b52" wall="#e6dcc4" sideDoorR />
    {/* loket panjang */}
    <group position={[15, 0, -12.9]}>
      <B p={[0, 0.55, 0]} s={[4.4, 1.1, 0.75]} tex={woodTexJ("counter")} />
      <B p={[0, 1.13, 0]} s={[4.7, 0.07, 1.0]} tex={woodTexJ("ctop", "#7d5a36")} />
    </group>
    <FolderStack p={[13.2, 1.17, -12.8]} n={4} />
    <FolderStack p={[16.9, 1.17, -13.1]} n={2} cols={["#31456b", "#5d6d4a"]} />
    {/* kursi antri */}
    {[-1.2, 0, 1.2].map((dx) => (
      <group key={dx} position={[15 + dx, 0, -10.9]} rotation={[0, Math.PI, 0]}>
        <B p={[0, 0.46, 0]} s={[0.55, 0.06, 0.5]} c="#5d7a8a" />
        <B p={[0, 0.23, 0]} s={[0.5, 0.46, 0.08]} c="#4c6575" />
        <B p={[0, 0.75, -0.24]} s={[0.55, 0.6, 0.06]} c="#5d7a8a" />
      </group>
    ))}
    {/* papan nama ruangan + plakat Gen kecil di TENGAH */}
    <group position={[13.4, 3.35, -16.55]}>
      <B p={[0, 0, -0.03]} s={[4.5, 1.04, 0.06]} c="#1d3a5c" />
      <mesh position={[0, 0, 0.008]}>
        <planeGeometry args={[4.4, 0.98]} />
        <meshBasicMaterial map={splitBoardTex("pendaftaran", "PENDAFTARAN", "HOKAGE")} toneMapped={false} />
      </mesh>
      <group position={[0, 0, 0.05]}><GenPlaque size={0.36} /></group>
    </group>
    {/* papan pengumuman */}
    <group position={[18.35, 2.2, -16.55]}>
      <B p={[0, 0, -0.03]} s={[1.35, 1.7, 0.05]} c="#5d4020" />
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[1.26, 1.6]} />
        <meshStandardMaterial map={noticeTex()} roughness={0.9} />
      </mesh>
    </group>
    <group position={[18.2, 0, -15.8]}>
      <Cyl p={[0, 0.22, 0]} a={[0.24, 0.19, 0.44]} c="#a8643c" />
      <mesh position={[0, 0.82, 0]} castShadow>
        <icosahedronGeometry args={[0.42, 1]} />
        <meshStandardMaterial color="#3f7a3a" roughness={0.95} flatShading />
      </mesh>
    </group>
    <B p={[18.3, 0.5, -12.6]} s={[0.8, 1.0, 0.5]} c="#707a68" />
  </group>
);

/* ================================================================
   KANTOR HOKAGE: ruang kerja besar — meja panjang, dua bendera
   besar, lambang emas, rak buku, sofa. Era 2 (S8, f>=703):
   lampu meja menyala, tumpukan bertambah, tanaman lebih besar.
   ================================================================ */
export const HokageOffice: React.FC<{ frame: number }> = ({ frame }) => {
  const era2 = frame >= 703;
  return (
    <group>
      <RoomShell x0={19} x1={31.5} floor="#7d6242" wall="#e3dac2" sideDoorL />
      <mesh position={[25.25, 0.005, -12.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.6, 6.4]} />
        <meshStandardMaterial color="#7e2a22" roughness={0.98} />
      </mesh>
      <DeskUnit p={[25.25, 0, -14.2]} w={5.2} dark />
      <FolderStack p={[23.2, 1.2, -14.5]} n={3} />
      {era2 && <FolderStack p={[27.5, 1.2, -13.9]} n={4} cols={["#7a3b2e", "#31456b", "#8a6d1f", "#3f6b4f"]} />}
      {era2 && (
        <group position={[28.1, 1.2, -14.6]}>
          <Cyl p={[0, 0.14, 0]} a={[0.02, 0.02, 0.28]} c="#3a2c1c" />
          <mesh position={[0, 0.34, 0]}>
            <coneGeometry args={[0.13, 0.16, 14, 1, true]} />
            <meshStandardMaterial color="#f2c94c" emissive="#ffb52e" emissiveIntensity={0.85} side={THREE.DoubleSide} roughness={0.5} />
          </mesh>
        </group>
      )}
      {/* dua bendera besar mengapit dinding belakang */}
      <FlagId p={[21.9, 0, -16.1]} frame={frame} h={4.4} s={0.92} />
      <FlagId p={[28.6, 0, -16.1]} frame={frame} h={4.4} s={0.92} />
      {/* lambang emas generik */}
      <group position={[25.25, 3.75, -16.5]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.52, 0.52, 0.07, 32]} />
          <meshStandardMaterial color="#c9a44c" metalness={0.55} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.045]}>
          <circleGeometry args={[0.4, 32]} />
          <meshStandardMaterial color="#a8842f" metalness={0.55} roughness={0.4} />
        </mesh>
      </group>
      <Bookshelf p={[19.6, 0, -13.4]} ry={Math.PI / 2} w={2.6} />
      <Bookshelf p={[30.9, 0, -13.4]} ry={-Math.PI / 2} w={2.6} />
      {/* sofa + meja tamu */}
      <group position={[21.3, 0, -10.9]} rotation={[0, 0.35, 0]}>
        <B p={[0, 0.32, 0]} s={[1.9, 0.5, 0.75]} c="#5d3226" />
        <B p={[0, 0.72, -0.32]} s={[1.9, 0.62, 0.18]} c="#5d3226" />
        <B p={[0, 0.52, 0.85]} s={[0.9, 0.05, 0.5]} tex={woodTexJ("ctable")} />
      </group>
      {era2 && (
        <group position={[29.6, 0, -11.2]} rotation={[0, Math.PI, 0]}>
          <B p={[0, 0.46, 0]} s={[0.58, 0.07, 0.52]} c="#5d3226" />
          <B p={[0, 0.78, -0.25]} s={[0.58, 0.64, 0.06]} c="#5d3226" />
        </group>
      )}
      <group position={[30.6, 0, -15.9]} scale={era2 ? 1.3 : 1}>
        <Cyl p={[0, 0.24, 0]} a={[0.28, 0.22, 0.48]} c="#7a4a3a" />
        <mesh position={[0, 0.95, 0]} castShadow>
          <icosahedronGeometry args={[0.52, 1]} />
          <meshStandardMaterial color="#3f7a3a" roughness={0.95} flatShading />
        </mesh>
      </group>
      <YearBoard p={[25.25, 2.78, -16.55]} size={[3.2, 1.3]} label="HOKAGE" frame={frame}
        stages={[{ text: "", at: 0 }, { text: "2014 – 2019", at: 640 }, { text: "2019 – 2024", at: 748 }]} />
      <CalendarProp p={[22.1, 2.35, -16.55]}
        year={frame < 705 ? 2014 : frame < 738 ? 2014 + ((frame - 705) / 33) * 5 : 2019} />
    </group>
  );
};
