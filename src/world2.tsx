import React from "react";
import * as THREE from "three";
import { ctex, lcg, clamp01, type V3 } from "./rig";
import { DynTex, genLogoTexture, drawSilhouette } from "./screens2";

// ============================================================
// SET WARUNG + JALAN KAMPUNG (geografi persisten Bagian 1;
// meter, x+ = timur, z+ = selatan/jalan):
//   warung ......... x −4.6..0.4, dinding belakang z=−3.4,
//                    konter z=−1.7, atap miring y≈2.9
//   meja Bimo ...... (−1.6, 0, 0.25); Bimo duduk (−1.6,0,−0.42)
//   LAYAR RAKSASA .. (0.85, 0, −0.15) rotY −0.30 — "HP raksasa"
//                    di samping Bimo, memperbesar isi HP-nya
//   PLAKAT GEN ..... TENGAH papan nama warung (−2.1, 2.42, −3.345),
//                    cakram kayu Ø0.67 + logo Ø0.60 UNLIT (REVISI v2)
//   papan harga .... (−3.55, 1.72, −3.36)
//   meja pelanggan . (−3.7, 0, 0.75)
//   jalan aspal .... z 3.4..6.6; rumah seberang z 11..14
//   papan poster ... (4.7, 0, −0.9) rotY 0.38 (adegan S10)
//   motor parkir ... (2.9, 0, 2.0)
// Material: tekstur prosedural ber-noise/grunge (gerbang
// SenDesign: tidak ada permukaan besar berwarna datar polos).
// ============================================================

const rep = (t: THREE.Texture, x: number, y: number) => {
  t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y);
  return t;
};

export const dirtTex = () => rep(ctex("fans-dirt", 512, 512, (g) => {
  g.fillStyle = "#8a6f4d"; g.fillRect(0, 0, 512, 512);
  const rnd = lcg(71);
  for (let i = 0; i < 5200; i++) {
    g.fillStyle = `rgba(${40 + rnd() * 60 | 0},${30 + rnd() * 45 | 0},${15 + rnd() * 30 | 0},${0.05 + rnd() * 0.13})`;
    g.fillRect(rnd() * 512, rnd() * 512, 2 + rnd() * 5, 2 + rnd() * 4);
  }
  for (let i = 0; i < 260; i++) { // rumput liar
    g.strokeStyle = `rgba(${60 + rnd() * 40 | 0},${110 + rnd() * 50 | 0},40,${0.25 + rnd() * 0.3})`;
    g.lineWidth = 1.6;
    const x = rnd() * 512, y = rnd() * 512;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd() * 6 - 3, y - 5 - rnd() * 7); g.stroke();
  }
}), 10, 10);

export const asphaltTex = () => rep(ctex("fans-asphalt", 512, 512, (g) => {
  g.fillStyle = "#5b5e63"; g.fillRect(0, 0, 512, 512);
  const rnd = lcg(97);
  for (let i = 0; i < 7000; i++) {
    const v = 60 + rnd() * 70;
    g.fillStyle = `rgba(${v},${v},${v + 6},${0.06 + rnd() * 0.12})`;
    g.fillRect(rnd() * 512, rnd() * 512, 2 + rnd() * 3, 2 + rnd() * 3);
  }
  g.strokeStyle = "rgba(30,30,34,0.35)"; g.lineWidth = 2;
  for (let i = 0; i < 7; i++) { // retakan
    let x = rnd() * 512, y = rnd() * 512;
    g.beginPath(); g.moveTo(x, y);
    for (let j = 0; j < 5; j++) { x += rnd() * 44 - 22; y += rnd() * 30 - 15; g.lineTo(x, y); }
    g.stroke();
  }
  for (let i = 0; i < 12; i++) { // tambalan gelap
    g.fillStyle = `rgba(28,28,32,${0.08 + rnd() * 0.1})`;
    g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 20 + rnd() * 46, 12 + rnd() * 26, rnd() * 3, 0, Math.PI * 2); g.fill();
  }
}), 8, 2);

export const woodTex = (key: string, base = "#6d4c2f") => rep(ctex(`fans-wood-${key}`, 256, 256, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  const rnd = lcg(key.length * 31 + 5);
  for (let p = 0; p < 4; p++) {
    const y0 = p * 64;
    for (let i = 0; i < 16; i++) {
      g.strokeStyle = `rgba(30,18,6,${0.10 + rnd() * 0.15})`; g.lineWidth = 1 + rnd() * 1.6;
      const y = y0 + 6 + rnd() * 52;
      g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + rnd() * 4 - 2, 170, y + rnd() * 4 - 2, 256, y); g.stroke();
    }
    g.fillStyle = "rgba(15,8,2,0.55)"; g.fillRect(0, y0, 256, 3);
  }
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(20,12,4,${rnd() * 0.12})`; g.fillRect(rnd() * 256, rnd() * 256, 3, 2); }
}), 1, 1);

export const wallTex = (base: string) => rep(ctex(`fans-wall-${base}`, 256, 256, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  const rnd = lcg(base.length * 17 + 3);
  for (let i = 0; i < 1500; i++) {
    g.fillStyle = `rgba(${90 + rnd() * 60 | 0},${80 + rnd() * 50 | 0},${60 + rnd() * 40 | 0},${0.04 + rnd() * 0.07})`;
    g.fillRect(rnd() * 256, rnd() * 256, 2 + rnd() * 4, 2 + rnd() * 4);
  }
  for (let i = 0; i < 9; i++) { // noda lembab menurun
    const x = rnd() * 256;
    const grd = g.createLinearGradient(0, 0, 0, 130);
    grd.addColorStop(0, "rgba(70,60,40,0.20)"); grd.addColorStop(1, "rgba(70,60,40,0)");
    g.fillStyle = grd; g.fillRect(x, rnd() * 60, 8 + rnd() * 16, 130);
  }
}), 2, 1);

const roofTex = () => rep(ctex("fans-roof", 256, 256, (g) => {
  g.fillStyle = "#7a4a38"; g.fillRect(0, 0, 256, 256);
  const rnd = lcg(41);
  for (let x = 0; x < 256; x += 18) {
    g.fillStyle = "rgba(0,0,0,0.28)"; g.fillRect(x, 0, 3, 256);
    g.fillStyle = "rgba(255,220,190,0.10)"; g.fillRect(x + 4, 0, 4, 256);
  }
  for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(30,15,8,${rnd() * 0.16})`; g.fillRect(rnd() * 256, rnd() * 256, 3, 3); }
}), 3, 2);

/* burung jauh (siluet dua lengkung sayap) + umbul-umbul segitiga */
const birdTex = () => ctex("fans-bird", 128, 64, (g) => {
  g.clearRect(0, 0, 128, 64);
  g.strokeStyle = "rgba(38,49,75,0.85)"; g.lineWidth = 6; g.lineCap = "round";
  g.beginPath(); g.arc(38, 42, 22, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
  g.beginPath(); g.arc(90, 42, 22, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
  g.fillStyle = "rgba(38,49,75,0.85)";
  g.beginPath(); g.ellipse(64, 40, 7, 5, 0, 0, Math.PI * 2); g.fill();
});

const pennantTex = (color: string) => ctex(`fans-pennant-${color}`, 64, 80, (g) => {
  g.clearRect(0, 0, 64, 80);
  g.fillStyle = color;
  g.beginPath(); g.moveTo(4, 2); g.lineTo(60, 2); g.lineTo(32, 76); g.closePath(); g.fill();
  g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(2, 0, 60, 5);
});

const smokeTex = () => ctex("fans-smoke", 128, 128, (g) => {
  const grd = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  grd.addColorStop(0, "rgba(235,232,228,0.55)");
  grd.addColorStop(0.6, "rgba(225,222,218,0.25)");
  grd.addColorStop(1, "rgba(225,222,218,0)");
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
});

/* ---------- papan & poster (tekstur statis terbaca) ---------- */
export const warungSignTex = () => ctex("fans-wsign2", 1024, 288, (g) => {
  // REVISI v2 (Falken 6 Des 01:43): plakat Gen kini di TENGAH papan —
  // teks mengapit: WARUNG di kiri, KOPI di kanan, SEDERHANA kecil di
  // bawah; zona tengah (x 405..619, y 18..232) dibiarkan kosong untuk
  // cakram plakat 3D yang dipasang tepat di tengah papan.
  g.fillStyle = "#274b73"; g.fillRect(0, 0, 1024, 288);
  g.strokeStyle = "#f2c94c"; g.lineWidth = 10; g.strokeRect(14, 14, 996, 260);
  g.fillStyle = "#ffffff"; g.font = "900 86px Arial, sans-serif";
  g.textBaseline = "middle";
  g.textAlign = "right"; g.fillText("WARUNG", 388, 128);
  g.textAlign = "left"; g.fillText("KOPI", 636, 128);
  g.fillStyle = "#f2c94c"; g.font = "700 34px Arial, sans-serif";
  g.textAlign = "center";
  g.fillText("— SEDERHANA —", 512, 258);
});

export const priceBoardTex = () => ctex("fans-price", 512, 512, (g) => {
  g.fillStyle = "#2e2a24"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 4; g.strokeRect(16, 16, 480, 480);
  g.fillStyle = "#fff"; g.textAlign = "left"; g.textBaseline = "alphabetic";
  g.font = "900 64px Arial, sans-serif"; g.fillText("HARGA", 48, 96);
  g.font = "700 56px Arial, sans-serif";
  g.fillText("KOPI ..... 5RB", 48, 196);
  g.fillText("TEH ....... 4RB", 48, 286);
  g.fillText("GORENGAN 2RB", 48, 376);
  g.fillStyle = "#f2c94c"; g.font = "700 44px Arial, sans-serif";
  g.fillText("MIE REBUS 8RB", 48, 462);
});

export const posterTex = () => ctex("fans-poster", 768, 960, (g) => {
  const grd = g.createLinearGradient(0, 0, 0, 960);
  grd.addColorStop(0, "#f7b733"); grd.addColorStop(1, "#e2603a");
  g.fillStyle = grd; g.fillRect(0, 0, 768, 960);
  // sinar dekoratif
  g.fillStyle = "rgba(255,255,255,0.13)";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.beginPath(); g.moveTo(384, 430);
    g.lineTo(384 + Math.cos(a - 0.1) * 700, 430 + Math.sin(a - 0.1) * 700);
    g.lineTo(384 + Math.cos(a + 0.1) * 700, 430 + Math.sin(a + 0.1) * 700);
    g.closePath(); g.fill();
  }
  g.fillStyle = "#fff"; g.beginPath(); g.arc(384, 430, 268, 0, Math.PI * 2); g.fill();
  drawSilhouette(g, 384, 470, 400, "#26314B");
  g.fillStyle = "#26314B"; g.textAlign = "center";
  g.font = "900 104px Arial, sans-serif"; g.fillText("IDOLA KITA", 384, 806);
  g.fillStyle = "#7a2410"; g.font = "900 62px Arial, sans-serif";
  g.fillText("MAJU BERSAMA", 384, 892);
  g.strokeStyle = "rgba(38,49,75,0.6)"; g.lineWidth = 8; g.strokeRect(10, 10, 748, 940);
});

/* ---------- primitif ---------- */
const B: React.FC<{ p: V3; s: V3; c?: string; tex?: THREE.Texture; r?: V3; rough?: number }> = ({ p, s, c = "#888", tex, r, rough = 0.92 }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <boxGeometry args={s} />
    {tex ? <meshStandardMaterial map={tex} roughness={rough} /> : <meshStandardMaterial color={c} roughness={rough} />}
  </mesh>
);
const Cyl: React.FC<{ p: V3; a: [number, number, number]; c: string; r?: V3; seg?: number; tex?: THREE.Texture }> = ({ p, a, c, r, seg = 14, tex }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <cylinderGeometry args={[a[0], a[1], a[2], seg]} />
    {tex ? <meshStandardMaterial map={tex} roughness={0.92} /> : <meshStandardMaterial color={c} roughness={0.92} flatShading />}
  </mesh>
);

/* ---------- LAYAR RAKSASA (HP raksasa di samping tokoh) ---------- */
export const GiantScreen: React.FC<{
  draw: (g: CanvasRenderingContext2D, W: number, H: number) => void;
}> = ({ draw }) => (
  <group position={[0.85, 0, -0.15]} rotation={[0, -0.30, 0]}>
    {/* dudukan */}
    <B p={[0, 0.06, -0.16]} s={[0.9, 0.12, 0.5]} c="#2c2f36" rough={0.6} />
    <B p={[0, 0.35, -0.16]} s={[0.14, 0.6, 0.14]} c="#2c2f36" rough={0.6} />
    {/* bodi HP raksasa */}
    <mesh position={[0, 1.78, 0]} castShadow>
      <boxGeometry args={[1.56, 2.98, 0.09]} />
      <meshStandardMaterial color="#14161c" roughness={0.38} metalness={0.35} />
    </mesh>
    <mesh position={[0, 2.98, 0.052]}>
      <boxGeometry args={[0.3, 0.045, 0.012]} />
      <meshStandardMaterial color="#2c313c" roughness={0.35} metalness={0.4} />
    </mesh>
    <DynTex w={512} h={1024} draw={draw} size={[1.44, 2.86]} pos={[0, 1.78, 0.052]} />
    {/* tombol daya samping */}
    <B p={[0.8, 2.2, 0]} s={[0.03, 0.3, 0.05]} c="#2c313c" rough={0.5} />
  </group>
);

/* ---------- MOTOR (dipakai parkir + melintas) ---------- */
const MotorBike: React.FC<{ p: V3; rotY: number; rider?: string }> = ({ p, rotY, rider }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <mesh position={[-0.42, 0.3, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.3, 0.3, 0.09, 18]} />
      <meshStandardMaterial color="#1d1d22" roughness={0.9} />
    </mesh>
    <mesh position={[0.48, 0.3, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.3, 0.3, 0.09, 18]} />
      <meshStandardMaterial color="#1d1d22" roughness={0.9} />
    </mesh>
    <B p={[0, 0.52, 0]} s={[0.85, 0.2, 0.24]} c="#a33327" rough={0.45} />
    <B p={[-0.12, 0.72, 0]} s={[0.5, 0.09, 0.3]} c="#22242a" rough={0.7} />
    <B p={[0.52, 0.78, 0]} s={[0.3, 0.07, 0.2]} c="#2c2f36" r={[0, 0, -0.35]} />
    <Cyl p={[0.62, 0.92, 0]} a={[0.02, 0.02, 0.34]} c="#3a3e46" r={[0, 0, 1.1]} />
    {rider && (
      <group>
        {/* pengendara sederhana (latar): torso miring ke setang + kepala */}
        <mesh position={[-0.02, 1.06, 0]} rotation={[0, 0, -0.28]} castShadow>
          <capsuleGeometry args={[0.16, 0.3, 4, 10]} />
          <meshStandardMaterial color={rider} roughness={0.9} />
        </mesh>
        <mesh position={[0.14, 1.44, 0]} castShadow>
          <sphereGeometry args={[0.155, 14, 12]} />
          <meshStandardMaterial color="#3a3f47" roughness={0.6} />
        </mesh>
        <Cyl p={[0.3, 1.06, 0.1]} a={[0.028, 0.028, 0.5]} c="#20242E" r={[0.5, 0, -1.05]} />
        <Cyl p={[0.3, 1.06, -0.1]} a={[0.028, 0.028, 0.5]} c="#20242E" r={[-0.5, 0, -1.05]} />
      </group>
    )}
  </group>
);

/* ---------- SET LENGKAP ---------- */
export const WarungSet: React.FC<{ frame: number }> = ({ frame }) => {
  const smoke = smokeTex();
  return (
    <group>
      {/* tanah + jalan */}
      <mesh position={[0, -0.02, -6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[46, 26]} />
        <meshStandardMaterial map={dirtTex()} roughness={1} />
      </mesh>
      <mesh position={[0, 0.005, 5.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[46, 3.3]} />
        <meshStandardMaterial map={asphaltTex()} roughness={0.97} />
      </mesh>
      {/* trotoar tipis depan warung */}
      <B p={[-2.1, 0.03, 1.95]} s={[6.4, 0.07, 1.1]} c="#9a938a" rough={0.95} />

      {/* ===== WARUNG ===== */}
      <B p={[-2.1, 1.35, -3.45]} s={[5.4, 2.7, 0.14]} tex={wallTex("#cdbb9c")} />
      <B p={[-4.72, 1.35, -2.2]} s={[0.14, 2.7, 2.6]} tex={wallTex("#bfae8e")} />
      {/* tiang depan + konter */}
      {[-4.5, -2.1].map((x, i) => (
        <Cyl key={i} p={[x, 1.45, -1.15]} a={[0.055, 0.055, 2.9]} c="#5d4630" tex={woodTex(`post${i}`, "#6d4c2f")} />
      ))}
      <B p={[-2.1, 0.55, -1.7]} s={[5.0, 1.1, 0.5]} tex={woodTex("counter", "#7a5636")} />
      <B p={[-2.1, 1.13, -1.7]} s={[5.2, 0.07, 0.66]} tex={woodTex("ctop", "#8a6540")} />
      {/* barang di konter: teko, gelas, toples */}
      <Cyl p={[-3.3, 1.28, -1.75]} a={[0.09, 0.11, 0.22]} c="#b9c0c9" />
      {[-2.75, -2.55, -1.45].map((x, i) => (
        <Cyl key={i} p={[x, 1.24, -1.6]} a={[0.045, 0.04, 0.13]} c={i === 1 ? "#c96f2e" : "#7fb3c8"} />
      ))}
      <Cyl p={[-1.0, 1.3, -1.8]} a={[0.13, 0.13, 0.26]} c="#d8cfc0" />
      <B p={[-1.0, 1.46, -1.8]} s={[0.28, 0.05, 0.28]} c="#a33f35" />
      {/* atap seng miring */}
      <B p={[-2.1, 3.06, -2.25]} s={[5.9, 0.07, 3.1]} tex={roofTex()} r={[0.16, 0, 0]} rough={0.8} />
      <B p={[-2.1, 2.78, -3.52]} s={[5.9, 0.5, 0.08]} tex={woodTex("fascia", "#5d4630")} />
      {/* papan nama + papan harga + PLAKAT GEN (REVISI v2: plakat pindah
          ke TENGAH papan nama warung — perintah Falken 6 Des 01:43;
          posisi lama di (-1.28,1.78) menimpa sudut papan nama) */}
      <mesh position={[-2.1, 2.36, -3.36]}>
        <planeGeometry args={[3.2, 0.9]} />
        <meshBasicMaterial map={warungSignTex()} toneMapped={false} />
      </mesh>
      <mesh position={[-3.62, 1.62, -3.36]}>
        <planeGeometry args={[0.78, 0.78]} />
        <meshBasicMaterial map={priceBoardTex()} toneMapped={false} />
      </mesh>
      <group position={[-2.1, 2.42, -3.345]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.335, 0.335, 0.035, 28]} />
          <meshStandardMaterial map={woodTex("plaque", "#5d4630")} roughness={0.9} />
        </mesh>
        <mesh position={[0, 0, 0.02]}>
          <circleGeometry args={[0.30, 40]} />
          <meshBasicMaterial map={genLogoTexture()} toneMapped={false} transparent />
        </mesh>
      </group>
      {/* lampu warung hangat — berkelip halus (REVISI v2: dunia hidup) */}
      <pointLight position={[-2.1, 2.5, -1.9]} color="#ffb45e"
        intensity={14 + Math.sin(frame * 0.9) * 0.7 + Math.sin(frame * 2.7 + 1.3) * 0.5}
        distance={7.5} decay={1.8} />
      <mesh position={[-2.1, 2.62, -1.9]}>
        <sphereGeometry args={[0.05, 10, 8]} />
        <meshBasicMaterial color="#ffd9a0" toneMapped={false} />
      </mesh>
      {/* asap dapur di belakang atap */}
      {[0, 1, 2, 3].map((i) => {
        const ph = ((frame * 0.008) + i * 0.27) % 1;
        return (
          <mesh key={i} position={[-3.6 + Math.sin((frame + i * 40) * 0.02) * 0.14, 3.15 + ph * 1.5, -3.9]} scale={0.7 + ph * 1.3}>
            <planeGeometry args={[0.85, 0.85]} />
            <meshBasicMaterial map={smoke} transparent opacity={0.5 * (1 - ph)} depthWrite={false} />
          </mesh>
        );
      })}
      {/* uap tipis dari teko di konter (penjaga baru menyeduh) */}
      {[0, 1].map((i) => {
        const ph = ((frame * 0.011) + i * 0.5) % 1;
        return (
          <mesh key={i} position={[-3.3 + Math.sin((frame + i * 30) * 0.05) * 0.03, 1.48 + ph * 0.42, -1.75]} scale={0.35 + ph * 0.4}>
            <planeGeometry args={[0.3, 0.3]} />
            <meshBasicMaterial map={smoke} transparent opacity={0.4 * (1 - ph)} depthWrite={false} />
          </mesh>
        );
      })}
      {/* umbul-umbul bergoyang di antara tiang depan warung (lapis depan) */}
      <Cyl p={[0.35, 1.45, -1.15]} a={[0.045, 0.05, 2.9]} c="#5d4630" tex={woodTex("postb", "#6d4c2f")} />
      {[-4.42, -3.95, -3.48, -3.01, -2.54].map((x, i) => (
        <mesh key={i} position={[x, 2.62 - Math.sin(((x + 4.5) / 2.4) * Math.PI) * 0.07, -1.13]}
          rotation={[0, 0, Math.sin(frame * 0.05 + i * 1.3) * 0.09]}>
          <planeGeometry args={[0.17, 0.21]} />
          <meshBasicMaterial map={pennantTex(["#c4534a", "#e0a83c", "#4a7fa5", "#5c8a42", "#e8e2d4"][i % 5])} transparent depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {[-1.95, -1.5, -1.05, -0.6, -0.15, 0.28].map((x, i) => (
        <mesh key={i} position={[x, 2.64 - Math.sin(((x + 2.1) / 2.45) * Math.PI) * 0.06, -1.13]}
          rotation={[0, 0, Math.sin(frame * 0.045 + i * 1.6 + 2) * 0.09]}>
          <planeGeometry args={[0.17, 0.21]} />
          <meshBasicMaterial map={pennantTex(["#4a7fa5", "#e8e2d4", "#c4534a", "#5c8a42", "#e0a83c", "#c4534a"][i % 6])} transparent depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {/* krat botol di ujung timur konter + pot gantung di tiang */}
      <group position={[0.78, 0, -1.62]}>
        <B p={[0, 0.15, 0]} s={[0.56, 0.3, 0.4]} c="#7a4a2e" rough={0.95} />
        <B p={[0, 0.44, 0]} s={[0.56, 0.28, 0.4]} c="#8a5636" rough={0.95} />
        {[-0.18, -0.06, 0.06, 0.18].map((dx, i) => (
          <Cyl key={i} p={[dx, 0.68, i % 2 ? 0.08 : -0.08]} a={[0.032, 0.036, 0.2]} c={i % 2 ? "#3f6b35" : "#6b4a2a"} />
        ))}
      </group>
      <group position={[-2.1, 2.98, -1.02]}>
        <Cyl p={[0, -0.14, 0]} a={[0.008, 0.008, 0.28]} c="#3c342a" />
        <Cyl p={[0, -0.36, 0]} a={[0.09, 0.065, 0.14]} c="#a35c36" />
        <mesh position={[0, -0.22, 0]} castShadow>
          <sphereGeometry args={[0.16, 10, 8]} />
          <meshStandardMaterial color="#557f3e" roughness={1} flatShading />
        </mesh>
      </group>

      {/* meja + bangku Bimo & pelanggan */}
      {([[ -1.6, 0.25], [-3.7, 0.75]] as const).map(([x, z], i) => (
        <group key={i}>
          <B p={[x, 0.6, z]} s={[1.15, 0.06, 0.7]} tex={woodTex(`table${i}`, "#7a5636")} />
          {[[-0.5, -0.28], [0.5, -0.28], [-0.5, 0.28], [0.5, 0.28]].map(([dx, dz], j) => (
            <B key={j} p={[x + dx, 0.29, z + dz]} s={[0.07, 0.58, 0.07]} c="#5d4630" />
          ))}
          <B p={[x, 0.44, z - 0.62]} s={[1.0, 0.06, 0.3]} tex={woodTex(`bench${i}`, "#6d4c2f")} />
          {[[-0.44, -0.62], [0.44, -0.62]].map(([dx, dz], j) => (
            <B key={j} p={[x + dx, 0.2, z + dz]} s={[0.07, 0.4, 0.07]} c="#5d4630" />
          ))}
          <B p={[x, 0.44, z + 0.62]} s={[1.0, 0.06, 0.3]} tex={woodTex(`bench2${i}`, "#6d4c2f")} />
          {[[-0.44, 0.62], [0.44, 0.62]].map(([dx, dz], j) => (
            <B key={j} p={[x + dx, 0.2, z + dz]} s={[0.07, 0.4, 0.07]} c="#5d4630" />
          ))}
        </group>
      ))}
      {/* gelas kopi + piring gorengan di meja Bimo */}
      <Cyl p={[-1.95, 0.7, 0.42]} a={[0.042, 0.036, 0.11]} c="#8a4b2a" />
      <Cyl p={[-1.28, 0.665, 0.1]} a={[0.11, 0.13, 0.03]} c="#e8e2d4" />
      <mesh position={[-1.28, 0.7, 0.1]}>
        <sphereGeometry args={[0.075, 10, 8]} />
        <meshStandardMaterial color="#c98a3a" roughness={0.8} flatShading />
      </mesh>

      {/* ===== PAPAN POSTER (S10) ===== */}
      <group position={[4.7, 0, -0.9]} rotation={[0, 0.38, 0]}>
        <B p={[-1.0, 1.0, -0.06]} s={[0.09, 2.0, 0.09]} c="#5d4630" />
        <B p={[1.0, 1.0, -0.06]} s={[0.09, 2.0, 0.09]} c="#5d4630" />
        <B p={[0, 1.55, -0.03]} s={[2.3, 2.9, 0.06]} tex={woodTex("posterbd", "#6d4c2f")} />
        <mesh position={[0, 1.55, 0.005]}>
          <planeGeometry args={[2.05, 2.56]} />
          <meshBasicMaterial map={posterTex()} toneMapped={false} />
        </mesh>
      </group>

      {/* ===== MOTOR PARKIR + MOTOR MELINTAS (kehidupan jalan, REVISI v2) ===== */}
      <MotorBike p={[2.9, 0, 2.0]} rotY={0.55} />
      {frame >= 434 && frame <= 490 && (
        <MotorBike
          p={[-13 + ((frame - 434) / 56) * 26, 0, 5.0]}
          rotY={0} rider="#4a6b8a" />
      )}
      {frame >= 534 && frame <= 590 && (
        <MotorBike
          p={[13 - ((frame - 534) / 56) * 26, 0, 5.6]}
          rotY={Math.PI} rider="#7a4a3a" />
      )}
      {/* burung jauh melintasi langit di atas atap warung (dua gelombang) */}
      {frame >= 24 && frame <= 170 && [0, 1, 2].map((i) => (
        <mesh key={i}
          position={[-15 + ((frame - 24) / 146) * 32 + i * 1.1, 4.9 - i * 0.4 + Math.sin(frame * 0.3 + i * 2) * 0.07, -1.5 - i * 0.6]}>
          <planeGeometry args={[0.5, 0.25]} />
          <meshBasicMaterial map={birdTex()} transparent depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {frame >= 596 && frame <= 726 && [0, 1].map((i) => (
        <mesh key={i}
          position={[14 - ((frame - 596) / 130) * 30 + i * 1.0, 5.4 - i * 0.45 + Math.sin(frame * 0.27 + i * 2.4) * 0.07, -0.5 - i * 0.6]}>
          <planeGeometry args={[0.48, 0.24]} />
          <meshBasicMaterial map={birdTex()} transparent depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      ))}

      {/* ===== LATAR: rumah seberang, pohon, tiang, jemuran ===== */}
      {([[-9.5, "#b08968"], [-3.5, "#a8b5a0"], [3.0, "#c4a484"], [9.5, "#9db2c4"]] as const).map(([x, col], i) => (
        <group key={i} position={[x, 0, 12.6]}>
          <B p={[0, 1.5, 0]} s={[4.6, 3.0, 3.4]} tex={wallTex(col)} />
          <B p={[0, 3.35, 0]} s={[5.2, 0.85, 4.0]} tex={roofTex()} r={[0, 0, 0]} />
          <B p={[-1.1, 1.35, -1.73]} s={[0.85, 1.5, 0.05]} c="#5d4630" />
          <mesh position={[1.15, 1.8, -1.73]}>
            <planeGeometry args={[0.95, 0.95]} />
            <meshBasicMaterial color="#ffd9a0" toneMapped={false} />
          </mesh>
          <B p={[1.15, 1.8, -1.76]} s={[1.05, 1.05, 0.04]} c="#4a3b2c" />
        </group>
      ))}
      {/* pohon-pohon */}
      {([[-7.6, 8.6, 1.15], [6.4, 9.4, 0.95], [-11.5, 2.0, 1.3], [11.8, 4.5, 1.05], [5.6, -4.6, 1.2], [-8.8, -4.2, 1.0]] as const).map(([x, z, s], i) => (
        <group key={i} position={[x, 0, z]} scale={s} rotation={[0, 0, Math.sin(frame * 0.016 + i * 1.7) * 0.012]}>
          <Cyl p={[0, 1.1, 0]} a={[0.09, 0.13, 2.2]} c="#5d4630" />
          <mesh position={[0, 2.9, 0]} castShadow>
            <sphereGeometry args={[1.25, 12, 10]} />
            <meshStandardMaterial color={i % 2 ? "#4e7a3a" : "#5c8a42"} roughness={1} flatShading />
          </mesh>
          <mesh position={[0.8, 2.3, 0.3]} castShadow>
            <sphereGeometry args={[0.85, 11, 9]} />
            <meshStandardMaterial color="#63914b" roughness={1} flatShading />
          </mesh>
          <mesh position={[-0.75, 2.4, -0.25]} castShadow>
            <sphereGeometry args={[0.8, 11, 9]} />
            <meshStandardMaterial color="#477034" roughness={1} flatShading />
          </mesh>
        </group>
      ))}
      {/* tiang listrik + kabel */}
      {[-8, -4.2, 9].map((x, i) => (
        <group key={i} position={[x, 0, 3.05]}>
          <Cyl p={[0, 2.6, 0]} a={[0.06, 0.075, 5.2]} c="#4c4238" />
          <B p={[0, 4.7, 0]} s={[1.1, 0.08, 0.08]} c="#4c4238" />
        </group>
      ))}
      {/* jemuran bergoyang lembut di timur */}
      <group position={[8.3, 0, 8.8]}>
        <Cyl p={[-1.3, 1.0, 0]} a={[0.035, 0.035, 2.0]} c="#6b5a44" />
        <Cyl p={[1.3, 1.0, 0]} a={[0.035, 0.035, 2.0]} c="#6b5a44" />
        <B p={[0, 1.92, 0]} s={[2.7, 0.03, 0.03]} c="#3c342a" />
        {([["#c4534a", -0.85], ["#e8e2d4", -0.28], ["#4a7fa5", 0.3], ["#e0a83c", 0.88]] as const).map(([col, dx], i) => (
          <group key={i} position={[dx, 1.92, 0]} rotation={[Math.sin(frame * 0.045 + i * 1.7) * 0.07, 0, Math.sin(frame * 0.03 + i) * 0.03]}>
            <B p={[0, -0.3, 0]} s={[0.5, 0.62, 0.02]} c={col} rough={0.95} />
          </group>
        ))}
      </group>
      {/* semak + pot bunga di depan warung */}
      {([[-4.9, 1.3], [0.9, 1.15], [3.9, 0.6], [-5.4, -0.6]] as const).map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.32, 0]} castShadow>
            <sphereGeometry args={[0.34, 10, 8]} />
            <meshStandardMaterial color="#557f3e" roughness={1} flatShading />
          </mesh>
          <Cyl p={[0, 0.1, 0]} a={[0.13, 0.1, 0.2]} c="#a35c36" />
        </group>
      ))}
    </group>
  );
};
