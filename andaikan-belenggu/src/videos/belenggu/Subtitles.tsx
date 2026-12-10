// Subtitle dinamis sinkron voice/words.json untuk format 9:16 Reels / YouTube Shorts.
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import wordsData from "../../../voice/words.json";
import { FPS } from "./story";

type Word = { w: string; s: number; e: number };
type Phrase = { s: number; e: number; words: Word[] };

const buildPhrases = (words: Word[]): Phrase[] => {
  const out: Phrase[] = [];
  let cur: Word[] = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const prev = cur[cur.length - 1];
    const gap = prev ? w.s - prev.e : 0;
    const endsSentence = prev ? /[.,!?]$/.test(prev.w) : false;
    const isShortTail = /[.,!?]$/.test(w.w) && cur.length === 4 && w.w.length <= 6;
    if (cur.length > 0 && ((cur.length >= 4 && !isShortTail) || cur.length >= 5 || gap > 0.25 || endsSentence)) {
      out.push({ s: cur[0].s, e: cur[cur.length - 1].e, words: cur });
      cur = [];
    }
    cur.push(w);
  }
  if (cur.length > 0) out.push({ s: cur[0].s, e: cur[cur.length - 1].e, words: cur });
  return out;
};

export const Subtitles: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const phrases = useMemo(() => buildPhrases(wordsData as Word[]), []);
  const active = phrases.find((p) => t >= p.s - 0.04 && t <= p.e + 0.14);
  if (!active) return null;

  const isKlang = active.words.some((x) => x.w.includes("Klang"));

  return (
    <AbsoluteFill style={{ pointerEvents: "none", justifyContent: "flex-end", alignItems: "center", paddingBottom: 235 }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "8px 14px",
          maxWidth: "88%",
          padding: "12px 24px",
          borderRadius: 22,
          backgroundColor: "rgba(22, 14, 30, 0.50)",
          boxShadow: "0 8px 24px rgba(0, 0, 0, 0.35)",
        }}
      >
        {active.words.map((w, idx) => {
          const isCurrent = t >= w.s - 0.03 && t <= w.e + 0.05;
          return (
            <span
              key={`${w.s}_${idx}`}
              style={{
                fontFamily: '"Montserrat", "Poppins", "Arial Rounded MT Bold", system-ui, sans-serif',
                fontWeight: 900,
                fontSize: isKlang ? 78 : 54,
                lineHeight: 1.16,
                letterSpacing: "0.01em",
                color: isCurrent ? "#ffe14d" : "#ffffff",
                transform: isCurrent ? "scale(1.06)" : "scale(1)",
                display: "inline-block",
                textShadow:
                  "-3px -3px 0 #1e1226, 3px -3px 0 #1e1226, -3px 3px 0 #1e1226, 3px 3px 0 #1e1226, 0 5px 10px rgba(0,0,0,0.65)",
              }}
            >
              {w.w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
