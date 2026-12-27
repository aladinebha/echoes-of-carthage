/** The light of the two streets. */
import type { Call } from './stage.ts';
export async function light(call: Call, scene: string, sun: number, evening: boolean, day = false): Promise<void> {
  if (day) {
    // The sun of the afternoon, from the south-west, where the sky has it.
    await call('component.set', { scene, entity: sun, name: 'Light', value: { kind: 'sun', direction: [-0.41, -0.79, -0.46], color: '#fff0d2', ambient: '#b4c6e0', ground: '#ccb492' } });
    await call('look.set', { scene, look: { preset: 'modern', output: 'pixels', lines: Number(process.env.H ?? 720), glow: 0.35, glowThreshold: 0.92, glowSize: 0.04, vignette: 0.16, grain: 0.03, fog: true } });
    await call('scene.update', { id: scene, environment: { clearColor: '#a8c4dc', fogColor: '#c6d2d8', fogNear: 60, fogFar: 1500, haze: 0.22 } } as never);
    return;
  }
  if (evening) {
    await call('component.set', { scene, entity: sun, name: 'Light', value: { kind: 'sun', direction: [0.44, -0.4, -0.8], color: '#f49a5a', ambient: '#94a8d0', ground: '#a4846a' } });
    await call('look.set', { scene, look: { preset: 'modern', output: 'pixels', lines: Number(process.env.H ?? 720), glow: 1.0, glowThreshold: 0.72, glowSize: 0.05, vignette: 0.3, grain: 0.05, fog: true } });
    await call('scene.update', { id: scene, environment: { clearColor: '#4a4650', fogColor: '#8a808c', fogNear: 24, fogFar: 1100, haze: 0.7, wet: { height: 0, strength: 0.5, puddles: 0.42, streaks: 0.28, ripples: 0.05 } } } as never);
  } else {
    await call('component.set', { scene, entity: sun, name: 'Light', value: { kind: 'sun', direction: [0.3, -0.8, 0.5], color: '#6c8cb0', ambient: '#4c5c78', ground: '#582420' } });
    await call('look.set', { scene, look: { preset: 'modern', output: 'pixels', lines: Number(process.env.H ?? 720), glow: 1.1, glowThreshold: 0.62, glowSize: 0.06, vignette: 0.42, grain: 0.08, fog: true } });
    await call('scene.update', { id: scene, environment: { clearColor: '#0c1a20', fogColor: '#1c2430', fogNear: 14, fogFar: 900, haze: 0.8, wet: { height: 0, strength: 0.9, puddles: 0.55, streaks: 0.6, ripples: 0.14 } } } as never);
  }
}
