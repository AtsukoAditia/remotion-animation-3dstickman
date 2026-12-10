// Satu komposisi per film 9:16 vertikal full screen (1080x1920 preview, 1440x2560 2K final).
import React from "react";
import { Composition } from "remotion";
import { FilmShort, FILM_FRAMES, FILM_W, FILM_H } from "./videos/belenggu/Film";

export const RemotionRoot: React.FC = () => (
  <Composition id="Film" component={FilmShort} durationInFrames={FILM_FRAMES} fps={30} width={FILM_W} height={FILM_H} />
);
