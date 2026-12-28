import { Behavior, vars, world } from 'retro32';

/** Figures that stand still in the middle of a movement, to look at. Not a part of the game. */
export default class Poses extends Behavior {
  onStart(): void {
    const all: [string, number][] = [];
    for (const q of String(vars.get('poses')).split(';')) {
      const [, clip, ...times] = q.trim().split(' ');
      for (const t of times) all.push([clip ?? '', Number(t)]);
    }
    all.forEach(([clip, t], i) => {
      const a = world.find(`Pose ${i + 1}`)?.animation;
      if (!a) return;
      a.blend = 0;
      a.play(clip);
      a.time = t;
      a.speed = 0;
    });
    const c = world.find('Camera')?.camera3D;
    if (c) [c.offsetX, c.offsetY, c.offsetZ, c.fovY] = [0, 2.6, 17, 0.75];
  }
}
