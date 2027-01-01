// The cover of the hangover film (1 January 2027; Aik: "pls put more care into cover image as well, and say paxmel in bracketrs there as well"): a picture of its own, not a frame of the film.
// What must be read lies between y 288 and 1640 (the grids cut a cover to its 3:4 middle). One still a variant: frame 0, 1, 2.
import React from "react";
import { FONT } from "../theme";
import { withFont } from "./parts/paint";
import { Chair } from "./parts/things";
import { Studio, screenOf, setFull, shotAt } from "./studio";
import { BEAT, Beer, Cloth, Guy, HEADHANDS, HERO, HZ, Jermuk, KhashBowl, Khum, TY, TZ, WaterGlass, bits, crown, headTop, onTable, pom, slump, tang } from "./Hangover3D";
import { Built } from "./parts/merge";

const INK = "#2E2933", YELLOW = "#FFD43B";
const LOOKS = [{ a: "#5CC3EE", b: "#86D6F5" }, { a: "#FF9F68", b: "#FFB98A" }, { a: "#8E7CE6", b: "#A697F0" }];
const Cover: React.FC<{ v: number }> = ({ v }) => {
  setFull(1205, 1.15);
  const t = 2 / BEAT + 0.13, cam = shotAt(0, [{ at: 0, c: [0, 1.17, 0.05], h: 1.37, yaw: 0, pitch: 0.13, fov: 30 }]), pose = slump(t, { bang: 1, yaw: 0, lean: 0.66 }), H = headTop(pose, [0, 0, HZ], 0.25), S = screenOf([H[0], H[1] + 0.2, H[2]], cam), { a, b } = LOOKS[v];
  const burst = (r0: number, r1: number, n: number, w: number, off: number, fill: string) => Array.from({ length: n }, (_, i) => { const q = ((i + off) / n) * Math.PI * 2, c = (r: number, d: number) => `${(S.x + r * Math.cos(q + d)).toFixed(0)},${(S.y + r * Math.sin(q + d)).toFixed(0)}`; return <path key={i} d={`M${c(r0, -w * 0.5)}L${c(r1, -w)}L${c(r1, w)}L${c(r0, w * 0.5)}Z`} fill={fill} />; });
  return (
    <div style={{ position: "absolute", inset: 0, background: a, overflow: "hidden" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>{burst(0, 2200, 18, 0.0873, 0.25, b)}</svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 246, textAlign: "center", fontFamily: FONT, fontWeight: 900, color: INK, lineHeight: 1.1 }}>
        <div style={{ fontSize: 150, letterSpacing: -2 }}>Խումհար</div>
        <div style={{ fontSize: 88, marginTop: -4, color: "#FFFFFF", WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke" }}>(պախմել)</div>
        <div style={{ marginTop: 30 }}><span style={{ fontSize: 100, background: YELLOW, borderRadius: 26, padding: "0px 32px 10px" }}>ի՞նչն է օգնում</span></div>
      </div>
      <Studio view={cam} at={[0, 1, 0.1]} area={1.7} floor={false} light={2.7} keyDir={[2.4, 5, 5]}>
        <Chair at={[0, 0, HZ]} color="#A87B50" /><Cloth at={[0, 0, TZ]} w={3.4} d={1.0} />
        <Built g={onTable("cover", () => [...tang(-0.2, 0.34), ...tang(-0.11, 0.4), ...pom(0.16, 0.36), ...bits(70, 2.2, 0.8, "cv")])} at={[0, TY, TZ]} />
        <Guy at={[0, 0, HZ]} look={HERO} pose={pose} hands={HEADHANDS} bags={1} eyes={{ yaw: 0, pitch: 0.3, open: 0.56 }} onHead={crown(<Khum t={t} at={[0, 0, 0]} s={1.62} play={1} look={[0, 0]} mouth="laugh" brow={1} />)} />
        <WaterGlass at={[-0.5, TY, 0.42]} s={1.75} /><Jermuk at={[-0.33, TY, 0.3]} s={1.6} />
        <KhashBowl at={[0.42, TY, 0.44]} s={1.35} t={t} steam={1} /><Beer at={[0.56, TY, 0.1]} s={1.3} t={t} />
      </Studio>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>{burst(262, 338, 15, 0.022, 0.5, YELLOW).filter((_, i) => i > 6 && i !== 10 && i !== 11)}</svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1858, height: 70, background: "#B8763F" }} />
    </div>
  );
};
export const HangoverCover = withFont(Cover);
