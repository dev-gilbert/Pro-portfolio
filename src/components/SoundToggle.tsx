import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { installClickSounds, sound } from "../lib/sound";

/** Equalizer-bars button: still when muted, dancing when sound is on. */
export default function SoundToggle() {
  const [on, setOn] = useState(sound.on);
  useEffect(() => sound.subscribe(setOn), []);
  useEffect(() => installClickSounds(), []);
  const label = on ? "Turn sound off" : "Turn sound on";
  return (
    <motion.button type="button" className={"sound-toggle" + (on ? " is-on" : "")} onClick={() => sound.set(!on)}
      aria-pressed={on} aria-label={label} title={label} whileTap={{ scale: 0.9 }}>
      <span className="eq" aria-hidden="true"><i /><i /><i /><i /></span>
      <span className="sound-label">{on ? "SOUND ON" : "SOUND"}</span>
    </motion.button>
  );
}
