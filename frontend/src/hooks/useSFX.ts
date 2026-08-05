"use client";

import { useRef, useCallback, useEffect } from 'react';

export function useSFX() {
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    // Only initialize on client
    if (typeof window !== 'undefined') {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        audioCtxRef.current = new AudioContextClass();
      }
    }
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
      }
    };
  }, []);

  const resumeCtx = async () => {
    if (audioCtxRef.current?.state === 'suspended') {
      await audioCtxRef.current.resume();
    }
  };

  const playWarp = useCallback(async () => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    await resumeCtx();

    const t = ctx.currentTime;
    
    // Low frequency rumble/whoosh
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'sine';
    // Sweep frequency down
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(30, t + 2);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(400, t);
    filter.frequency.exponentialRampToValueAtTime(50, t + 2);

    // Volume envelope
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.8, t + 0.5);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 2.5);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t);
    osc.stop(t + 2.5);
  }, []);

  const playChime = useCallback(async () => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    await resumeCtx();

    const t = ctx.currentTime;
    
    // High frequency crystalline chime
    const frequencies = [880, 1108.73, 1318.51, 1760]; // A5, C#6, E6, A6 (A Major)
    
    frequencies.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.value = freq;
      
      const delay = i * 0.1;
      
      gain.gain.setValueAtTime(0, t + delay);
      gain.gain.linearRampToValueAtTime(0.15, t + delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + delay + 2);

      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(t + delay);
      osc.stop(t + delay + 2);
    });
  }, []);

  const playIgnite = useCallback(async () => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    await resumeCtx();

    const t = ctx.currentTime;
    
    // Deep bass impact + rising synth
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(40, t);
    osc.frequency.exponentialRampToValueAtTime(200, t + 1.5);
    
    // Lowpass filter for the saw to make it sound like an impact
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2000, t);
    filter.frequency.exponentialRampToValueAtTime(100, t + 1.5);

    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.6, t + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 2);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t);
    osc.stop(t + 2);

    // Sub bass drop
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(80, t);
    subOsc.frequency.exponentialRampToValueAtTime(20, t + 1);

    subGain.gain.setValueAtTime(0, t);
    subGain.gain.linearRampToValueAtTime(0.8, t + 0.05);
    subGain.gain.exponentialRampToValueAtTime(0.01, t + 1.5);

    subOsc.connect(subGain);
    subGain.connect(ctx.destination);

    subOsc.start(t);
    subOsc.stop(t + 1.5);
  }, []);

  return { playWarp, playChime, playIgnite };
}
