import React from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import {
  RigCam, camAt, shotAtFactory, driftPos, driftLook, addV, seg, clamp01, lerp, easeInOutSoft, ctex,
  type ShotDef, type V3,
} from "./rig";
import { Fig } from "./figures2";
import { CourtSet, Gavel, FolderProp, MapRoomSet, GermanySet, AmericaSet, PhilippinesSet } from "./setsH";

// ============================================================
// HOKAGE IJAZAH — BAGIAN 3 (S20–S29, 1031 frame lokal; master
// terkunci 68,50–102,88 dtk). S20 sidang: gugatan DICABUT
// penggugat sendiri + satu DITOLAK → S21 sapuan peta dunia →
// S22–S24 JERMAN (disertasi diplagiat → gelar ditarik →
// menteri mundur) → S25–S26 AMERIKA (riwayat dikarang →
// dikeluarkan) → S27–S29 FILIPINA (klaim dibesar-besarkan →
// klarifikasi resmi kampus). Tiga kategori dibedakan visual:
// selotip merah / coretan penghapus / dua map berbeda.
// Tanpa nama orang asli — peran generik sesuai narasi.
// ============================================================

export const HOKAGE_B3_FRAMES = 1031;

const CX = 60, MX = 90, GX = 120, AX = 150, PX = 180;

const skyTex = () => ctex("hok-sky", 64, 512, (g) => {
  const grd = g.createLinearGradient(0, 0, 0, 512);
  grd.addColorStop(0, "#6ea3dd"); grd.addColorStop(0.55, "#a9cbe9"); grd.addColorStop(1, "#dcecf7");
  g.fillStyle = grd; g.fillRect(0, 0, 64, 512);
});

// v2 (revisi Falken 6 Des 08:49): kamera DIANGKAT ±+0,4 di semua
// bidikan (target look tetap) → sudut sedikit dari atas, tidak lagi
// datar; tetap natural, bukan high-angle ekstrem.
const SHOTS: ShotDef[] = [
  { // 1 — S20: ruang sidang dari sisi barat (3/4) — kedua map (meja
    // penggugat + meja hakim) dan hakim terbaca sekaligus
    start: 0, end: 125,
    posA: [CX - 5.4, 2.6, 4.3], posB: [CX - 3.6, 2.25, 2.6],
    lookA: [CX + 0.2, 1.05, -2.2], lookB: [CX + 0.1, 1.02, -2.3],
    fov: 50,
  },
  { // 2 — S21: sapuan peta dunia (mulai di ekor napas sebelumnya)
    start: 125, end: 200,
    posA: [MX - 3.4, 2.5, 1.8], posB: [MX + 3.4, 2.35, 1.4],
    lookA: [MX - 1.6, 2.1, -5.2], lookB: [MX + 1.6, 2.1, -5.2],
    fov: 48,
  },
  { // 3 — S22: Jerman, menteri menandatangani surat — kamera dari
    // seberang meja: wajah + surat + tangan terbaca
    start: 200, end: 292,
    posA: [GX - 3.1, 2.5, -5.2], posB: [GX - 2.0, 2.2, -3.9],
    lookA: [GX - 0.3, 1.02, -0.55], lookB: [GX - 0.32, 1.02, -0.6],
    fov: 44,
  },
  { // 4 — S23: Jerman, selotip merah menandai disertasi
    start: 292, end: 388,
    posA: [GX + 2.3, 2.15, 1.3], posB: [GX + 1.3, 1.9, 0.3],
    lookA: [GX + 0.8, 1.1, -1.35], lookB: [GX + 0.8, 1.1, -1.35],
    fov: 40,
  },
  { // 5 — S24: Jerman, gelar ditarik; menteri keluar ruangan
    start: 388, end: 494,
    posA: [GX - 3.8, 2.55, 4.1], posB: [GX - 1.9, 2.25, 2.4],
    lookA: [GX + 1.2, 1.42, -3.4], lookB: [GX + 1.0, 1.37, -3.2],
    fov: 48,
  },
  { // 6 — S25: Amerika, baris riwayat dihapus satu per satu
    start: 494, end: 598,
    posA: [AX - 3.6, 2.4, 2.2], posB: [AX - 1.9, 2.1, 0.7],
    lookA: [AX - 1.2, 1.45, -4.2], lookB: [AX - 1.2, 1.45, -4.2],
    fov: 46,
  },
  { // 7 — S26: Amerika, mengakui di mikrofon lalu keluar — kamera
    // MENYAPU mengikutinya sampai pintu yang menutup
    start: 598, end: 695,
    posA: [AX + 0.2, 2.2, 2.5], posB: [AX + 1.6, 2.1, 2.0],
    lookA: [AX + 1.5, 1.3, -1.8], lookB: [AX + 3.4, 1.25, -2.4],
    mids: [{ at: 0.55, pos: [AX + 1.2, 2.15, 2.2], look: [AX + 3.4, 1.25, -2.4] }],
    fov: 46,
  },
  { // 8 — S27: Filipina, lulusan di gerbang kampus
    start: 695, end: 802,
    posA: [PX - 3.4, 2.4, 3.9], posB: [PX - 1.6, 2.05, 2.1],
    lookA: [PX + 0.1, 1.3, -2.4], lookB: [PX + 0.1, 1.3, -2.4],
    fov: 46,
  },
  { // 9 — S28: Filipina, dua map dibuka — isi vs kosong (lebih dekat)
    start: 802, end: 896,
    posA: [PX - 1.7, 2.05, 1.7], posB: [PX - 0.5, 1.5, 0.5],
    lookA: [PX + 0.05, 0.85, -0.9], lookB: [PX + 0.05, 0.85, -0.9],
    fov: 42,
  },
  { // 10 — S29: Filipina, petugas menunjuk pengumuman resmi (petugas
    // DAN papan sama-sama di dalam bingkai)
    start: 896, end: 1031,
    posA: [PX + 0.2, 2.4, 3.6], posB: [PX + 2.6, 2.25, 2.9],
    lookA: [PX + 2.25, 1.3, -2.9], lookB: [PX + 2.25, 1.3, -2.9],
    fov: 48,
  },
];
const shotAt = shotAtFactory(SHOTS);

const walk = (f: number, f0: number, f1: number, a: V3, b: V3) => {
  const k = clamp01((f - f0) / (f1 - f0));
  const p: V3 = [lerp(a[0], b[0], k), 0, lerp(a[2], b[2], k)];
  const rotY = Math.atan2(b[0] - a[0], b[2] - a[2]);
  const ph = f * 0.52;
  return { p, rotY, legR: Math.sin(ph) * 0.5, legL: Math.sin(ph + Math.PI) * 0.5, bob: Math.abs(Math.sin(ph)) * 0.03, k };
};
const smooth = (x: number) => easeInOutSoft(clamp01(x));

const Scene: React.FC<{ frame: number }> = ({ frame: f }) => {
  const shot = SHOTS[shotAt(f)];
  const raw = clamp01((f - shot.start) / Math.max(1, shot.end - shot.start));
  const { pos, look } = camAt(shot, raw);
  const camPos = addV(pos, driftPos(f));
  const camLook = addV(look, driftLook(f));

  const knock = f < 20 ? Math.max(0, 1 - Math.abs(f - 14) / 5) : 0;
  const pullK = smooth((f - 35) / 35);
  const ministerWalk = walk(f, 448, 488, [GX + 0.6, 0, -1.2], [GX + 4.4, 0, -3.05]);
  const congressWalk = walk(f, 648, 686, [AX + 1.35, 0, -2.2], [AX + 4.25, 0, -2.65]);

  return (
    <>
      <color attach="background" args={["#a9cbe9"]} />
      <fog attach="fog" args={["#b8cfe4", 20, 48]} />
      <mesh scale={110} position={[90, 4, 0]}>
        <sphereGeometry args={[1, 24, 16]} />
        <meshBasicMaterial map={skyTex()} side={THREE.BackSide} fog={false} />
      </mesh>
      <hemisphereLight args={["#cfe5ff", "#8a7a5f", 0.8]} />
      <directionalLight
        position={[70, 12, 6]} intensity={2.0} color="#ffd9a8" castShadow
        shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004}
        shadow-camera-left={-16} shadow-camera-right={16}
        shadow-camera-top={16} shadow-camera-bottom={-16}
        shadow-camera-near={1} shadow-camera-far={40}
      />
      <directionalLight position={[150, 8, 8]} intensity={0.9} color="#ffe9c4" />
      <directionalLight position={[40, 5, -4]} intensity={0.5} color="#bcd2ff" />
      <RigCam pos={camPos} look={camLook} fov={shot.fov} />

      {/* ================= S20: RUANG SIDANG ================= */}
      {f < 125 && (
        <group>
          <CourtSet p={[CX, 0, 0]} />
          <Fig p={[CX + 0.2, 0.72, -4.35]} face="keeper" gear={{ kind: "peci" }}
            shirt="#2E3440" lowerColor="#23262e" seated s={1.05}
            armR={-0.5} armL={-0.4 + Math.sin(f * 0.06) * 0.04} headRx={0.05 + Math.sin(f * 0.05) * 0.02} />
          <Gavel p={[CX + 1.15, 1.79, -3.55]} knock={knock} />
          {/* penggugat: menutup mapnya lalu menariknya kembali */}
          <Fig p={[CX - 1.9, 0, 1.5]} face={f < 40 ? "calm" : "sad"}
            shirt="#7a5a3a" lowerColor="#3d3d44" seated rotY={Math.PI - 0.4}
            armR={-0.6} armL={-0.6} armRz={-0.15} armLz={0.15} headRx={0.15 + Math.sin(f * 0.055 + 2) * 0.025} />
          <group position={[CX - 1.55 - pullK * 0.5, 1.005, 0.35 + pullK * 0.35]} rotation={[0, 0.4 - pullK * 0.25, 0]}>
            <FolderProp p={[0, 0, 0]} label="BERKAS" sub="GUGATAN PERTAMA" color="#8a6a3a" openK={1 - pullK} />
          </group>
          {/* berkas kedua di meja hakim → DITOLAK */}
          <group position={[CX - 0.7, 1.785, -3.5]} rotation={[0, -0.2, 0]}>
            <FolderProp p={[0, 0, 0]} label="BERKAS" sub="GUGATAN KEDUA" color="#5d6d7a" openK={0} ditolak={f >= 95} />
          </group>
          <Fig p={[CX + 1.9, 0, 1.5]} face="calm"
            shirt="#4a5d7a" lowerColor="#3d3d44" seated rotY={Math.PI + 0.4}
            armR={-0.35} armL={-0.35 + Math.sin(f * 0.07 + 1) * 0.04} headRx={0.08} />
          <Fig p={[CX - 1.2, 0.05, 2.65]} face="calm" shirt="#6b5a7a" lowerColor="#3d3d44"
            seated rotY={0.1} armR={-0.3} armL={-0.3} headRy={Math.sin(f * 0.04) * 0.07} />
          <Fig p={[CX + 1.3, 0.05, 3.65]} face="calm" shirt="#5d7a4a" lowerColor="#4A3B2C"
            seated rotY={-0.15} armR={-0.3} armL={-0.3} headRy={Math.sin(f * 0.045 + 3) * 0.07} />
        </group>
      )}

      {/* ================= S21: SAPUAN PETA DUNIA ================= */}
      {f >= 125 && f < 200 && (
        <group>
          <MapRoomSet p={[MX, 0, 0]}
            lit={[seg(f, 155, 180), seg(f, 132, 155), seg(f, 178, 198)]}
            pulse={f / 30} />
          <Fig p={[MX + 3.1, 0, -2.2]} face="calm" gear={{ kind: "peci" }}
            shirt="#35618E" lowerColor="#4A3B2C" rotY={-0.9} s={1.04}
            armR={-0.3} armL={-0.3} headRy={-0.3} />
        </group>
      )}

      {/* ================= JERMAN (S22–S24) ================= */}
      {f >= 200 && f < 494 && (
        <group>
          <GermanySet p={[GX, 0, 0]} t={f / 30}
            signed={smooth((f - 232) / 48)}
            tapes={f >= 356 ? 3 : f >= 330 ? 2 : f >= 304 ? 1 : 0}
            frameK={smooth((f - 398) / 42)} />
          {f < 292 && (
            <Fig p={[GX - 0.45, 0, -0.3]} face="type"
              shirt="#33383F" lowerColor="#23262e" seated rotY={Math.PI - 0.12}
              armR={-0.85 + Math.sin(f * 0.35) * 0.09} armL={-0.45} armRz={-0.2} armLz={0.15} headRx={0.4 + Math.sin(f * 0.05) * 0.018} />
          )}
          {f >= 292 && f < 388 && (
            <group>
              <Fig p={[GX + 0.95, 0, -2.2]} face="type" gear={{ kind: "cap", color: "#5d6d4a" }}
                shirt="#707a5f" lowerColor="#3d3d44" seated rotY={0.15}
                armR={-0.95 + Math.sin(f * 0.4) * 0.06} armL={-0.4} armRz={-0.2} armLz={0.15} headRx={0.38 + Math.sin(f * 0.05 + 1) * 0.02} />
              <Fig p={[GX - 0.45, 0, -0.3]} face="sad"
                shirt="#33383F" lowerColor="#23262e" seated rotY={Math.PI - 0.12}
                armR={-0.4} armL={-0.4} headRx={0.3 + Math.sin(f * 0.045) * 0.02} />
            </group>
          )}
          {f >= 388 && (
            f < 448 ? (
              <Fig p={[GX + 0.6, 0, -1.2]} face="sad"
                shirt="#33383F" lowerColor="#23262e" rotY={0.9}
                armR={-0.25} armL={-0.25} headRx={0.18} />
            ) : (
              <group position={ministerWalk.p} rotation={[0, ministerWalk.rotY, 0]}>
                <Fig p={[0, 0, 0]} face="sad"
                  shirt="#33383F" lowerColor="#23262e"
                  armR={-0.3} armL={-0.3} headRx={0.15}
                  legRfwd={f < 486 ? ministerWalk.legR : 0} legLfwd={f < 486 ? ministerWalk.legL : 0}
                  bobY={f < 486 ? ministerWalk.bob : 0} />
              </group>
            )
          )}
        </group>
      )}

      {/* ================= AMERIKA (S25–S26) ================= */}
      {f >= 494 && f < 695 && (
        <group>
          <AmericaSet p={[AX, 0, 0]} t={f / 30}
            erased={f < 598 ? Math.max(0, f >= 572 ? 3.0 : f >= 546 ? 2 + (f - 546) / 26 : f >= 520 ? 1 + (f - 520) / 26 : (f - 500) / 20) : 3}
            doorK={smooth((f - 668) / 16)} />
          {f < 598 ? (
            <group>
              <Fig p={[AX + 0.6, 0, -3.6]} face={f < 530 ? "calm" : "sad"}
                shirt="#4a3a5e" lowerColor="#2c2c33" rotY={-0.7}
                armR={f >= 545 && f < 578 ? -0.95 : -0.3} armL={-0.3} headRx={0.1 + Math.sin(f * 0.05 + 2) * 0.025} />
              <Fig p={[AX - 0.7, 0, -3.3]} face="type" gear={{ kind: "cap", color: "#5d6d4a" }}
                shirt="#707a5f" lowerColor="#3d3d44" rotY={0.35}
                armR={-1.15} armL={-0.35} armRz={Math.sin(f * 0.45) * 0.16} headRx={0.3} />
            </group>
          ) : (
            f < 648 ? (
              <Fig p={[AX + 1.35, 0, -2.2]} face="sad"
                shirt="#4a3a5e" lowerColor="#2c2c33" rotY={0.5}
                armR={-0.35} armL={-0.35}
                headRx={f >= 608 && f < 642 ? 0.16 + Math.sin((f - 608) * 0.35) * 0.07 : 0.14} />
            ) : (
              <group position={congressWalk.p} rotation={[0, congressWalk.rotY, 0]}>
                <Fig p={[0, 0, 0]} face="sad"
                  shirt="#4a3a5e" lowerColor="#2c2c33"
                  armR={-0.3} armL={-0.3} headRx={0.12}
                  legRfwd={f < 684 ? congressWalk.legR : 0} legLfwd={f < 684 ? congressWalk.legL : 0}
                  bobY={f < 684 ? congressWalk.bob : 0} />
              </group>
            )
          )}
        </group>
      )}

      {/* ================= FILIPINA (S27–S29) ================= */}
      {f >= 695 && (
        <group>
          <PhilippinesSet p={[PX, 0, 0]} t={f / 30} />
          <Fig p={[PX - 0.4, 0, -1.9]} face={f < 802 ? "proud" : "calm"} gear={{ kind: "cap", color: "#c9a44c" }}
            shirt="#e8e2d4" lowerColor="#3d3d44" rotY={f >= 896 ? 0.6 : 0.35} s={1.05}
            armR={-0.55} armL={-0.55} armRz={-0.15} armLz={0.15} headRx={0.1}
            headRy={f >= 896 ? 0.45 * seg(f, 915, 940) : Math.sin(f * 0.04) * 0.08}
            bobY={f < 802 ? Math.abs(Math.sin(f * 0.11)) * 0.012 : 0} />
          {/* map diploma di tangan lulusan */}
          <group position={[PX - 0.22, 1.02, -1.52]} rotation={[-0.3, 0.4, 0]}>
            <FolderProp p={[0, 0, 0]} scale={0.8} label="DIPLOMA" sub="DOKUMEN PRIBADI" color="#a8842c" openK={0} />
          </group>
          <group position={[PX - 0.55, 0.905, -0.9]} rotation={[0, 0.1, 0]}>
            <FolderProp p={[0, 0, 0]} label="DIPLOMA KHUSUS" sub="PROGRAM SOSIAL" color="#a8842c"
              openK={f < 802 ? 0 : smooth((f - 812) / 30)} filled />
          </group>
          <group position={[PX + 0.55, 0.905, -0.9]} rotation={[0, -0.1, 0]}>
            <FolderProp p={[0, 0, 0]} label="GELAR SARJANA" sub="—" color="#5d6d7a"
              openK={f < 802 ? 0 : smooth((f - 848) / 30)} />
          </group>
          {f >= 896 && (
            <Fig p={[PX + 2.5, 0, -2.2]} face="keeper" gear={{ kind: "cap", color: "#31456b" }}
              shirt="#31456b" lowerColor="#2c2c33" rotY={2.31}
              armR={-1.5} armL={-0.3} armRz={-0.35 + Math.sin(f * 0.08) * 0.09} headRx={0.05} />
          )}
        </group>
      )}
    </>
  );
};

export const HokageBagian3: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "#a9cbe9" }}>
      <ThreeCanvas
        width={1080} height={1920} shadows
        camera={{ fov: 46, position: [62, 1.8, 5], near: 0.1, far: 320 }}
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

export default HokageBagian3;
