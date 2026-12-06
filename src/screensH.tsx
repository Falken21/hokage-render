import { ctex, clamp01, lerp } from "./rig";
import { drawSilhouette } from "./screens2";

// ============================================================
// HOKAGE IJAZAH — TEKSTUR KANVAS (dokumen INTI + stempel
// berjenjang, legalisir, daftar periksa, arsip, forensik,
// peta dunia, gelembung bisikan/komentar). Semua generik:
// tanpa nama orang/kota/universitas/partai nyata.
// ============================================================

const INK = "#26314B";
const FONT = "Arial, Helvetica, sans-serif";

export const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  g.beginPath();
  (g as any).roundRect(x, y, w, h, r);
};

/* ---------- STEMPLE (digambar miring, tinta biru/merah) ---------- */
export const drawStamp = (
  g: CanvasRenderingContext2D, cx: number, cy: number, r: number,
  text: string, k: number, color = "#2456a6", sub?: string,
) => {
  if (k <= 0) return;
  const pop = k < 0.25 ? 1.6 - 0.6 * (k / 0.25) : 1;
  g.save();
  g.translate(cx, cy); g.rotate(-0.16); g.scale(pop, pop);
  g.globalAlpha = Math.min(1, k * 2.2) * 0.88;
  g.strokeStyle = color; g.lineWidth = 5;
  g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r - 7, 0, Math.PI * 2); g.stroke();
  g.fillStyle = color; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `900 ${sub ? r * 0.52 : r * 0.6}px ${FONT}`;
  g.fillText(text, 0, sub ? -r * 0.16 : 0);
  if (sub) {
    g.font = `700 ${r * 0.34}px ${FONT}`;
    g.fillText(sub, 0, r * 0.38);
  }
  g.restore();
  g.globalAlpha = 1;
};

/* ---------- DOKUMEN IJAZAH GENERIK (INTI) ---------- */
/* stamps: 0..4 stempel berjenjang yang sudah menumpuk (dari Bagian 1);
   legalK: cap legalisir kampus muncul; uvK: mode periksa UV (serat menyala) */
export const drawDocH = (
  g: CanvasRenderingContext2D, W: number, H: number,
  opts: { stamps?: number; legalK?: number; uvK?: number; hiStamp?: number } = {},
) => {
  const { stamps = 4, legalK = 0, uvK = 0 } = opts;
  g.fillStyle = uvK > 0 ? "#e9e6da" : "#f5efdd";
  g.fillRect(0, 0, W, H);
  // serat kertas
  let seed = 1234;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = 0; i < 900; i++) {
    g.fillStyle = uvK > 0
      ? `rgba(120,80,220,${0.05 + rnd() * 0.16})`
      : `rgba(120,100,60,${0.03 + rnd() * 0.06})`;
    g.fillRect(rnd() * W, rnd() * H, 2 + rnd() * 3, 1.6);
  }
  g.strokeStyle = "#8a7a4d"; g.lineWidth = 4; g.strokeRect(14, 14, W - 28, H - 28);
  g.lineWidth = 1.5; g.strokeRect(24, 24, W - 48, H - 48);
  // kop generik
  g.fillStyle = INK; g.textAlign = "center";
  g.font = `900 ${W * 0.075}px ${FONT}`;
  g.fillText("IJAZAH", W / 2, H * 0.115);
  g.font = `700 ${W * 0.036}px ${FONT}`;
  g.fillStyle = "#5a5344";
  g.fillText("SARJANA — DOKUMEN RESMI", W / 2, H * 0.165);
  g.fillRect(W * 0.18, H * 0.19, W * 0.64, 3);
  // foto siluet
  g.fillStyle = "#d9d2ba"; g.fillRect(W * 0.08, H * 0.24, W * 0.24, H * 0.30);
  g.strokeStyle = "#8a7a4d"; g.lineWidth = 2; g.strokeRect(W * 0.08, H * 0.24, W * 0.24, H * 0.30);
  drawSilhouette(g, W * 0.20, H * 0.40, W * 0.17, "#4a4436");
  // baris data (samar generik, bukan nama terbaca)
  g.fillStyle = "rgba(70,64,50,0.75)";
  const rows = [0.26, 0.315, 0.37, 0.425, 0.48];
  rows.forEach((yy, i) => {
    g.fillRect(W * 0.38, H * yy, W * (i % 2 ? 0.34 : 0.44), H * 0.02);
  });
  g.font = `700 ${W * 0.034}px ${FONT}`; g.textAlign = "left"; g.fillStyle = "#5a5344";
  g.fillText("Lulus tahun 1985", W * 0.38, H * 0.565);
  // tanda tangan samar
  g.strokeStyle = "rgba(38,49,75,0.65)"; g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(W * 0.62, H * 0.60);
  g.bezierCurveTo(W * 0.68, H * 0.55, W * 0.74, H * 0.63, W * 0.82, H * 0.585);
  g.bezierCurveTo(W * 0.86, H * 0.565, W * 0.88, H * 0.60, W * 0.92, H * 0.575);
  g.stroke();
  // stempel berjenjang (menumpuk dari Bagian 1)
  const stampDefs = [
    { x: 0.24, y: 0.70, t: "TERDAFTAR", s: undefined as string | undefined },
    { x: 0.47, y: 0.76, t: "TERDAFTAR", s: undefined },
    { x: 0.68, y: 0.70, t: "HOKAGE I", s: undefined },
    { x: 0.83, y: 0.82, t: "HOKAGE II", s: undefined },
  ];
  stampDefs.forEach((d, i) => {
    if (i < stamps) {
      const hi = opts.hiStamp === i;
      drawStamp(g, W * d.x, H * d.y, W * (hi ? 0.105 : 0.088), d.t, 1, hi ? "#c23b2e" : "#2456a6", d.s);
    }
  });
  // cap legalisir kampus (muncul di S11)
  if (legalK > 0) {
    drawStamp(g, W * 0.30, H * 0.90, W * 0.115, "DISAHKAN", legalK, "#1d7a4f", "LEMBAGA PENERBIT");
  }
};

/* ---------- SAMPUL MAP BERKAS ---------- */
export const folderTexH = () => ctex("hok-folder", 512, 640, (g) => {
  g.fillStyle = "#b98a4a"; g.fillRect(0, 0, 512, 640);
  g.fillStyle = "#a87c3e"; g.fillRect(0, 0, 512, 74);
  g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, 620, 512, 20);
  g.fillStyle = "#fff8ea"; rr(g, 66, 150, 380, 300, 10); g.fill();
  g.fillStyle = INK; g.textAlign = "center";
  g.font = `900 52px ${FONT}`; g.fillText("BERKAS", 256, 248);
  g.fillText("PENCALONAN", 256, 312);
  g.font = `700 30px ${FONT}`; g.fillStyle = "#6b5a34";
  g.fillText("— dokumen persyaratan —", 256, 372);
  g.strokeStyle = "#6b5a34"; g.lineWidth = 3; g.strokeRect(86, 176, 340, 248);
});

/* ---------- DAFTAR PERIKSA (paraf muncul berurutan) ---------- */
export const drawChecklist = (g: CanvasRenderingContext2D, W: number, H: number, checked: number) => {
  g.fillStyle = "#f7f3e8"; g.fillRect(0, 0, W, H);
  g.fillStyle = INK; g.textAlign = "left";
  g.font = `900 ${W * 0.062}px ${FONT}`;
  g.fillText("DAFTAR PERIKSA", W * 0.08, H * 0.11);
  g.fillRect(W * 0.08, H * 0.14, W * 0.84, 3);
  const items = ["Formulir lengkap", "Fotokopi ijazah", "Legalisir penerbit", "Data diri sesuai", "Berkas diterima"];
  items.forEach((it, i) => {
    const y = H * (0.24 + i * 0.145);
    g.strokeStyle = "#8a7a4d"; g.lineWidth = 3; g.strokeRect(W * 0.09, y - H * 0.045, W * 0.075, H * 0.055);
    g.fillStyle = "#4a4436"; g.font = `700 ${W * 0.05}px ${FONT}`;
    g.fillText(it, W * 0.21, y);
    if (i < checked) {
      g.strokeStyle = "#1d7a4f"; g.lineWidth = 6; g.lineCap = "round";
      g.beginPath();
      g.moveTo(W * 0.105, y - H * 0.018);
      g.lineTo(W * 0.135, y + H * 0.005);
      g.lineTo(W * 0.165, y - H * 0.045);
      g.stroke();
      // paraf petugas
      g.strokeStyle = "rgba(36,86,166,0.8)"; g.lineWidth = 3;
      g.beginPath();
      const px = W * 0.80, py = y - H * 0.01;
      g.moveTo(px, py);
      g.bezierCurveTo(px + W * 0.03, py - H * 0.03, px + W * 0.06, py + H * 0.02, px + W * 0.09, py - H * 0.015);
      g.stroke();
    }
  });
};

/* ---------- KARTU HASIL STUDI (E1 laci 1) ---------- */
export const khsTexH = () => ctex("hok-khs", 512, 640, (g) => {
  g.fillStyle = "#f3eedd"; g.fillRect(0, 0, 512, 640);
  g.fillStyle = INK; g.textAlign = "center";
  g.font = `900 40px ${FONT}`; g.fillText("KARTU HASIL STUDI", 256, 74);
  g.fillRect(56, 100, 400, 3);
  let seed = 77; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let r = 0; r < 9; r++) {
    const y = 150 + r * 52;
    g.fillStyle = "rgba(70,64,50,0.7)";
    g.fillRect(56, y, 200 + rnd() * 90, 13);
    g.fillStyle = "#1d7a4f"; g.font = `900 30px ${FONT}`; g.textAlign = "right";
    g.fillText(["A", "A", "B", "A", "B", "A", "A", "B", "A"][r], 452, y + 16);
    g.textAlign = "center";
    g.strokeStyle = "rgba(138,122,77,0.4)"; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(48, y + 28); g.lineTo(464, y + 28); g.stroke();
  }
});

/* ---------- LEMBAR PENGESAHAN SKRIPSI (E1 laci 2) ---------- */
export const skripsiTexH = () => ctex("hok-skripsi", 512, 640, (g) => {
  g.fillStyle = "#f5efdd"; g.fillRect(0, 0, 512, 640);
  g.fillStyle = INK; g.textAlign = "center";
  g.font = `900 38px ${FONT}`;
  g.fillText("LEMBAR PENGESAHAN", 256, 84);
  g.fillText("SKRIPSI", 256, 132);
  g.fillRect(76, 160, 360, 3);
  g.fillStyle = "rgba(70,64,50,0.7)";
  [210, 258, 306].forEach((y) => g.fillRect(96, y, 320, 13));
  g.font = `700 30px ${FONT}`; g.fillStyle = "#5a5344";
  g.fillText("Dinyatakan lulus — 1985", 256, 396);
  // dua tanda tangan penguji
  [[140, 500], [330, 500]].forEach(([x, y]) => {
    g.strokeStyle = "rgba(38,49,75,0.7)"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(x, y);
    g.bezierCurveTo(x + 24, y - 26, x + 52, y + 12, x + 84, y - 8);
    g.stroke();
    g.fillStyle = "#5a5344"; g.font = `600 20px ${FONT}`;
    g.fillText("Penguji", x + 42, y + 42);
  });
  drawStamp(g, 400, 250, 62, "SAH", 1, "#2456a6");
});

/* ---------- BUKU DAFTAR WISUDA (E1 bukti utama S16) ---------- */
/* page: 0 = sampul/awal, 1 = halaman 1985; fingerRow: baris yang ditunjuk
   (nama tertutup jari — jari digambar di tekstur sebagai elips kulit) */
export const drawWisuda = (g: CanvasRenderingContext2D, W: number, H: number, pageK: number, pointK: number) => {
  g.fillStyle = "#efe8d2"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#e3d9bd"; g.fillRect(W / 2 - 3, 0, 6, H);
  g.fillStyle = INK; g.textAlign = "center";
  if (pageK < 0.5) {
    g.font = `900 ${W * 0.07}px ${FONT}`;
    g.fillText("DAFTAR WISUDA", W / 2, H * 0.34);
    g.font = `700 ${W * 0.045}px ${FONT}`; g.fillStyle = "#5a5344";
    g.fillText("BUKU REGISTER UNIVERSITAS", W / 2, H * 0.44);
    g.fillRect(W * 0.3, H * 0.52, W * 0.4, 3);
    return;
  }
  g.font = `900 ${W * 0.085}px ${FONT}`;
  g.fillText("1985", W / 2, H * 0.13);
  g.font = `700 ${W * 0.034}px ${FONT}`; g.fillStyle = "#5a5344";
  g.fillText("DAFTAR LULUSAN TAHUN ITU", W / 2, H * 0.185);
  let seed = 31; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  for (let r = 0; r < 8; r++) {
    const y = H * (0.26 + r * 0.082);
    g.fillStyle = r === 4 ? "rgba(242,201,76,0.5)" : "rgba(70,64,50,0.55)";
    g.fillRect(W * 0.10, y, W * (0.34 + rnd() * 0.14), H * 0.024);
    g.fillStyle = "rgba(70,64,50,0.4)";
    g.fillRect(W * 0.68, y, W * 0.2, H * 0.024);
    g.strokeStyle = "rgba(138,122,77,0.35)"; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(W * 0.07, y + H * 0.05); g.lineTo(W * 0.93, y + H * 0.05); g.stroke();
  }
  // jari menunjuk baris ke-5 — nama tertutup jari (aturan netralitas visual)
  if (pointK > 0) {
    const fy = H * (0.26 + 4 * 0.082) + H * 0.012;
    const fx = lerp(W * 0.98, W * 0.30, clamp01(pointK));
    g.save();
    g.translate(fx, fy); g.rotate(-0.5);
    g.fillStyle = "#F2C29B";
    rr(g, -W * 0.30, -H * 0.021, W * 0.30, H * 0.042, H * 0.021); g.fill();
    g.fillStyle = "#e8b48c";
    rr(g, -W * 0.045, -H * 0.021, W * 0.045, H * 0.042, H * 0.02); g.fill();
    g.restore();
  }
};

/* ---------- FORMULIR FORENSIK (E2) ---------- */
export const drawForensikForm = (g: CanvasRenderingContext2D, W: number, H: number, asliK: number) => {
  g.fillStyle = "#f4f6f8"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#20303f"; g.textAlign = "left";
  g.font = `900 ${W * 0.058}px ${FONT}`;
  g.fillText("FORMULIR PEMERIKSAAN", W * 0.08, H * 0.115);
  g.font = `700 ${W * 0.04}px ${FONT}`; g.fillStyle = "#5a6672";
  g.fillText("LABORATORIUM FORENSIK", W * 0.08, H * 0.165);
  g.fillRect(W * 0.08, H * 0.19, W * 0.84, 3);
  const items = ["Serat kertas diperiksa", "Tinta dibandingkan", "Tanda tangan diteliti", "Dokumen pembanding cocok"];
  items.forEach((it, i) => {
    const y = H * (0.28 + i * 0.11);
    g.strokeStyle = "#7a8794"; g.lineWidth = 3; g.strokeRect(W * 0.09, y - H * 0.032, W * 0.055, H * 0.042);
    g.strokeStyle = "#1d7a4f"; g.lineWidth = 5; g.lineCap = "round";
    g.beginPath();
    g.moveTo(W * 0.10, y - H * 0.012); g.lineTo(W * 0.122, y + H * 0.008); g.lineTo(W * 0.15, y - H * 0.03);
    g.stroke();
    g.fillStyle = "#39434f"; g.font = `700 ${W * 0.042}px ${FONT}`;
    g.fillText(it, W * 0.19, y);
  });
  g.fillStyle = "#5a6672"; g.font = `700 ${W * 0.038}px ${FONT}`;
  g.fillText("KESIMPULAN:", W * 0.08, H * 0.78);
  drawStamp(g, W * 0.60, H * 0.85, W * 0.155, "ASLI", asliK, "#c23b2e");
};

/* ---------- PETA DUNIA (E3 rekap Bagian 4) ---------- */
/* Skema benua bergaya titik/blok; lit: [jerman, amerika, filipina] 0..1 */
export const drawWorldMap = (
  g: CanvasRenderingContext2D, W: number, H: number,
  lit: [number, number, number], pulse: number,
) => {
  g.fillStyle = "#1d3049"; g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(140,180,230,0.25)"; g.lineWidth = 2;
  for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo((W / 6) * i, 0); g.lineTo((W / 6) * i, H); g.stroke(); }
  for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(0, (H / 4) * i); g.lineTo(W, (H / 4) * i); g.stroke(); }
  // benua skematik (blok-blok tanah)
  g.fillStyle = "#3f6b4f";
  const blob = (x: number, y: number, w: number, h: number, r = 18) => { rr(g, x, y, w, h, r); g.fill(); };
  blob(W * 0.06, H * 0.16, W * 0.20, H * 0.20);        // Amerika Utara
  blob(W * 0.17, H * 0.52, W * 0.10, H * 0.24);        // Amerika Selatan
  blob(W * 0.44, H * 0.10, W * 0.13, H * 0.13);        // Eropa
  blob(W * 0.45, H * 0.30, W * 0.15, H * 0.28);        // Afrika
  blob(W * 0.60, H * 0.12, W * 0.30, H * 0.26);        // Asia
  blob(W * 0.66, H * 0.44, W * 0.13, H * 0.12);        // Asia Tenggara
  blob(W * 0.80, H * 0.62, W * 0.13, H * 0.13);        // Oseania
  const pts: { x: number; y: number; label: string; icon: "tape" | "erase" | "diploma" }[] = [
    { x: 0.485, y: 0.155, label: "JERMAN", icon: "tape" },
    { x: 0.135, y: 0.235, label: "AMERIKA", icon: "erase" },
    { x: 0.755, y: 0.475, label: "FILIPINA", icon: "diploma" },
  ];
  pts.forEach((p, i) => {
    const k = lit[i];
    const x = W * p.x, y = H * p.y;
    if (k > 0) {
      const pr = 16 + 7 * Math.sin(pulse * 5 + i * 2);
      const grd = g.createRadialGradient(x, y, 2, x, y, pr * 2.6);
      grd.addColorStop(0, `rgba(255,201,77,${0.75 * k})`);
      grd.addColorStop(1, "rgba(255,201,77,0)");
      g.fillStyle = grd; g.beginPath(); g.arc(x, y, pr * 2.6, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = k > 0 ? "#FFC94D" : "#8fa8c8";
    g.beginPath(); g.arc(x, y, 9, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#0f1c2e"; g.lineWidth = 3; g.stroke();
    if (k > 0.35) {
      // label + ikon kecil di samping titik
      g.fillStyle = "rgba(10,20,34,0.82)";
      rr(g, x + 18, y - 30, 148, 52, 8); g.fill();
      g.fillStyle = "#fff"; g.font = `900 21px ${FONT}`; g.textAlign = "left"; g.textBaseline = "middle";
      g.fillText(p.label, x + 30, y - 4);
      // ikon
      g.save(); g.translate(x + 128, y - 4);
      if (p.icon === "tape") {
        g.fillStyle = "#e0483e"; g.fillRect(-13, -6, 26, 12);
        g.fillStyle = "#fff"; g.fillRect(-13, -1.5, 26, 3);
      } else if (p.icon === "erase") {
        g.strokeStyle = "#fff"; g.lineWidth = 4;
        g.beginPath(); g.moveTo(-11, -9); g.lineTo(11, 9); g.moveTo(11, -9); g.lineTo(-11, 9); g.stroke();
      } else {
        g.fillStyle = "#f2c94c"; rr(g, -12, -9, 24, 18, 3); g.fill();
        g.fillStyle = "#8a6d1f"; g.fillRect(-12, -9, 24, 5);
      }
      g.restore();
    }
  });
};

/* ---------- BENDERA NEGARA (prosedural, berkibar) ---------- */
/* Digambar akurat bentuk+warna: Jerman hitam-merah-emas horizontal;
   AS stars & stripes (garis 13 + kanton biru berbintang titik);
   Filipina biru-merah + segitiga putih bermatahari emas. Kibaran:
   kanvas dasar datar dipotong 30 irisan vertikal, tiap irisan digeser
   sinus (amplitudo membesar ke ujung bebas) + bayangan gelombang. */
export type FlagKind = "DE" | "US" | "PH";

const star5Path = (g: CanvasRenderingContext2D, cx: number, cy: number, r: number) => {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? r : r * 0.42;
    const x = cx + Math.cos(ang) * rad, y = cy + Math.sin(ang) * rad;
    i === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
  }
  g.closePath();
};

const flagBaseCache = new Map<FlagKind, HTMLCanvasElement>();
const flagBase = (kind: FlagKind): HTMLCanvasElement => {
  const hit = flagBaseCache.get(kind);
  if (hit) return hit;
  const cv = document.createElement("canvas");
  cv.width = 256; cv.height = 168;
  const g = cv.getContext("2d")!;
  const W = 256, H = 168;
  if (kind === "DE") {
    g.fillStyle = "#000000"; g.fillRect(0, 0, W, H / 3);
    g.fillStyle = "#DD0000"; g.fillRect(0, H / 3, W, H / 3);
    g.fillStyle = "#FFCC00"; g.fillRect(0, (2 * H) / 3, W, H / 3);
  } else if (kind === "US") {
    const sh = H / 13;
    for (let i = 0; i < 13; i++) {
      g.fillStyle = i % 2 === 0 ? "#B22234" : "#FFFFFF";
      g.fillRect(0, i * sh, W, sh + 1);
    }
    g.fillStyle = "#3C3B6E"; g.fillRect(0, 0, W * 0.42, sh * 7);
    g.fillStyle = "#FFFFFF";
    for (let r = 0; r < 9; r++) {
      const cols = r % 2 === 0 ? 6 : 5;
      for (let c = 0; c < cols; c++) {
        g.beginPath();
        g.arc(10 + c * 17 + (r % 2 === 0 ? 0 : 8.5), 9 + r * 9.6, 3.1, 0, Math.PI * 2);
        g.fill();
      }
    }
  } else {
    g.fillStyle = "#0038A8"; g.fillRect(0, 0, W, H / 2);
    g.fillStyle = "#CE1126"; g.fillRect(0, H / 2, W, H / 2);
    // segitiga putih di sisi tiang
    g.fillStyle = "#FFFFFF";
    g.beginPath(); g.moveTo(0, 0); g.lineTo(112, H / 2); g.lineTo(0, H); g.closePath(); g.fill();
    // matahari emas: cakram + 8 sinar
    const sx = 40, sy = H / 2;
    g.strokeStyle = "#FCD116"; g.lineWidth = 4; g.lineCap = "round";
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      g.beginPath();
      g.moveTo(sx + Math.cos(ang) * 15, sy + Math.sin(ang) * 15);
      g.lineTo(sx + Math.cos(ang) * 25, sy + Math.sin(ang) * 25);
      g.stroke();
    }
    g.fillStyle = "#FCD116";
    g.beginPath(); g.arc(sx, sy, 12, 0, Math.PI * 2); g.fill();
    // tiga bintang kecil di sudut segitiga
    star5Path(g, 15, 15, 6.5); g.fill();
    star5Path(g, 15, H - 15, 6.5); g.fill();
    star5Path(g, 96, H / 2, 6.5); g.fill();
  }
  g.strokeStyle = "rgba(0,0,0,0.28)"; g.lineWidth = 3; g.strokeRect(1, 1, W - 2, H - 2);
  flagBaseCache.set(kind, cv);
  return cv;
};

export const drawFlag = (
  g: CanvasRenderingContext2D, W: number, H: number,
  kind: FlagKind, t: number,
) => {
  const base = flagBase(kind);
  const slices = 30;
  const sw = W / slices;
  for (let i = 0; i < slices; i++) {
    const u = i / slices;
    const phase = u * 4.6 - t * 5.2;
    const dy = Math.sin(phase) * H * 0.05 * u;
    g.drawImage(
      base, u * base.width, 0, base.width / slices, base.height,
      i * sw, dy, sw + 1, H,
    );
    const sh = 0.5 + 0.5 * Math.sin(phase + 0.9);
    g.fillStyle = `rgba(10,16,30,${(1 - sh) * 0.15})`;
    g.fillRect(i * sw, dy, sw + 1, H);
  }
};

/* ---------- GELEMBUNG BISIKAN (E4) ---------- */
export const drawWhisper = (g: CanvasRenderingContext2D, W: number, H: number, growK: number, alpha = 1) => {
  g.clearRect(0, 0, W, H);
  g.globalAlpha = alpha;
  const s = 0.8 + 0.3 * growK;
  g.save(); g.translate(W / 2, H / 2); g.scale(s, s); g.translate(-W / 2, -H / 2);
  g.fillStyle = "#3a3f4a";
  rr(g, W * 0.08, H * 0.18, W * 0.84, H * 0.56, 26); g.fill();
  g.beginPath();
  g.moveTo(W * 0.30, H * 0.72); g.lineTo(W * 0.24, H * 0.94); g.lineTo(W * 0.46, H * 0.74);
  g.closePath(); g.fill();
  g.fillStyle = "#e8e4da"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `italic 700 ${W * 0.115}px ${FONT}`;
  g.fillText("katanya…", W / 2, H * 0.38);
  g.font = `italic 700 ${W * 0.095}px ${FONT}`;
  g.fillStyle = "#b9c0cc";
  g.fillText("katanya…", W / 2, H * 0.58);
  g.restore();
  g.globalAlpha = 1;
};

/* ---------- GELEMBUNG KOMENTAR KOSONG (E5) ---------- */
export const drawCommentBubble = (g: CanvasRenderingContext2D, W: number, H: number, dots: number) => {
  g.clearRect(0, 0, W, H);
  g.fillStyle = "#fdfcf7";
  rr(g, W * 0.06, H * 0.14, W * 0.88, H * 0.58, 30); g.fill();
  g.strokeStyle = "#c9c2ae"; g.lineWidth = 4;
  rr(g, W * 0.06, H * 0.14, W * 0.88, H * 0.58, 30); g.stroke();
  g.beginPath();
  g.moveTo(W * 0.30, H * 0.70); g.lineTo(W * 0.24, H * 0.92); g.lineTo(W * 0.48, H * 0.72);
  g.closePath(); g.fillStyle = "#fdfcf7"; g.fill();
  g.strokeStyle = "#c9c2ae";
  g.beginPath(); g.moveTo(W * 0.27, H * 0.715); g.lineTo(W * 0.24, H * 0.92); g.lineTo(W * 0.45, H * 0.72); g.stroke();
  g.fillStyle = "#8a93a3";
  for (let i = 0; i < 3; i++) {
    if (i < dots) {
      g.beginPath(); g.arc(W * (0.36 + i * 0.14), H * 0.43, W * 0.035, 0, Math.PI * 2); g.fill();
    }
  }
};
