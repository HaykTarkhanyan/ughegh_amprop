// The end card's brain leans over the first letter of the subscribe button (kit.tsx SubscribeEnd; seen in fuel_nozzle and vinyl_player). `EndRoom` in a scene keeps it
// `back` px further left until it hops to the like button, so only its hand touches the button's edge. It changes nothing in the other Shorts. First used in door_lock.
import React from "react";
import { ramp } from "../../theme";

export const EndRoom: React.FC<{ t: number; from: number; back?: number }> = ({ t, from, back = 78 }) =>
  t < from ? null : <style>{`img[src*="brand/mascot"] { margin-left: ${(-back * (1 - ramp(t - from, 1.5, 0.6))).toFixed(1)}px; }`}</style>;
