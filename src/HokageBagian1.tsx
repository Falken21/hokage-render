import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import {
  RigCam, camAt, shotAtFactory, driftPos, driftLook, addV, seg, clamp01, lerp, ctex,
  type ShotDef, type V3,
} from "./rig";
import { Fig, PhoneBody, type FansFace } from "./figures2";
import { DynTex, drawFeed } from "./screens2";
import { drawWhisper } from "./screensH";
import { WarungSet } from "./world2";
import { OfficeSet, DocumentProp, StampProp } from "./setsH";

// ============================================================
// HOKAGE IJAZAH — BAGIAN 1 (S1–S9, 936 frame lokal; master
// terkunci 0,00–31,20 dtk). S1 rumor berantai antarponsel di
// warung → S2 protagonis (pemeriksa) berdiri & berjalan →
// S3–S8 dokumen INTI dicap BERJENJANG 4× (loket → tangga →
// meja utama; papan jenjang + tahun diegetik) → S9 dorong
// masuk ke dokumen empat stempel. Kamera tenang di awal
// (TANPA zoom cepat), hard cut per subjek. Netral: tanpa nama
// orang/kota/universitas.
// ============================================================

export const HOKAGE_B1_FRAMES = 936;

const OX = 30;
const COUNTER_DOC_Y = 1.165;
const MAIN_DOC_Y = 1.205;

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

const SHOTS: ShotDef[] = [
  { // 1 — S1: warung, rantai bisikan antarponsel (kamera tenang)
    start: 0, end: 110,
    posA: [3.4, 1.6, 7.6], posB: [2.7, 1.5, 7.0],
    lookA: [-0.8, 1.1, 1.2], lookB: [-0.5, 1.1, 1.4],
    fov: 48,
  },
  { // 2 — S2: protagonis berdiri & berjalan keluar warung (kamera di kiri
    // agar warga berponsel di kanan tidak menutup jalur pandang)
    start: 110, end: 192,
    posA: [-4.2, 1.7, 3.4], posB: [-0.6, 1.6, 7.2],
    lookA: [-1.5, 1.1, 1.0], lookB: [2.6, 1.1, 3.9],
    fov: 48,
  },
  { // 3 — S3+S4: loket kantor dari sisi kanan; STEMPEL 1 + kalender
    // 2005→2012 ikut terbaca di dinding kiri belakang
    start: 192, end: 392,
    posA: [OX + 3.6, 2.0, 4.4], posB: [OX + 2.3, 1.75, 2.9],
    lookA: [OX - 0.6, 1.3, -1.0], lookB: [OX - 0.4, 1.25, -1.0],
    fov: 46,
  },
  { // 4 — S5: STEMPEL 2 di loket
    start: 392, end: 474,
    posA: [OX + 1.2, 1.7, 2.4], posB: [OX + 0.9, 1.6, 2.0],
    lookA: [OX - 0.1, 1.1, -0.5], lookB: [OX - 0.1, 1.1, -0.5],
    fov: 44,
  },
  { // 5 — S6: membawa berkas memutari loket, naik tangga (lebar)
    start: 474, end: 580,
    posA: [OX - 5.2, 2.2, 3.4], posB: [OX - 3.8, 2.0, 2.4],
    lookA: [OX - 1.6, 1.0, -0.8], lookB: [OX - 0.6, 1.05, -2.4],
    fov: 50,
  },
  { // 6 — S7+S8: STEMPEL 3 & 4 di meja utama (lebar: papan jenjang
    // di dinding belakang ikut terbaca)
    start: 580, end: 822,
    posA: [OX - 3.3, 2.3, 3.1], posB: [OX - 2.2, 1.95, 1.6],
    lookA: [OX - 0.2, 1.2, -4.35], lookB: [OX - 0.15, 1.18, -4.3],
    fov: 50,
  },
  { // 7 — S9: dorong masuk ke dokumen empat stempel
    start: 822, end: 936,
    posA: [OX - 0.6, 1.65, -2.2], posB: [OX + 0.05, 1.42, -2.95],
    lookA: [OX + 0.35, 1.15, -4.1], lookB: [OX + 0.35, 1.18, -4.1],
    fov: 40,
  },
];
const shotAt = shotAtFactory(SHOTS);

const walk = (f: number, f0: number, f1: number, a: V3, b: V3) => {
  const k = clamp01((f - f0) / (f1 - f0));
  const p: V3 = [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  const rotY = Math.atan2(b[0] - a[0], b[2] - a[2]);
  const ph = f * 0.52;
  return { p, rotY, legR: Math.sin(ph) * 0.5, legL: Math.sin(ph + Math.PI) * 0.5, bob: Math.abs(Math.sin(ph)) * 0.03, k };
};

const pressAt = (f: number, land: number) =>
  clamp01(f < land - 12 ? 0 : f < land ? (f - (land - 12)) / 12 : f < land + 10 ? 1 - (f - land) / 10 : 0);

const PROTA = { shirt: "#35618E", lowerColor: "#4A3B2C" };

const Scene: React.FC<{ frame: number }> = ({ frame: f }) => {
  const shot = SHOTS[shotAt(f)];
  const raw = clamp01((f - shot.start) / Math.max(1, shot.end - shot.start));
  const { pos, look } = camAt(shot, raw);
  const camPos = addV(pos, driftPos(f));
  const camLook = addV(look, driftLook(f));

  /* rantai bisikan S1 */
  const hops: [number, number, V3, V3][] = [
    [18, 44, [-3.55, 1.78, 0.55], [-1.42, 1.66, 0.32]],
    [48, 74, [-1.42, 1.66, 0.32], [0.35, 1.88, 4.62]],
    [78, 104, [0.35, 1.88, 4.62], [-1.42, 1.66, 0.32]],
  ];
  /* S6: protagonis membawa berkas — MEMUTARI ujung kiri loket
     (jalur lurus menembus loket pada versi pertama), lalu naik tangga */
  const carryA = walk(f, 474, 504, [OX - 0.5, 0, 0.75], [OX - 3.0, 0, 0.95]);
  const carryB = walk(f, 504, 527, [OX - 3.0, 0, 0.95], [OX - 3.0, 0, -2.05]);
  const carryC = walk(f, 527, 556, [OX - 3.0, 0, -2.05], [OX - 0.3, 0.36, -3.15]);
  const prota6 = f < 504 ? carryA : f < 527 ? carryB : carryC;

  return (
    <>
      <color attach="background" args={["#a9cbe9"]} />
      <fog attach="fog" args={["#b8cfe4", 20, 48]} />
      <mesh scale={60} position={[15, 4, 0]}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshBasicMaterial map={skyTex()} side={THREE.BackSide} fog={false} />
      </mesh>
      <hemisphereLight args={["#cfe5ff", "#8a7a5f", 0.8]} />
      <directionalLight
        position={[7, 10, 5]} intensity={2.1} color="#ffd9a8" castShadow
        shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004}
        shadow-camera-left={-15} shadow-camera-right={15}
        shadow-camera-top={15} shadow-camera-bottom={-15}
        shadow-camera-near={1} shadow-camera-far={32}
      />
      <directionalLight position={[OX - 6, 6, 6]} intensity={0.9} color="#ffe9c4" />
      <directionalLight position={[-6, 4, -3]} intensity={0.5} color="#bcd2ff" />
      <RigCam pos={camPos} look={camLook} fov={shot.fov} />

      {/* ================= WARUNG (S1–S2) ================= */}
      {f < 192 && (
        <group>
          <WarungSet frame={f} />
          <Fig p={[-3.6, 0, -2.62]} face="keeper" gear={{ kind: "kerudung", color: "#7a4a63" }}
            shirt="#8a5a44" lowerColor="#5d4a68" rotY={0.12}
            armR={-0.72 + Math.sin(f * 0.11) * 0.09} armL={-0.25} headRx={0.06} />
          {/* pelanggan kiri berponsel — sumber bisikan */}
          <Fig p={[-3.7, 0, 0.13]} face="type" gear={{ kind: "cap", color: "#4a6b8a" }}
            shirt="#7a4a3a" lowerColor="#3d3d44" seated
            armR={-1.0} armL={-1.0} armRz={-0.2} armLz={0.2} headRx={0.32} />
          <group position={[-3.7, 1.02, 0.44]} rotation={[-0.35, 0, 0]}><HandPhone /></group>

          {f < 110 ? (
            <group>
              {/* protagonis duduk membaca ponsel di meja */}
              <Fig p={[-1.6, 0, -0.42]} face={f < 60 ? "type" : "sad"} gear={{ kind: "peci" }}
                shirt={PROTA.shirt} lowerColor={PROTA.lowerColor} seated s={1.04}
                armR={-0.7} armL={-0.65} armRz={-0.2} armLz={0.2} headRx={0.38} />
              <group position={[-1.42, 0.7, 0.05]} rotation={[-0.5, 0.15, 0]}><HandPhone /></group>
            </group>
          ) : (
            /* S2: berdiri & berjalan ke jalan */
            (() => {
              const w2 = walk(f, 110, 178, [-1.6, 0, 0.9], [3.0, 0, 4.4]);
              const moving = f < 176;
              return (
                <group position={w2.p} rotation={[0, w2.rotY, 0]}>
                  <Fig p={[0, 0, 0]} face="calm" gear={{ kind: "peci" }}
                    shirt={PROTA.shirt} lowerColor={PROTA.lowerColor} s={1.04}
                    armR={-0.3} armL={-0.3}
                    legRfwd={moving ? w2.legR : 0} legLfwd={moving ? w2.legL : 0}
                    bobY={moving ? w2.bob : 0} />
                </group>
              );
            })()
          )}
          {/* warga berdiri kanan berponsel */}
          <group position={[0.2, 0, 4.35]} rotation={[0, Math.PI - 0.35, 0]}>
            <Fig p={[0, 0, 0]} face="type" shirt="#5d7a4a" lowerColor="#4c4238"
              armR={-1.0} armL={-1.0} armRz={-0.2} armLz={0.2} headRx={0.32} />
          </group>
          <group position={[0.2, 1.02, 4.05]} rotation={[-0.35, Math.PI, 0]}><HandPhone /></group>
          {/* gelembung bisikan melayang antarponsel */}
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

      {/* ================= KANTOR (S3–S9) ================= */}
      {f >= 192 && (
        <group>
          <OfficeSet p={[OX, 0, 0]}
            done={f >= 750 ? 4 : f >= 628 ? 3 : f >= 428 ? 2 : f >= 240 ? 1 : 0}
            year={f < 300 ? 2005 : f < 362 ? 2005 + ((f - 300) / 62) * 7 : f < 580 ? 2012 : f < 750 ? 2019 : 2024} />

          {/* bidikan 3–4: loket */}
          {f < 474 && (
            <group>
              <Fig p={[OX + 0.1, 0, -1.55]} face="keeper" gear={{ kind: "cap", color: "#5d6d4a" }}
                shirt="#707a5f" lowerColor="#3d3d44" rotY={0.1}
                armR={f >= 228 && f < 250 ? -1.05 : f >= 416 && f < 438 ? -1.05 : -0.45}
                armL={-0.3 + Math.sin(f * 0.07) * 0.045} headRx={0.12 + Math.sin(f * 0.05) * 0.022} />
              <Fig p={[OX - 0.5, 0, 0.75]} face="calm" gear={{ kind: "peci" }}
                shirt={PROTA.shirt} lowerColor={PROTA.lowerColor} rotY={Math.PI + 0.15} s={1.04}
                armR={-0.35} armL={-0.35} headRx={0.1}
                headRy={-0.28 * seg(f, 295, 315) * (1 - seg(f, 362, 384))} />
              <DocumentProp p={[OX - 0.15, COUNTER_DOC_Y, -0.45]} ry={0.12}
                stamps={f >= 428 ? 2 : f >= 240 ? 1 : 0} />
              <StampProp p={[OX - 0.15, COUNTER_DOC_Y + 0.05, -0.45]}
                press={f < 330 ? pressAt(f, 240) : pressAt(f, 428)} />
            </group>
          )}

          {/* bidikan 5: membawa berkas naik tangga */}
          {f >= 474 && f < 580 && (
            <group>
              <Fig p={[OX + 0.1, 0, -1.55]} face="keeper" gear={{ kind: "cap", color: "#5d6d4a" }}
                shirt="#707a5f" lowerColor="#3d3d44" rotY={0.1} armR={-0.3} armL={-0.3} headRx={0.08} />
              <Fig p={[OX + 1.15, 0.36, -4.9]} face="keeper" gear={{ kind: "cap", color: "#44586e" }}
                shirt="#5f6d7a" lowerColor="#3d3d44" rotY={-0.25} armR={-0.3} armL={-0.3} />
              <group position={prota6.p} rotation={[0, prota6.rotY, 0]}>
                <Fig p={[0, 0, 0]} face="calm" gear={{ kind: "peci" }}
                  shirt={PROTA.shirt} lowerColor={PROTA.lowerColor} s={1.04}
                  armR={-0.55} armL={-0.55} armRz={-0.15} armLz={0.15} headRx={0.12}
                  legRfwd={f < 554 ? prota6.legR : 0} legLfwd={f < 554 ? prota6.legL : 0}
                  bobY={f < 554 ? prota6.bob : 0} />
                {/* map berkas di kedua tangan */}
                <group position={[0, 1.02, 0.34]} rotation={[-0.25, 0, 0]}>
                  <mesh castShadow>
                    <boxGeometry args={[0.4, 0.03, 0.52]} />
                    <meshStandardMaterial color="#8a4a2e" roughness={0.85} />
                  </mesh>
                </group>
              </group>
              {f >= 548 && (
                <DocumentProp p={[OX + 0.35, MAIN_DOC_Y, -4.1]} ry={-0.1} stamps={2} />
              )}
              <Fig p={[OX + 1.7, 0, 1.9]} face="calm" shirt="#6b5a7a" lowerColor="#3d3d44"
                rotY={Math.PI - 0.3} armR={-0.3} armL={-0.3} />
            </group>
          )}

          {/* bidikan 6–7: meja utama, stempel 3 & 4, dorong masuk */}
          {f >= 580 && (
            <group>
              <Fig p={[OX + 1.15, 0.36, -4.9]} face="keeper" gear={{ kind: "cap", color: "#44586e" }}
                shirt="#5f6d7a" lowerColor="#3d3d44" rotY={-0.25}
                armR={f >= 616 && f < 638 ? -1.05 : f >= 738 && f < 760 ? -1.05 : -0.45}
                armL={-0.3 + Math.sin(f * 0.06 + 1) * 0.045} headRx={0.12 + Math.sin(f * 0.045 + 1) * 0.022} />
              <Fig p={f < 822 ? [OX - 1.35, 0.36, -3.35] : [OX - 1.5, 0.36, -3.6]}
                face={f >= 760 ? "proud" : "calm"} gear={{ kind: "peci" }}
                shirt={PROTA.shirt} lowerColor={PROTA.lowerColor} rotY={2.5} s={1.04}
                armR={-0.25} armL={-0.25} />
              <DocumentProp p={[OX + 0.35, MAIN_DOC_Y, -4.1]} ry={-0.1}
                scale={f >= 822 ? 1.25 : 1}
                stamps={f >= 750 ? 4 : f >= 628 ? 3 : 2} />
              {f < 822 && (
                <StampProp p={[OX + 0.35, MAIN_DOC_Y + 0.05, -4.1]}
                  press={f < 700 ? pressAt(f, 628) : pressAt(f, 750)} />
              )}
            </group>
          )}
        </group>
      )}
    </>
  );
};

export const HokageBagian1: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "#a9cbe9" }}>
      <ThreeCanvas
        width={1080} height={1920} shadows
        camera={{ fov: 46, position: [2, 1.7, 7], near: 0.1, far: 220 }}
        gl={{ antialias: true }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.06;
        }}
      >
        <Scene frame={frame} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

export default HokageBagian1;
