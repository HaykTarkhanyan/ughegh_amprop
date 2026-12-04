// The zero-knowledge Short (9:16, 1080 x 1920; Codex review X59). Its five beats laid out for a phone screen: key
// content inside the TikTok-safe area (x 120-888, y 288-1030; captions below, up to y 1245), the chat and the cards
// re-arranged vertically, and the Waldo scene shown at 0.7 around the page with its people and bubbles moved inward.
// Timing comes from the narration (render/sync_short.py zero_knowledge_short); now the temporary guide voice, later
// Hayk's recording (tools/import_recording.py).
import React from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import TL from "../data/zero_knowledge_short.json";
import { C, FONT, easeInOut, lerp, pop, ramp } from "../theme";
import { Backdrop, CheckMark, NotEqual } from "./common";
import { Blur, CaseCard, Envelope, Phone, Row } from "./Story";
import { PortraitCaptions } from "../series/captions";
import { loadTimeline } from "./timeline";
import { WALDO_T, WaldoScene, WaldoTimes } from "./Waldo";

const S = loadTimeline(TL, "zero_knowledge_short", "portrait");
export const SHORT_FPS = 30;
const TAIL_S = 1.2;
export const SHORT_FRAMES = Math.ceil((S.duration + TAIL_S) * SHORT_FPS);
const rel = (g0: number, x: number) => Math.max(0, x - g0);
const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

// a rounded box with a label, for the two thoughts in the hook
const Bubble9: React.FC<{ y: number; label: string; color: string; t: number; t0: number; children: React.ReactNode }> = ({ y, label, color, t, t0, children }) => (
  <div style={{ position: "absolute", left: 470, top: y, width: 418, opacity: ramp(t, t0, 0.4), transform: `scale(${Math.min(1, pop(t, t0, 10, 0.55))})`, transformOrigin: "left center" }}>
    <div style={{ fontFamily: FONT, fontSize: 30, fontWeight: 700, color, marginBottom: 10 }}>{label}</div>
    <div style={{ height: 150, borderRadius: 75, background: "rgba(255,255,255,0.06)", border: `3px solid ${color}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>{children}</div>
  </div>
);

const Gossip9: React.FC<{ m: Record<string, number> }> = ({ m }) => {
  const t = useT();
  return (
    <Backdrop>
      <div style={{ position: "absolute", left: 120, top: 300, transform: "scale(0.72)", transformOrigin: "0 0" }}>
        {/* the voice opens by reading this message, so it is already on screen at frame 0 (popped in before t = 0) */}
        <Phone x={0} y={0} t={t} title="Ընկերուհի" messages={[{ at: -0.5, text: "Աղջի՜, բա իմացա՞ր Վարդուշիկին ով ա պաղպաղակ ուտելու հրավիրել" }]} />
      </div>
      <Bubble9 y={340} label="Դու" color={C.orange} t={t} t0={m.secret}>
        <Envelope size={110} />
        <span style={{ fontFamily: FONT, fontSize: 34, fontWeight: 700, color: C.ink }}>Վազգենչիկ</span>
      </Bubble9>
      <Bubble9 y={600} label="Ընկերուհիդ" color={C.blue} t={t} t0={m.doubt}>
        <span style={{ fontFamily: FONT, fontSize: 96, fontWeight: 800, color: C.blue }}>?</span>
      </Bubble9>
      <div style={{ position: "absolute", left: 120, width: 768, top: 900, textAlign: "center", fontFamily: FONT, fontSize: 40, fontWeight: 800, color: C.ink, opacity: ramp(t, m.ask, 0.5) }}>
        Ինչպե՞ս ստուգել՝ <span style={{ color: C.orange }}>առանց ասելու</span>
      </div>
    </Backdrop>
  );
};

const Problems9: React.FC<{ m: Record<string, number> }> = ({ m }) => {
  const t = useT();
  const title = Math.min(1, pop(t, m.title, 8, 0.6));
  return (
    <Backdrop>
      <div style={{ position: "absolute", left: 150, top: 330, transform: "scale(0.75)", transformOrigin: "0 0", width: 1040, height: 560 }}>
        <CaseCard x={0} y={0} t={t} t0={m.site} title="Կայք" checked={ramp(t, m.site + 1.6, 0.5)}>
          <Row label="գաղտնաբառ"><span style={{ fontFamily: FONT, fontSize: 44, color: C.ink, letterSpacing: 6 }}>••••••••</span></Row>
          <div style={{ fontFamily: FONT, fontSize: 28, fontWeight: 600, color: C.dim, lineHeight: 1.35 }}>Գաղտնաբառը չի լքում<br />քո հեռախոսը</div>
        </CaseCard>
        <CaseCard x={540} y={0} t={t} t0={m.age} title="Կայք 18+" checked={ramp(t, m.age + 1.4, 0.5)}>
          <Row label="ծննդյան ամսաթիվ"><Blur text="14.03.2001" /></Row>
          <Row label="տարիք"><span style={{ fontFamily: FONT, fontSize: 40, fontWeight: 800, color: C.orange }}>18+</span></Row>
        </CaseCard>
      </div>
      <div style={{ position: "absolute", left: 120, width: 768, top: 800, textAlign: "center", opacity: title, transform: `scale(${0.85 + 0.15 * title})` }}>
        <div style={{ fontFamily: FONT, fontSize: 62, fontWeight: 900, color: C.ink, lineHeight: 1.15 }}>Զրոյական գիտելիքով ապացույց</div>
        <div style={{ height: 8, width: 520 * ramp(t, m.title + 0.3, 0.7), background: C.orange, borderRadius: 4, margin: "16px auto 0" }} />
      </div>
    </Backdrop>
  );
};

// Waldo at 0.7 around the page: the page spans x 43-1037, y 380-975 of the portrait frame
const WALDO_SCALE = 0.7, WALDO_X = 540 - 960 * WALDO_SCALE, WALDO_Y = 380 - 96 * WALDO_SCALE;
const Waldo9: React.FC<{ T: WaldoTimes }> = ({ T }) => (
  <Backdrop>
    <div style={{ position: "absolute", left: WALDO_X, top: WALDO_Y, width: 1920, height: 1080, transform: `scale(${WALDO_SCALE})`, transformOrigin: "0 0" }}>
      <WaldoScene T={T} portrait />
    </div>
  </Backdrop>
);

// the two outcomes of the gossip answer; their icons sit exactly where the takeaway picks them up (OUT_ICON)
// (row at left 140 with a 140-wide icon column, rows 140 tall: the icon's top-left corner, centred in its cell)
const OUT_ICON = { yes: { x: 155, y: 615, size: 110 }, no: { x: 150, y: 825, size: 120 } };
const Outcome9: React.FC<{ y: number; t: number; t0: number; fade: number; icon: React.ReactNode; head: string; headColor: string; line: string }> = ({ y, t, t0, fade, icon, head, headColor, line }) => (
  <div style={{ position: "absolute", left: 140, top: y, width: 760, height: 140, display: "flex", alignItems: "center", opacity: ramp(t, t0, 0.4), transform: `translateX(${(1 - easeInOut(ramp(t, t0, 0.5))) * 40}px)` }}>
    <div style={{ width: 140, display: "flex", justifyContent: "center" }}>{icon}</div>
    <div style={{ marginLeft: 20, opacity: fade }}>
      <div style={{ fontFamily: FONT, fontSize: 46, fontWeight: 800, color: headColor, lineHeight: 1.15 }}>{head}</div>
      <div style={{ fontFamily: FONT, fontSize: 36, fontWeight: 600, color: C.ink, lineHeight: 1.25 }}>{line}</div>
    </div>
  </div>
);

// the gossip answered: both type the name, the app asks only "do they match?", then the two outcomes on the two "if"s
const Tease9: React.FC<{ m: Record<string, number>; dur: number }> = ({ m, dur }) => {
  const t = useT();
  const merge = ramp(t, m.match - 0.5, 0.8, easeInOut);
  const exit = 1 - ramp(t, dur - 0.45, 0.4); // the words fade at the end; the two icons stay for the takeaway
  return (
    <Backdrop>
      <div style={{ opacity: exit }}>
        {[0, 1].map((k) => (
          <div key={k} style={{ position: "absolute", left: lerp(k === 0 ? 130 : 520, 325, merge), top: 330, width: 360, height: 130, borderRadius: 26, background: k === 0 ? "rgba(242,168,0,0.14)" : "rgba(111,168,255,0.14)", border: `3px solid ${k === 0 ? C.orange : C.blue}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontFamily: FONT, fontSize: 40, color: C.ink, opacity: ramp(t, m.app + k * 0.6, 0.4) * (1 - ramp(t, m.match + 0.4, 0.4)) }}>
            <Envelope size={72} color={k === 0 ? C.orange : C.blue} /> ••••••
          </div>
        ))}
        <div style={{ position: "absolute", left: 230, width: 548, top: 330, height: 130, borderRadius: 26, border: `3px solid ${C.ink}`, background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontSize: 52, fontWeight: 800, color: C.ink, opacity: ramp(t, m.match + 0.4, 0.4), transform: `scale(${Math.min(1, pop(t, m.match + 0.4, 10, 0.5))})` }}>
          համընկնո՞ւմ է
        </div>
        <div style={{ position: "absolute", left: 120, width: 768, top: 490, textAlign: "center", fontFamily: FONT, fontSize: 32, fontWeight: 600, color: C.dim, opacity: ramp(t, m.match + 1.0, 0.5) }}>
          անունն ինքը ոչ ոք չի տեսնում
        </div>
      </div>
      <Outcome9 y={600} t={t} t0={m.yes} fade={exit} headColor={C.orange} head="համընկնում է" line="ազատ բամբասեք"
        icon={<CheckMark size={OUT_ICON.yes.size} progress={ramp(t, m.yes + 0.2, 0.5)} />} />
      <Outcome9 y={800} t={t} t0={m.no} fade={exit} headColor={C.blue} head="չի համընկնում" line="գաղտնիքը քեզ մոտ է" icon={<Envelope size={OUT_ICON.no.size} />} />
    </Backdrop>
  );
};

// the takeaway: the check and the envelope glide up from the two outcomes and join; then the pointer to the long video
const Takeaway9: React.FC<{ dur: number; ptr: number }> = ({ dur, ptr }) => {
  const t = useT();
  const g = ramp(t, 0, 0.8, easeInOut);
  const line = ramp(t, 0.9, Math.max(1, dur * 0.3), easeInOut);
  return (
    <Backdrop glow="rgba(242,168,0,0.12)">
      <div style={{ position: "absolute", left: lerp(OUT_ICON.no.x, 170, g), top: lerp(OUT_ICON.no.y, 330, g) }}><Envelope size={lerp(OUT_ICON.no.size, 190, g)} /></div>
      <div style={{ position: "absolute", left: lerp(OUT_ICON.yes.x, 690, g), top: lerp(OUT_ICON.yes.y, 322, g) }}><CheckMark size={lerp(OUT_ICON.yes.size, 170, g)} /></div>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d="M 370 400 Q 530 310 690 400" fill="none" stroke={C.ink} strokeWidth="5" strokeDasharray="12 12" opacity={line} />
      </svg>
      <div style={{ position: "absolute", left: 120, width: 768, top: 530, textAlign: "center", fontFamily: FONT, fontSize: 88, fontWeight: 900, color: C.ink, lineHeight: 1.15, opacity: ramp(t, 0.75, 0.5) }}>{/* after the glide, which crosses this area */}
        Ապացուցել<br /><NotEqual size={88} color={C.orange} /><br />բացահայտել
      </div>
      <div style={{ position: "absolute", left: 120, width: 768, top: 880, display: "flex", justifyContent: "center", opacity: ramp(t, ptr, 0.4), transform: `scale(${Math.min(1, pop(t, ptr, 10, 0.5))})` }}>
        <div style={{ padding: "16px 34px", borderRadius: 40, background: C.orange, fontFamily: FONT, fontSize: 38, fontWeight: 800, color: C.bg }}>▶ երկար տեսանյութ</div>
      </div>
    </Backdrop>
  );
};

type G = { key: string; render: (dur: number) => React.ReactNode };
const GROUPS: G[] = [
  { key: "gossip", render: () => {
    const g0 = S.beat("gossip").start;
    return <Gossip9 m={{ secret: rel(g0, S.at("gossip", "Դու")), doubt: rel(g0, S.at("gossip", "բայց")), ask: rel(g0, S.at("gossip", "Ինչպե")) }} />;
  } },
  { key: "same_problem", render: () => {
    const g0 = S.beat("same_problem").start;
    return <Problems9 m={{ site: rel(g0, S.at("same_problem", "կայքերն")), age: rel(g0, S.at("same_problem", "18")), title: rel(g0, S.at("same_problem", "Լուծումը")) }} />;
  } },
  { key: "waldo", render: (dur) => {
    const g0 = S.beat("waldo").start;
    const T: WaldoTimes = {
      ...WALDO_T, page: 0.1, ref: 0.3, search: 0.9, found: rel(g0, S.at("waldo", "գտել", 0)),
      sheet: rel(g0, S.at("waldo", "Ընկերդ", 0)) + 0.3, sheetDur: Math.max(1.2, S.at("waldo", "ծածկում") - S.at("waldo", "Ընկերդ", 0)),
      opaque: rel(g0, S.at("waldo", "երևում")) - 0.3, look: rel(g0, S.at("waldo", "երևում")) + 0.4,
      zoom: rel(g0, S.at("waldo", "Ընկերդ", 1)), leak: 0, anywhere: rel(g0, S.at("waldo", "բայց", 1)),
      verdict: rel(g0, S.at("waldo", "էջի")) + 0.6, end: dur,
    };
    return <Waldo9 T={T} />;
  } },
  { key: "tease", render: (dur) => {
    const g0 = S.beat("tease").start;
    return <Tease9 dur={dur} m={{ app: rel(g0, S.at("tease", "երկուսդ")), match: rel(g0, S.at("tease", "համընկնում", 0)), yes: rel(g0, S.at("tease", "Եթե", 0)), no: rel(g0, S.at("tease", "Եթե", 1)) }} />;
  } },
  { key: "takeaway", render: (dur) => <Takeaway9 dur={dur} ptr={rel(S.beat("takeaway").start, S.at("takeaway", "Թե"))} /> },
];

export const ZkShort: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    {GROUPS.map((g) => {
      const from = Math.round(S.beat(g.key).start * SHORT_FPS);
      const len = Math.round(S.slotEnd(g.key, TAIL_S) * SHORT_FPS) - from;
      return (
        <Sequence key={g.key} name={g.key} from={from} durationInFrames={len}>
          {g.render(len / SHORT_FPS)}
        </Sequence>
      );
    })}
    <PortraitCaptions pages={S.pages} end={S.duration + TAIL_S} />
    <Audio src={staticFile(`zero_knowledge_short/${S.audio}`)} />
  </AbsoluteFill>
);
