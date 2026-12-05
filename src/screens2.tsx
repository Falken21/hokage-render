import React from "react";
import * as THREE from "three";
import { useMemo } from "react";
import { GEN_LOGO_PX_W, GEN_LOGO_PX_H, GEN_LOGO_RGB_B64 } from "./GenLogoPixels";
import { clamp01, lerp } from "./rig";

// ============================================================
// LAYAR-LAYAR — semua isi layar digambar prosedural di kanvas
// (sinkron, tanpa aset eksternal). Logo Gen didekode dari data
// piksel asli (GenLogoPixels) → dipakai untuk ikon aplikasi Gen,
// plakat warung, dan cap ikon.
// ============================================================

let _genCv: HTMLCanvasElement | null = null;
export const genLogoCanvas = (): HTMLCanvasElement => {
  if (_genCv) return _genCv;
  const bin = atob(GEN_LOGO_RGB_B64);
  const px = new Uint8ClampedArray(bin.length);
  for (let i = 0; i < bin.length; i++) px[i] = bin.charCodeAt(i);
  const cv = document.createElement("canvas");
  cv.width = GEN_LOGO_PX_W; cv.height = GEN_LOGO_PX_H;
  cv.getContext("2d")!.putImageData(new ImageData(px, GEN_LOGO_PX_W, GEN_LOGO_PX_H), 0, 0);
  _genCv = cv;
  return cv;
};

export const genLogoTexture = (): THREE.CanvasTexture => {
  const t = new THREE.CanvasTexture(genLogoCanvas());
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};

/* ---------- tekstur dinamis: kanvas digambar ulang tiap frame ---------- */
export const DynTex: React.FC<{
  w: number; h: number;
  draw: (g: CanvasRenderingContext2D, W: number, H: number) => void;
  size: [number, number];
  pos?: [number, number, number];
  rot?: [number, number, number];
}> = ({ w, h, draw, size, pos = [0, 0, 0], rot = [0, 0, 0] }) => {
  const { cv, tex } = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return { cv, tex };
  }, [w, h]);
  const g = cv.getContext("2d")!;
  g.clearRect(0, 0, w, h);
  draw(g, w, h);
  tex.needsUpdate = true;
  return (
    <mesh position={pos} rotation={rot}>
      <planeGeometry args={size} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  );
};

/* ---------- helper gambar ---------- */
const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  g.beginPath();
  (g as any).roundRect(x, y, w, h, r);
};
const FONT = "Arial, Helvetica, sans-serif";

/** siluet tokoh generik (kepala+bahu, tangan melambai) — BUKAN orang nyata */
export const drawSilhouette = (g: CanvasRenderingContext2D, cx: number, cy: number, s: number, col = "#20242E") => {
  g.fillStyle = col;
  g.beginPath(); g.arc(cx, cy - s * 0.32, s * 0.30, 0, Math.PI * 2); g.fill(); // kepala
  g.beginPath(); // bahu/badan
  g.moveTo(cx - s * 0.52, cy + s * 0.62);
  g.quadraticCurveTo(cx - s * 0.5, cy + s * 0.05, cx, cy + s * 0.02);
  g.quadraticCurveTo(cx + s * 0.5, cy + s * 0.05, cx + s * 0.52, cy + s * 0.62);
  g.closePath(); g.fill();
  // lengan melambai (kanan naik)
  g.strokeStyle = col; g.lineWidth = s * 0.13; g.lineCap = "round";
  g.beginPath(); g.moveTo(cx + s * 0.38, cy + s * 0.18);
  g.quadraticCurveTo(cx + s * 0.72, cy - s * 0.05, cx + s * 0.78, cy - s * 0.48); g.stroke();
  g.beginPath(); g.arc(cx + s * 0.79, cy - s * 0.55, s * 0.075, 0, Math.PI * 2); g.fill();
};

const drawAvatar = (g: CanvasRenderingContext2D, cx: number, cy: number, r: number, col: string, face = "#fff") => {
  g.fillStyle = col; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  g.fillStyle = face; g.beginPath(); g.arc(cx, cy - r * 0.12, r * 0.52, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#26314B";
  g.beginPath(); g.arc(cx - r * 0.2, cy - r * 0.18, r * 0.07, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(cx + r * 0.2, cy - r * 0.18, r * 0.07, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#26314B"; g.lineWidth = r * 0.09; g.lineCap = "round";
  g.beginPath(); g.arc(cx, cy + r * 0.08, r * 0.26, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
  g.fillStyle = col;
  g.beginPath(); g.moveTo(cx - r * 0.55, cy + r * 0.95);
  g.quadraticCurveTo(cx, cy + r * 0.3, cx + r * 0.55, cy + r * 0.95);
  g.closePath(); g.fill();
};

const drawBadge = (g: CanvasRenderingContext2D, cx: number, cy: number, r: number, n: number) => {
  if (n <= 0) return;
  g.fillStyle = "#E5484D"; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#fff"; g.lineWidth = r * 0.18; g.stroke();
  g.fillStyle = "#fff"; g.font = `900 ${r * 1.15}px ${FONT}`;
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(String(n), cx, cy + r * 0.06);
};

/* ================= LAUNCHER ANDROID =================
   Kisi ikon generik gaya Android + satu ikon aplikasi berlogo
   GEN asli di antara mereka (baris 2, kolom 3 — jauh dari titik
   ketuk jempol di ikon Sosmed baris 2 kolom 1). */
type AppIcon = { label: string; col: string; glyph: string };
const APPS: AppIcon[] = [
  { label: "Pesan", col: "#3FA34D", glyph: "chat" },
  { label: "Kamera", col: "#546E7A", glyph: "camera" },
  { label: "Galeri", col: "#8E6BC8", glyph: "gallery" },
  { label: "Peta", col: "#E8833A", glyph: "pin" },
  { label: "Sosmed", col: "#2D9CDB", glyph: "sosmed" },
  { label: "Musik", col: "#EB5757", glyph: "music" },
  { label: "GEN", col: "#111111", glyph: "gen" },
  { label: "Toko", col: "#27AE60", glyph: "store" },
  { label: "Browser", col: "#2F80ED", glyph: "globe" },
  { label: "Jam", col: "#4F4F4F", glyph: "clock" },
  { label: "Catatan", col: "#F2C94C", glyph: "note" },
  { label: "Setelan", col: "#828282", glyph: "gear" },
];

const drawGlyph = (g: CanvasRenderingContext2D, kind: string, cx: number, cy: number, s: number) => {
  g.strokeStyle = "#fff"; g.fillStyle = "#fff"; g.lineWidth = s * 0.11; g.lineCap = "round"; g.lineJoin = "round";
  const u = s / 2;
  if (kind === "chat") {
    rr(g, cx - u * 0.8, cy - u * 0.62, u * 1.6, u * 1.15, u * 0.3); g.fill();
    g.beginPath(); g.moveTo(cx - u * 0.3, cy + u * 0.5); g.lineTo(cx - u * 0.3, cy + u * 0.85); g.lineTo(cx + u * 0.25, cy + u * 0.5); g.closePath(); g.fill();
    g.fillStyle = "#3FA34D";
    g.beginPath(); g.arc(cx - u * 0.38, cy - u * 0.05, u * 0.11, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(cx + u * 0.05, cy - u * 0.05, u * 0.11, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(cx + u * 0.48, cy - u * 0.05, u * 0.11, 0, Math.PI * 2); g.fill();
  } else if (kind === "camera") {
    rr(g, cx - u * 0.85, cy - u * 0.55, u * 1.7, u * 1.15, u * 0.18); g.stroke();
    g.beginPath(); g.arc(cx, cy, u * 0.36, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(cx + u * 0.55, cy - u * 0.32, u * 0.09, 0, Math.PI * 2); g.fill();
  } else if (kind === "gallery") {
    rr(g, cx - u * 0.8, cy - u * 0.65, u * 1.6, u * 1.3, u * 0.14); g.stroke();
    g.beginPath(); g.arc(cx - u * 0.4, cy - u * 0.28, u * 0.16, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(cx - u * 0.8, cy + u * 0.55); g.lineTo(cx - u * 0.15, cy - u * 0.05); g.lineTo(cx + u * 0.25, cy + u * 0.3); g.lineTo(cx + u * 0.5, cy + u * 0.05); g.lineTo(cx + u * 0.8, cy + u * 0.55); g.closePath(); g.fill();
  } else if (kind === "pin") {
    g.beginPath(); g.moveTo(cx, cy + u * 0.9);
    g.quadraticCurveTo(cx - u * 0.85, cy - u * 0.05, cx - u * 0.62, cy - u * 0.35);
    g.quadraticCurveTo(cx, cy - u * 1.05, cx + u * 0.62, cy - u * 0.35);
    g.quadraticCurveTo(cx + u * 0.85, cy - u * 0.05, cx, cy + u * 0.9); g.fill();
    g.fillStyle = "#E8833A"; g.beginPath(); g.arc(cx, cy - u * 0.28, u * 0.3, 0, Math.PI * 2); g.fill();
  } else if (kind === "sosmed") {
    g.beginPath(); g.arc(cx - u * 0.32, cy - u * 0.18, u * 0.3, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(cx + u * 0.38, cy - u * 0.18, u * 0.3, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(cx - u * 0.85, cy + u * 0.85); g.quadraticCurveTo(cx - u * 0.8, cy + u * 0.15, cx - u * 0.32, cy + u * 0.12); g.quadraticCurveTo(cx, cy + u * 0.35, cx + u * 0.38, cy + u * 0.12); g.quadraticCurveTo(cx + u * 0.9, cy + u * 0.15, cx + u * 0.85, cy + u * 0.85); g.closePath(); g.fill();
  } else if (kind === "music") {
    g.beginPath(); g.arc(cx - u * 0.35, cy + u * 0.45, u * 0.3, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(cx + u * 0.5, cy + u * 0.3, u * 0.3, 0, Math.PI * 2); g.fill();
    g.lineWidth = s * 0.13;
    g.beginPath(); g.moveTo(cx - u * 0.05, cy + u * 0.45); g.lineTo(cx - u * 0.05, cy - u * 0.6); g.lineTo(cx + u * 0.8, cy - u * 0.75); g.lineTo(cx + u * 0.8, cy + u * 0.3); g.stroke();
  } else if (kind === "store") {
    g.beginPath(); g.moveTo(cx - u * 0.65, cy - u * 0.35); g.lineTo(cx + u * 0.65, cy - u * 0.35); g.lineTo(cx + u * 0.5, cy + u * 0.8); g.lineTo(cx - u * 0.5, cy + u * 0.8); g.closePath(); g.stroke();
    g.beginPath(); g.arc(cx, cy - u * 0.35, u * 0.42, Math.PI, 0); g.stroke();
  } else if (kind === "globe") {
    g.beginPath(); g.arc(cx, cy, u * 0.78, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.ellipse(cx, cy, u * 0.36, u * 0.78, 0, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(cx - u * 0.78, cy); g.lineTo(cx + u * 0.78, cy); g.stroke();
  } else if (kind === "clock") {
    g.beginPath(); g.arc(cx, cy, u * 0.78, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy - u * 0.5); g.stroke();
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + u * 0.38, cy + u * 0.2); g.stroke();
  } else if (kind === "note") {
    rr(g, cx - u * 0.6, cy - u * 0.8, u * 1.2, u * 1.6, u * 0.12); g.stroke();
    g.strokeStyle = "#8a6d1f"; g.lineWidth = s * 0.09;
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(cx - u * 0.38, cy - u * 0.35 + i * u * 0.38); g.lineTo(cx + u * 0.38, cy - u * 0.35 + i * u * 0.38); g.stroke(); }
  } else if (kind === "gear") {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      g.beginPath(); g.arc(cx + Math.cos(a) * u * 0.62, cy + Math.sin(a) * u * 0.62, u * 0.17, 0, Math.PI * 2); g.fill();
    }
    g.beginPath(); g.arc(cx, cy, u * 0.62, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#828282"; g.beginPath(); g.arc(cx, cy, u * 0.28, 0, Math.PI * 2); g.fill();
  }
};

export const drawLauncher = (g: CanvasRenderingContext2D, W: number, H: number, tapK = 0) => {
  const u = W / 512;
  const grad = g.createLinearGradient(0, 0, W * 0.3, H);
  grad.addColorStop(0, "#274b73"); grad.addColorStop(0.55, "#1d6f77"); grad.addColorStop(1, "#123a4d");
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  // status bar
  g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(0, 0, W, 44 * u);
  g.fillStyle = "#fff"; g.font = `700 ${25 * u}px ${FONT}`; g.textAlign = "left"; g.textBaseline = "middle";
  g.fillText("16.20", 18 * u, 23 * u);
  g.textAlign = "right"; g.fillText("4G ▰▰▰▱ 82%", W - 16 * u, 23 * u);
  // jam + tanggal besar (widget Android)
  g.textAlign = "center"; g.fillStyle = "#fff";
  g.font = `300 ${86 * u}px ${FONT}`; g.fillText("16.20", W / 2, 128 * u);
  g.font = `500 ${27 * u}px ${FONT}`; g.fillStyle = "rgba(255,255,255,0.85)";
  g.fillText("Sabtu, 6 Desember", W / 2, 182 * u);
  // kisi aplikasi 4 kolom × 3 baris
  const cols = 4, cellW = W / cols, cellH = 178 * u, top = 235 * u;
  APPS.forEach((app, i) => {
    const cx = (i % cols) * cellW + cellW / 2;
    const cy = top + Math.floor(i / cols) * cellH + 62 * u;
    const R = 46 * u;
    const isTap = app.glyph === "sosmed";
    const press = isTap ? 1 - 0.16 * Math.sin(clamp01(tapK) * Math.PI) : 1;
    g.save();
    g.translate(cx, cy); g.scale(press, press); g.translate(-cx, -cy);
    if (app.glyph === "gen") {
      // ikon aplikasi Gen: logo asli dalam kotak rounded khas ikon Android
      g.save();
      rr(g, cx - R, cy - R, R * 2, R * 2, R * 0.42); g.clip();
      g.drawImage(genLogoCanvas(), cx - R, cy - R, R * 2, R * 2);
      g.restore();
      g.strokeStyle = "rgba(255,215,120,0.9)"; g.lineWidth = 3 * u;
      rr(g, cx - R, cy - R, R * 2, R * 2, R * 0.42); g.stroke();
    } else {
      g.fillStyle = app.col;
      rr(g, cx - R, cy - R, R * 2, R * 2, R * 0.42); g.fill();
      drawGlyph(g, app.glyph, cx, cy, R * 1.25);
    }
    g.restore();
    g.fillStyle = "#fff"; g.font = `600 ${24 * u}px ${FONT}`; g.textAlign = "center";
    g.shadowColor = "rgba(0,0,0,0.5)"; g.shadowBlur = 4 * u;
    g.fillText(app.label, cx, cy + R + 26 * u);
    g.shadowBlur = 0;
    if (isTap) drawBadge(g, cx + R - 4 * u, cy - R + 4 * u, 17 * u, 3);
  });
  // dock bawah
  const dockY = H - 118 * u;
  g.fillStyle = "rgba(255,255,255,0.14)"; rr(g, 18 * u, dockY, W - 36 * u, 96 * u, 26 * u); g.fill();
  ["chat", "camera", "globe", "sosmed"].forEach((gl, i) => {
    const cx = (i + 0.5) * cellW, cy = dockY + 48 * u, R = 34 * u;
    const app = APPS.find((a) => a.glyph === gl)!;
    g.fillStyle = app.col; rr(g, cx - R, cy - R, R * 2, R * 2, R * 0.42); g.fill();
    drawGlyph(g, gl, cx, cy, R * 1.2);
  });
  // riak ketukan jempol pada ikon Sosmed (baris 2, kolom 1)
  if (tapK > 0.45) {
    const rk = (tapK - 0.45) / 0.55;
    const sx = 0.5 * cellW, sy = top + cellH + 62 * u;
    g.strokeStyle = `rgba(255,255,255,${0.75 * (1 - rk)})`; g.lineWidth = 5 * u;
    g.beginPath(); g.arc(sx, sy, (46 + rk * 52) * u, 0, Math.PI * 2); g.stroke();
  }
  // indikator halaman
  g.fillStyle = "rgba(255,255,255,0.9)"; g.beginPath(); g.arc(W / 2 - 16 * u, H - 140 * u, 5 * u, 0, Math.PI * 2); g.fill();
  g.fillStyle = "rgba(255,255,255,0.4)"; g.beginPath(); g.arc(W / 2 + 16 * u, H - 140 * u, 5 * u, 0, Math.PI * 2); g.fill();
};

/* ================= UMPAN SOSMED ================= */
export type FeedParams = {
  scroll: number;      // px gulir (ruang 512)
  heartK: number;      // 0..1 hati ditekan di unggahan pujian
  badge: number;       // lencana notifikasi (INTI)
  photo: boolean;      // tampilkan unggahan foto tokoh (S3)
  typing: string | null; // teks yang sedang diketik (S4); null = tanpa bilah ketik
  sentK: number;       // 0..1 gelembung komentar terkirim muncul
  warK: number;        // 0..1 perang komentar (S5)
  blink: number;       // fase kursor
};

const postHeader = (g: CanvasRenderingContext2D, u: number, x: number, y: number, col: string, name: string, sub: string) => {
  drawAvatar(g, x + 34 * u, y + 34 * u, 30 * u, col);
  g.fillStyle = "#1c2733"; g.font = `800 ${27 * u}px ${FONT}`; g.textAlign = "left"; g.textBaseline = "alphabetic";
  g.fillText(name, x + 78 * u, y + 36 * u);
  g.fillStyle = "#7b8a99"; g.font = `500 ${21 * u}px ${FONT}`;
  g.fillText(sub, x + 78 * u, y + 64 * u);
  g.fillStyle = "#9fb0c0"; g.font = `900 ${30 * u}px ${FONT}`; g.textAlign = "right";
  g.fillText("···", 512 * u - x - 6 * u, y + 40 * u); g.textAlign = "left";
};

const actionRow = (g: CanvasRenderingContext2D, u: number, y: number, heartFill: number, likes: string) => {
  const cx = 52 * u, cy = y;
  const s = 1 + 0.35 * Math.sin(clamp01(heartFill) * Math.PI);
  g.save(); g.translate(cx, cy); g.scale(s, s); g.translate(-cx, -cy);
  g.fillStyle = heartFill > 0.4 ? "#E5484D" : "none";
  g.strokeStyle = heartFill > 0.4 ? "#E5484D" : "#5b6b7c"; g.lineWidth = 4.5 * u;
  g.beginPath();
  g.moveTo(cx, cy + 14 * u);
  g.bezierCurveTo(cx - 30 * u, cy - 8 * u, cx - 16 * u, cy - 26 * u, cx, cy - 10 * u);
  g.bezierCurveTo(cx + 16 * u, cy - 26 * u, cx + 30 * u, cy - 8 * u, cx, cy + 14 * u);
  g.closePath(); if (heartFill > 0.4) g.fill(); g.stroke();
  g.restore();
  g.fillStyle = "#5b6b7c"; g.font = `700 ${23 * u}px ${FONT}`; g.textAlign = "left";
  g.fillText(likes, cx + 42 * u, cy + 8 * u);
  // ikon komentar + bagikan (garis sederhana)
  g.strokeStyle = "#5b6b7c"; g.lineWidth = 4.5 * u;
  rr(g, 218 * u, cy - 15 * u, 34 * u, 26 * u, 8 * u); g.stroke();
  g.beginPath(); g.moveTo(228 * u, cy + 10 * u); g.lineTo(228 * u, cy + 22 * u); g.lineTo(242 * u, cy + 10 * u); g.stroke();
  g.fillText("312", 264 * u, cy + 8 * u);
  g.beginPath(); g.moveTo(392 * u, cy + 12 * u); g.quadraticCurveTo(392 * u, cy - 14 * u, 424 * u, cy - 14 * u); g.stroke();
  g.beginPath(); g.moveTo(424 * u, cy - 24 * u); g.lineTo(424 * u, cy - 4 * u); g.lineTo(414 * u, cy - 12 * u); g.moveTo(424 * u, cy - 24 * u); g.lineTo(434 * u, cy - 12 * u); g.stroke();
};

export const drawFeed = (g: CanvasRenderingContext2D, W: number, H: number, p: FeedParams) => {
  const u = W / 512;
  g.fillStyle = "#f4f6f8"; g.fillRect(0, 0, W, H);
  const topY = 92 * u - p.scroll * u;
  // ---------- unggahan PUJIAN ----------
  let y = topY;
  g.fillStyle = "#ffffff"; g.fillRect(0, y, W, 470 * u);
  postHeader(g, u, 22 * u, y + 14 * u, "#E8833A", "Fans Setia", "2 mnt lalu");
  g.fillStyle = "#1c2733"; g.font = `600 ${29 * u}px ${FONT}`; g.textAlign = "left";
  g.fillText("Bangga punya tokoh seperti", 24 * u, y + 128 * u);
  g.fillText("beliau. Kerja nyata untuk", 24 * u, y + 166 * u);
  g.fillText("rakyat, bukan janji manis!", 24 * u, y + 204 * u);
  // kotak gambar: tokoh melambai ke warga (siluet generik)
  const imgY = y + 224 * u;
  const grd = g.createLinearGradient(0, imgY, 0, imgY + 168 * u);
  grd.addColorStop(0, "#ffd98a"); grd.addColorStop(1, "#f2a65a");
  g.fillStyle = grd; g.fillRect(24 * u, imgY, W - 48 * u, 168 * u);
  g.fillStyle = "rgba(255,255,255,0.5)"; g.beginPath(); g.arc(430 * u, imgY + 34 * u, 20 * u, 0, Math.PI * 2); g.fill();
  drawSilhouette(g, 256 * u, imgY + 108 * u, 118 * u);
  actionRow(g, u, y + 436 * u, p.heartK, p.heartK > 0.4 ? "1.248" : "1.247");
  // ---------- unggahan EJEKAN ----------
  y = topY + 486 * u;
  g.fillStyle = "#ffffff"; g.fillRect(0, y, W, 470 * u);
  postHeader(g, u, 22 * u, y + 14 * u, "#607080", "Komentar Sebelah", "1 mnt lalu");
  g.fillStyle = "#1c2733"; g.font = `600 ${29 * u}px ${FONT}`;
  g.fillText("Tokoh itu cuma pencitraan.", 24 * u, y + 128 * u);
  g.fillText("Isinya omong kosong,", 24 * u, y + 166 * u);
  g.fillText("kalian saja yang percaya!", 24 * u, y + 204 * u);
  const img2Y = y + 224 * u;
  const grd2 = g.createLinearGradient(0, img2Y, 0, img2Y + 168 * u);
  grd2.addColorStop(0, "#aebfd0"); grd2.addColorStop(1, "#71869c");
  g.fillStyle = grd2; g.fillRect(24 * u, img2Y, W - 48 * u, 168 * u);
  drawSilhouette(g, 200 * u, img2Y + 108 * u, 118 * u, "#39434f");
  g.fillStyle = "#39434f"; g.font = `900 ${64 * u}px ${FONT}`; g.textAlign = "center";
  g.fillText("?", 330 * u, img2Y + 84 * u); g.fillText("?", 392 * u, img2Y + 130 * u); g.textAlign = "left";
  actionRow(g, u, y + 436 * u, 0, "89");
  // ---------- unggahan FOTO tokoh (S3) ----------
  if (p.photo) {
    y = topY + 972 * u;
    g.fillStyle = "#ffffff"; g.fillRect(0, y, W, 640 * u);
    postHeader(g, u, 22 * u, y + 14 * u, "#2D9CDB", "Kabar Tokoh", "setiap hari");
    const img3Y = y + 96 * u;
    const grd3 = g.createLinearGradient(0, img3Y, 0, img3Y + 420 * u);
    grd3.addColorStop(0, "#ffe3ae"); grd3.addColorStop(1, "#e88f4a");
    g.fillStyle = grd3; g.fillRect(24 * u, img3Y, W - 48 * u, 420 * u);
    g.fillStyle = "rgba(255,255,255,0.55)"; g.beginPath(); g.arc(70 * u, img3Y + 52 * u, 24 * u, 0, Math.PI * 2); g.fill();
    drawSilhouette(g, 256 * u, img3Y + 268 * u, 265 * u);
    g.fillStyle = "#1c2733"; g.font = `600 ${27 * u}px ${FONT}`;
    g.fillText("Menyapa warga lagi hari ini.", 24 * u, y + 560 * u);
    actionRow(g, u, y + 606 * u, 1, "3.412");
  }
  // ---------- lapisan PERANG KOMENTAR (S5) ----------
  if (p.warK > 0) {
    g.fillStyle = "#eef1f4"; g.fillRect(0, 92 * u, W, H - 92 * u);
    g.fillStyle = "#1c2733"; g.font = `800 ${27 * u}px ${FONT}`; g.textAlign = "left";
    g.fillText("Kolom Komentar", 24 * u, 132 * u);
    const comments: [string, string, string][] = [
      ["#E8833A", "Jangan hina tokoh kami!", "Bimo"],
      ["#2D9CDB", "Fakta dong, bukan baper!", "Sebelah"],
      ["#E8833A", "Kami bela terus!", "Loyal"],
      ["#2D9CDB", "Idolamu cuma pencitraan!", "Sebelah"],
      ["#E8833A", "Buktikan omonganmu!", "Bimo"],
      ["#2D9CDB", "Dasar tidak mau mikir!", "Sebelah"],
      ["#E8833A", "Tokoh kami terbaik!", "Loyal"],
      ["#2D9CDB", "Terlalu percaya janji!", "Sebelah"],
    ];
    const n = comments.length;
    comments.forEach(([col, txt, name], i) => {
      const t = clamp01(p.warK * (n + 1.5) - i * 0.9);
      if (t <= 0) return;
      const pop = 0.6 + 0.4 * (1 - Math.pow(1 - t, 3));
      const by = 158 * u + i * 96 * u;
      g.save(); g.translate(24 * u, by); g.scale(pop, pop); g.translate(-24 * u, -by);
      drawAvatar(g, 52 * u, by + 34 * u, 24 * u, col);
      g.fillStyle = "#ffffff"; rr(g, 90 * u, by, 398 * u, 74 * u, 14 * u); g.fill();
      g.fillStyle = "#7b8a99"; g.font = `700 ${17 * u}px ${FONT}`;
      g.fillText(name, 106 * u, by + 24 * u);
      g.fillStyle = "#1c2733"; g.font = `600 ${24 * u}px ${FONT}`;
      g.fillText(txt, 106 * u, by + 54 * u);
      g.restore();
    });
  }
  // ---------- bilah KETIK (S4) ----------
  if (p.typing !== null) {
    const barY = H - 108 * u;
    g.fillStyle = "rgba(238,241,244,0.96)"; g.fillRect(0, barY - 8 * u, W, 116 * u);
    g.fillStyle = "#ffffff"; rr(g, 18 * u, barY + 8 * u, W - 120 * u, 62 * u, 30 * u); g.fill();
    g.strokeStyle = "#c3cedb"; g.lineWidth = 2 * u; rr(g, 18 * u, barY + 8 * u, W - 120 * u, 62 * u, 30 * u); g.stroke();
    g.fillStyle = "#1c2733"; g.font = `600 ${26 * u}px ${FONT}`; g.textAlign = "left";
    const cur = p.blink % 1 < 0.55 ? "|" : "";
    g.fillText((p.typing || "Tulis komentar...") + (p.typing ? cur : ""), 38 * u, barY + 48 * u);
    g.fillStyle = "#2D9CDB"; g.beginPath(); g.arc(W - 52 * u, barY + 39 * u, 30 * u, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#fff"; g.beginPath();
    g.moveTo(W - 66 * u, barY + 52 * u); g.lineTo(W - 38 * u, barY + 38 * u); g.lineTo(W - 66 * u, barY + 26 * u);
    g.lineTo(W - 58 * u, barY + 38 * u); g.closePath(); g.fill();
    if (p.sentK > 0) {
      const pop = 0.5 + 0.5 * (1 - Math.pow(1 - clamp01(p.sentK), 3));
      const by = barY - 108 * u;
      g.save(); g.translate(W - 24 * u, by + 74 * u); g.scale(pop, pop); g.translate(-(W - 24 * u), -(by + 74 * u));
      g.fillStyle = "#2D9CDB"; rr(g, W - 372 * u, by, 348 * u, 74 * u, 14 * u); g.fill();
      g.fillStyle = "#fff"; g.font = `600 ${25 * u}px ${FONT}`; g.textAlign = "right";
      g.fillText("Jangan hina tokohku!!", W - 44 * u, by + 46 * u); g.textAlign = "left";
      g.restore();
    }
  }
  // ---------- header aplikasi (selalu di atas) ----------
  g.fillStyle = "#1f6fb2"; g.fillRect(0, 0, W, 92 * u);
  g.fillStyle = "#fff"; g.font = `900 ${34 * u}px ${FONT}`; g.textAlign = "left"; g.textBaseline = "alphabetic";
  g.fillText("SosMed", 24 * u, 58 * u);
  // lonceng + lencana INTI
  g.strokeStyle = "#fff"; g.lineWidth = 4 * u; g.lineCap = "round";
  g.beginPath(); g.arc(W - 66 * u, 44 * u, 15 * u, Math.PI, 0); g.stroke();
  g.beginPath(); g.moveTo(W - 81 * u, 44 * u); g.lineTo(W - 81 * u, 58 * u); g.lineTo(W - 51 * u, 58 * u); g.lineTo(W - 51 * u, 44 * u); g.stroke();
  g.fillStyle = "#fff"; g.beginPath(); g.arc(W - 66 * u, 64 * u, 5 * u, 0, Math.PI * 2); g.fill();
  drawBadge(g, W - 44 * u, 26 * u, 16 * u, p.badge);
  // ikon rumah/pencarian sederhana
  g.strokeStyle = "rgba(255,255,255,0.85)";
  g.beginPath(); g.arc(W - 128 * u, 42 * u, 12 * u, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(W - 119 * u, 51 * u); g.lineTo(W - 108 * u, 62 * u); g.stroke();
};

/* ================= LAYAR MORF — avatar → ikon ternak (S9) ================= */
export const drawMorph = (g: CanvasRenderingContext2D, W: number, H: number, m: number) => {
  const u = W / 512;
  g.fillStyle = "#f4f6f8"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#1f6fb2"; g.fillRect(0, 0, W, 92 * u);
  g.fillStyle = "#fff"; g.font = `900 ${32 * u}px ${FONT}`; g.textAlign = "left";
  g.fillText("Profil Warga", 24 * u, 58 * u);
  // kartu profil
  g.fillStyle = "#fff"; rr(g, 36 * u, 130 * u, W - 72 * u, 560 * u, 22 * u); g.fill();
  // chip stiker TERLUM muncul bersama morf
  if (m > 0.15) {
    const s = clamp01((m - 0.15) / 0.3);
    g.save(); g.translate(W - 120 * u, 168 * u); g.rotate(-0.1); g.scale(s, s);
    g.fillStyle = "#F6C445"; rr(g, -78 * u, -30 * u, 156 * u, 60 * u, 10 * u); g.fill();
    g.strokeStyle = "#8a6d1f"; g.lineWidth = 3 * u; rr(g, -78 * u, -30 * u, 156 * u, 60 * u, 10 * u); g.stroke();
    g.fillStyle = "#4a3503"; g.font = `900 ${34 * u}px ${FONT}`; g.textAlign = "center";
    g.fillText("TERLUM", 0, 12 * u); g.restore();
  }
  // ---- wajah yang berubah: manusia (m=0) → sapi ikon (m=1) ----
  const cx = W / 2, cy = 360 * u, R = 120 * u;
  // telinga membesar
  g.fillStyle = "#d9a066";
  for (const sgn of [-1, 1]) {
    g.save(); g.translate(cx + sgn * R * (0.82 + 0.3 * m), cy - R * 0.28); g.rotate(sgn * (0.5 + 0.35 * m));
    g.beginPath(); g.ellipse(0, 0, R * (0.16 + 0.24 * m), R * (0.1 + 0.1 * m), 0, 0, Math.PI * 2); g.fill(); g.restore();
  }
  // tanduk tumbuh
  if (m > 0.05) {
    g.fillStyle = "#efe6d0";
    for (const sgn of [-1, 1]) {
      const hh = R * 0.5 * clamp01((m - 0.05) / 0.6);
      g.beginPath();
      g.moveTo(cx + sgn * R * 0.52, cy - R * 0.78);
      g.quadraticCurveTo(cx + sgn * R * 0.86, cy - R * (0.82 + 0.34 * clamp01((m - 0.05) / 0.6)), cx + sgn * R * 0.8, cy - R * 0.78 - hh);
      g.quadraticCurveTo(cx + sgn * R * 0.6, cy - R * 0.66, cx + sgn * R * 0.4, cy - R * 0.72);
      g.closePath(); g.fill();
    }
  }
  // kepala: lingkaran putih → lonjong krem berbercak
  g.fillStyle = m > 0.5 ? "#e8d9bd" : "#ffffff";
  g.beginPath(); g.ellipse(cx, cy, R * (1 + 0.06 * m), R * (1 + 0.16 * m), 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#26314B"; g.lineWidth = 4 * u; g.stroke();
  if (m > 0.3) { // bercak sapi
    g.fillStyle = "rgba(90,62,35,0.55)";
    g.beginPath(); g.ellipse(cx - R * 0.52, cy - R * 0.42, R * 0.26 * m + 4, R * 0.18 * m + 3, 0.4, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(cx + R * 0.58, cy + R * 0.3, R * 0.2 * m + 3, R * 0.15 * m + 3, -0.3, 0, Math.PI * 2); g.fill();
  }
  // mata tetap
  g.fillStyle = "#26314B";
  g.beginPath(); g.ellipse(cx - R * 0.34, cy - R * 0.18, R * 0.07, R * 0.1, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(cx + R * 0.34, cy - R * 0.18, R * 0.07, R * 0.1, 0, 0, Math.PI * 2); g.fill();
  // mulut manusia memudar → moncong sapi muncul
  if (m < 0.7) {
    g.strokeStyle = "#26314B"; g.lineWidth = 5 * u; g.lineCap = "round";
    g.globalAlpha = 1 - m / 0.7;
    g.beginPath(); g.arc(cx, cy + R * 0.22, R * 0.3, Math.PI * 0.2, Math.PI * 0.8); g.stroke();
    g.globalAlpha = 1;
  }
  if (m > 0.25) {
    const a = clamp01((m - 0.25) / 0.5);
    g.globalAlpha = a;
    g.fillStyle = "#e8a2a2";
    g.beginPath(); g.ellipse(cx, cy + R * 0.52, R * 0.52, R * 0.3, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#b96a6a"; g.lineWidth = 3.5 * u; g.stroke();
    g.fillStyle = "#8c4a4a";
    g.beginPath(); g.ellipse(cx - R * 0.2, cy + R * 0.52, R * 0.075, R * 0.11, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(cx + R * 0.2, cy + R * 0.52, R * 0.075, R * 0.11, 0, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 1;
  }
  g.fillStyle = "#1c2733"; g.font = `800 ${32 * u}px ${FONT}`; g.textAlign = "center";
  g.fillText(m > 0.6 ? "Warga (dianggap ternak)" : "Warga Biasa", cx, 640 * u);
  // garis statistik palsu
  g.fillStyle = "#e3e9ef"; rr(g, 76 * u, 730 * u, W - 152 * u, 26 * u, 13 * u); g.fill();
  rr(g, 116 * u, 776 * u, W - 232 * u, 26 * u, 13 * u); g.fill();
  g.fillStyle = "#7b8a99"; g.font = `600 ${24 * u}px ${FONT}`;
  g.fillText("Begitu mudahnya manusia dilabeli.", cx, 880 * u);
};

/* ================= TV RUANG KELUARGA (Bagian 2 — S11) =================
   Siaran kabar: tokoh (siluet generik) menyapa dari layar TV. */
export const drawTV = (g: CanvasRenderingContext2D, W: number, H: number) => {
  const u = W / 512;
  const grd = g.createLinearGradient(0, 0, 0, H);
  grd.addColorStop(0, "#ffe3ae"); grd.addColorStop(1, "#e88f4a");
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  g.fillStyle = "rgba(255,255,255,0.5)";
  g.beginPath(); g.arc(W - 60 * u, 44 * u, 22 * u, 0, Math.PI * 2); g.fill();
  drawSilhouette(g, W / 2, H * 0.52, 150 * u);
  // pita judul bawah ala siaran berita
  g.fillStyle = "rgba(20,26,34,0.88)"; g.fillRect(0, H - 64 * u, W, 64 * u);
  g.fillStyle = "#E5484D"; g.fillRect(0, H - 64 * u, 118 * u, 64 * u);
  g.fillStyle = "#fff"; g.font = `900 ${25 * u}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("KABAR", 59 * u, H - 31 * u);
  g.textAlign = "left"; g.font = `600 ${24 * u}px ${FONT}`;
  g.fillText("Tokoh menyapa warga lagi hari ini", 134 * u, H - 31 * u);
  // sudut "SETIAP HARI"
  g.fillStyle = "rgba(20,26,34,0.55)"; rr(g, W - 128 * u, 14 * u, 114 * u, 30 * u, 8 * u); g.fill();
  g.fillStyle = "#fff"; g.font = `700 ${17 * u}px ${FONT}`; g.textAlign = "center";
  g.fillText("SETIAP HARI", W - 71 * u, 30 * u);
  g.textAlign = "left"; g.textBaseline = "alphabetic";
};

/* ================= KARTU BERITA ESTAFET (Bagian 2 — S17) ================= */
export const drawNewsCard = (g: CanvasRenderingContext2D, W: number, H: number) => {
  const u = W / 256;
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#E5484D"; rr(g, 12 * u, 12 * u, 86 * u, 34 * u, 8 * u); g.fill();
  g.fillStyle = "#fff"; g.font = `900 ${22 * u}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("BERITA", 55 * u, 30 * u);
  g.fillStyle = "#39434f"; g.beginPath(); g.arc(W - 26 * u, 29 * u, 8 * u, 0, Math.PI * 2); g.fill();
  drawSilhouette(g, 52 * u, 118 * u, 62 * u, "#26314B");
  g.fillStyle = "#c7d0da";
  rr(g, 96 * u, 66 * u, 146 * u, 17 * u, 8 * u); g.fill();
  rr(g, 96 * u, 94 * u, 122 * u, 17 * u, 8 * u); g.fill();
  rr(g, 96 * u, 122 * u, 134 * u, 17 * u, 8 * u); g.fill();
  g.fillStyle = "#E5484D"; g.font = `800 ${19 * u}px ${FONT}`; g.textAlign = "left";
  g.fillText("BARU SAJA", 96 * u, 158 * u);
  g.textBaseline = "alphabetic";
};

/* ================= ALGORITMA (Bagian 2 — S19) =================
   Tumpukan kartu konten: kartu paling marah NAIK ke paling atas. */
export type AlgoParams = { rise: number; pulse: number };
export const drawAlgo = (g: CanvasRenderingContext2D, W: number, H: number, p: AlgoParams) => {
  const u = W / 512;
  g.fillStyle = "#f4f6f8"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#1f6fb2"; g.fillRect(0, 0, W, 92 * u);
  g.fillStyle = "#fff"; g.font = `900 ${34 * u}px ${FONT}`; g.textAlign = "left"; g.textBaseline = "alphabetic";
  g.fillText("Untukmu", 24 * u, 58 * u);
  g.fillStyle = "rgba(255,255,255,0.85)"; g.font = `600 ${22 * u}px ${FONT}`;
  g.fillText("diurutkan algoritma", 24 * u, 84 * u);
  type Card = { col: string; name: string; txt: string; tag: string; tagCol: string; angry?: boolean };
  const cards: Card[] = [
    { col: "#7fb3c8", name: "Info Warga", txt: "Jadwal kunjungan kerja diumumkan", tag: "BIASA", tagCol: "#7b8a99" },
    { col: "#E8833A", name: "Kabar Baik", txt: "Bantuan untuk warga dibagikan", tag: "HANGAT", tagCol: "#d97a25" },
    { col: "#3FA34D", name: "Pasar Pagi", txt: "Harga bahan pokok pekan ini", tag: "INFO", tagCol: "#3FA34D" },
    { col: "#E5484D", name: "Suara Panas", txt: "Tokoh itu GAGAL TOTAL! Janjinya bohong semua!", tag: "PALING RAMAI", tagCol: "#E5484D", angry: true },
    { col: "#607080", name: "Curhat Warga", txt: "Kecewa berat dengan hasil hari ini", tag: "SEDIH", tagCol: "#607080" },
  ];
  const slotH = 168 * u, topY = 116 * u;
  const slotOf = (i: number): number => {
    if (i === 3) return 3 - 3 * p.rise;
    if (i < 3) return i + clamp01((p.rise - (2 - i) / 3) / 0.18);
    return i;
  };
  const order = cards.map((c, i) => ({ c, i, s: slotOf(i) })).sort((a, b) => a.s - b.s);
  for (const { c, i, s } of order) {
    const y = topY + s * slotH;
    const isAngry = !!c.angry;
    const moving = isAngry && p.rise > 0 && p.rise < 1;
    g.save();
    if (moving) { g.shadowColor = "rgba(0,0,0,0.35)"; g.shadowBlur = 18 * u; g.shadowOffsetY = 6 * u; }
    g.fillStyle = "#ffffff";
    rr(g, 20 * u, y, W - 40 * u, 150 * u, 16 * u); g.fill();
    g.restore();
    if (isAngry) {
      g.strokeStyle = "#E5484D"; g.lineWidth = 5 * u;
      rr(g, 20 * u, y, W - 40 * u, 150 * u, 16 * u); g.stroke();
    }
    drawAvatar(g, 62 * u, y + 44 * u, 27 * u, c.col);
    g.fillStyle = "#1c2733"; g.font = `800 ${25 * u}px ${FONT}`; g.textAlign = "left";
    g.fillText(c.name, 104 * u, y + 40 * u);
    g.fillStyle = "#435364"; g.font = `600 ${23 * u}px ${FONT}`;
    const words = c.txt.split(" ");
    let line = "", ly = y + 78 * u;
    for (const w of words) {
      if ((line + " " + w).trim().length > 30 && line) { g.fillText(line.trim(), 40 * u, ly); ly += 30 * u; line = w; }
      else line += " " + w;
    }
    if (line.trim()) g.fillText(line.trim(), 40 * u, ly);
    // chip tag + penghitung tontonan
    const chipW = (c.tag.length * 13 + 26) * u;
    const pulse = isAngry ? 1 + 0.1 * Math.sin(p.pulse * Math.PI * 2) : 1;
    g.save();
    g.translate(40 * u, y + 122 * u); g.scale(pulse, pulse); g.translate(-40 * u, -(y + 122 * u));
    g.fillStyle = c.tagCol; rr(g, 40 * u, y + 106 * u, chipW, 32 * u, 16 * u); g.fill();
    g.fillStyle = "#fff"; g.font = `800 ${19 * u}px ${FONT}`; g.textAlign = "left";
    g.fillText(c.tag, 54 * u, y + 129 * u);
    g.restore();
    g.fillStyle = "#7b8a99"; g.font = `700 ${21 * u}px ${FONT}`; g.textAlign = "right";
    const views = isAngry ? `${(12 + Math.floor(p.rise * 480))} rb ditonton` : i === 0 ? "3 rb ditonton" : i === 1 ? "5 rb ditonton" : i === 2 ? "2 rb ditonton" : "1 rb ditonton";
    g.fillText(views, W - 40 * u, y + 129 * u);
    g.textAlign = "left";
    void i;
  }
};
