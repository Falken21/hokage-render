import React from "react";
import * as THREE from "three";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import {
  RigCam, camAt, shotAtFactory, driftPos, driftLook, addV, seg, clamp01, lerp, ctex,
  type ShotDef, type V3,
} from "./rig";
import { Fig, PhoneBody } from "./figures2";
import { DynTex, drawFeed } from "./screens2";
import { drawWhisper } from "./screensH";
import { DocumentProp, StampProp } from "./setsH";
import {
  CourtyardSet, CorridorSet, WalikotaOffice, GubernurOffice, PendaftaranOffice,
  HokageOffice, DoorUnit,
} from "./setsJ";

// ============================================================
// HOKAGE IJAZAH — BAGIAN 1 v2 (S1–S9, 936 frame; master
// terkunci 0,00–31,20 dtk) — REVISI Falken 6 Des 2026 08:44:
// PERJALANAN NAIK JENJANG. S1 rantai bisikan di HALAMAN gedung
// (suasana baru) → S2 pemeriksa berjalan masuk gedung →
// S3–S4 KANTOR WALIKOTA (stempel 1 f240, papan tahun 2005→
// kalender 2012) → S5 KANTOR GUBERNUR (stempel 2 f428, papan
// tahun 2012) → S6 berkas dibawa ke PENDAFTARAN HOKAGE (map
// diletakkan di loket f562) → S7 masuk KANTOR HOKAGE (stempel
// 3 f628, papan tahun 2014–2019) → S8 era kedua (stempel 4
// f750, papan tahun 2019–2024) → S9 dorong masuk ke dokumen.
// Pendaratan stempel & bunyi langkah/kertas MENGIKUTI audio
// terkunci mix-b1.wav (tidak berubah). Tanpa zoom cepat di
// awal; hard cut antar-ruangan; teks papan terukur (fitFont);
// plakat Gen kecil (0,42 / 0,36). Netral: tanpa nama nyata.
// ============================================================

export const HOKAGE_B1_FRAMES = 936;

const DOC_Y = 1.205;
const skyTex = () => ctex("hok-sky", 64, 512, (g) => {
  const grd = g.createLinearGradient(0, 0, 0, 512);
  grd.addColorStop(0, "#6ea3dd"); grd.addColorStop(0.55, "#a9cbe9"); grd.addColorStop(1, "#dcecf7");
  g.fillStyle = grd; g.fillRect(0, 0, 64, 512);
});
const feedTex = () => ctex("hok-feed", 256, 512, (g) => {
  drawFeed(g, 256, 512, { scroll: 210, heartK: 0, badge: 3, photo: false, typing: null, sentK: 0, warK: 0, blink: 0 });
});

const HandPhone: React.FC = () => (
  <group>
    <PhoneBody p={[0, 0, 0]} />
    <mesh position={[0, 0, 0.0095]}>
      <planeGeometry args={[0.104, 0.218]} />
      <meshBasicMaterial map={feedTex()} toneMapped={false} />
    </mesh>
  </group>
);

/* map berkas cokelat (dibawa di kedua tangan) */
const CarryFolder: React.FC<{ p: V3; rotY: number }> = ({ p, rotY }) => (
  <group position={[p[0] + Math.sin(rotY) * 0.34, 1.02, p[2] + Math.cos(rotY) * 0.34]} rotation={[-0.25, rotY, 0]}>
    <mesh castShadow>
      <boxGeometry args={[0.42, 0.035, 0.54]} />
      <meshStandardMaterial color="#8a4a2e" roughness={0.85} />
    </mesh>
    <mesh position={[0, 0.021, 0]}>
      <boxGeometry args={[0.38, 0.008, 0.5]} />
      <meshStandardMaterial color="#f0ead6" roughness={0.9} />
    </mesh>
  </group>
);
/* selembar dokumen di tangan pembawa */
const CarryPaper: React.FC<{ p: V3; rotY: number }> = ({ p, rotY }) => (
  <group position={[p[0] + Math.sin(rotY) * 0.33, 1.04, p[2] + Math.cos(rotY) * 0.33]} rotation={[-0.3, rotY, 0]}>
    <mesh castShadow>
      <boxGeometry args={[0.32, 0.012, 0.42]} />
      <meshStandardMaterial color="#f5efdd" roughness={0.9} />
    </mesh>
  </group>
);

const SHOTS: ShotDef[] = [
  { // 1 — S1: halaman gedung, rantai bisikan antarponsel (kamera tenang)
    start: 0, end: 110,
    posA: [4.6, 1.75, 7.6], posB: [3.5, 1.55, 6.2],
    lookA: [-1.5, 1.1, 1.7], lookB: [-1.1, 1.05, 1.9],
    fov: 48,
  },
  { // 2 — S2: berdiri, berjalan masuk gedung, koridor, tiba di pintu walikota
    start: 110, end: 206,
    posA: [4.0, 1.8, 4.8], posB: [0.3, 1.7, -8.2],
    lookA: [-0.9, 1.1, 1.6], lookB: [-0.9, 1.25, -13.2],
    mids: [
      { at: 0.36, pos: [3.4, 1.85, -1.4], look: [1.5, 1.5, -5.2] },
      { at: 0.7, pos: [2.1, 1.75, -6.4], look: [-0.8, 1.35, -9.8] },
    ],
    fov: 48,
  },
  { // 3 — S3+S4: KANTOR WALIKOTA — stempel 1, papan tahun 2005, kalender→2012
    start: 206, end: 366,
    posA: [3.1, 2.25, -10.2], posB: [1.55, 1.62, -11.95],
    lookA: [-1.7, 1.75, -15.6], lookB: [-1.25, 1.16, -14.1],
    mids: [{ at: 0.38, pos: [2.1, 1.85, -11.2], look: [-1.35, 1.32, -14.7] }],
    fov: 47,
  },
  { // 4 — S5a: keluar walikota, meluncur di koridor menuju pintu gubernur
    start: 366, end: 424,
    posA: [1.7, 1.8, -11.7], posB: [4.5, 1.75, -8.7],
    lookA: [-1.0, 1.25, -10.4], lookB: [6.9, 1.3, -10.0],
    fov: 48,
  },
  { // 5 — S5b: KANTOR GUBERNUR — dokumen diletakkan, stempel 2, papan 2012
    start: 424, end: 474,
    posA: [9.8, 1.9, -10.9], posB: [8.8, 1.68, -11.9],
    lookA: [6.1, 1.2, -13.8], lookB: [6.5, 1.32, -14.1],
    mids: [{ at: 0.5, pos: [9.2, 1.78, -11.5], look: [6.5, 1.3, -13.9] }],
    fov: 46,
  },
  { // 6 — S6a: ambil berkas di meja gubernur, keluar, koridor ke pendaftaran
    start: 474, end: 545,
    posA: [10.2, 1.9, -10.3], posB: [13.1, 1.8, -8.7],
    lookA: [6.6, 1.15, -12.2], lookB: [15.0, 1.3, -9.9],
    mids: [{ at: 0.42, pos: [9.2, 1.85, -8.5], look: [8.8, 1.2, -8.8] }],
    fov: 48,
  },
  { // 7 — S6b: masuk PENDAFTARAN HOKAGE, map diletakkan di loket
    start: 545, end: 580,
    posA: [17.4, 1.85, -10.1], posB: [16.7, 1.72, -10.8],
    lookA: [14.6, 1.15, -12.6], lookB: [14.7, 1.15, -12.7],
    fov: 46,
  },
  { // 8 — S7a: loket pendaftaran — map dibuka, dokumen diserahkan ke pembawa
    start: 580, end: 612,
    posA: [17.0, 1.62, -10.85], posB: [16.6, 1.58, -11.1],
    lookA: [14.9, 1.08, -12.6], lookB: [15.0, 1.08, -12.65],
    fov: 44,
  },
  { // 9 — S7b: KANTOR HOKAGE — dokumen diletakkan, stempel 3, papan 2014–2019
    start: 612, end: 703,
    posA: [21.5, 1.95, -11.1], posB: [22.7, 1.74, -12.0],
    lookA: [25.3, 1.3, -14.1], lookB: [25.0, 1.3, -14.0],
    mids: [{ at: 0.45, pos: [22.2, 1.82, -11.6], look: [25.1, 1.3, -14.0] }],
    fov: 47,
  },
  { // 10 — S8: era kedua kantor hokage — kalender 2019, stempel 4, papan 2019–2024
    start: 703, end: 822,
    posA: [22.95, 1.85, -11.5], posB: [23.55, 1.72, -12.2],
    lookA: [25.1, 1.28, -13.95], lookB: [25.05, 1.28, -13.95],
    fov: 46,
  },
  { // 11 — S9: dorong masuk ke dokumen empat stempel
    start: 822, end: 936,
    posA: [23.95, 1.68, -12.05], posB: [24.8, 1.4, -13.15],
    lookA: [25.0, 1.2, -13.8], lookB: [25.02, 1.21, -13.75],
    fov: 40,
  },
];
const shotAt = shotAtFactory(SHOTS);

type WSeg = { f0: number; f1: number; a: V3; b: V3 };
const pathWalk = (f: number, segs: WSeg[]) => {
  let p: V3 = segs[0].a, rotY = Math.atan2(segs[0].b[0] - segs[0].a[0], segs[0].b[2] - segs[0].a[2]);
  let legR = 0, legL = 0, bob = 0;
  for (const s of segs) {
    if (f < s.f0) break;
    if (f <= s.f1) {
      const k = clamp01((f - s.f0) / Math.max(1, s.f1 - s.f0));
      p = [lerp(s.a[0], s.b[0], k), 0, lerp(s.a[2], s.b[2], k)];
      rotY = Math.atan2(s.b[0] - s.a[0], s.b[2] - s.a[2]);
      const dist = k * Math.hypot(s.b[0] - s.a[0], s.b[2] - s.a[2]);
      const ph = dist * 3.4;
      legR = Math.sin(ph) * 0.5; legL = Math.sin(ph + Math.PI) * 0.5;
      bob = Math.abs(Math.sin(ph)) * 0.03;
      return { p, rotY, legR, legL, bob };
    }
    p = s.b;
    rotY = Math.atan2(s.b[0] - s.a[0], s.b[2] - s.a[2]);
  }
  return { p, rotY, legR, legL, bob };
};

const pressAt = (f: number, land: number, down = 12, up = 10) =>
  clamp01(f < land - down ? 0 : f < land ? (f - (land - down)) / down : f < land + up ? 1 - (f - land) / up : 0);

const PROTA = { shirt: "#35618E", lowerColor: "#4A3B2C" };

const PROTA_SEGS: WSeg[] = [
  { f0: 118, f1: 158, a: [-1.0, 0, 1.7], b: [0.9, 0, -1.6] },
  { f0: 158, f1: 182, a: [0.9, 0, -1.6], b: [1.5, 0, -4.7] },
  { f0: 182, f1: 206, a: [1.5, 0, -4.7], b: [-0.6, 0, -8.6] },
  { f0: 206, f1: 218, a: [-0.6, 0, -8.6], b: [-1.0, 0, -10.2] },
  { f0: 218, f1: 236, a: [-1.0, 0, -10.2], b: [-1.4, 0, -12.2] },
  { f0: 366, f1: 380, a: [-1.4, 0, -12.2], b: [-1.0, 0, -10.2] },
  { f0: 380, f1: 392, a: [-1.0, 0, -10.2], b: [-0.5, 0, -8.2] },
  { f0: 392, f1: 424, a: [-0.5, 0, -8.2], b: [3.6, 0, -8.2] },
  { f0: 445, f1: 458, a: [7.0, 0, -8.6], b: [7.0, 0, -10.3] },
  { f0: 458, f1: 472, a: [7.0, 0, -10.3], b: [6.6, 0, -12.2] },
  { f0: 486, f1: 508, a: [6.6, 0, -12.2], b: [7.0, 0, -10.0] },
  { f0: 508, f1: 518, a: [7.0, 0, -10.0], b: [7.6, 0, -8.3] },
  { f0: 518, f1: 545, a: [7.6, 0, -8.3], b: [11.6, 0, -8.2] },
  { f0: 545, f1: 556, a: [15.0, 0, -8.8], b: [15.0, 0, -10.2] },
  { f0: 556, f1: 564, a: [15.0, 0, -10.2], b: [14.7, 0, -11.5] },
  { f0: 638, f1: 652, a: [19.4, 0, -13.3], b: [21.5, 0, -13.0] },
  { f0: 652, f1: 668, a: [21.5, 0, -13.0], b: [24.2, 0, -12.7] },
];
const OFFW_SEGS: WSeg[] = [
  { f0: 358, f1: 368, a: [-0.8, 0, -14.75], b: [2.7, 0, -13.3] },
  { f0: 446, f1: 464, a: [5.3, 0, -13.05], b: [3.4, 0, -13.3] },
];
const AIDE_SEGS: WSeg[] = [
  { f0: 604, f1: 612, a: [16.7, 0, -12.95], b: [18.7, 0, -13.3] },
  { f0: 612, f1: 624, a: [20.6, 0, -13.25], b: [24.0, 0, -13.1] },
  { f0: 632, f1: 656, a: [24.0, 0, -13.1], b: [22.9, 0, -11.95] },
];

const Scene: React.FC<{ frame: number }> = ({ frame: f }) => {
  const shot = SHOTS[shotAt(f)];
  const raw = clamp01((f - shot.start) / Math.max(1, shot.end - shot.start));
  const { pos, look } = camAt(shot, raw);
  const camPos = addV(pos, driftPos(f));
  const camLook = addV(look, driftLook(f));

  const prota = pathWalk(f, PROTA_SEGS);
  const protaFace = f < 58 ? "type" : f < 110 ? "sad" : f >= 762 ? "proud" : "calm";
  const offW = pathWalk(f, OFFW_SEGS);
  const aide = pathWalk(f, AIDE_SEGS);

  /* pintu-pintu */
  const doorMain = seg(f, 166, 186);
  const doorW = clamp01(seg(f, 190, 204) - seg(f, 322, 338) + seg(f, 358, 370));
  const doorG = clamp01(seg(f, 440, 452) - seg(f, 468, 480) + seg(f, 488, 500) - seg(f, 524, 536));
  const doorP = seg(f, 546, 558);
  const doorSideWG = clamp01(seg(f, 356, 364) - seg(f, 372, 380) + seg(f, 444, 452) - seg(f, 460, 468));
  const doorSidePH = clamp01(seg(f, 604, 610) - seg(f, 616, 622) + seg(f, 634, 644) - seg(f, 652, 660));

  /* rantai bisikan S1 (sinkron bunyi bisik 0,55/1,45/2,35 dtk) */
  const hops: [number, number, V3, V3][] = [
    [14, 40, [-2.55, 1.35, 2.02], [1.15, 1.35, 3.18]],
    [42, 68, [1.15, 1.35, 3.18], [-0.85, 1.05, 2.0]],
    [70, 96, [-0.85, 1.05, 2.0], [3.3, 1.35, 0.75]],
  ];

  return (
    <>
      <color attach="background" args={["#a9cbe9"]} />
      <fog attach="fog" args={["#b8cfe4", 22, 58]} />
      <mesh scale={75} position={[13, 4, -4]}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshBasicMaterial map={skyTex()} side={THREE.BackSide} fog={false} />
      </mesh>
      <hemisphereLight args={["#cfe5ff", "#8a7a5f", 0.8]} />
      <directionalLight
        position={[7, 10, 5]} intensity={2.1} color="#ffd9a8" castShadow
        shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004}
        shadow-camera-left={-16} shadow-camera-right={16}
        shadow-camera-top={16} shadow-camera-bottom={-16}
        shadow-camera-near={1} shadow-camera-far={34}
      />
      <directionalLight position={[16, 6, -4]} intensity={0.7} color="#ffe9c4" />
      <directionalLight position={[30, 5, -10]} intensity={0.5} color="#bcd2ff" />
      <RigCam pos={camPos} look={camLook} fov={shot.fov} />

      {/* ================= HALAMAN (S1–S2) ================= */}
      {f < 206 && (
        <group>
          <CourtyardSet frame={f} />
          {/* warga A duduk di bangku, berponsel */}
          <Fig p={[-2.7, 0, 1.7]} face="type" gear={{ kind: "cap", color: "#4a6b8a" }}
            shirt="#7a4a3a" lowerColor="#3d3d44" seated rotY={0.2}
            armR={-1.0} armL={-1.0} armRz={-0.2} armLz={0.2} headRx={0.32} />
          <group position={[-2.55, 1.02, 2.02]} rotation={[-0.35, 0.2, 0]}><HandPhone /></group>
          {/* warga B berdiri berponsel */}
          <Fig p={[1.3, 0, 3.5]} face="type" shirt="#5d7a4a" lowerColor="#4c4238" rotY={Math.PI - 0.25}
            armR={-1.0} armL={-1.0} armRz={-0.2} armLz={0.2} headRx={0.32} />
          <group position={[1.15, 1.02, 3.18]} rotation={[-0.35, Math.PI, 0]}><HandPhone /></group>
          {/* warga C dekat tiang bendera */}
          <Fig p={[3.6, 0, 0.4]} face="calm" gear={{ kind: "cap", color: "#31456b" }}
            shirt="#94502e" lowerColor="#3d3d44" rotY={-1.29}
            armR={-1.0} armL={-1.0} armRz={-0.2} armLz={0.2} headRx={0.32} />
          <group position={[3.3, 1.02, 0.75]} rotation={[-0.35, -1.1, 0]}><HandPhone /></group>
          {/* protagonis: duduk membaca ponsel, lalu berdiri & berjalan */}
          {f < 117 ? (
            <group>
              <Fig p={[-1.0, 0, 1.55]} face={protaFace} gear={{ kind: "peci" }}
                shirt={PROTA.shirt} lowerColor={PROTA.lowerColor} seated s={1.04} rotY={0.05}
                armR={-0.7} armL={-0.65} armRz={-0.2} armLz={0.2} headRx={0.38} />
              <group position={[-0.85, 0.72, 2.0]} rotation={[-0.5, 0.1, 0]}><HandPhone /></group>
            </group>
          ) : (
            <group position={prota.p} rotation={[0, prota.rotY, 0]}>
              <Fig p={[0, 0, 0]} face={protaFace} gear={{ kind: "peci" }}
                shirt={PROTA.shirt} lowerColor={PROTA.lowerColor} s={1.04}
                armR={-0.3} armL={-0.3}
                legRfwd={prota.legR} legLfwd={prota.legL} bobY={prota.bob} />
            </group>
          )}
          {/* gelembung bisikan melompat antarponsel */}
          {hops.map(([a, b, from, to], i) => {
            if (f < a || f > b) return null;
            const kk = (f - a) / (b - a);
            const p: V3 = [
              lerp(from[0], to[0], kk),
              lerp(from[1], to[1], kk) + Math.sin(kk * Math.PI) * 0.22,
              lerp(from[2], to[2], kk),
            ];
            return (
              <DynTex key={i} w={256} h={192} size={[0.55, 0.41]} pos={p}
                draw={(g, W, H) => drawWhisper(g, W, H, kk)} />
            );
          })}
        </group>
      )}

      {/* ================= KORIDOR + PINTU ================= */}
      {f >= 100 && (
        <group>
          <CorridorSet />
          <DoorUnit p={[1.5, 0, -5.6]} openK={doorMain} h={3.0} />
          <DoorUnit p={[-1, 0, -9.6]} openK={doorW} />
          <DoorUnit p={[7, 0, -9.6]} openK={doorG} />
          <DoorUnit p={[15, 0, -9.6]} openK={doorP} />
          <DoorUnit p={[25.25, 0, -9.6]} openK={0} />
          <DoorUnit p={[3, 0, -13.3]} ry={Math.PI / 2} openK={doorSideWG} w={1.2} h={2.9} />
          <DoorUnit p={[19, 0, -13.3]} ry={Math.PI / 2} openK={doorSidePH} w={1.2} h={2.9} />
        </group>
      )}

      {/* protagonis di dalam gedung (f>=206; pos dari pathWalk) */}
      {f >= 206 && (
        <group>
          <group position={prota.p} rotation={[0, prota.rotY, 0]}>
            <Fig p={[0, 0, 0]} face={protaFace} gear={{ kind: "peci" }}
              shirt={PROTA.shirt} lowerColor={PROTA.lowerColor} s={1.04}
              armR={f >= 840 && f < 858 ? -0.85 : f >= 480 && f < 564 ? -0.55 : -0.28}
              armL={f >= 480 && f < 564 ? -0.55 : -0.28}
              armRz={f >= 480 && f < 564 ? -0.15 : 0} armLz={f >= 480 && f < 564 ? 0.15 : 0}
              headRx={0.08}
              headRy={f >= 206 && f < 366 ? -0.3 * seg(f, 300, 318) * (1 - seg(f, 348, 364)) : 0}
              legRfwd={prota.legR} legLfwd={prota.legL} bobY={prota.bob} />
          </group>
          {f >= 480 && f < 564 && <CarryFolder p={prota.p} rotY={prota.rotY} />}
        </group>
      )}

      {/* ================= KANTOR WALIKOTA (S3–S4) ================= */}
      {f >= 190 && f < 424 && (
        <group>
          <WalikotaOffice frame={f} />
          {/* petugas walikota */}
          {f < 358 ? (
            <Fig p={[-0.8, 0, -14.75]} face="keeper" gear={{ kind: "cap", color: "#5d6d4a" }}
              shirt="#707a5f" lowerColor="#3d3d44" rotY={0.1}
              armR={f >= 228 && f < 250 ? -1.05 : -0.45}
              armL={-0.3 + Math.sin(f * 0.07) * 0.045} headRx={0.12 + Math.sin(f * 0.05) * 0.022} />
          ) : f < 368 ? (
            <group>
              <group position={offW.p} rotation={[0, offW.rotY, 0]}>
                <Fig p={[0, 0, 0]} face="keeper" gear={{ kind: "cap", color: "#5d6d4a" }}
                  shirt="#707a5f" lowerColor="#3d3d44"
                  armR={-0.55} armL={-0.55} armRz={-0.15} armLz={0.15}
                  legRfwd={offW.legR} legLfwd={offW.legL} bobY={offW.bob} />
              </group>
              <CarryFolder p={offW.p} rotY={offW.rotY} />
            </group>
          ) : null}
          {/* dokumen INTI di meja walikota + stempel 1 */}
          {f < 356 && (
            <group>
              <DocumentProp p={[-1.2, DOC_Y, -13.55]} ry={0.12} stamps={f >= 240 ? 1 : 0} />
              <StampProp p={[-1.2, DOC_Y + 0.05, -13.55]} press={pressAt(f, 240)} />
            </group>
          )}
        </group>
      )}

      {/* ================= KANTOR GUBERNUR (S5–S6a) ================= */}
      {f >= 366 && f < 580 && (
        <group>
          <GubernurOffice frame={f} />
          {/* petugas gubernur */}
          <Fig p={[7.2, 0, -14.75]} face="keeper" gear={{ kind: "cap", color: "#44586e" }}
            shirt="#5f6d7a" lowerColor="#3d3d44" rotY={-0.1}
            armR={f >= 416 && f < 438 ? -1.05 : -0.45}
            armL={-0.3 + Math.sin(f * 0.06 + 1) * 0.045} headRx={0.12} />
          {/* petugas walikota mengantar dokumen, lalu keluar pintu sisi */}
          {f >= 424 && f < 446 && (
            <Fig p={[5.3, 0, -13.05]} face="keeper" gear={{ kind: "cap", color: "#5d6d4a" }}
              shirt="#707a5f" lowerColor="#3d3d44" rotY={0.9}
              armR={-0.8} armL={-0.3} headRx={0.15} />
          )}
          {f >= 446 && f < 466 && (
            <group position={offW.p} rotation={[0, offW.rotY, 0]}>
              <Fig p={[0, 0, 0]} face="keeper" gear={{ kind: "cap", color: "#5d6d4a" }}
                shirt="#707a5f" lowerColor="#3d3d44"
                armR={-0.3} armL={-0.3}
                legRfwd={offW.legR} legLfwd={offW.legL} bobY={offW.bob} />
            </group>
          )}
          {/* dokumen di meja gubernur + stempel 2 */}
          {f >= 424 && f < 484 && (
            <group>
              <DocumentProp p={[6.8, DOC_Y, -13.55]} ry={-0.08} stamps={f >= 428 ? 2 : 1} />
              <StampProp p={[6.8, DOC_Y + 0.05, -13.55]} press={pressAt(f, 428)} />
            </group>
          )}
        </group>
      )}

      {/* ================= PENDAFTARAN HOKAGE (S6b–S7a) ================= */}
      {f >= 540 && f < 620 && (
        <group>
          <PendaftaranOffice frame={f} />
          <Fig p={[15.4, 0, -13.55]} face="keeper" gear={{ kind: "kerudung", color: "#7a4a63" }}
            shirt="#8a5a44" lowerColor="#5d4a68" rotY={-0.1}
            armR={f >= 596 && f < 606 ? -0.85 : f >= 582 && f < 596 ? -0.6 : f >= 566 && f < 580 ? -0.5 : -0.3}
            armL={f >= 582 && f < 596 ? -0.6 : -0.3} headRx={0.1} />
          {/* map di loket + dokumen yang dibuka */}
          {f >= 564 && (
            <mesh position={[14.8, 1.19, -12.5]} rotation={[0, 0.15, 0]} castShadow>
              <boxGeometry args={[0.42, 0.04, 0.54]} />
              <meshStandardMaterial color="#8a4a2e" roughness={0.85} />
            </mesh>
          )}
          {f >= 596 && f < 604 && (
            <DocumentProp p={[15.45, 1.175, -12.45]} ry={-0.2} scale={0.8} stamps={2} />
          )}
          {/* pembawa berkas (aide) */}
          {f < 604 ? (
            <Fig p={[16.7, 0, -12.95]} face="calm" shirt="#8a8a7a" lowerColor="#3d3d44" rotY={-0.5}
              armR={-0.3} armL={-0.3} />
          ) : (
            <group>
              <group position={aide.p} rotation={[0, aide.rotY, 0]}>
                <Fig p={[0, 0, 0]} face="calm" shirt="#8a8a7a" lowerColor="#3d3d44"
                  armR={-0.55} armL={-0.55} armRz={-0.15} armLz={0.15}
                  legRfwd={aide.legR} legLfwd={aide.legL} bobY={aide.bob} />
              </group>
              {f >= 600 && <CarryPaper p={aide.p} rotY={aide.rotY} />}
            </group>
          )}
        </group>
      )}

      {/* ================= KANTOR HOKAGE (S7b–S9) ================= */}
      {f >= 600 && (
        <group>
          <HokageOffice frame={f} />
          {/* petugas hokage */}
          {f < 822 ? (
            <Fig p={[25.5, 0, -15.15]} face="keeper" gear={{ kind: "cap", color: "#2e3440" }}
              shirt="#4a4a5d" lowerColor="#2e2a26" rotY={0.05}
              armR={(f >= 620 && f < 638) || (f >= 738 && f < 760) ? -1.05 : -0.45}
              armL={-0.3 + Math.sin(f * 0.06 + 2) * 0.045} headRx={0.12} />
          ) : (
            <Fig p={[26.45, 0, -13.95]} face="keeper" gear={{ kind: "cap", color: "#2e3440" }}
              shirt="#4a4a5d" lowerColor="#2e2a26" rotY={-0.95}
              armR={-0.3} armL={-0.3} headRx={0.1} />
          )}
          {/* staf berdiri di sisi ruangan */}
          <Fig p={[22.7, 0, -12.3]} face="calm" shirt="#6b5a7a" lowerColor="#3d3d44" rotY={0.55}
            armR={-0.25 + Math.sin(f * 0.05) * 0.04} armL={-0.25} />
          {/* pembawa tiba dari pintu sisi, meletakkan dokumen */}
          {f >= 612 && f < 632 && (
            <group>
              <group position={aide.p} rotation={[0, aide.rotY, 0]}>
                <Fig p={[0, 0, 0]} face="calm" shirt="#8a8a7a" lowerColor="#3d3d44"
                  armR={-0.55} armL={-0.55} armRz={-0.15} armLz={0.15}
                  legRfwd={aide.legR} legLfwd={aide.legL} bobY={aide.bob} />
              </group>
              {f < 622 && <CarryPaper p={aide.p} rotY={aide.rotY} />}
            </group>
          )}
          {f >= 632 && (
            <group position={aide.p} rotation={[0, aide.rotY, 0]}>
              <Fig p={[0, 0, 0]} face="calm" shirt="#8a8a7a" lowerColor="#3d3d44"
                armR={-0.3} armL={-0.3}
                legRfwd={aide.legR} legLfwd={aide.legL} bobY={aide.bob} />
            </group>
          )}
          {/* dokumen INTI di meja besar + stempel 3 & 4 */}
          {f >= 622 && (
            <DocumentProp p={[25.0, DOC_Y, -13.85]} ry={-0.06}
              scale={f >= 822 ? 1.25 : 1}
              stamps={f >= 750 ? 4 : f >= 628 ? 3 : 2} />
          )}
          {f >= 612 && f < 822 && (
            <StampProp p={[25.0, DOC_Y + 0.05, -13.85]}
              press={f < 703 ? pressAt(f, 628, 8, 10) : pressAt(f, 750)} />
          )}
        </group>
      )}
    </>
  );
};

export const HokageBagian1V2: React.FC = () => {
  const frame = useCurrentFrame();
  /* SISIPAN FOTOREAL (aturan terkunci 5 Des; tambahan Falken 6 Des 08:54):
     gambar AI kita sendiri, layar penuh, potong keras masuk/keluar, tepat
     pada frasa yang menyebut benda/peristiwa nyata. Audio tidak bergeser.
     R1 f40–76 (S1 "ijazah Hokage ketujuh") — close-up ijazah generik.
     R2 f584–620 (S7 "Periode pertamanya…") — pelantikan dari belakang. */
  const insert =
    frame >= 40 && frame < 76 ? "hokage/insert-r1.jpg"
    : frame >= 584 && frame < 620 ? "hokage/insert-r2.jpg"
    : null;
  return (
    <AbsoluteFill style={{ backgroundColor: "#a9cbe9" }}>
      <ThreeCanvas
        width={1080} height={1920} shadows
        camera={{ fov: 46, position: [2, 1.7, 7], near: 0.1, far: 240 }}
        gl={{ antialias: true }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.06;
        }}
      >
        <Scene frame={frame} />
      </ThreeCanvas>
      {insert && (
        <AbsoluteFill>
          <Img src={staticFile(insert)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

export default HokageBagian1V2;
