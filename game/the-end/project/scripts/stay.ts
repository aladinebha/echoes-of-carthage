import { Behavior, vars, world } from 'retro32';

/** Somebody who sits on a bench, or stands and talks. Far away nobody moves, which costs nothing. */
export default class Stay extends Behavior<{
  rank?: number;
  clip?: string;
  /** A little slower or faster, so that no two move alike. */
  speed?: number;
}> {
  y = 0;

  onStart(): void {
    this.y = this.entity.transform3D?.y ?? 0;
  }

  onUpdate(): void {
    const [me, hero, a] = [this.entity.transform3D, world.find('Youssef')?.transform3D, this.entity.animation];
    if (!me || !hero) return;
    const far = hero.z - me.z;
    const here = (this.props.rank ?? 0) < Number(vars.get('crowd')) && far < 80 && far > -13;
    me.y = here ? this.y : -60;
    if (!a) return;
    a.speed = here ? (this.props.speed ?? 1) : 0;
    a.play(this.props.clip ?? 'idle');
  }
}
