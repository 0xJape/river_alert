/**
 * useAlertSound – Web Audio API synthesized alert sounds.
 * No external audio files required.
 *
 * playWarning() → two soft double-beeps (subtle)
 * playDanger()  → repeating siren sweep (~13 s, then self-stops)
 * stopSiren()   → immediately fade-stop the danger siren
 */
import { useRef, useCallback } from 'react';

export function useAlertSound() {
  const ctxRef        = useRef(null);
  const sirenRef      = useRef(null);
  const sirenActive   = useRef(false);
  const warnCooldown  = useRef(false);   // prevents warning stacking every 5 s poll

  /**
   * Returns a ready (un-suspended) AudioContext.
   * MUST be awaited — resume() is async.
   */
  const getCtx = useCallback(async () => {
    if (!ctxRef.current) {
      ctxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (ctxRef.current.state === 'suspended') {
      await ctxRef.current.resume();
    }
    return ctxRef.current;
  }, []);

  // ─── Warning: two soft double-beeps ──────────────────────────────────────
  const playWarning = useCallback(async () => {
    if (warnCooldown.current) return;   // already beeping or recently beep'd
    warnCooldown.current = true;
    const ctx = await getCtx();

    const beep = (startTime) => {
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, startTime);

      gain.gain.setValueAtTime(0,    startTime);
      gain.gain.linearRampToValueAtTime(0.25, startTime + 0.04);
      gain.gain.linearRampToValueAtTime(0,    startTime + 0.22);

      osc.start(startTime);
      osc.stop(startTime + 0.25);
    };

    const now = ctx.currentTime;
    beep(now);
    beep(now + 0.30);
    beep(now + 0.90);
    beep(now + 1.20);
    // Reset cooldown after the last beep finishes + a small buffer
    setTimeout(() => { warnCooldown.current = false; }, 3500);
  }, [getCtx]);

  // ─── Danger: sweeping siren ───────────────────────────────────────────────
  const playDanger = useCallback(async () => {
    if (sirenActive.current) return;
    sirenActive.current = true;

    const ctx  = await getCtx();  // ← await so context is RUNNING before scheduling
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = 'sawtooth';
    gain.gain.setValueAtTime(0.32, ctx.currentTime);

    let t         = ctx.currentTime;
    const SWEEP   = 0.55;
    const REPEATS = 12;

    // Anchor the first frequency so linearRamp has a start point
    osc.frequency.setValueAtTime(600, t);
    for (let i = 0; i < REPEATS * 2; i++) {
      t += SWEEP;
      osc.frequency.linearRampToValueAtTime(i % 2 === 0 ? 1400 : 600, t);
    }

    // Fade-out tail
    gain.gain.setValueAtTime(0.32, t - 0.4);
    gain.gain.linearRampToValueAtTime(0, t);

    osc.start(ctx.currentTime);
    osc.stop(t);
    osc.onended = () => { sirenActive.current = false; };

    sirenRef.current = () => {
      try {
        const now = ctx.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(gain.gain.value, now);
        gain.gain.linearRampToValueAtTime(0, now + 0.2);
        osc.stop(now + 0.2);
      } catch (_) {}
      sirenActive.current = false;
    };
  }, [getCtx]);

  const stopSiren = useCallback(() => {
    if (sirenRef.current) {
      sirenRef.current();
      sirenRef.current = null;
    }
  }, []);

  return { playWarning, playDanger, stopSiren };
}
