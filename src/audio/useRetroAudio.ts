import { useCallback, useRef, useState } from 'react';

interface ToneOptions {
  frequency: number;
  duration: number;
  type: OscillatorType;
  gain: number;
  rampTo?: number;
}

function useAudioContext() {
  const ctxRef = useRef<AudioContext | null>(null);

  const getContext = useCallback(() => {
    if (typeof window === 'undefined') {
      return null;
    }

    const AudioContextCtor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

    if (!AudioContextCtor) {
      return null;
    }

    if (!ctxRef.current) {
      ctxRef.current = new AudioContextCtor();
    }

    return ctxRef.current;
  }, []);

  return { getContext };
}

export function useRetroAudio() {
  const [muted, setMuted] = useState(false);
  const { getContext } = useAudioContext();

  const resumeIfSuspended = useCallback(async () => {
    const context = getContext();

    if (!context) {
      return;
    }

    if (context.state === 'suspended') {
      await context.resume();
    }
  }, [getContext]);

  const playTone = useCallback(
    ({ frequency, duration, type, gain, rampTo }: ToneOptions) => {
      if (muted) {
        return;
      }

      const context = getContext();

      if (!context) {
        return;
      }

      const now = context.currentTime;
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, now);

      envelope.gain.setValueAtTime(0.0001, now);
      envelope.gain.exponentialRampToValueAtTime(gain, now + 0.01);
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      if (rampTo) {
        oscillator.frequency.exponentialRampToValueAtTime(rampTo, now + duration);
      }

      oscillator.connect(envelope);
      envelope.connect(context.destination);
      oscillator.start(now);
      oscillator.stop(now + duration);
    },
    [getContext, muted]
  );

  const playFlap = useCallback(() => {
    playTone({
      frequency: 520,
      duration: 0.08,
      type: 'square',
      gain: 0.055,
      rampTo: 740
    });
  }, [playTone]);

  const playScore = useCallback(() => {
    playTone({
      frequency: 640,
      duration: 0.07,
      type: 'triangle',
      gain: 0.05,
      rampTo: 920
    });

    setTimeout(() => {
      playTone({
        frequency: 860,
        duration: 0.07,
        type: 'triangle',
        gain: 0.04,
        rampTo: 1100
      });
    }, 65);
  }, [playTone]);

  const playHit = useCallback(() => {
    playTone({
      frequency: 360,
      duration: 0.18,
      type: 'sawtooth',
      gain: 0.06,
      rampTo: 120
    });
  }, [playTone]);

  const toggleMuted = useCallback(() => {
    setMuted((value) => !value);
  }, []);

  return {
    muted,
    setMuted,
    toggleMuted,
    resumeIfSuspended,
    playFlap,
    playScore,
    playHit
  };
}
