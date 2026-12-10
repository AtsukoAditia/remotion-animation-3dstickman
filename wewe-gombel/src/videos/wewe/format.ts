// Format video vertikal 9:16 (Shorts/Reels/TikTok): 1080x1920 preview, 1440x2560 (skala 4/3) ekspor 2K final.
export type Format = "9:16" | "16:9";
export const FORMAT = "9:16" as Format;
export const W = FORMAT === "9:16" ? 1080 : 1920;
export const H = FORMAT === "9:16" ? 1920 : 1080;
export const ASPECT = W / H;
export const pxScale = (w: number, h: number) => Math.min(w, h) / 1080;
