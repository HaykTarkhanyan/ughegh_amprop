// The picture catalogue of src/three/parts/ (and the older props): one part a second.
//   python ../manim/lock.py parts -- node stills3.mjs --gl angle --cols 6 --out out/nbox/parts39 --entry src/dev/parts.tsx Parts 0:38:1
// then `python src/dev/parts_sheet.py` makes parts.jpg. A new part gets a line in ITEMS and in PARTS.md.
import React from "react";
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "remotion";
import type { V3 } from "../three/kit3";
import { BrainToy, INKY, MiniHead, Studio, Tag, Toy, shotAt, walk } from "../three/studio";
import type { Shot, StudioProps } from "../three/studio";
import { HeadSection } from "../three/anatomy";
import { IceCream } from "../three/BrainFreeze";
import { MintLeaf, Thermo } from "../three/MintCold";
import { Backpack, Escalator, Paving, Suitcase, TileFloor } from "../three/props3";
import { Air, Soft, vapour } from "../three/parts/air";
import { Baby, Cot } from "../three/parts/baby";
import { Bathroom, soak } from "../three/parts/bath";
import { BigHand, HandNerves, HandWater } from "../three/parts/bighand";
import { EyePerson, Ring, aimEyes, headOf } from "../three/parts/eyes";
import { EarSection } from "../three/parts/ear";
import { Folk } from "../three/parts/folk";
import { Globe, Sun3, TILT } from "../three/parts/globe";
import { Page, Words, withFont } from "../three/parts/paint";
import { Person } from "../three/parts/person";
import { Peep, eyeCam } from "../three/parts/peep";
import { AirDots, Airplane, Cabin, PASSENGER } from "../three/parts/plane";
import type { Body } from "../three/parts/folk";
import { Call, Num, Stamp } from "../three/parts/labels";
import { Cone } from "../three/parts/light";
import { Carriage, Land, Loco, Steam } from "../three/parts/rail";
import { Arcs, Dash, Train } from "../three/parts/sound";
import { Belt, Bowl, Chair, Clock, CoatFront, CoatSkirt, Fan, Gauge, Glasses, HairDryer, Meter, SprayBottle, Spoon, Stairs, Stetho, Table, Tick, Tiles, seated } from "../three/parts/things";
import { Cuff, Hand, aimHand } from "../three/parts/toyhand";
import { Ararat, Car, Dog, Flakes, Hat, Scarf, Sky, Street } from "../three/parts/winter";
import { cells, rock } from "../three/parts/cells";
import "../theme";

type Item = { name: string; from: string; shot: Omit<Shot, "at">; draw: (t: number) => React.ReactNode; over?: (view: ReturnType<typeof shotAt>, t: number) => React.ReactNode; studio?: Partial<StudioProps> };
const HERO = { top: INKY.teal, hair: "#4A3428" };
const SIT = { at: [0, 0, 0] as V3, yaw: 0.5, pose: seated({ face: { smile: 0.6, eyes: 1 } }) };
const CROWD: Body[] = Array.from({ length: 60 }, (_, i) => ({ id: i, x: ((i % 12) - 5.5) * 0.5, z: -Math.floor(i / 12) * 0.6, s: 1, yaw: 0 }) as Body);
const ITEMS: Item[] = [
  { name: "Toy", from: "studio", shot: { c: [0, 0.9, 0], h: 2.1, yaw: 0.5 }, draw: () => <Toy look={HERO} pose={{ ...walk(0.2), face: { smile: 0.8 } }} /> },
  { name: "BrainToy", from: "studio", shot: { c: [0, 0.5, 0], h: 1.3, yaw: 0.2 }, draw: () => <BrainToy pose={{ face: { smile: 1 } }} /> },
  { name: "MiniHead", from: "studio", shot: { c: [0, 0.2, 0], h: 1.3 }, draw: () => [-0.45, 0, 0.45].map((x, i) => <MiniHead key={i} at={[x, 0.2, 0]} mood={(["ok", "happy", "ouch"] as const)[i]} nose={i < 2} />) },
  { name: "HeadSection", from: "anatomy", shot: { c: [0, -0.1, 0.1], h: 2.8, yaw: 0.1 }, draw: () => <HeadSection open cold={0.8} brainFace={{ eyes: 1, smile: 0.6 }} />, studio: { floor: false } },
  { name: "EyePerson, aimEyes, Ring", from: "parts/eyes", shot: { c: [0, 1.5, 0], h: 1.0, yaw: 0.1 }, draw: () => <EyePerson look={HERO} pose={{ face: { smile: 0.4 } }} eyes={{ ...aimEyes(headOf([0, 0, 0], 0, {}), [1.2, 1.7, 1.4]) }} />, over: (v) => <Ring p={[0.32, 1.72, 0.3]} view={v} r={60} /> },
  { name: "Hand, Cuff", from: "parts/toyhand", shot: { c: [0, 0, 0.04], h: 0.5, yaw: 0.3, pitch: 0.7 }, draw: () => (["open", "flat", "point"] as const).map((p, i) => <group key={p}><Hand at={[(i - 1) * 0.15, 0, 0.04]} q={aimHand([0, 0.2, -1], [0, 1, 0.2])} pose={p} temp={[-1, 0, 0.8][i]} wet={i === 0 ? 1 : 0} /><Cuff at={[(i - 1) * 0.15, -0.01, 0.09]} dir={[0, 0.2, -1]} color={INKY.teal} /></group>), studio: { floor: false } },
  { name: "BigHand (k: wrinkles)", from: "parts/bighand", shot: { c: [0.05, 0, 0], h: 2.5 }, draw: (t) => <BigHand at={[0, -0.2, 0]} s={0.95} k={[1, 1, 0, 0, 1]} cuff={INKY.teal}><HandWater t={t} fingers={[0, 1]} /></BigHand>, studio: { floor: false } },
  { name: "BigHand glass, HandNerves", from: "parts/bighand", shot: { c: [0.05, 0, 0], h: 2.5 }, draw: (t) => <BigHand at={[0, -0.2, 0]} s={0.95} k={0} glass cuff={INKY.teal}><HandNerves cut={[1, 2]} pulse={t} /></BigHand>, studio: { floor: false } },
  { name: "Glasses, Coat*, Stetho", from: "parts/things", shot: { c: [0, 0.95, 0], h: 2.0, yaw: 0.25 }, draw: () => <Toy look={{ top: "#FFFFFF", hair: "#6B3A2E", style: "bun", logo: false }} pose={{ face: { smile: 0.7 } }} onHead={<Glasses />} onTorso={<><CoatFront shirt={INKY.teal} /><Stetho /></>}><CoatSkirt /></Toy> },
  { name: "Chair, seated", from: "parts/things", shot: { c: [0, 0.7, 0], h: 1.8, yaw: 0.6, pitch: 0.15 }, draw: () => <><Chair at={SIT.at} yaw={SIT.yaw} /><Toy {...SIT} look={HERO} /></> },
  { name: "Table, Bowl, Clock, Tick", from: "parts/things", shot: { c: [0, 1.1, 0], h: 2.4, yaw: 0.2 }, draw: () => <><Table at={[0, 0, 0]} w={1.5} /><Bowl at={[-0.3, 0.74, 0]} /><Clock at={[0.1, 1.75, -0.3]} min={37} sector /><Tick at={[0.62, 1.7, -0.2]} /></> },
  { name: "Gauge, Thermo, Meter", from: "parts/things, MintCold", shot: { c: [0, 0.8, 0], h: 2.1 }, draw: () => <><Gauge at={[-0.6, 0, 0]} lo={30} hi={40} v={38} h={1.2} /><Thermo at={[0, 0, 0]} level={0.6} /><Meter at={[0.6, 0, 0]} k={0.6} mark={0.8} color="#E3203F" /></> },
  { name: "Fan, SprayBottle", from: "parts/things", shot: { c: [0, 0.65, 0], h: 1.6, yaw: -0.5 }, draw: (t) => <><Fan at={[-0.3, 0, 0]} t={t} yaw={0.4} /><group position={[0.4, 0.5, 0]} scale={2}><SprayBottle at={[0, 0, 0]} /></group></> },
  { name: "HairDryer, Spoon", from: "parts/things", shot: { c: [0, 0, 0], h: 0.6, yaw: 0.3, pitch: 0.3 }, draw: () => <><HairDryer at={[-0.1, 0.05, 0]} q={aimHand([1, -0.2, 0], [0, 1, 0])} k={0} /><Spoon at={[0.1, -0.12, 0.05]} fill={0.8} scale={1.4} /></>, studio: { floor: false } },
  { name: "Stairs, Belt", from: "parts/things", shot: { c: [0.6, 0.6, 0], h: 3.4, yaw: 0.4, pitch: 0.25 }, draw: (t) => <><group position={[0.6, 0, -0.9]}><Stairs n={6} rise={0.17} depth={0.31} /></group><Belt z={0.9} shift={t} /></> },
  { name: "Air, Soft, vapour", from: "parts/air", shot: { c: [0, 0.5, 0], h: 1.4 }, draw: (t) => <><Air t={t} n={24} seed="cat" path={(i, u) => [-0.35 + 0.1 * ((i % 5) - 2) * 0.4, 1.0 - 0.9 * u, 0.03 * (i % 3)]} w={0.02} speed={1} /><Soft pts={vapour(t, 26, "catv", [0.35, 0.1, 0], [0.3, 0.05, 0.2], 0.8, 0.08, 0.8)} color="#8CCBF8" /></> },
  { name: "Arcs, Train, Dash", from: "parts/sound", shot: { c: [0, 0.6, 0], h: 2.4 }, draw: (t) => <><Arcs at={[-0.9, 1.1, 0]} dir={[1, 0.3, 0]} /><Dash path={[[-1, 0.2, 0], [0, 0.05, 0], [1, 0.6, 0]]} k={1} /><Train t={t + 3} path={[[-1, 0.2, 0], [0, 0.05, 0], [1, 0.6, 0]]} s={0.6} /></> },
  { name: "Cone", from: "parts/light", shot: { c: [0, 1.2, 0], h: 2.9 }, draw: () => <><Toy look={HERO} /><Cone at={[0, 0, 0]} h={2.6} k={1} dark /></>, studio: { bg: "#2A2533", floor: false, light: 1.7 } },
  { name: "Street snow, Sky, Flakes, Ararat", from: "parts/winter", shot: { c: [-2, 3.6, 0], h: 10, pitch: 0.04 }, draw: (t) => <><Sky c={["#F3E6EE", "#CFE0F2", "#A9C6E6"]} /><Ararat at={[-7.4, 2.4, -62]} s={0.44} /><Street snow={1} lit={0.6} /><Flakes t={t} box={[[-8, 0, -3], [4, 7.8, 4.5]]} n={160} r={0.04} /></>, studio: { floor: false, area: 9 } },
  { name: "Street under ice, night", from: "parts/winter", shot: { c: [-2, 3.6, 0], h: 10, pitch: 0.04 }, draw: () => <><Sky c={["#3A4470", "#27305A", "#1B2145"]} /><Street snow={1} crust={1} lit={1} /></>, studio: { floor: false, area: 9, light: 1.2, ambient: 0.6 } },
  { name: "Car, Dog, Hat, Scarf", from: "parts/winter", shot: { c: [0, 0.9, 0], h: 3.6, yaw: 0.3, pitch: 0.12 }, draw: () => <><Car at={[-0.9, 0, -0.8]} color="#D9534F" /><Dog at={[-0.6, 0, 0.9]} bark={0} /><Toy at={[1.1, 0, 0.2]} look={HERO} onHead={<Hat />} onTorso={<Scarf />} /></> },
  { name: "Carriage, Land", from: "parts/rail", shot: { c: [-0.3, 1.25, 0], h: 1.7, yaw: Math.PI, pitch: 0.03, fov: 56 }, draw: (t) => <><Land s={t * 3} /><Carriage rack /></>, studio: { floor: false, area: 3.4, bg: "#CFE8F3", keyDir: [-2.2, 5.5, -5.2], light: 2.2 } },
  { name: "Carriage outside", from: "parts/rail", shot: { c: [0, 0.9, 0], h: 7.5, yaw: 0.15 }, draw: (t) => <><Carriage s={t} outside back /></>, studio: { area: 7 } },
  { name: "Loco, Steam", from: "parts/rail", shot: { c: [8.0, 0.9, -1.3], h: 7.2, yaw: 0.2 }, draw: (t) => <><Loco s={t} /><Steam from={[10.2, 2.45, -1.3]} t={t} n={34} k={1.25} /></>, studio: { area: 7 } },
  { name: "Baby, Cot", from: "parts/baby", shot: { c: [0, 0.5, 0], h: 2.2, yaw: 0.3, pitch: 0.35 }, draw: () => <><group position={[-0.5, 0.3, 0.2]}><Baby /></group><group position={[0.45, 0, 0]}><Cot /></group></> },
  { name: "Bathroom, soak", from: "parts/bath", shot: { c: [0, 1.0, 0], h: 2.3, yaw: 0.15, pitch: 0.12 }, draw: (t) => <><Bathroom t={t} /><Toy look={HERO} pose={soak({ face: { smile: 0.8 } })} /></>, studio: { floor: false } },
  { name: "Tiles", from: "parts/things", shot: { c: [0, 1, 0], h: 2.4, yaw: 0.3, pitch: 0.2 }, draw: () => <><Tiles at={[0, 1.2, -0.5]} w={3} h={2.4} /><Tiles at={[0, 0, 0.6]} w={3} h={2.2} s={0.4} floor seed="f" /></> },
  { name: "Folk", from: "parts/folk", shot: { c: [0, 0.8, -1.2], h: 5.0, pitch: 0.3 }, draw: () => <Folk people={CROWD} />, studio: { area: 5 } },
  { name: "EarSection", from: "parts/ear", shot: { c: [0, -0.05, 0.1], h: 2.9, yaw: -0.1 }, draw: (t) => <EarSection t={t} out={1} inner={0.7} pain={0.5} />, studio: { floor: false } },
  { name: "Cabin, PlaneSeat, AirDots", from: "parts/plane", shot: { c: [0, 1.0, 0], h: 1.9, yaw: 0.5 }, draw: (t) => <Cabin t={t} seats={[-1, 0]}><Toy yaw={Math.PI / 2} look={HERO} pose={{ ...PASSENGER, face: { smile: 0.7 } }} /><AirDots seed="cat" n={40} p={0.8} box={[[-1, 0.8, 0.3], [0.8, 1.8, 0.6]]} t={t} color="#2F8FD6" /></Cabin>, studio: { floor: false, bg: "#EFEAE0" } },
  { name: "Airplane", from: "parts/plane", shot: { c: [0, 1.2, 0], h: 4.6, yaw: 0.4, pitch: 0.2 }, draw: () => <Airplane at={[0, 1.2, 0]} pitch={0.15} />, studio: { area: 5 } },
  { name: "Peep, eyeCam", from: "parts/peep", shot: { c: [0, 0.9, 0], h: 2.1, yaw: 0.4 }, draw: () => <Toy look={HERO} />, over: () => <Peep x={760} y={940} w={330} h={250} line="#EC5A92" view={eyeCam([0.08, 1.6, 0.15], [0.05, -0.25, 1], 50)}><Toy at={[0, 0, 1.6]} yaw={Math.PI} look={{ top: "#F2A541", style: "bob", logo: false }} /></Peep> },
  { name: "Suitcase, Backpack, TileFloor", from: "props3", shot: { c: [0, 0.8, 0], h: 2.1, yaw: 0.5 }, draw: () => <><TileFloor nx={6} nz={5} size={0.6} /><Suitcase at={[-0.6, 0, 0.1]} /><Toy at={[0.45, 0, 0]} yaw={2.4} look={{ top: "#F2A541", hair: "#4A3428" }} onTorso={<Backpack />} /></> },
  { name: "Escalator, Paving", from: "props3", shot: { c: [0.8, 0.8, 0], h: 3.6, yaw: -0.35, pitch: 0.3 }, draw: () => <><Escalator n={7} /><group position={[-0.4, 0, 1.6]}><Paving shift={0} from={-1} to={1.6} nz={4} /></group></> },
  { name: "IceCream, MintLeaf", from: "BrainFreeze, MintCold", shot: { c: [0, 0.4, 0], h: 1.2, yaw: 0.2, pitch: 0.2 }, draw: () => <><IceCream at={[-0.25, 0.05, 0]} scale={1.4} /><MintLeaf at={[0.08, 0.4, 0]} rot={[0.6, 0.2, 0.1]} s={0.42} /></> },
  { name: "Tag, Num, Stamp, Call", from: "studio, parts/labels", shot: { c: [0, 0.6, 0], h: 1.8 }, draw: () => <group position={[0, 0.3, 0]}><Bowl at={[0, 0, 0]} /></group>, over: (v) => <><Tag x={540} y={420} on={1} bg="#FFD43B" size={54}>Tag</Tag><Num p={[-0.6, 0.6, 0]} view={v} on={1} size={60}>Num</Num><Stamp x={800} y={620} on={1} color="#C2283C" size={70}>Stamp</Stamp><Call p={[0.1, 0.42, 0]} view={v} x={360} y={960} on={1} bg="#fff" size={48}>Call</Call></> },
  { name: "Person", from: "parts/person", shot: { c: [0.05, 1.0, 0], h: 1.9, yaw: 0.1 }, draw: () => <Person yaw={0.25} look={HERO} pose={{ arms: [{ to: [-0.2, 1.08, 0.3], pole: [-1, -0.6, 0] }, { to: [0.4, 1.45, 0.2], pole: [1, -0.6, 0] }], face: { smile: 0.9 } }} hands={[{ i: 0, dir: [0.5, 0.1, 1], up: [0, 1, 0], pose: "flat" }, { i: 1, dir: [0.25, 1, 0.1], up: [0, 0, 1], pose: "open" }]} /> },
  { name: "Globe, Sun3, onGlobe", from: "parts/globe", shot: { c: [0.05, 0, 0], h: 2.9, yaw: 0, pitch: 0.1 }, draw: (t) => <><Globe at={[0.35, 0, 0]} r={0.85} lean={TILT} spin={3.4} rod /><Sun3 at={[-1.05, 0.75, -0.3]} r={0.2} t={t} /></>, studio: { floor: false, bg: "#DCEBF6", keyDir: [-5, 3.4, 5] } },
  { name: "Page, Words, canvasMat", from: "parts/paint", shot: { c: [0, 0.75, 0], h: 1.8, yaw: 0.1 }, draw: () => <><Page n="6" month="հունվար" band="#1E9C8C" rings at={[-0.4, 0.85, 0]} rot={[0, 0.2, 0]} s={0.7} /><Page n="19" month="հունվար" foot="ուրբաթ" band="#E0443E" rings at={[0.42, 0.85, 0]} rot={[0, -0.2, 0]} s={0.7} /><Words at={[0, 0.2, 0.3]} h={0.24}>օրացույց</Words></>, studio: { bg: "#DCE9F2" } },
  { name: "cells, rock", from: "parts/cells", shot: { c: [0, 0.4, 0], h: 2.6, yaw: 0.4, pitch: 0.5 }, draw: () => <mesh geometry={rock("cat", cells("cat", 24, 2.2, 1.6, 6), 0.9)} castShadow><meshStandardMaterial vertexColors /></mesh> },
];
export const LAST = ITEMS.length - 1;

const Parts: React.FC = withFont(() => {
  const f = useCurrentFrame(), i = Math.min(LAST, Math.floor(f / 30)), t = 1.3 + i * 0.37;
  const it = ITEMS[i], view = shotAt(1, [{ at: 0, ...it.shot }]);
  return (
    <AbsoluteFill style={{ background: "#FFF7EE" }}>
      <Studio key={i} view={view} at={it.shot.c} area={Math.max(2, it.shot.h)} {...it.studio}>{it.draw(t)}</Studio>
      {it.over?.(view, t)}
      <div style={{ position: "absolute", left: 30, right: 30, top: 1330, textAlign: "center", fontFamily: "Segoe UI, sans-serif", fontSize: 66, fontWeight: 700, color: "#2E2933", background: "#FFF7EE", borderRadius: 24, padding: "10px 0 16px" }}>
        {i}. {it.name}
        <div style={{ fontSize: 50, fontWeight: 400, color: "#7A7280" }}>{it.from}</div>
      </div>
    </AbsoluteFill>
  );
});
registerRoot(() => <Composition id="Parts" component={Parts} durationInFrames={ITEMS.length * 30} fps={30} width={1080} height={1920} />);
