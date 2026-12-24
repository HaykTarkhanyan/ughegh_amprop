// hand_dryer: why the dryer's warm air feels cold until the hands are dry (03_shorts/hand_dryer: script, FACTS.md). 3D studio (DECISIONS #77, #78).
//   hook      warm air on wet hands: they turn blue and shiver; then the same air warms them; the dryer shakes its head: it did not change
//   air       two dryers opened up, one with a glowing coil, one without: 56 and 39 degrees, both above the body's 37
//   water     washed hands keep about a teaspoon; a block of skin gives its heat to the water that flies off; out of lake Sevan into the wind
//   nine      a climate room at 40 degrees: nine people, then one arm, a fan, a spray bottle: 38 when dry, 31 when wet
//   dry       under the dryer the heat goes off with the water first; the maker's trials; a few drops are left and the hands get warm
//   mecca     a treatment room: water mist and warm air cool a patient (a reconstruction)
//   home      a wet spot on the forearm and a hair dryer: warm all around, cool where it is wet
//   closing   shake the hands first; warm means dry
// Colours: orange = heat (warm air, warm skin, thermometers), blue = cold and the water that makes it. Nothing else in the pictures is orange.
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { useT } from "../series/kit";
import type { Cue } from "../series/sfx";
import { lerp } from "../theme";
import { clamp01 } from "./kit3";
import type { V3 } from "./kit3";
import { Ball, INKY, Lathe, Puff, RBox, Seg, Studio, Swarm, Tag, Toy, Tube, clay, fade, gloss, joints, metal, shotAt, walk } from "./studio";
import type { Face, ToyLook, ToyPose } from "./studio";
import { Title, during, pop, ramp } from "./StudioShort";
import type { StudioDef } from "./StudioShort";
import type { Timeline } from "./SourceCard";
import RAW from "../data/hand_dryer.json";
import { HEAT, keep, smooth, rnd, v3, Inst, ball1, YUP, stretched, Streaks, Air, Soft, vapour } from "./parts/air";
import type { Puffy } from "./parts/air";
import { SKIN, mixHex, skinHex, film, arr, add, aimHand, Hand, Cuff, wrists } from "./parts/toyhand";
import { Spoon, Tiles, Gauge, gaugeY, Fan, Glasses, CoatSkirt, CoatFront, SprayBottle, seated, Stetho, HairDryer } from "./parts/things";



const COLD = "#3FA9F5";
const HERO: ToyLook = { top: INKY.teal, hair: "#4A3428", legs: "#4A5578" };

const times = (S: Timeline) => ({
  blow: S.at("hook", "փչում"), cold: S.at("hook", "սառչում"), later: S.at("hook", "Մի"), warm: S.at("hook", "տաքացնում"), what: S.at("hook", "Ի՞նչ"), not: S.at("hook", "Չորանոցը"), no: S.at("hook", "չէ"),
  air: S.beat("air"), maybe: S.at("air", "Սկզբում"), meas: S.at("air", "չափել"), usual: S.at("air", "սովորական"), n56: S.at("air", "56"), without: S.at("air", "առանց"), n39: S.at("air", "39"), both: S.at("air", "Երկուսն"), body: S.at("air", "մարմնից"),
  water: S.beat("water"), washed: S.at("water", "Լվացվելուց"), spoon: S.at("water", "թեյի"), evap: S.at("water", "Գոլորշիանալիս"), heat: S.at("water", "ջերմություն"), skin: S.at("water", "մաշկիցդ"), sevan: S.at("water", "Սևանից"), chill: S.at("water", "մրսում"),
  nine: S.beat("nine"), n40: S.at("nine", "40"), fan: S.at("nine", "հովհարը", 0), skinw: S.at("nine", "Մաշկը"), n38: S.at("nine", "38"), then: S.at("nine", "Հետո"), sprayed: S.at("nine", "ցողեցին"), sameFan: S.at("nine", "Նույն"), sameAir: S.at("nine", "նույն"), cools: S.at("nine", "սառեց"), n31: S.at("nine", "31"),
  dry: S.beat("dry"), dheat: S.at("dry", "տաքությունը"), devap: S.at("dry", "գոլորշիացնում"), maker: S.at("dry", "Մի"), felt: S.at("dry", "զգում"), when: S.at("dry", "երբ"), few: S.at("dry", "կաթիլ"),
  mecca: S.beat("mecca"), docs: S.at("mecca", "բժիշկներն"), there: S.at("mecca", "Մեքքայում"), mist: S.at("mecca", "ջուր"), mair: S.at("mecca", "տաք"), mcool: S.at("mecca", "սառեցնեն"),
  home: S.beat("home"), arm: S.at("home", "թևիդ"), rub: S.at("home", "քսիր"), far: S.at("home", "հեռվից"), hblow: S.at("home", "փչիր"), around: S.at("home", "Շուրջը"), wetp: S.at("home", "թաց"), cool: S.at("home", "զով"), until: S.at("home", "մինչև"), dries: S.at("home", "չորանա"),
  close: S.beat("closing"), shake: S.at("closing", "թափ"), less: S.at("closing", "քիչ", 0), lcold: S.at("closing", "ցուրտ"), iwarm: S.at("closing", "տաքացար"), dried: S.at("closing", "չորացել"),
});
type Tm = ReturnType<typeof times>;
type P = { t: number; T: Tm };
// a world point in the frame of a person who stands at `at` with `yaw`, and back
const loc = (p: V3, at: V3, yaw: number): V3 => arr(v3(p).sub(v3(at)).applyAxisAngle(new THREE.Vector3(0, 1, 0), -yaw));

// a bare forearm from a to b whose colour can differ from place to place: heat(z 0..1 along, a angle round, 0 = up) -1..1
const FORE_N = 56, FORE_R = 40;
const Forearm: React.FC<{ a: V3; b: V3; r?: number; r2?: number; heat: (z: number, a: number) => number; up?: V3 }> = ({ a, b, r = 0.058, r2 = 0.048, heat, up = [0, 1, 0] }) => {
  const L = v3(a).distanceTo(v3(b));
  const g = useMemo(() => {
    const pts = Array.from({ length: FORE_N + 1 }, (_, i) => new THREE.Vector2(1, i / FORE_N));
    const x = new THREE.LatheGeometry(pts, FORE_R);
    // the axes are swapped below, which turns every triangle inside out: turn them back
    const ix = x.index as THREE.BufferAttribute;
    for (let i = 0; i < ix.count; i += 3) { const q = ix.getX(i + 1); ix.setX(i + 1, ix.getX(i + 2)); ix.setX(i + 2, q); }
    x.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(x.getAttribute("position").count * 3), 3));
    return x;
  }, []);
  const pos = g.getAttribute("position"), nor = g.getAttribute("normal"), col = g.getAttribute("color");
  const c = new THREE.Color();
  for (let s = 0, n = 0; s <= FORE_R; s++) for (let i = 0; i <= FORE_N; i++, n++) {
    const phi = (s / FORE_R) * Math.PI * 2;
    const z = i / FORE_N;
    const rr = lerp(r, r2, z) * (1 + 0.06 * Math.sin(Math.PI * Math.min(1, z * 1.6))) * (1 - 0.14 * smooth((z - 0.88) / 0.12));
    pos.setXYZ(n, Math.sin(phi) * rr, Math.cos(phi) * rr, z * L);
    nor.setXYZ(n, Math.sin(phi), Math.cos(phi), 0.15 * smooth((z - 0.88) / 0.12));
    c.set(skinHex(heat(z, phi > Math.PI ? phi - 2 * Math.PI : phi)));
    col.setXYZ(n, c.r, c.g, c.b);
  }
  pos.needsUpdate = true; nor.needsUpdate = true; col.needsUpdate = true;
  return <mesh geometry={g} material={keep("foremat", () => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.5, clearcoat: 0.12, envMapIntensity: 0.55 }))} position={a} quaternion={aimHand(arr(v3(b).sub(v3(a))), up)} castShadow receiveShadow />;
};
// a glossy patch of water on that forearm: centre z (0..1), angle, half length and half width in metres
const Patch: React.FC<{ a: V3; b: V3; z: number; phi: number; len: number; wid: number; r?: number; r2?: number; up?: V3 }> = ({ a, b, z, phi, len, wid, r = 0.058, r2 = 0.048, up = [0, 1, 0] }) => {
  const L = v3(a).distanceTo(v3(b));
  const g = useMemo(() => new THREE.RingGeometry(0.0001, 1, 48, 12), []);
  const base = keep("patchbase", () => Array.from(new THREE.RingGeometry(0.0001, 1, 48, 12).getAttribute("position").array));
  const pos = g.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = base[i * 3], y = base[i * 3 + 1];
    const rho = Math.min(1, Math.hypot(x, y));
    const zz = clamp01(z + (y * len * (1 + 0.1 * Math.sin(3 * Math.atan2(y, x)))) / L);
    const rr = lerp(r, r2, zz) * (1 + 0.06 * Math.sin(Math.PI * Math.min(1, zz * 1.6)));
    const ph = phi + (x * wid) / rr;
    const lift = rr + 0.0005 + 0.0042 * Math.sqrt(1 - rho * rho);
    pos.setXYZ(i, Math.sin(ph) * lift, Math.cos(ph) * lift, zz * L);
  }
  pos.needsUpdate = true;
  g.computeVertexNormals();
  return <mesh geometry={g} material={clay("#BDE7FD", { opacity: 0.62, rough: 0.02, coat: 1, env: 1.9, side: THREE.DoubleSide })} position={a} quaternion={aimHand(arr(v3(b).sub(v3(a))), up)} />;
};
const Washroom: React.FC = () => (
  <>
    <Tiles at={[0, 2.0, -0.36]} w={5.2} h={4} />
    <RBox at={[0, 1.02, -0.345]} size={[5.2, 0.035, 0.04]} r={0.012} mat={clay("#BFD8CC", { rough: 0.5 })} />
    <Tiles at={[0, 0, 1.1]} w={5.2} h={3} s={0.4} floor tone={["#EFE5D8", "#E6DACA"]} grout="#F9F3EA" seed="f" />
  </>
);

// the ordinary wall dryer; its spout is a nose. eyes 0..1 opens them; no: it shakes its head. at: the middle of its back plate on the wall
const SPOUT: V3 = [0, -0.21, 0.385]; // the outlet, from the plate
const Dryer: React.FC<{ at: V3; eyes?: number; no?: number; t?: number; open?: number; coil?: number; look?: [number, number]; glad?: boolean }> = ({ at, glad, eyes = 0, no = 0, t = 0, open = 0, coil = 1, look = [0, 0] }) => {
  const shell = open > 0.02 ? fade("#F6F1E8", 1 - 0.9 * open, { rough: 0.2, coat: 0.7, env: 0.9 }) : gloss("#F6F1E8");
  const hot = Math.round(coil * 10) / 10;
  const ink = gloss("#2B2530");
  return (
    <group position={at} rotation={[0, 0.34 * no * Math.sin(t * 13), 0]}>
      <RBox at={[0, 0, 0.012]} size={[0.38, 0.44, 0.03]} r={0.014} mat={metal("#C2C8D0")} />
      {open > 0.02 ? (
        <group>
          <RBox at={[0, 0, 0.04]} size={[0.3, 0.36, 0.03]} r={0.03} mat={clay("#4A4552", { rough: 0.7 })} />
          {/* the fan */}
          <group position={[0, 0.112, 0.13]} rotation={[0, 0, -t * 11]} scale={0.78}>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={metal("#9AA3AE")} castShadow><cylinderGeometry args={[0.028, 0.028, 0.08, 24]} /></mesh>
            {[0, 1, 2, 3, 4, 5].map((i) => <group key={i} rotation={[0, 0, (i * Math.PI) / 3]}><Ball at={[0, 0.055, 0]} r={[0.02, 0.036, 0.009]} rot={[0, 0.7, 0]} mat={clay("#DDE2E8", { rough: 0.4 })} /></group>)}
          </group>
          {/* the coil */}
          <Tube name="coil" r={0.0085} pts={Array.from({ length: 57 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return [-0.115 + (0.23 * i) / 56, 0.012 + 0.03 * Math.sin(a), 0.16 + 0.03 * Math.cos(a)] as V3; })} mat={clay(mixHex("#8A8590", "#FF6A00", hot), { rough: 0.4, emissive: "#FF6A00", glow: hot * 1.3 })} />
          {hot > 0.05 ? <Soft color="#FF8A2E" pts={[-0.08, 0, 0.08].map((x) => ({ p: [x, 0.012, 0.2] as V3, r: 0.085, a: 0.5 * hot }))} /> : null}
        </group>
      ) : null}
      <RBox at={[0, 0, 0.145]} size={[0.32, 0.38, 0.25]} r={0.075} mat={shell} shadow={open < 0.5} />
      <Tube name="spout" pts={[[0, -0.07, 0.25], [0, -0.075, 0.32], [0, -0.1, 0.37], [0, -0.15, 0.385], [0, -0.2, 0.385]]} r={0.05} mat={metal("#CDD3DA", { rough: 0.16 })} />
      <mesh position={[0, -0.2, 0.385]} rotation={[Math.PI / 2, 0, 0]} material={metal("#E3E7EB", { rough: 0.15 })} castShadow><torusGeometry args={[0.05, 0.0105, 14, 40]} /></mesh>
      <mesh position={[0, -0.2, 0.385]} rotation={[Math.PI / 2, 0, 0]} material={clay("#3B3642", { rough: 0.9 })}><circleGeometry args={[0.046, 32]} /></mesh>
      <Ball at={[0.1, -0.1, 0.267]} r={[0.026, 0.026, 0.012]} mat={metal("#E3E7EB", { rough: 0.2 })} />
      {eyes > 0.02 ? [-1, 1].map((s) => (
        <group key={s} position={[s * 0.07, 0.06, 0.272]}>
          <Ball at={[0, 0, 0]} r={[0.036, 0.042 * eyes, 0.012]} mat={clay("#FFFFFF", { rough: 0.3 })} shadow={false} />
          <Ball at={[0.01 * look[0], 0.01 * look[1], 0.009]} r={[0.02, 0.025 * eyes, 0.009]} mat={ink} shadow={false} />
          <Ball at={[0.01 * look[0] + 0.007, 0.01 * look[1] + 0.009, 0.0165]} r={0.0055 * eyes} mat={clay("#FFFFFF", { emissive: "#FFFFFF", glow: 0.6 })} shadow={false} />
          <Seg a={[-0.03, (glad ? 0.068 : 0.058) + s * (glad ? 0.003 : 0.01), 0]} b={[0.03, (glad ? 0.068 : 0.058) - s * (glad ? 0.003 : 0.01), 0]} r={0.0065 * eyes} mat={ink} shadow={false} />
        </group>
      )) : null}
    </group>
  );
};

// a person at the dryer, seen from the side; everything of the hook, the trials and the end. temp -1..1, wet 0..1 for the hands
const DRYER_AT: V3 = [0.13, 1.56, -0.35];
const STAND: V3 = [-0.37, 0, 0];
const Station: React.FC<{ t: number; look?: ToyLook; temp: number; wet: number; blow?: number; face: Face; head?: { yaw?: number; pitch?: number; roll?: number }; shiver?: number; turn?: number; eyes?: number; no?: number; dlook?: [number, number]; seed?: string; lift?: number; vap?: number }> = ({
  t, look = HERO, temp, wet, blow = 1, face, head = {}, shiver = 0, turn = 0, eyes = 0, no = 0, dlook, seed = "s", lift = 0, vap = 1,
}) => {
  const yaw = 1.52;
  const N = add(DRYER_AT, SPOUT);
  const sh = shiver * Math.sin(t * 41) * 0.0045;
  const hy = 1.045 + lift;
  const pose: ToyPose = {
    lean: 0.1, side: shiver * Math.sin(t * 37) * 0.006, feet: [{ p: [-0.1, 0, 0.02] }, { p: [0.1, 0, -0.06] }],
    arms: [{ to: loc([-0.035, hy + sh, 0.115], STAND, yaw), pole: [-0.5, -1, -0.2] }, { to: loc([-0.035, hy - sh, -0.045], STAND, yaw), pole: [0.5, -1, -0.2] }],
    head: { yaw: -0.62 + (head.yaw ?? 0) + sh * 5, pitch: 0.2 + (head.pitch ?? 0), roll: (head.roll ?? 0) + sh * 4 }, face,
  };
  const W = wrists(pose, STAND, yaw);
  const top = hy + 0.02;
  const wetK = clamp01(wet * 1.5);
  const path = (i: number, u: number): V3 => {
    const a = random(`${seed}a${i}`) * Math.PI * 2, q = 0.038 * Math.sqrt(random(`${seed}q${i}`));
    const x0 = N[0] + Math.cos(a) * q, z0 = N[2] + Math.sin(a) * q;
    // down to the hands, a round turn, then outwards
    if (u < 0.5) return [x0, lerp(N[1] - 0.01, top + 0.06, u / 0.5), z0];
    const q2 = (u - 0.5) / 0.5, b = 1 - q2;
    return [x0 + Math.cos(a) * 0.17 * q2 * q2, b * b * (top + 0.06) + 2 * b * q2 * (top + 0.012) + q2 * q2 * (top + 0.035), z0 + Math.sin(a) * 0.2 * q2 * q2];
  };
  return (
    <group>
      <Dryer at={DRYER_AT} eyes={eyes} no={no} t={t} look={dlook} />
      <Toy at={STAND} yaw={yaw} look={look} pose={pose} />
      {W.map((w, i) => {
        const s = i ? 1 : -1;
        const up: V3 = [0, -Math.cos(turn), -s * Math.sin(turn)];
        return (
          <React.Fragment key={i}>
            <Cuff at={add(w.e, w.d, -0.006)} dir={w.d} color={look.sleeve ?? look.top ?? INKY.teal} />
            <Hand at={w.c} q={aimHand([1, 0.04, i ? 0.1 : -0.1], up)} th={i ? -1 : 1} temp={Math.min(0.85, temp)} wet={wet} />
          </React.Fragment>
        );
      })}
      {blow > 0.02 ? (
        <>
          <Air t={t} n={26} seed={`${seed}st`} path={(i, u) => path(i, u * (wetK > 0.35 ? 0.6 : 1))} speed={1.15} du={0.45} w={0.0095} a={0.62} k={blow} />
          <Soft color={HEAT} pts={Array.from({ length: 12 }, (_, i) => { const u = (i / 12 + t * 1.3) % 1; return { p: [N[0], lerp(N[1] - 0.01, top, u), N[2]] as V3, r: 0.05 + 0.035 * u, a: 0.2 * blow }; })} />
        </>
      ) : null}
      {wetK * vap > 0.05 ? <Soft pts={vapour(t, 46, `${seed}vp`, [0.08, hy + 0.045, 0.035], [0.15, 0.02, 0.28], 0.17, 0.02, 0.8 * wetK * blow * vap, 0.75)} color="#8CCBF8" /> : null}
      {wet > 0.5 ? <Inst geo={ball1()} mat={clay("#A5DBFA", { opacity: 0.9, rough: 0.03, coat: 1, env: 1.7 })} ms={Array.from({ length: 5 }, (_, i) => {
        const u = (t * 0.75 + i * 0.37) % 1;
        const x = [0.115, 0.05, 0.13, 0.02, 0.09][i], z = [0.1, 0.12, -0.02, -0.05, 0.08][i];
        const y = hy - 0.028 - (u < 0.35 ? 0 : 1.6 * (u - 0.35) ** 2);
        return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(0.0055, 0.0055 + 0.004 * u, 0.0055).multiplyScalar(u < 0.35 ? u / 0.35 : 1));
      })} /> : null}
    </group>
  );
};

const Chair: React.FC<{ at: V3; yaw?: number; color?: string }> = ({ at, yaw = 0, color = "#8E9BB0" }) => (
  <group position={at} rotation={[0, yaw, 0]}>
    <RBox at={[0, 0.42, 0.02]} size={[0.46, 0.05, 0.44]} r={0.022} mat={clay(color, { rough: 0.6 })} />
    <RBox at={[0, 0.76, -0.2]} size={[0.44, 0.36, 0.045]} r={0.022} mat={clay(color, { rough: 0.6 })} />
    {[-0.19, 0.19].map((x) => <React.Fragment key={x}><Seg a={[x, 0.02, 0.2]} b={[x, 0.41, 0.2]} r={0.014} mat={metal()} /><Seg a={[x, 0.02, -0.18]} b={[x, 0.7, -0.2]} r={0.014} mat={metal()} /></React.Fragment>)}
  </group>
);

// ---------------------------------------------------------------- shots
const Hook: React.FC<P> = ({ t, T }) => {
  const dryK = smooth((t - T.later) / Math.max(0.6, T.warm + 0.2 - T.later));
  const asks = ramp(t, T.what - 0.1, 0.35);
  const nope = t > T.not - 0.1 ? ramp(t, T.not - 0.05, 0.2) * (1 - ramp(t, T.no + 0.75, 0.3)) : 0;
  const temp = lerp(-1, 1, dryK) * (1 - 0.35 * asks);
  const cold = clamp01(1 - 1.5 * dryK);
  const view = shotAt(t, [
    { at: 0, c: [-0.1, 1.41, 0], h: 1.14, yaw: 0.16, pitch: 0.12 }, { at: 0.05, dur: T.blow - 0.1, c: [-0.1, 1.4, 0], h: 1.08, yaw: 0.02, pitch: 0.14 },
    { at: T.cold - 0.7, dur: 0.75, c: [0.15, 1.12, 0.04], h: 0.42, yaw: 0.02, pitch: 0.3 }, { at: T.cold + 0.1, dur: 6, c: [0.16, 1.115, 0.04], h: 0.37, yaw: 0.2, pitch: 0.36 },
    { at: T.later + 0.05, dur: 0.95, c: [-0.08, 1.38, 0], h: 1.2, yaw: 0.1, pitch: 0.12 }, { at: T.what + 0.3, dur: 4, c: [-0.04, 1.42, 0], h: 1.14, yaw: -0.08, pitch: 0.1 },
  ]);
  const chat = cold > 0.4 ? 0.12 + 0.2 * Math.max(0, Math.sin(t * 32)) : 0;
  return (
    <>
      <Studio view={view} at={[0, 1.1, 0]} area={1.9} floor={false} fog={[9, 18]}>
        <Washroom />
        <Station t={t} temp={temp} wet={1 - dryK} shiver={cold} turn={0.55 * Math.sin(t * 2.2) * dryK * (1 - asks)}
          face={asks > 0.5 ? { eyes: 1, brow: nope > 0.3 ? 1 : 0.5, smile: 0.1, open: nope > 0.3 ? 0.35 : 0, look: [0.9, 0.5], blush: 0.4 } : cold > 0.4 ? { worry: 1, eyes: 0.95, smile: -1, open: chat, look: [0.6, -0.8], blush: 0.15 } : { smile: 1, eyes: 0.12, blush: 0.8 }}
          head={asks > 0.02 ? { yaw: 0.42 * asks, pitch: -0.22 * asks, roll: 0.12 * asks } : {}} eyes={ramp(t, T.what + 0.15, 0.3)} no={nope} dlook={[-1, -0.2]} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.later + 0.75) * (1 - ramp(t, T.what - 0.15, 0.2))} bg={HEAT} line={HEAT} ink="#fff" size={56}>նույն օդը</Tag>
      <Tag p={[-0.37, 1.93, 0]} view={view} dx={6} on={pop(t, T.what + 0.05) * (1 - ramp(t, T.not - 0.05, 0.25))} size={84} bg="#FFD43B">?</Tag>
      <Tag p={[0.37, 1.72, 0]} view={view} dx={34} on={pop(t, T.not + 0.12)} size={64}>չէ</Tag>
    </>
  );
};

// the jet dryer opened: a trough with two slits, a motor and no coil. at: middle of its back on the wall
const JetDryer: React.FC<{ at: V3; t: number; open: number }> = ({ at, t, open }) => {
  const grey = fade("#C9D2DB", 1 - 0.86 * open, { rough: 0.25, env: 0.8, coat: 0.4 });
  return (
    <group position={at}>
      <RBox at={[0, -0.02, 0.012]} size={[0.38, 0.62, 0.03]} r={0.014} mat={metal("#C2C8D0")} />
      <RBox at={[0, 0.03, 0.07]} size={[0.34, 0.54, 0.09]} r={0.04} mat={metal("#AEB7C1", { rough: 0.35, metal: 0.4 })} />
      {open > 0.02 ? <RBox at={[0, -0.16, 0.105]} size={[0.29, 0.2, 0.03]} r={0.03} mat={clay("#4A4552", { rough: 0.7 })} /> : null}
      <RBox at={[0, -0.17, 0.17]} size={[0.34, 0.24, 0.23]} r={0.06} mat={grey} shadow={open < 0.5} />
      <RBox at={[0, -0.05, 0.265]} size={[0.34, 0.46, 0.075]} r={0.034} mat={grey} shadow={open < 0.5} />
      {[0.121, 0.222].map((z) => <RBox key={z} at={[0, 0.165, z]} size={[0.27, 0.012, 0.012]} r={0.005} mat={clay(INKY.dark)} />)}
      <mesh position={[0, -0.17, 0.16]} rotation={[0, 0, Math.PI / 2]} material={metal("#8E97A3", { rough: 0.4 })} castShadow><cylinderGeometry args={[0.058, 0.058, 0.15, 36]} /></mesh>
      {[-0.05, -0.025, 0, 0.025, 0.05].map((x) => <mesh key={x} position={[x, -0.17, 0.16]} rotation={[0, Math.PI / 2, 0]} material={metal("#DDE2E8", { rough: 0.3 })}><torusGeometry args={[0.06, 0.005, 8, 40]} /></mesh>)}
      <group position={[0.105, -0.17, 0.16]} rotation={[t * 23, 0, 0]}>{[0, 1, 2, 3, 4].map((i) => <group key={i} rotation={[(i * Math.PI * 2) / 5, 0, 0]}><Ball at={[0, 0.034, 0]} r={[0.007, 0.03, 0.013]} mat={clay("#DDE2E8", { rough: 0.35 })} /></group>)}</group>
    </group>
  );
};
const LO = 20, HI = 60, GH = 0.86;
const TwoDryers: React.FC<P> = ({ t, T }) => {
  const A: V3 = [-0.5, 1.6, -0.35], B: V3 = [0.5, 1.52, -0.35];
  const gA: V3 = [-0.88, 0.72, 0.12], gB: V3 = [0.88, 0.72, 0.12];
  const opened = ramp(t, T.air.start + 0.05, 0.5);
  const coil = smooth((t - T.maybe + 0.1) / 1.0);
  const vA = lerp(24, 56, smooth((t - T.usual + 0.1) / Math.max(0.8, T.n56 - T.usual + 0.1)));
  const vB = lerp(24, 39, smooth((t - T.without + 0.1) / Math.max(0.8, T.n39 - T.without + 0.1)));
  const line = ramp(t, T.both + 0.1, 0.7);
  const wide = smooth((t - T.both + 0.35) / 0.9);
  const gK = pop(t, T.meas - 0.1);
  const N = add(A, SPOUT);
  const view = shotAt(t, [
    { at: 0, c: [-0.42, 1.5, -0.1], h: 0.95, yaw: 0.3, pitch: 0.06 }, { at: T.air.start, dur: Math.max(1.5, T.meas - T.air.start - 0.3), c: [-0.48, 1.5, -0.1], h: 0.78, yaw: 0.08, pitch: 0.05 },
    { at: T.meas - 0.3, dur: 0.9, c: [-0.72, 1.3, 0], h: 1.26, yaw: 0.06, pitch: 0.06 }, { at: T.usual, dur: 3.2, c: [-0.72, 1.29, 0], h: 1.2, yaw: -0.05, pitch: 0.06 }, { at: T.without - 0.25, dur: 0.8, c: [0.72, 1.28, 0], h: 1.26, yaw: 0.02, pitch: 0.07 }, { at: T.without + 0.6, dur: 3, c: [0.72, 1.28, 0], h: 1.2, yaw: -0.1, pitch: 0.07 },
    { at: T.both - 0.35, dur: 0.9, c: [0, 1.28, 0], h: 1.86, yaw: 0.05, pitch: 0.06 }, { at: T.both + 0.6, dur: 3, c: [0, 1.28, 0], h: 1.8, yaw: -0.05, pitch: 0.06 },
  ]);
  const yBody = gaugeY(gA, LO, HI, GH, 37);
  return (
    <>
      <Studio view={view} at={[0, 1.2, 0]} area={2.0} floor={false} fog={[9, 18]}>
        <Washroom />
        <Dryer at={A} t={t} open={opened} coil={coil} />
        <JetDryer at={B} t={t} open={opened} />
        <Soft color={HEAT} pts={Array.from({ length: 10 }, (_, i) => { const u = (i / 10 + t * 1.2) % 1; return { p: [N[0], N[1] - 0.01 - 0.34 * u, N[2]] as V3, r: 0.05 + 0.05 * u, a: 0.22 * coil * (1 - 0.6 * u) }; })} />
        <Air t={t} n={26} seed="ta" speed={1.05} du={0.45} w={0.011} a={0.62} color={coil > 0.3 ? HEAT : "#FFFFFF"} path={(i, u) => { const a = random(`ta${i}`) * 6.28, q = 0.038 * Math.sqrt(random(`tq${i}`)); return [N[0] + Math.cos(a) * q * (1 + 1.4 * u), N[1] - 0.01 - 0.36 * u, N[2] + Math.sin(a) * q * (1 + 1.4 * u)]; }} />
        {/* the jet: two thin sheets that meet in the trough */}
        <Air t={t} n={40} seed="tb" speed={1.6} du={0.6} w={0.009} a={0.6} path={(i, u) => { const s = i % 2 ? 1 : -1; const x = -0.125 + 0.25 * random(`tbx${i}`); return [B[0] + x, B[1] + 0.165 - 0.2 * u, B[2] + 0.171 + s * 0.045 * (1 - 0.75 * u)]; }} />
        {gK > 0.02 ? <group position={[gA[0], gA[1] - 0.9 * (1 - Math.min(1, gK)), gA[2]]}><Gauge at={[0, 0, 0]} lo={LO} hi={HI} h={GH} v={vA} step={2} /></group> : null}
        {t > T.without - 0.5 ? <group position={[gB[0], gB[1] - 0.9 * (1 - Math.min(1, pop(t, T.without - 0.2))), gB[2]]}><Gauge at={[0, 0, 0]} lo={LO} hi={HI} h={GH} v={vB} step={2} /></group> : null}
        {/* your body: 37, a line across both scales */}
        {line > 0.01 ? <Seg a={[lerp(0, gA[0] - 0.12, line), yBody, 0.17]} b={[lerp(0, gB[0] + 0.12, line), yBody, 0.17]} r={0.0065} mat={clay("#EC5A92", { emissive: "#EC5A92", glow: 0.4 })} shadow={false} /> : null}
        {t > T.both - 0.6 ? <Toy at={[0, -0.02, -0.05]} look={HERO} pose={{ arms: [{ swing: 0.05, out: 0.08, bend: 0.3 }, { swing: 0.05, out: 0.08, bend: 0.3 }], face: { smile: 0.8, eyes: 1, look: [t < T.body - 0.4 ? -1 : 1, 0.2], brow: 0.5 }, head: { yaw: t < T.body - 0.5 ? lerp(0, -0.45, ramp(t, T.both, 0.4)) : lerp(-0.45, 0.45, ramp(t, T.body - 0.5, 0.5)) } }} /> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.maybe + 0.15) * (1 - ramp(t, T.meas - 0.35, 0.2))} bg={HEAT} line={HEAT} ink="#fff" size={52}>տաքանում է</Tag>
      <Tag p={[gA[0], lerp(gaugeY(gA, LO, HI, GH, vA), gA[1] + 1.08, wide), gA[2]]} view={view} dx={-168 * (1 - wide)} dy={-40 * wide} on={pop(t, T.n56 - 0.1)} bg={HEAT} line={HEAT} ink="#fff" size={62}>56°</Tag>
      <Tag p={[gB[0], lerp(gaugeY(gB, LO, HI, GH, vB), gB[1] + 1.08, wide), gB[2]]} view={view} dx={176 * (1 - wide)} dy={-40 * wide} on={pop(t, T.n39 - 0.1)} bg={HEAT} line={HEAT} ink="#fff" size={62}>39°</Tag>
      <Tag x={540} y={236} on={pop(t, T.without + 0.15) * (1 - ramp(t, T.both - 0.35, 0.25))} size={48}>առանց տաքացուցիչի</Tag>
      <Tag p={[0, yBody, 0.2]} view={view} dy={104} on={pop(t, T.body - 0.15)} bg="#EC5A92" line="#EC5A92" ink="#fff" size={46}>քո մարմինը՝ 37°</Tag>
    </>
  );
};

const Sink: React.FC = () => (
  <group>
    <Tiles at={[0, 1.4, -0.42]} w={4} h={2.8} />
    <RBox at={[0, 0.58, -0.05]} size={[2.6, 0.07, 0.74]} r={0.02} mat={clay("#D9B48A", { rough: 0.6 })} />
    <Lathe at={[0.05, 0.615, 0]} name="basin" pts={[[0, 0.012], [0.1, 0.014], [0.2, 0.045], [0.26, 0.12], [0.275, 0.185], [0.285, 0.19], [0.295, 0.185], [0.28, 0.11], [0.21, 0.02], [0.12, 0], [0, 0]]} scale={[1, 1, 0.86]} mat={gloss("#FFFFFF", { side: THREE.DoubleSide })} />
    <Tube name="faucet" pts={[[0.05, 0.6, -0.31], [0.05, 0.95, -0.31], [0.05, 1.24, -0.3], [0.05, 1.33, -0.2], [0.05, 1.33, -0.08], [0.05, 1.27, -0.01], [0.05, 1.23, 0]]} r={0.02} mat={metal("#D5DAE0", { rough: 0.12 })} />
    <Seg a={[0.05, 0.99, -0.29]} b={[0.13, 1.03, -0.24]} r={0.011} mat={metal("#D5DAE0", { rough: 0.12 })} />
  </group>
);
// two bare hands with sleeves that come in from the left
const PairOfHands: React.FC<{ y?: number; temp: number; wet: number; turn?: number; sh?: number; apart?: number; x?: number }> = ({ y = 1.02, temp, wet, turn = 0, sh = 0, apart = 0.078, x = -0.03 }) => (
  <>
    {[0, 1].map((i) => {
      const s = i ? -1 : 1;
      const c: V3 = [x, y + s * sh, s * apart];
      const d: V3 = v3([1, 0.06, -s * 0.22]).normalize().toArray() as V3;
      const far = add(c, d, -0.5);
      return (
        <React.Fragment key={i}>
          <Seg a={add(c, d, -0.036)} b={[far[0], far[1] - 0.05, far[2]]} r={0.046} r2={0.06} mat={clay(INKY.teal, { rough: 0.8 })} />
          <Cuff at={add(c, d, -0.042)} dir={d} color={INKY.teal} />
          <Hand at={c} q={aimHand([1, 0.02, -s * 0.06], [0, -Math.cos(turn), s * Math.sin(turn)])} th={i ? -1 : 1} temp={temp} wet={wet} />
        </React.Fragment>
      );
    })}
  </>
);
const SPOON_AT: V3 = [0.115, 1.025, 0.215];
const Wash: React.FC<P> = ({ t, T }) => {
  const run = 1 - ramp(t, T.washed - 0.25, 0.3);
  const go = clamp01((t - T.spoon + 0.55) / 0.95);
  const spoonIn = ramp(t, T.spoon - 0.95, 0.5);
  const fill = smooth((t - T.spoon + 0.15) / 0.75);
  const view = shotAt(t, [{ at: 0, c: [0.06, 1.05, 0], h: 0.74, yaw: 0.3, pitch: 0.42 }, { at: T.water.start, dur: Math.max(1, T.washed - T.water.start), c: [0.06, 1.04, 0], h: 0.62, yaw: 0.12, pitch: 0.42 }, { at: T.spoon - 1.0, dur: 1.3, c: [0.1, 1.03, 0.12], h: 0.33, yaw: 0.06, pitch: 0.52 }, { at: T.spoon + 0.35, dur: 4, c: [0.11, 1.028, 0.14], h: 0.28, yaw: -0.08, pitch: 0.52 }]);
  return (
    <>
      <Studio view={view} at={[0.05, 0.95, 0]} area={0.95} floor={false}>
        <Sink />
        <PairOfHands temp={0} wet={1 - 0.45 * go} turn={0.35 * Math.sin(t * 5) * run} />
        {run > 0.02 ? (
          <>
            <mesh position={[0.05, (1.23 + 1.045) / 2, 0]} material={clay("#A9DEFB", { opacity: 0.75, rough: 0.03, coat: 1, env: 1.8 })}><cylinderGeometry args={[0.0135 * run, 0.01 * run, 0.185, 24]} /></mesh>
            <Streaks t={t} n={40} seed="spl" speed={2.1} du={0.05} r={0.0048} k={run} mat={clay("#B5E2FB", { opacity: 0.9, rough: 0.03, coat: 1, env: 1.7 })} path={(i, u) => { const a = random(`spa${i}`) * 6.28, v = rnd(`spv${i}`, 0.09, 0.2); return [0.05 + Math.cos(a) * v * u, 1.05 + 0.09 * u - 0.36 * u * u, Math.sin(a) * v * u]; }} />
          </>
        ) : null}
        {spoonIn > 0.01 ? <Spoon at={[lerp(0.62, SPOON_AT[0], spoonIn), SPOON_AT[1] + 0.002 * Math.sin(t * 2), SPOON_AT[2]]} rot={[0, -Math.PI / 2 - 0.35, 0]} fill={fill} /> : null}
        {/* the water gathers from the hands into the spoon */}
        {go > 0 && go < 1 ? <Inst geo={ball1()} mat={clay("#7CCBF7", { opacity: 0.92, rough: 0.02, coat: 1, env: 1.8 })} ms={Array.from({ length: 34 }, (_, i) => {
          const d = random(`gd${i}`) * 0.5;
          const k = clamp01((go - d) / 0.5);
          const from: V3 = [rnd(`gx${i}`, 0.0, 0.15), 1.045, (i % 2 ? 1 : -1) * 0.075 + rnd(`gz${i}`, -0.03, 0.03)];
          const pos = (q: number): V3 => [lerp(from[0], SPOON_AT[0], q), lerp(from[1], SPOON_AT[1], q) + 0.075 * Math.sin(Math.PI * q), lerp(from[2], SPOON_AT[2], q)];
          return k <= 0 || k >= 1 ? new THREE.Matrix4().makeScale(0, 0, 0) : stretched(pos(smooth(k)), pos(smooth(Math.min(1, k + 0.03))), 0.0034);
        })} /> : null}
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.spoon + 0.05)} bg={COLD} line={COLD} ink="#fff" size={52}>մոտ 1 թեյի գդալ</Tag>
    </>
  );
};

// a block cut out of wet skin. The heat in it (orange beads) leaves with the vapour, and the skin turns blue from the top
const SkinBlock: React.FC<P> = ({ t, T }) => {
  const t0 = T.skin - 0.55;
  const view = shotAt(t, [{ at: 0, c: [0, 0.12, 0.2], h: 2.75, yaw: 0.5, pitch: 0.3 }, { at: T.evap, dur: 5, c: [0, 0.1, 0.2], h: 2.5, yaw: 0.12, pitch: 0.2 }]);
  const beads = Array.from({ length: 48 }, (_, i) => {
    const col = i % 12, row = Math.floor(i / 12);
    const x = -0.98 + col * 0.178 + rnd(`bx${i}`, -0.03, 0.03), y = -0.12 - row * 0.2 + rnd(`by${i}`, -0.03, 0.03);
    const go = t0 + row * 0.32 + 0.5 * random(`bg${i}`);
    return { x, y, go, i };
  });
  const lift = (x: number, y: number, k: number, i: number): V3 => [x + 0.16 * Math.sin(k * 3 + i) * k, y + (1.5 - y) * k, lerp(0.63, 0.42, Math.min(1, k * 3))];
  const pts: { p: V3; r: number }[] = [], puffs: Puffy[] = [];
  for (const b of beads) {
    const k = clamp01((t - b.go) / 1.15);
    if (k >= 1) continue;
    const p = lift(b.x, b.y, k * k * 0.4 + k * 0.6, b.i);
    pts.push({ p: k === 0 ? [b.x, b.y + 0.008 * Math.sin(t * 7 + b.i * 2), 0.63] : p, r: 0.037 * (1 - 0.7 * Math.max(0, k * 2 - 1)) });
    if (p[1] > 0.2) puffs.push({ p, r: 0.14 + 0.08 * k, a: 0.75 * (1 - k) });
  }
  // heat out of the air: it comes down with the wind and leaves the same way
  for (let i = 0; i < 18; i++) {
    const u = (random(`ai${i}`) + (t - T.evap) * 0.62) % 1;
    const x = -0.95 + 1.9 * random(`ax${i}`), z = rnd(`az${i}`, -0.3, 0.45);
    if (t < T.evap - 0.1) break;
    if (u < 0.42) pts.push({ p: [x + 0.45 * (0.42 - u), 0.26 + 1.35 * (1 - u / 0.42), z], r: 0.032 });
    else { const k = (u - 0.42) / 0.58; const p: V3 = [x - 0.22 * k, 0.26 + 1.25 * k, z]; pts.push({ p, r: 0.032 * (1 - 0.6 * k) }); puffs.push({ p, r: 0.14 + 0.1 * k, a: 0.7 * Math.sin(Math.PI * Math.min(1, k + 0.12)) }); }
  }
  const thin = lerp(0.2, 0.11, smooth((t - T.evap) / 3.6));
  return (
    <>
      <Studio view={view} at={[0, 0, 0]} area={2.2} floorY={-0.98} fog={[8, 16]}>
        {[0, 1, 2, 3, 4].map((i) => <RBox key={i} at={[0, -0.1 - i * 0.19, 0]} size={[2.3, 0.205, 1.24]} r={0.035} mat={clay(skinHex(lerp(0.12 + 0.08 * i, -1 + 0.13 * i, smooth((t - t0 - i * 0.32) / 1.1)), i ? "#F3AD98" : SKIN), { rough: 0.55 })} />)}
        {Array.from({ length: 10 }, (_, i) => <Seg key={i} a={[-1.02 + i * 0.227, -0.03, -0.55]} b={[-1.02 + i * 0.227, -0.03, 0.55]} r={0.072} mat={clay(skinHex(lerp(0.12, -1, smooth((t - t0) / 1.1))), { rough: 0.5 })} />)}
        <RBox at={[0, 0.03 + thin / 2, 0]} size={[2.26, thin, 1.2]} r={0.05} mat={clay("#8ED2F8", { opacity: 0.58, rough: 0.03, coat: 1, env: 1.6 })} shadow={false} />
        <Swarm pts={pts} max={70} mat={clay(HEAT, { rough: 0.35, emissive: HEAT, glow: 0.55, coat: 0.4 })} />
        <Soft pts={puffs} color="#A5D8FA" />
        <Soft pts={vapour(t, 26, "sk", [0, 0.25, 0.1], [2.0, 0.05, 0.9], 1.1, 0.16, ramp(t, T.evap - 0.2, 0.5) * 0.8, 0.5)} color="#BFE4FB" />
      </Studio>
      <Tag p={[-0.86, 0.1, 0.62]} view={view} dx={-52} dy={-52} on={pop(t, T.evap - 0.25)} bg={COLD} line={COLD} ink="#fff" size={44}>ջուր</Tag>
      <Tag x={540} y={236} on={pop(t, T.heat - 0.05)} bg={HEAT} line={HEAT} ink="#fff" size={52}>ջերմություն</Tag>
      <Tag p={[0, -0.72, 0.64]} view={view} on={pop(t, T.skin - 0.1)} size={48}>մաշկ</Tag>
    </>
  );
};

const PEAKS: [number, number][] = [[-6, -0.4], [-6, 0.5], [-4.9, 0.95], [-4.1, 0.75], [-3.1, 1.5], [-2.2, 1.0], [-1.2, 1.25], [-0.2, 0.85], [0.8, 1.7], [1.7, 1.15], [2.7, 1.4], [3.9, 0.8], [4.8, 1.05], [6, 0.6], [6, -0.4]];
const Sevan: React.FC<P> = ({ t, T }) => {
  const at0 = T.sevan - 0.2;
  const k = clamp01((t - at0) / 1.6);
  const z = lerp(-1.45, 0.15, k);
  const stop = ramp(t, at0 + 1.3, 0.45);
  const shore = (q: number) => (q > -0.35 ? 0 : (q + 0.35) * 0.42); // the lake bed
  const y = shore(z);
  const w = walk((z + 1.45) / 0.8, 0.8);
  const sh = (0.3 + 0.7 * stop) * Math.sin(t * 40) * 0.006;
  const pose: ToyPose = {
    ...(stop > 0.5 ? { feet: [{ p: [-0.085, 0, 0.02] }, { p: [0.085, 0, 0] }] as ToyPose["feet"], hip: -0.03 } : { feet: w.feet, hip: w.hip }), side: sh, lean: 0.1 * (1 - stop) + 0.04,
    arms: [{ to: [lerp(-0.27, 0.14, stop), lerp(1.0, 1.12, stop) + sh, 0.23], pole: [-1, -0.7, 0.3] }, { to: [lerp(0.27, -0.14, stop), lerp(1.0, 1.2, stop) - sh, 0.25], pole: [1, -0.7, 0.3] }],
    head: { yaw: sh * 6, pitch: 0.05 }, face: { worry: 1, smile: -1, open: 0.12 + 0.22 * Math.max(0, Math.sin(t * 31)), eyes: 0.9, blush: 0.2 },
  };
  const J = joints(pose);
  const cold = Math.round((0.08 + 0.27 * smooth((t - T.sevan) / 2)) * 20) / 20;
  const skin = skinHex(-cold);
  const view = shotAt(t, [{ at: 0, c: [0.05, 0.92, -0.6], h: 3.3, yaw: 0.28, pitch: 0.12 }, { at: at0, dur: 3.4, c: [0, 1.12, 0], h: 1.75, yaw: -0.06, pitch: 0.07 }]);
  const wl: THREE.Material = clay("#7FBFE3", { opacity: 0.86, rough: 0.06, coat: 1, env: 1.3 });
  return (
    <Studio view={view} at={[0, 0.8, -0.2]} area={3.0} floor={false} bg="#CDEAF5" fog={[13, 34]} fogColor="#DCEFF5" keyDir={[3.4, 6.2, 3.4]} light={3}>
      {/* the bed and the shore */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, 4.65]} material={clay("#EBD9B4", { rough: 0.95 })} receiveShadow><planeGeometry args={[60, 10]} /></mesh>
      <mesh rotation={[-Math.PI / 2 - Math.atan(0.42), 0, 0]} position={[0, -0.42 * 2 - 0.005, -0.35 - 2]} material={clay("#D8C9A2", { rough: 0.95 })} receiveShadow><planeGeometry args={[60, 4.4]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, -20.45]} material={wl} receiveShadow><planeGeometry args={[90, 40]} /></mesh>
      {/* foam at the edge and little waves */}
      {[0, 1, 2, 3, 4].map((i) => {
        const zz = [-0.46, -1.1, -2.1, -3.6, -5.6][i] + 0.07 * Math.sin(t * 1.6 + i * 1.7);
        return <group key={i} position={[0, 0, zz]}><Tube name={`foam${i}`} r={i ? 0.011 : 0.022} mat={clay("#FFFFFF", { opacity: i ? 0.6 : 0.95, rough: 0.6 })} shadow={false} pts={Array.from({ length: 15 }, (_, j) => [-5 + j * 0.72, -0.052, 0.1 * Math.sin(j * 1.3 + i * 2) + 0.05 * Math.sin(j * 2.9)] as V3)} /></group>;
      })}
      <Inst geo={ball1()} shadow mat={clay("#B9A88C", { rough: 0.9 })} ms={Array.from({ length: 60 }, (_, i) => new THREE.Matrix4().compose(new THREE.Vector3(rnd(`px${i}`, -2.6, 2.6), 0.006, rnd(`pz${i}`, -0.3, 1.3)), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, i, 0)), new THREE.Vector3(1, 0.5, 0.7).multiplyScalar(rnd(`pr${i}`, 0.015, 0.045))))} />
      {/* mountains, a sun, a cloud */}
      <Puff name="sevan1" pts={PEAKS} at={[1, 0.3, -17]} depth={0.6} bevel={0.2} mat={clay("#9DB3A6", { rough: 0.95 })} shadow={false} />
      <Puff name="sevan2" pts={PEAKS.map(([a, b]) => [a * 1.5 + 0.8, b * 1.5] as [number, number])} at={[-1.6, 0.3, -21]} depth={0.6} bevel={0.2} mat={clay("#B7C6CC", { rough: 0.95 })} shadow={false} />
      <Ball at={[1.15, 4.1, -15]} r={0.52} mat={clay("#FFE28A", { emissive: "#FFD95A", glow: 0.9 })} shadow={false} />
      {[[-1.9, 3.9, 0.42], [-1.35, 4.02, 0.52], [-0.8, 3.88, 0.38]].map(([a, b, r], i) => <Ball key={i} at={[a + 0.05 * t, b, -15]} r={[r * 1.2, r * 0.62, 0.3]} mat={clay("#FFFFFF", { rough: 0.9, emissive: "#FFFFFF", glow: 0.25 })} shadow={false} />)}
      <Toy at={[0, y, z]} look={{ top: skinHex(-cold * 1.7), legs: skinHex(-cold * 2.5), shoes: skinHex(-cold * 2.7), sleeve: skinHex(-cold * 2.5), skin, hair: "#33241C", logo: false }} pose={pose}>
        {/* swimming trunks */}
        {J.legs.map((l, i) => <Seg key={i} a={l.h} b={arr(l.h.clone().lerp(l.mid, 0.62))} r={0.099} r2={0.09} mat={clay("#EC5A92", { rough: 0.75 })} />)}
        <Ball at={[0, J.hipY - 0.005, 0]} r={[0.182, 0.115, 0.142]} mat={clay("#EC5A92", { rough: 0.75 })} />
        <Swarm shadow={false} max={34} mat={clay("#C9ECFF", { opacity: 0.85, rough: 0.03, coat: 1, env: 1.8 })} pts={Array.from({ length: 34 }, (_, i) => {
          const u = (t * 0.45 + random(`wd${i}`)) % 1, a = rnd(`wa${i}`, -1.2, 1.2), hh = lerp(1.32, 0.86, u);
          return { p: [Math.sin(a) * 0.178, hh, Math.cos(a) * 0.137], r: 0.0095 * (0.6 + 0.6 * random(`wr${i}`)) };
        })} />
      </Toy>
      {/* the wind, and the water it takes along */}
      <Air t={t} n={18} seed="wind" speed={0.5} du={0.4} w={0.014} a={0.85} color="#FFFFFF" path={(i, u) => [lerp(-1.6, 1.7, u), 0.45 + (i % 3 ? 1.35 : 0.6) * random(`wy${i}`) + 0.05 * Math.sin(u * 7 + i), (i % 3 ? -1 : 1) * rnd(`wz${i}`, 0.35, 0.7)]} />
      <Soft color="#FFFFFF" pts={Array.from({ length: 20 }, (_, i) => { const u = (random(`vz${i}`) + t * 0.6) % 1; return { p: [0.1 + 0.75 * u, y + 0.75 + 0.95 * random(`vy${i}`) + 0.2 * u, z + 0.14] as V3, r: 0.045 + 0.06 * u, a: 0.6 * Math.sin(Math.PI * u) }; })} />
    </Studio>
  );
};

// ---------------------------------------------------------------- the climate room
const NINE: ToyLook[] = [
  { top: "#8A6FC2", style: "short", hair: "#2C2430" }, { top: "#5FA38F", style: "bob", hair: "#6B3A2E" }, { top: "#D9D2C6", style: "short", hair: "#8A5A35" },
  { top: "#E4738F", style: "bun", hair: "#2C2430" }, { top: "#6C7A9C", style: "short", hair: "#4A3428" }, { top: "#7FB069", style: "bob", hair: "#B98A4E" },
  { top: "#C9A2D8", style: "short", hair: "#6B3A2E" }, { top: "#4F8F86", style: "bun", hair: "#8A5A35" }, { top: "#B8566B", style: "short", hair: "#2C2430" },
].map((l) => ({ ...l, logo: false } as ToyLook));
const Chamber: React.FC<{ zb?: number }> = ({ zb = -2.1 }) => (
  <>
    {[-2, -1, 0, 1, 2].map((i) => <RBox key={i} at={[i * 1.24, 2.2, zb]} size={[1.215, 4.4, 0.08]} r={0.02} mat={clay(i % 2 ? "#EFE9E1" : "#F4EFE8", { rough: 0.6, coat: 0.15 })} />)}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0]} material={clay("#E2DBD2", { rough: 0.7 })} receiveShadow><planeGeometry args={[14, 9]} /></mesh>
    <RBox at={[0, 0.06, zb + 0.05]} size={[6.2, 0.12, 0.05]} r={0.015} mat={clay("#CFC6BA", { rough: 0.6 })} />
    <RBox at={[1.3, 2.62, zb + 0.06]} size={[0.8, 0.2, 0.06]} r={0.02} mat={metal("#C2C8D0")} />
    {[0, 1, 2, 3].map((i) => <RBox key={i} at={[1.3, 2.56 + i * 0.04, zb + 0.095]} size={[0.7, 0.014, 0.02]} r={0.006} mat={clay("#7D8591")} />)}
  </>
);
const Display: React.FC<{ at: V3; s?: number }> = ({ at, s = 1 }) => (
  <group position={at} scale={s}>
    <RBox at={[0, 0, 0]} size={[0.62, 0.36, 0.06]} r={0.04} mat={gloss("#3B3642")} />
    <RBox at={[0, 0, 0.03]} size={[0.54, 0.28, 0.012]} r={0.02} mat={clay("#241F2A", { rough: 0.25, coat: 0.8 })} />
  </group>
);
const roomHeat = (t: number, k: number, w = 3.4): Puffy[] => vapour(t, 40, "rh", [0, 0.3, -0.5], [w, 0.8, 2.0], 1.9, 0.6, 0.13 * k, 0.2);
const NineRoom: React.FC<P> = ({ t, T }) => {
  const view = shotAt(t, [{ at: 0, c: [0, 1.0, -0.2], h: 3.5, yaw: 0.32, pitch: 0.3 }, { at: T.nine.start, dur: 5, c: [0, 1.02, -0.2], h: 3.15, yaw: 0.02, pitch: 0.24 }]);
  const D: V3 = [0, 2.18, -2.02];
  return (
    <>
      <Studio view={view} at={[0, 0.7, -0.2]} area={2.6} floor={false} fog={[9, 18]} keyColor="#ffe9cf">
        <Chamber />
        <Display at={D} s={1.25} />
        {NINE.map((l, i) => {
          const row = Math.floor(i / 3), x = ((i % 3) - 1) * 0.86, z = 0.62 - row * 0.86;
          const kk = Math.min(1, pop(t, T.nine.start - 0.1 + 0.05 * i));
          return kk < 0.02 ? null : (
            <group key={i} position={[x, 0, z]} scale={kk}>
              <Chair at={[0, 0, 0]} />
              <Toy look={l} pose={seated({ head: { yaw: 0.16 * Math.sin(t * 1.4 + i * 2), pitch: 0.05 }, face: { eyes: 0.85, worry: 0.7, smile: i % 3 === 1 ? 0.2 : -0.2, blush: 0.9, brow: 0.2, sweat: t * 0.6 + i * 0.3 }, ...(i % 4 === 1 ? { arms: [{ to: [-0.12, 0.62, 0.3], pole: [-1, -0.4, -0.3] }, { to: [0.17 + 0.05 * Math.sin(t * 9), 1.18, 0.27], pole: [1, -0.7, 0] }] as ToyPose["arms"] } : {}) })} />
            </group>
          );
        })}
        <Soft color={HEAT} pts={roomHeat(t, ramp(t, T.n40 - 0.3, 0.8))} />
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.nine.start + 0.1)} size={54}>9 հոգի</Tag>
      <Tag p={add(D, [0, 0, 0.06])} view={view} on={pop(t, T.n40 - 0.25)} bg="#241F2A" line="#241F2A" ink={HEAT} size={60}>40°</Tag>
    </>
  );
};
// one of them: the right forearm on a rest, the fan 1 m away, a thermometer on the skin
const SEAT: V3 = [0.4, 0, 0];
const G1: V3 = [-0.57, 1.03, -0.42];
const ArmTest: React.FC<P> = ({ t, T }) => {
  const warm = smooth((t - T.fan - 0.3) / Math.max(1, T.n38 - T.fan - 0.3));
  const spr = during(t, T.then + 0.05, T.sameFan + 0.1, 0.25);
  const wet = ramp(t, T.sprayed - 0.35, 0.8);
  const chill = smooth((t - T.sprayed) / Math.max(1, T.n31 - T.sprayed));
  const v = lerp(lerp(36, 37.8, warm), 30.8, chill);
  const temp = lerp(lerp(0.05, 1, warm), -1, chill);
  const pose = seated({ arms: [{ to: [-0.585, 0.86, 0.13], pole: [-0.1, -1, -0.2] }, { to: [0.12, 0.62, 0.3], pole: [1, -0.4, -0.3] }], head: { yaw: -0.5, pitch: 0.18 }, face: chill > 0.4 ? { eyes: 1, brow: 0.8, smile: 0.9, look: [-0.8, -0.6], open: 0.25, blush: 0.5 } : { eyes: 0.9, worry: 0.6, smile: -0.1, look: [-0.8, -0.6], blush: 0.9, sweat: t * 0.6 } });
  const W = wrists(pose, SEAT, 0)[0];
  const J = joints(pose);
  const up = Math.max(ramp(t, T.then - 0.15, 0.4) * (1 - ramp(t, T.sameFan + 0.2, 0.4)), 0);
  const RS: V3 = [0.2, 0, -0.78];
  const hand: V3 = [lerp(-0.13, -0.12, up), lerp(1.08, 1.29, up), lerp(0.28, 0.36, up)];
  const noz: V3 = [RS[0] + hand[0] - 0.05, hand[1] + 0.03, RS[2] + hand[2] + 0.12];
  const view = shotAt(t, [
    { at: 0, c: [-0.5, 1.0, 0], h: 2.6, yaw: 0.2, pitch: 0.12 }, { at: T.fan - 0.4, dur: 2.6, c: [-0.5, 1.02, 0], h: 2.42, yaw: 0.02, pitch: 0.12 },
    { at: T.skinw - 0.1, dur: 1.0, c: [-0.2, 1.17, -0.1], h: 1.26, yaw: 0.02, pitch: 0.14 }, { at: T.then - 0.3, dur: 0.8, c: [-0.14, 1.19, -0.1], h: 1.26, yaw: 0.12, pitch: 0.16 },
    { at: T.sameFan - 0.15, dur: 0.7, c: [-0.62, 1.1, 0], h: 2.05, yaw: 0.1, pitch: 0.1 }, { at: T.cools - 0.5, dur: 0.8, c: [-0.2, 1.16, -0.1], h: 1.26, yaw: -0.04, pitch: 0.16 }, { at: T.cools + 0.4, dur: 4, c: [-0.2, 1.15, -0.1], h: 1.2, yaw: 0.05, pitch: 0.16 },
  ]);
  const D: V3 = [-0.2, 2.02, -1.32];
  const dpx = Math.round((0.2 * 800) / (v3(view.pos).distanceTo(v3(view.look)) / 4.813) * 0.68);
  return (
    <>
      <Studio view={view} at={[-0.3, 0.9, 0]} area={1.9} floor={false} fog={[8, 16]} keyColor="#ffe9cf">
        <Chamber zb={-1.4} />
        <Display at={D} s={0.85} />
        <Chair at={SEAT} color="#8E9BB0" />
        <Toy at={SEAT} look={{ ...NINE[5], sleeve: SKIN }} pose={pose}>
          {[0, 1].map((i) => <Seg key={i} a={J.arms[i].sh} b={arr(J.arms[i].sh.clone().lerp(J.arms[i].mid, 0.62))} r={0.076} r2={0.07} mat={clay(NINE[5].top as string, { rough: 0.8 })} />)}
        </Toy>
        <Forearm a={W.m} b={W.e} heat={(z) => temp * smooth(z * 2.2 + 0.1)} />
        {wet > 0.02 ? <Seg a={add(W.m, W.d, 0.03)} b={W.e} r={0.0615} r2={0.0515} mat={film(0.95 * wet)} shadow={false} /> : null}
        <Hand at={W.c} q={aimHand(add(W.d, [0, -0.05, 0]), [0, 1, 0])} pose="flat" temp={temp} wet={wet} />
        {/* the rest, the sensor and its wire */}
        <RBox at={[-0.12, 0.735, 0.1]} size={[0.62, 0.05, 0.3]} r={0.024} mat={clay("#A9B4C6", { rough: 0.8 })} />
        <Seg a={[-0.1, 0.02, 0.1]} b={[-0.1, 0.72, 0.1]} r={0.022} mat={metal()} />
        <RBox at={[-0.1, 0.02, 0.1]} size={[0.4, 0.035, 0.34]} r={0.015} mat={metal("#A9B0BA")} />
        <RBox at={add(arr(v3(W.m).lerp(v3(W.e), 0.55)), [0, 0.057, 0])} size={[0.06, 0.012, 0.05]} r={0.005} mat={clay("#FFFFFF")} />
        <Tube name="sensor" r={0.0055} mat={clay(INKY.dark)} pts={[add(arr(v3(W.m).lerp(v3(W.e), 0.55)), [0, 0.062, 0]), [-0.2, 1.0, 0.0], [-0.4, 1.03, -0.2], [G1[0] - 0.02, G1[1] + 0.03, G1[2] + 0.02]]} />
        <Seg a={[G1[0], 0.02, G1[2] - 0.03]} b={[G1[0], G1[1], G1[2] - 0.03]} r={0.02} mat={metal()} />
        <Gauge at={G1} lo={30} hi={40} v={v} h={0.62} step={1} color={v < 34 ? COLD : HEAT} s={1} />
        <Fan at={[-1.5, 0, 0.08]} h={0.94} t={t} />
        <Air t={t} n={30} seed="fan" speed={0.62} du={0.34} w={0.017} a={0.5} path={(i, u) => { const a = random(`fa${i}`) * 6.28, q = 0.2 * Math.sqrt(random(`fq${i}`)); const y = 0.94 + Math.sin(a) * q * (1 - 0.35 * u), z = 0.08 + Math.cos(a) * q * (1 - 0.4 * u); return [lerp(-1.38, 0.05, u), y + 0.02 * Math.sin(u * 9 + i), z]; }} />
        {/* the researcher with the spray bottle */}
        <Toy at={RS} look={{ top: "#FFFFFF", hair: "#6B3A2E", style: "bun", logo: false }} pose={{ lean: 0.12 * up, arms: [{ to: hand, pole: [-1, -0.7, -0.2] }, { to: [0.16, 1.02, 0.25], pole: [1, -0.5, -0.2] }], head: { pitch: 0.3, yaw: -0.15 }, face: { smile: 0.7, eyes: 1, look: [0, -0.7], worry: 0.35 } }} onHead={<Glasses />} onTorso={<CoatFront shirt="#7FBFB4" />}>
          <CoatSkirt />
          <SprayBottle at={[hand[0] - 0.012, hand[1] + 0.035, hand[2] + 0.04]} rot={[0, -2.15, -0.45 * up]} />
        </Toy>
        {spr > 0.02 ? <Soft color="#8CCDF8" pts={Array.from({ length: 46 }, (_, i) => { const u = (random(`sq${i}`) + t * 1.5) % 1; const to: V3 = [rnd(`sx${i}`, -0.34, 0.1), 0.9, rnd(`sz${i}`, 0.03, 0.2)]; return { p: [lerp(noz[0], to[0], u), lerp(noz[1], to[1], u ** 1.3), lerp(noz[2], to[2], u)] as V3, r: 0.018 + 0.05 * u, a: 0.65 * spr * (1 - 0.6 * u) }; })} /> : null}
        {chill > 0.05 ? <Soft pts={vapour(t, 34, "av", [-0.14, 0.92, 0.1], [0.46, 0.02, 0.1], 0.2, 0.026, 0.95 * Math.min(1, chill * 3), 0.7)} color="#7CC3F7" /> : null}
      </Studio>
      <Tag p={add(D, [0, 0, 0.06])} view={view} on={1} bg="#241F2A" line="#241F2A" ink={HEAT} size={dpx}>40°</Tag>
      <Tag p={[G1[0], gaugeY(G1, 30, 40, 0.62, v), G1[2]]} view={view} dx={196} on={t < T.then - 0.1 ? pop(t, T.n38 - 0.15) : 0} bg={HEAT} line={HEAT} ink="#fff" size={64}>38°</Tag>
      <Tag p={[G1[0], gaugeY(G1, 30, 40, 0.62, v), G1[2]]} view={view} dx={196} on={pop(t, T.n31 - 0.15)} bg={COLD} line={COLD} ink="#fff" size={64}>31°</Tag>
      <Tag p={[G1[0], G1[1] - 0.03, G1[2]]} view={view} dy={36} on={t < T.sameFan - 0.1 ? pop(t, T.skinw) : pop(t, T.cools - 0.2)} size={40}>մաշկ</Tag>
      <Tag x={400} y={236} on={pop(t, T.sameFan) * (1 - ramp(t, T.cools - 0.35, 0.2))} size={52}>{t < T.sameAir - 0.05 ? "նույն հովհարը" : "նույն օդը"}</Tag>
    </>
  );
};

// ---------------------------------------------------------------- under the dryer again
const CLOSE_N: V3 = [0.055, 1.33, 0.01];
const S1: V3 = [0.12, 1.022, 0.185];
const Under: React.FC<P> = ({ t, T }) => {
  const fill = lerp(1, 0.42, smooth((t - T.dry.start - 0.4) / Math.max(1.5, T.maker - T.dry.start - 0.5)));
  const wet = 0.45 + 0.55 * fill;
  const view = shotAt(t, [{ at: 0, c: [0.07, 1.15, 0.06], h: 0.6, yaw: 0.34, pitch: 0.34 }, { at: T.dry.start, dur: 5.5, c: [0.08, 1.12, 0.08], h: 0.46, yaw: 0.0, pitch: 0.38 }]);
  const top = 1.062;
  const beads: { p: V3; r: number }[] = [], puffs: Puffy[] = [];
  for (let i = 0; i < 46; i++) {
    const u = (random(`ub${i}`) + t * 0.85) % 1;
    const s = i % 2 ? 1 : -1;
    const x1 = rnd(`ux${i}`, 0.0, 0.14), z1 = s * 0.075 + rnd(`uz${i}`, -0.035, 0.035);
    if (u < 0.45) { const k = u / 0.45; beads.push({ p: [lerp(CLOSE_N[0] + rnd(`un${i}`, -0.03, 0.03), x1, k), lerp(CLOSE_N[1] - 0.02, top, k), lerp(CLOSE_N[2] + rnd(`um${i}`, -0.03, 0.03), z1, k)], r: 0.0062 }); }
    else if (random(`ug${i}`) < wet * 1.4) { const k = (u - 0.45) / 0.55; const p: V3 = [x1 + s * 0.02 * k + 0.02 * Math.sin(k * 5 + i), top + 0.2 * k, z1 + s * 0.12 * k]; beads.push({ p, r: 0.006 * (1 - 0.6 * k) }); puffs.push({ p, r: 0.02 + 0.022 * k, a: 0.85 * Math.sin(Math.PI * Math.min(1, k + 0.15)) }); }
  }
  return (
    <>
      <Studio view={view} at={[0.08, 1.05, 0.03]} area={0.6} floor={false}>
        <Washroom />
        <Dryer at={[CLOSE_N[0], CLOSE_N[1] + 0.21, CLOSE_N[2] - 0.385]} t={t} />
        <PairOfHands temp={-0.9} wet={wet} y={1.035} sh={0.0016 * Math.sin(t * 41)} />
        <Swarm pts={beads} max={46} mat={clay(HEAT, { rough: 0.35, emissive: HEAT, glow: 0.6 })} shadow={false} />
        <Soft color={HEAT} pts={Array.from({ length: 10 }, (_, i) => { const u = (i / 10 + t * 1.2) % 1; return { p: [CLOSE_N[0], lerp(CLOSE_N[1] - 0.02, top, u), CLOSE_N[2]] as V3, r: 0.055 + 0.03 * u, a: 0.16 }; })} />
        <Soft pts={puffs} color="#9AD3F9" />
        <Spoon at={S1} rot={[0, -Math.PI / 2 - 0.3, 0]} fill={fill} />
        <Soft pts={vapour(t, 9, "sv", add(S1, [0, 0.006, 0]), [0.03, 0.002, 0.02], 0.1, 0.014, 0.9, 0.8)} color="#9AD3F9" />
      </Studio>
      <Tag p={[CLOSE_N[0], 1.24, 0]} view={view} dx={-250} on={pop(t, T.dheat - 0.1)} bg={HEAT} line={HEAT} ink="#fff" size={48}>տաքություն</Tag>
      <Tag p={[CLOSE_N[0], 1.24, 0]} view={view} dx={270} on={pop(t, T.devap - 0.35)} bg={COLD} line={COLD} ink="#fff" size={48}>գոլորշի</Tag>
    </>
  );
};
// the last drops: the spoon runs empty beside the hand, and the hand turns warm
const Drops: React.FC<P> = ({ t, T }) => {
  const a = T.when - 0.1;
  const fill = lerp(0.3, 0.034, smooth((t - a) / Math.max(0.6, T.few - 0.55 - a)));
  const temp = lerp(-0.55, 0.8, smooth((t - a - 0.4) / Math.max(0.6, T.few - 0.1 - a)));
  const wet = clamp01(fill * 2.4 - 0.08);
  const H: V3 = [-0.045, 1.03, 0.1], SS: V3 = [0.178, 1.045, 0.115];
  const d: V3 = [1, 0.04, 0.02];
  const view = shotAt(t, [{ at: 0, c: [0.105, 1.055, 0.1], h: 0.36, yaw: 0.1, pitch: 0.6 }, { at: a, dur: Math.max(1.4, T.few + 0.3 - a), c: [0.148, 1.052, 0.105], h: 0.265, yaw: -0.02, pitch: 0.78 }]);
  return (
    <>
      <Studio view={view} at={[0.08, 1.05, 0.1]} area={0.5} floor={false}>
        <Washroom />
        <Seg a={add(H, d, -0.036)} b={[-0.55, 0.97, 0.12]} r={0.046} r2={0.06} mat={clay(INKY.teal, { rough: 0.8 })} />
        <Cuff at={add(H, d, -0.042)} dir={d} color={INKY.teal} />
        <Hand at={H} q={aimHand(d, [0, -1, 0.12])} pose="flat" temp={temp} wet={wet} />
        <Air t={t} n={16} seed="dl" speed={1.0} du={0.5} w={0.0075} a={0.42} path={(i, u) => { const x = rnd(`dx${i}`, 0.0, 0.12); return [lerp(0.03 + 0.5 * x, x, u), lerp(1.36, 1.07, u), 0.1 + rnd(`dz${i}`, -0.04, 0.04)]; }} />
        <Spoon at={SS} rot={[0, -Math.PI / 2 + 0.35, 0]} fill={fill} />
        {fill > 0.06 ? <Soft pts={vapour(t, 14, "dv", add(SS, [0, 0.006, 0]), [0.036, 0.002, 0.024], 0.07, 0.011, 0.9, 0.9)} color="#7CC3F7" /> : null}
        {wet > 0.05 ? <Soft pts={vapour(t, 18, "dw", [0.06, 1.07, 0.1], [0.13, 0.004, 0.07], 0.09, 0.015, wet, 0.9)} color="#7CC3F7" /> : null}
      </Studio>
      <Tag x={540} y={300} on={pop(t, T.few - 0.5)} bg={COLD} line={COLD} ink="#fff" size={56}>մի քանի կաթիլ</Tag>
    </>
  );
};

// the maker's trials: three people at three dryers and an engineer with a clipboard
const Trials: React.FC<P> = ({ t, T }) => {
  const view = shotAt(t, [{ at: 0, c: [0.05, 1.12, 0], h: 2.6, yaw: 0.26, pitch: 0.12 }, { at: T.maker, dur: 3, c: [0.0, 1.13, 0], h: 2.4, yaw: 0.02, pitch: 0.1 }]);
  const looks: ToyLook[] = [NINE[0], NINE[3], NINE[8]];
  return (
    <>
      <Studio view={view} at={[0, 1.0, 0]} area={2.3} floor={false} fog={[9, 18]}>
        <Tiles at={[0, 2.2, -0.36]} w={6} h={4.4} s={0.4} tone={["#DAD8E4", "#CDCBDB"]} seed="lab" />
        <Tiles at={[0, 0, 1.1]} w={6} h={3} s={0.6} floor tone={["#EAE3DA", "#E2DACF"]} grout="#F6F0E7" seed="labf" />
        {[-0.98, -0.12, 0.74].map((x, i) => {
          const k = smooth((t - T.felt + 0.75 - 0.18 * i) / 0.6);
          return (
            <group key={i} position={[x, 0, 0]}>
              <Station t={t + i * 0.7} seed={`tr${i}`} look={looks[i]} temp={lerp(-0.8, 1, k)} wet={1 - k} shiver={1 - k} vap={0.8}
                face={k > 0.5 ? { smile: 1, eyes: 0.12, blush: 0.9 } : { worry: 0.8, smile: -0.6, eyes: 1, look: [0.5, -0.8] }} />
            </group>
          );
        })}
        <Toy at={[1.34, 0, 0.42]} yaw={-0.95} scale={0.96} look={{ top: "#5B6B8C", hair: "#8D8D95", style: "short", logo: false }} pose={{ arms: [{ to: [-0.1, 1.08, 0.28], pole: [-1, -0.6, 0] }, { to: [0.14, 1.12 + 0.02 * Math.sin(t * 9), 0.3], pole: [1, -0.6, 0] }], head: { pitch: 0.12, yaw: -0.25 }, face: { smile: 0.8, eyes: 1, worry: 0.25 } }} onHead={<Glasses />}>
          <CoatSkirt color="#5B6B8C" />
          <group position={[0.0, 1.12, 0.34]} rotation={[-0.75, 0, 0]}>
            <RBox at={[0, 0, 0]} size={[0.24, 0.32, 0.016]} r={0.008} mat={clay("#B98457")} />
            <RBox at={[0, -0.01, 0.011]} size={[0.21, 0.27, 0.006]} r={0.003} mat={clay("#FFFFFF")} />
          </group>
        </Toy>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.maker + 0.1)} size={50}>արտադրողի փորձեր</Tag>
    </>
  );
};
const BED_Y = 0.74;
const Ward: React.FC<P> = ({ t, T }) => {
  const mist = ramp(t, T.mist - 0.2, 0.5);
  const air = ramp(t, T.mair - 0.25, 0.5);
  const cool = smooth((t - T.mair - 0.2) / Math.max(1.2, T.mcool + 0.9 - T.mair));
  const hot = Math.round((1 - cool) * 20) / 20;
  const skin = mixHex("#F7CBA6", "#FF8A5A", 0.75 * hot);
  const view = shotAt(t, [
    { at: 0, c: [0.62, 1.42, 0.3], h: 1.35, yaw: 0.12, pitch: 0.08 }, { at: T.mecca.start, dur: Math.max(1.4, T.there - T.mecca.start - 0.4), c: [0.6, 1.42, 0.3], h: 1.2, yaw: -0.04, pitch: 0.07 },
    { at: T.there - 0.4, dur: 1.1, c: [-0.02, 1.1, 0], h: 2.45, yaw: 0.06, pitch: 0.3 }, { at: T.there + 0.8, dur: Math.max(1, T.mair - T.there - 1.2), c: [-0.05, 1.08, 0], h: 2.25, yaw: -0.1, pitch: 0.3 },
    { at: T.mair - 0.3, dur: 0.9, c: [-0.42, 1.0, 0.05], h: 1.75, yaw: -0.02, pitch: 0.32 }, { at: T.mcool - 0.2, dur: 1.6, c: [-0.3, 1.03, 0.05], h: 1.75, yaw: 0.12, pitch: 0.3 },
  ]);
  const breath = 0.006 * Math.sin(t * 2.4);
  const thumbs = ramp(t, T.mcool - 0.1, 0.45);
  const ill: ToyPose = { feet: [{ p: [-0.1, 0.02, 0.02], pitch: 0.4 }, { p: [0.1, 0.02, 0.02], pitch: 0.4 }], arms: [thumbs > 0.02 ? { to: [lerp(-0.3, -0.33, thumbs), lerp(0.84, 0.98, thumbs), lerp(0.2, 0.56, thumbs)], pole: [-1, -0.6, 0] } : { swing: 0.05, out: 0.3, bend: 0.12 }, { swing: 0.05, out: 0.3, bend: 0.12 }], lean: 0.74, head: { yaw: -1.1, pitch: -0.05, roll: -0.32 }, face: cool > 0.55 ? { eyes: 0.9, smile: 0.9, look: [-0.3, 0.2], blush: 0.4 } : { eyes: 0.42, worry: 0.55, smile: -0.15, blush: 1, look: [-0.2, 0], sweat: t * 0.6 } };
  const illArm = joints(ill).arms[0];
  // the patient lies along x, the head at the left (x < 0), the face up and turned to us
  const lie = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0)));
  const pipe = metal("#C2C8D0", { rough: 0.25 });
  const noz = [-0.82, -0.42, -0.02, 0.38];
  return (
    <>
      <Studio view={view} at={[0, 0.9, 0]} area={2.1} floor={false} fog={[9, 18]}>
        <RBox at={[0, 2.2, -1.15]} size={[6, 4.6, 0.1]} r={0.02} mat={clay("#F0E6D6", { rough: 0.9 })} />
        <RBox at={[0, 0.55, -1.09]} size={[6, 1.1, 0.04]} r={0.012} mat={clay("#DCE8DF", { rough: 0.7 })} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0.4]} material={clay("#E5DDD1", { rough: 0.6, coat: 0.2 })} receiveShadow><planeGeometry args={[9, 5]} /></mesh>
        {/* a bright window */}
        <RBox at={[-1.15, 1.95, -1.08]} size={[0.98, 0.86, 0.06]} r={0.02} mat={clay("#FFFFFF", { rough: 0.5 })} />
        <RBox at={[-1.15, 1.95, -1.05]} size={[0.86, 0.74, 0.04]} r={0.01} mat={clay("#FFF3CF", { emissive: "#FFE9B0", glow: 0.55 })} />
        <RBox at={[-1.15, 1.95, -1.02]} size={[0.03, 0.74, 0.03]} r={0.01} mat={clay("#FFFFFF")} />
        {/* a cupboard */}
        <RBox at={[1.42, 0.62, -0.85]} size={[0.62, 1.24, 0.42]} r={0.03} mat={clay("#FFFFFF", { rough: 0.5 })} />
        {[0.95, 0.6, 0.25].map((y) => <RBox key={y} at={[1.42, y, -0.63]} size={[0.54, 0.29, 0.02]} r={0.012} mat={clay("#E9EEF0", { rough: 0.5 })} />)}
        {/* the bed: a frame and a net the air can pass */}
        {[-0.4, 0.4].map((z) => <Seg key={z} a={[-1.1, BED_Y - 0.05, z]} b={[0.98, BED_Y - 0.05, z]} r={0.025} mat={pipe} />)}
        {[-1.1, 0.98].map((x) => <React.Fragment key={x}><Seg a={[x, BED_Y - 0.05, -0.4]} b={[x, BED_Y - 0.05, 0.4]} r={0.025} mat={pipe} />{[-0.4, 0.4].map((z) => <Seg key={z} a={[x, 0.03, z]} b={[x, z < 0 ? 1.86 : BED_Y - 0.05, z]} r={0.022} mat={pipe} />)}</React.Fragment>)}
        <Inst geo={keep("netwire", () => new THREE.CylinderGeometry(0.0055, 0.0055, 1, 8))} mat={clay("#FFFFFF", { rough: 0.6 })} shadow ms={[...Array.from({ length: 25 }, (_, i) => stretchedY([-1.06 + i * 0.083, BED_Y - 0.045, -0.4], [-1.06 + i * 0.083, BED_Y - 0.045, 0.4])), ...Array.from({ length: 10 }, (_, i) => stretchedY([-1.1, BED_Y - 0.045, -0.36 + i * 0.08], [0.98, BED_Y - 0.045, -0.36 + i * 0.08]))]} />
        {/* the spray pipe over it */}
        <Seg a={[-1.1, 1.86, -0.4]} b={[0.98, 1.86, -0.4]} r={0.022} mat={pipe} />
        {noz.map((x) => <React.Fragment key={x}><Seg a={[x, 1.86, -0.4]} b={[x, 1.8, -0.18]} r={0.014} mat={pipe} /><Seg a={[x, 1.81, -0.18]} b={[x, 1.76, -0.15]} r={0.022} mat={gloss("#7FBFB4")} /></React.Fragment>)}
        {/* patient, awake; a light sheet over hips and legs */}
        <group position={[0.88, BED_Y + 0.115 + breath, 0]} quaternion={lie}>
          <Toy look={{ top: "#A9D3C0", legs: "#A9D3C0", shoes: "#FFFFFF", skin, hair: "#5A3A28", style: "short", logo: false }} pose={ill}>
            {thumbs > 0.02 ? <Hand at={arr(illArm.end.clone().add(illArm.end.clone().sub(illArm.mid).normalize().multiplyScalar(0.035)))} q={aimHand([-1, 0.1, 0.1], [0, 1, 0])} th={1} pose="thumb" /> : null}
          </Toy>
          <Seg a={[0, 0.86, 0.03]} b={[0, 0.3, 0.03]} r={0.19} r2={0.15} mat={clay("#FFFFFF", { rough: 0.9 })} />
        </group>
        <RBox at={[-0.33, BED_Y + 0.235, 0]} size={[0.8, 0.045, 0.6]} r={0.02} rot={[0, 0, -0.74]} mat={clay("#CFDDE0", { rough: 0.7 })} />
        <Seg a={[-0.54, BED_Y - 0.04, 0.2]} b={[-0.54, BED_Y + 0.4, 0.2]} r={0.018} mat={pipe} />
        <RBox at={[-0.66, BED_Y + 0.44, 0]} size={[0.34, 0.1, 0.46]} r={0.045} rot={[0, 0, -0.74]} mat={clay("#FFFFFF", { rough: 0.9 })} />
        {/* two warm blowers behind the bed */}
        {[-1.0, 0.3].map((x) => <Fan key={x} at={[x, 0, -0.78]} h={1.4} t={t} s={1.05} yaw={0} color="#E9EDF0" />)}
        {air > 0.02 ? <Air t={t} n={48} seed="ml" k={air} speed={0.75} du={0.42} w={0.019} a={0.6} path={(i, u) => { const x0 = i % 2 ? -1.0 : 0.3, x1 = i % 2 ? -0.45 : 0.22; const a = random(`ma${i}`) * 6.28, q = 0.21 * Math.sqrt(random(`mq${i}`)); return [lerp(x0, x1, Math.min(1, u * 1.4)) + Math.cos(a) * q * (1 + 0.5 * u), lerp(1.4 + Math.sin(a) * q, (i % 2 ? 1.22 : 1.0) + 0.2 * random(`mh${i}`), Math.min(1, u * 1.5)) + (u > 0.67 ? 0.5 * (u - 0.67) : 0), lerp(-0.68, 0.55, u)]; }} /> : null}
        {mist > 0.02 ? <Soft color="#8CCDF8" pts={Array.from({ length: 190 }, (_, i) => { const u = (random(`mm${i}`) + t * 1.0) % 1; const x = noz[i % 4]; return { p: [x + rnd(`mx${i}`, -0.3, 0.3) * u, lerp(1.76, x < -0.3 ? 1.2 : 0.98, u), lerp(-0.14, rnd(`mz${i}`, -0.12, 0.26), u)] as V3, r: 0.012 + 0.05 * u, a: 0.5 * mist * (1 - 0.6 * u) }; })} /> : null}
        {air * mist > 0.3 ? <Soft pts={vapour(t, 44, "mv", [-0.2, 1.0, 0.15], [1.5, 0.05, 0.3], 0.5, 0.05, 0.6 * air, 0.7)} color="#A5D6FA" /> : null}
        {/* the body's thermometer, no number: it goes down */}
        <group position={[1.13, 1.02, -0.36]}><Gauge at={[0, 0, 0]} lo={36} hi={42} v={lerp(41.4, 38.2, cool)} h={0.62} step={1} s={1} /></group>
        <Seg a={[1.13, 0.02, -0.4]} b={[1.13, 1.0, -0.4]} r={0.02} mat={pipe} />
        <Toy at={[lerp(0.62, 0.98, ramp(t, T.there - 0.35, 0.8)), 0, lerp(0.62, 0.5, ramp(t, T.there - 0.35, 0.8))]} yaw={t < T.there - 0.3 ? 0 : -0.75 * ramp(t, T.there - 0.35, 0.8)} look={{ top: "#FFFFFF", hair: "#2C2430", style: "short", legs: "#5FA38F", logo: false }} pose={{ arms: [{ swing: 0.05, bend: 0.35 }, t < T.there - 0.2 ? { to: [0.2, 1.36 + 0.03 * Math.sin(t * 6), 0.33], pole: [1, -0.8, 0] } : { to: [0.1, 1.05, 0.28], pole: [1, -0.6, 0] }], head: { pitch: 0.08 * Math.max(0, Math.sin((t - T.docs) * 8)) * during(t, T.docs - 0.2, T.there) + 0.1 * ramp(t, T.there, 0.5), yaw: -0.25 * ramp(t, T.there, 0.5) }, face: { smile: 0.9, eyes: 1, brow: 0.3 } }} onTorso={<><CoatFront shirt="#7FBFB4" /><Stetho /></>}>
          <CoatSkirt />
          {t < T.there - 0.2 ? <Hand at={[0.2, 1.4 + 0.03 * Math.sin(t * 6), 0.35]} q={aimHand([0, 0.35, 1], [1, 0.1, 0])} th={-1} pose="thumb" /> : null}
        </Toy>
      </Studio>
      <Tag x={540} y={236} on={pop(t, T.there - 0.05)} size={46}>վերակազմություն</Tag>
      <Tag p={[noz[1], 1.72, -0.1]} view={view} dx={-6} dy={-58} on={pop(t, T.mist) * (1 - ramp(t, T.mair - 0.35, 0.2))} bg={COLD} line={COLD} ink="#fff" size={46}>ջուր</Tag>
      <Tag p={[0.12, 0.76, 0.42]} view={view} dy={34} on={pop(t, T.mair) * (1 - ramp(t, T.mcool - 0.1, 0.2))} bg={HEAT} line={HEAT} ink="#fff" size={50}>տաք օդ</Tag>
    </>
  );
};
function stretchedY(a: V3, b: V3) {
  const d = v3(b).sub(v3(a));
  const L = d.length();
  return new THREE.Matrix4().compose(v3(a).add(v3(b)).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(YUP, d.divideScalar(L)), new THREE.Vector3(1, L, 1));
}
const HS: V3 = [0.02, 0, -0.25];
const Home: React.FC<P> = ({ t, T }) => {
  const dip = during(t, T.home.start + 0.15, T.arm - 0.1, 0.3);
  const rub = during(t, T.arm - 0.1, T.rub + 0.45, 0.3);
  const hold = ramp(t, T.rub + 0.4, 0.55);
  const wetIn = ramp(t, T.arm, 0.5);
  const k = ramp(t, T.hblow - 0.35, 0.35);
  const heatK = smooth((t - T.hblow) / Math.max(1, T.around + 0.7 - T.hblow));
  const dryK = smooth((t - T.until + 0.1) / Math.max(0.9, T.home.end + 0.1 - T.until));
  const spot = wetIn * (1 - dryK);
  const pose = seated({
    arms: [
      { to: hold > 0.01 ? [lerp(-0.1, -0.37, hold), lerp(0.92, 1.2, hold), lerp(0.4, 0.2, hold)] : [lerp(lerp(-0.26, -0.36, dip), 0.0 + 0.03 * Math.sin(t * 9), rub), lerp(lerp(0.84, 0.92, dip), 0.9, rub), lerp(0.34, 0.36, rub)], pole: [-1, -0.5, -0.2] },
      { to: [-0.05, 0.835, 0.4], pole: [1, -0.25, 0.1] },
    ],
    head: { pitch: 0.24, yaw: -0.05 }, face: { smile: 0.9, eyes: 1, look: [-0.1, -0.9], blush: 0.5, worry: 0.4, brow: heatK > 0.6 ? 0.8 : 0.2 },
  });
  const W = wrists(pose, HS, 0);
  const J = joints(pose);
  const A = W[1];
  const zc = 0.52, ph = 0.35;
  const L = v3(A.m).distanceTo(v3(A.e));
  const heat = (z: number, a: number) => {
    const d = Math.hypot(((z - zc) * L) / 0.034, ((a - ph) * 0.053) / 0.026);
    const cool = spot * (1 - smooth((d - 0.85) / 0.55));
    const ends = smooth(z / 0.22) * smooth((1 - z) / 0.22);
    return lerp(heatK * ends, -1, cool * Math.max(0.3, Math.min(1, 0.3 + heatK)));
  };
  const mid = arr(v3(A.m).lerp(v3(A.e), zc));
  const aimAt = v3(mid).sub(v3(W[0].c)).normalize();
  const hq = aimHand(arr(aimAt), [0, 1, 0]);
  const hd: V3 = add(W[0].c, arr(new THREE.Vector3(0, 0.1, 0.02).applyQuaternion(hq)));
  const outlet = add(hd, arr(aimAt), 0.165);
  const view = shotAt(t, [
    { at: 0, c: [-0.02, 1.02, -0.1], h: 1.75, yaw: 0.28, pitch: 0.16 }, { at: T.home.start, dur: Math.max(1.4, T.rub - T.home.start - 0.4), c: [-0.02, 1.02, -0.05], h: 1.35, yaw: 0.06, pitch: 0.2 },
    { at: T.far - 0.35, dur: 0.9, c: [-0.08, 1.08, 0], h: 1.3, yaw: 0.02, pitch: 0.18 }, { at: T.around - 0.55, dur: 1.0, c: add(mid, [-0.03, 0.045, 0]), h: 0.46, yaw: 0.08, pitch: 0.55 }, { at: T.around + 0.5, dur: 5, c: add(mid, [-0.02, 0.035, 0]), h: 0.38, yaw: -0.08, pitch: 0.58 },
  ]);
  const beige = clay("#D9C7E8", { rough: 0.95 });
  return (
    <>
      <Studio view={view} at={[0, 0.9, 0]} area={1.6} floor={false} fog={[8, 16]}>
        <RBox at={[0, 2.2, -1.0]} size={[6, 4.6, 0.1]} r={0.02} mat={clay("#F3E9DA", { rough: 0.95 })} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0.4]} material={clay("#D8B892", { rough: 0.7 })} receiveShadow><planeGeometry args={[9, 5]} /></mesh>
        {/* sofa, picture, lamp, plant */}
        <RBox at={[0.05, 0.27, -0.4]} size={[1.9, 0.34, 0.72]} r={0.1} mat={beige} />
        <RBox at={[0.05, 0.72, -0.74]} size={[1.9, 0.74, 0.26]} r={0.11} mat={beige} />
        {[-0.94, 1.04].map((x) => <RBox key={x} at={[x, 0.42, -0.4]} size={[0.24, 0.5, 0.76]} r={0.1} mat={beige} />)}
        <RBox at={[0.62, 0.62, -0.5]} size={[0.36, 0.34, 0.14]} r={0.06} rot={[-0.25, -0.2, 0.15]} mat={clay("#EC5A92", { rough: 0.95 })} />
        <RBox at={[-0.62, 1.72, -0.93]} size={[0.5, 0.4, 0.035]} r={0.012} mat={clay("#B98457", { rough: 0.6 })} />
        <RBox at={[-0.62, 1.72, -0.91]} size={[0.42, 0.32, 0.02]} r={0.006} mat={clay("#CFE6DA")} />
        <Puff name="picmount" pts={[[-0.19, -0.12], [-0.08, 0.06], [0.0, -0.02], [0.09, 0.1], [0.19, -0.12]]} at={[-0.62, 1.71, -0.9]} depth={0.006} bevel={0.004} mat={clay("#8FB3A0")} shadow={false} />
        <Seg a={[0.98, 0.02, -0.78]} b={[0.98, 1.62, -0.78]} r={0.014} mat={metal("#C9A24B")} />
        <Lathe at={[0.98, 1.55, -0.78]} name="shade" pts={[[0.2, 0], [0.12, 0.26], [0.115, 0.262], [0.19, 0.0]]} mat={clay("#FFF3D0", { emissive: "#FFE7A8", glow: 0.35, side: THREE.DoubleSide })} />
        {/* a small table with a glass of water */}
        <mesh position={[0.0, 0.7, 0.2]} material={clay("#F7F1E8", { rough: 0.4, coat: 0.3 })} castShadow receiveShadow><cylinderGeometry args={[0.48, 0.48, 0.04, 56]} /></mesh>
        <Seg a={[0, 0.02, 0.2]} b={[0, 0.68, 0.2]} r={0.03} mat={metal("#C9A24B")} />
        <Lathe at={[-0.36, 0.72, 0.12]} name="hglass" pts={[[0, 0], [0.032, 0.001], [0.036, 0.01], [0.043, 0.12], [0.04, 0.12], [0.033, 0.012], [0, 0.01]]} mat={clay("#E8F6FC", { opacity: 0.42, rough: 0.05, coat: 1, env: 1.4 })} />
        <mesh position={[-0.36, 0.772, 0.12]} material={clay("#7CCBF7", { opacity: 0.8, rough: 0.04, coat: 1 })}><cylinderGeometry args={[0.037, 0.034, 0.08, 32]} /></mesh>
        <Toy at={HS} look={{ ...HERO, sleeve: SKIN }} pose={pose}>
          {[0, 1].map((i) => <Seg key={i} a={J.arms[i].sh} b={arr(J.arms[i].sh.clone().lerp(J.arms[i].mid, 0.6))} r={0.076} r2={0.071} mat={clay(INKY.teal, { rough: 0.8 })} />)}
        </Toy>
        <Forearm a={A.m} b={A.e} heat={heat} />
        {spot > 0.03 ? <Patch a={A.m} b={A.e} z={zc} phi={ph} len={0.034 * Math.sqrt(spot)} wid={0.026 * Math.sqrt(spot)} /> : null}
        <Hand at={A.c} q={aimHand(add(A.d, [0, -0.06, 0]), [0, 1, 0])} th={-1} pose="flat" />
        <Hand at={W[0].c} q={hold > 0.35 ? aimHand([0.5, 0.1, 1], [-1, 0.2, 0.3]) : aimHand([0.5 * rub, -0.75, 0.75], [0, 0.75, 0.75])} th={1} pose={hold > 0.35 ? "fist" : "point"} />
        {hold > 0.35 ? <HairDryer at={hd} q={hq} k={Math.round(k * 10) / 10} /> : null}
        {k > 0.02 ? <Air t={t} n={20} seed="hdr" k={k} speed={1.0} du={0.45} w={0.0095} a={0.6} path={(i, u) => {
          const a = random(`ha${i}`) * 6.28, q = 0.024 * Math.sqrt(random(`hq${i}`)) * (1 + 3.4 * u);
          const p = v3(outlet).lerp(v3(add(mid, [0, 0.055, 0])), Math.min(1, u * 1.25));
          const off = new THREE.Vector3(Math.cos(a) * q, Math.sin(a) * q, 0).applyQuaternion(hq);
          const w = Math.max(0, u - 0.8) / 0.2;
          return arr(p.add(off).add(new THREE.Vector3(Math.cos(a) * 0.08 * w, 0.03 * w, Math.sin(a) * 0.05 * w)));
        }} /> : null}
        {spot * k > 0.1 ? <Soft pts={vapour(t, 10, "hv", add(mid, [0, 0.062, 0.02]), [0.05, 0.004, 0.03], 0.09, 0.016, 0.95 * Math.min(1, spot * 2), 0.9)} color="#8CCDF8" /> : null}
      </Studio>
      <Tag p={add(mid, [0.085, 0.05, 0.02])} view={view} dx={70} dy={-150} on={pop(t, T.around + 0.35)} bg={HEAT} line={HEAT} ink="#fff" size={56}>տաք</Tag>
      <Tag p={add(mid, [0, 0.05, 0.03])} view={view} dx={-20} dy={150} on={pop(t, T.cool - 0.1) * (1 - ramp(t, T.dries - 0.05, 0.25))} bg={COLD} line={COLD} ink="#fff" size={56}>զով</Tag>
    </>
  );
};

// ---------------------------------------------------------------- the end
const Shake: React.FC<P> = ({ t, T }) => {
  const on = during(t, T.close.start + 0.5, T.less + 0.1, 0.35);
  const f = 2.6;
  const ph = (t - T.close.start) * f * Math.PI * 2;
  const s = Math.sin(ph) * on;
  const HAT: V3 = [0.05, 0, -0.5];
  const pose: ToyPose = {
    lean: 0.14, arms: [{ to: [-0.15, 1.02 + 0.085 * s, 0.35 + 0.02 * s], pole: [-1, -0.5, -0.1] }, { to: [0.15, 1.02 - 0.085 * s, 0.35 - 0.02 * s], pole: [1, -0.5, -0.1] }],
    head: { pitch: 0.26, yaw: 0.05 * Math.sin(t * 3) }, face: { smile: 1, eyes: on > 0.5 ? 0.15 : 1, worry: 0.45, brow: 0.4, look: [0, -0.9], blush: 0.6 },
  };
  const W = wrists(pose, HAT, 0);
  const wet = lerp(1, 0.3, smooth((t - T.close.start - 0.6) / Math.max(1, T.less - T.close.start - 0.4)));
  const view = shotAt(t, [{ at: 0, c: [0.05, 1.24, -0.2], h: 1.36, yaw: 0.26, pitch: 0.18 }, { at: T.close.start, dur: 3.0, c: [0.05, 1.22, -0.2], h: 1.16, yaw: -0.08, pitch: 0.16 }]);
  const drops: THREE.Matrix4[] = [];
  for (let i = 0; i < 64; i++) {
    const per = 0.62;
    const u = (random(`hk${i}`) * per + t) % per;
    const h = i % 2;
    const o: V3 = [W[h].c[0] + rnd(`hx${i}`, -0.05, 0.05), W[h].c[1] - 0.05, W[h].c[2] + 0.13];
    const vx = rnd(`hvx${i}`, -0.75, 0.75), vy = rnd(`hvy${i}`, -0.3, 1.1), vz = rnd(`hvz${i}`, 0.1, 1.0);
    const q = (x: number): V3 => [o[0] + vx * x, o[1] + vy * x - 4.9 * x * x, o[2] + vz * x];
    drops.push(stretched(q(u), q(u + 0.018), rnd(`hr${i}`, 0.006, 0.0125) * on * (1 - 0.5 * (u / per))));
  }
  return (
    <>
      <Studio view={view} at={[0.05, 1.0, -0.1]} area={1.4} floor={false} fog={[8, 16]}>
        <Tiles at={[0, 2.0, -1.05]} w={5.2} h={4} />
        <RBox at={[0, 1.02, -1.035]} size={[5.2, 0.035, 0.04]} r={0.012} mat={clay("#BFD8CC", { rough: 0.5 })} />
        <Dryer at={[0.62, 1.56, -1.04]} />
        <Toy at={HAT} look={HERO} pose={pose} />
        {W.map((w, i) => (
          <React.Fragment key={i}>
            <Cuff at={add(w.e, w.d, -0.006)} dir={w.d} color={INKY.teal} />
            <Hand at={w.c} q={aimHand([i ? -0.08 : 0.08, -0.62 + (i ? -1 : 1) * 0.35 * Math.cos(ph) * on, 1], [0, 1, 0.5])} th={i ? -1 : 1} pose="flat" temp={-0.25 * wet} wet={wet} />
          </React.Fragment>
        ))}
        <Lathe at={[0.05, 0.6, 0.1]} name="basin2" pts={[[0, 0.012], [0.1, 0.014], [0.24, 0.05], [0.32, 0.14], [0.335, 0.215], [0.345, 0.22], [0.355, 0.215], [0.34, 0.13], [0.25, 0.02], [0.12, 0], [0, 0]]} scale={[1, 1, 0.8]} mat={gloss("#FFFFFF", { side: THREE.DoubleSide })} />
        <RBox at={[0.05, 0.565, 0.1]} size={[1.9, 0.07, 0.66]} r={0.02} mat={clay("#D9B48A", { rough: 0.6 })} />
        <Inst geo={ball1()} mat={clay("#6FC3F6", { opacity: 0.92, rough: 0.02, coat: 1, env: 1.8 })} ms={drops} />
      </Studio>
    </>
  );
};
// a little water: only a little cold; then warm, then dry
const Finish: React.FC<P> = ({ t, T }) => {
  const k = smooth((t - T.lcold - 0.1) / Math.max(0.6, T.iwarm + 0.15 - T.lcold));
  const done = ramp(t, T.dried - 0.1, 0.35);
  const view = shotAt(t, [
    { at: 0, c: [0.16, 1.12, 0.04], h: 0.41, yaw: 0.26, pitch: 0.34 }, { at: T.less, dur: Math.max(1, T.lcold - T.less + 0.2), c: [0.16, 1.115, 0.04], h: 0.36, yaw: 0.06, pitch: 0.36 },
    { at: T.iwarm - 0.55, dur: 1.0, c: [-0.12, 1.45, 0], h: 1.2, yaw: 0.12, pitch: 0.12 }, { at: T.iwarm + 0.5, dur: 4, c: [-0.12, 1.44, 0], h: 1.14, yaw: 0.0, pitch: 0.11 },
  ]);
  const yaw = lerp(1.52, 0.35, smooth(done * 1.0));
  if (done > 0.02) {
    // turned to us, a thumb up; the dryer has stopped
    const up = ramp(t, T.dried - 0.05, 0.4);
    const pose: ToyPose = { arms: [{ to: [lerp(-0.12, -0.27, up), lerp(1.05, 1.24, up) + 0.015 * Math.sin(t * 6), lerp(0.36, 0.32, up)], pole: [-1, -0.8, -0.1] }, { to: [lerp(0.12, 0.26, up), lerp(1.05, 1.06, up), lerp(0.36, 0.3, up)], pole: [1, -0.6, -0.1] }], head: { roll: 0.05 * Math.sin(t * 4), yaw: -0.2 }, face: { smile: 1, eyes: Math.sin((t - T.dried) * 5) > 0.75 ? 0.1 : 1, blush: 0.8, brow: 0.5 } };
    const W = wrists(pose, STAND, yaw);
    return (
      <Studio view={view} at={[0, 1.1, 0]} area={1.9} floor={false} fog={[9, 18]}>
        <Washroom />
        <Dryer at={DRYER_AT} eyes={ramp(t, T.dried + 0.2, 0.25)} look={[-1, 0]} t={t} glad />
        <Toy at={STAND} yaw={yaw} look={HERO} pose={pose} />
        {W.map((w, i) => {
          const f = (p: V3): V3 => arr(v3(p).applyAxisAngle(YUP, yaw));
          return (
            <React.Fragment key={i}>
              <Cuff at={add(w.e, w.d, -0.006)} dir={w.d} color={INKY.teal} />
              {i === 0 ? <Hand at={w.c} q={aimHand(f([0.55, 0.12, 0.8]), f([-0.82, 0, 0.55]))} th={1} pose="thumb" temp={0.5} /> : <Hand at={w.c} q={aimHand(f([0.15, 0.85, 0.5]), f([0, 0.5, -0.85]))} th={-1} pose="flat" temp={0.5} />}
            </React.Fragment>
          );
        })}
      </Studio>
    );
  }
  return (
    <Studio view={view} at={[0, 1.1, 0]} area={1.9} floor={false} fog={[9, 18]}>
      <Washroom />
      <Station t={t} temp={lerp(-0.4, 1, k)} wet={0.32 * (1 - k)} shiver={0.25 * (1 - k)} turn={0.5 * Math.sin(t * 2.4) * k} vap={1} face={k > 0.4 ? { smile: 1, eyes: 0.12, blush: 0.8 } : { smile: 0.2, eyes: 1, look: [0.6, -0.8], brow: 0.4 }} />
    </Studio>
  );
};

const Scene: React.FC<{ S: Timeline }> = ({ S }) => {
  const t = useT();
  const T = times(S);
  const end = S.beats[S.beats.length - 1].words.slice(-1)[0].end + 0.6;
  // [from, picture], with a short cream dip between them
  const plan: [number, React.FC<P>][] = [[-1, Hook], [T.air.start - 0.05, TwoDryers], [T.water.start - 0.05, Wash], [T.evap - 0.15, SkinBlock], [T.sevan - 0.15, Sevan], [T.nine.start - 0.05, NineRoom], [T.fan - 0.15, ArmTest],
    [T.dry.start - 0.05, Under], [T.maker - 0.1, Trials], [T.when - 0.1, Drops], [T.mecca.start - 0.05, Ward], [T.home.start - 0.05, Home], [T.close.start - 0.05, Shake], [T.less - 0.1, Finish], [end + 0.25, Hook]];
  const dip = Math.max(...plan.slice(1).map(([c]) => 1 - Math.min(1, Math.abs(t - c) / 0.16)));
  const shot = plan.filter(([c]) => t >= c).length - 1;
  const Sh = plan[shot][1];
  const out = T.cold - 1.0;
  return (
    <>
      <Sh t={shot === plan.length - 1 ? Math.min(0.3, t - end - 0.25) : t} T={T} />
      <div style={{ position: "absolute", inset: 0, background: "#FFF7EE", opacity: clamp01(dip) }} />
      {t < out + 0.4 ? <Title text="Օդը տաք է,|ձեռքերդ՝ սառը" on={1 - ramp(t, out, 0.35)} /> : null}
      {t > T.iwarm - 0.2 ? <Title text="Տաքացար,|ուրեմն չորացել ես" on={ramp(t, T.iwarm - 0.1, 0.4) * (1 - ramp(t, end, 0.25))} /> : null}
      {t > end + 0.3 ? <Title text="Օդը տաք է,|ձեռքերդ՝ սառը" on={ramp(t, end + 0.3, 0.4)} /> : null}
    </>
  );
};

const cues = (S: Timeline): Cue[] => {
  const T = times(S);
  return [
    { t: T.cold - 0.6, name: "whoosh" }, { t: T.warm, name: "ding" }, { t: T.no, name: "thud" }, { t: T.n56, name: "pluck2" }, { t: T.n39, name: "pluck1" }, { t: T.spoon + 0.3, name: "pop" }, { t: T.skin, name: "pluck1" },
    { t: T.n38, name: "pluck3" }, { t: T.sprayed - 0.2, name: "swish" }, { t: T.n31, name: "ding" }, { t: T.few - 0.2, name: "pop" }, { t: T.mair, name: "whoosh" }, { t: T.shake, name: "swish" }, { t: T.dried, name: "chime" },
  ];
};
export const HAND_DRYER: StudioDef = { id: "HandDryer", short: "hand_dryer", page: ["#EEF6F6", "#B9D9DA"], raw: RAW, Scene, cues, ownTitle: ["hook", "closing"] };
