import { audio, Behavior, cinematics, input, math, texts, vars, world } from 'retro32';

/** What the camera of the avenue follows, the words at the bottom, the notebook, and when the evening goes on. */
export default class Guide extends Behavior {
  since = 0;
  low = 0;

  onStart(): void {
    const [me, hero] = [this.entity.transform3D, world.find('Youssef')?.transform3D];
    if (me && hero) this.entity.teleport(hero.x, 0, hero.z);
    vars.set('caught', false);
    vars.set('said', 0);
    vars.set('hinted', 0);
    audio.ambience('night', { volume: 0.45 });
    audio.echo(1.2, 0.16);
    if (world.entered === 'Run start') {
      world.look.fade = 1;
      audio.music('battle', { fade: 0.5, volume: 0.6 });
    } else audio.music('evening', { fade: 4, volume: 0.45 });
  }

  onCinematicEvent(name: string): void {
    const rise = world.find('Rising')?.particles;
    if (rise) rise.playing = name === 'rise' ? true : name === 'stop' ? false : rise.playing;
    if (name === 'quiet') audio.music(undefined, { fade: 2 });
  }

  onCinematicEnd(cinematic: string): void {
    if (cinematic !== 'reflection') {
      vars.set('told', 0);
      return;
    }
    vars.set('act', 1);
    vars.set('said', 0);
    world.look.fade = 1;
    this.since = 0;
    audio.music('battle', { fade: 0.4, volume: 0.65 });
    const hero = world.find('Youssef');
    hero?.teleport(-0.3, 0, 30.2);
    if (hero?.controller3D) hero.controller3D.yaw = 0;
    world.find('Rania')?.teleport(1.1, 0, 27);
    this.entity.teleport(-0.3, 0, 30.2);
  }

  onUpdate(dt: number): void {
    const [me, hero, lens, talk] = [this.entity.transform3D, world.find('Youssef')?.transform3D, world.find('Camera')?.camera3D, world.find('Talk')?.dialogue];
    if (!me || !hero || !lens || !talk) return;
    const act = Number(vars.get('act'));
    this.since += dt;
    const soft = (rate: number): number => math.clamp(dt * rate, 0, 1);
    const partner = talk.playing ? world.find(String(vars.get('partner')))?.transform3D : undefined;
    me.x = math.lerp(me.x, partner ? (hero.x + partner.x) / 2 : hero.x * (act === 0 ? 1 : 0.6), soft(4));
    me.z = math.lerp(me.z, partner ? (hero.z + partner.z) / 2 : hero.z, soft(act === 0 ? 6 : 9));
    lens.offsetY = math.lerp(lens.offsetY, act === 0 ? (partner ? 1.45 : 1.3) : 2.5, soft(2));
    lens.offsetZ = math.lerp(lens.offsetZ, act === 0 ? (partner ? 3 : 3.6) : 5.2, soft(2));

    if (act === 0) {
      if (input.pressed('notebook') && !talk.playing) {
        vars.set('partner', '');
        talk.play('notebook');
      }
      if (hero.z < 41 && !talk.playing) cinematics.play('reflection');
      world.look.fade = 0;
    } else if (act === 1) {
      world.look.fade = math.clamp(1 - this.since / 0.7, 0, 1);
      if (hero.z < -14.2) vars.set('act', 2);
    } else {
      // He falls: back to where the run began, or down into what comes next.
      this.low += dt;
      const y = -6 * this.low * this.low;
      if (this.low > 0.25) hero.y = y;
      me.y = y * 0.4;
      world.look.fade = math.clamp((this.low - 0.35) / 0.7, 0, 1);
      if (this.low > 1.6) {
        if (vars.get('caught') === true) world.loadScene('avenue', 'Run start');
        else world.loadScene('main', 'Fallen');
      }
    }
    this.words(dt, talk.playing);
  }

  words(dt: number, talks: boolean): void {
    const [line, who] = [world.find('Words')?.text2D, world.find('Who')?.text2D];
    if (!line || !who) return;
    const [said, hinted] = [Number(vars.get('said')) - dt, Number(vars.get('hinted')) - 1];
    vars.set('said', said > 0 ? said : 0);
    vars.set('hinted', hinted > 0 ? hinted : 0);
    if (said > 0 && !talks) return;
    who.text = ' ';
    const say = talks ? ' ' : hinted >= 0 ? String(vars.get('hint')) : Number(vars.get('act')) === 0 && this.since > 1 && this.since < 6 ? texts.get('walk') : this.since >= 6 && this.since < 10 && Number(vars.get('act')) === 0 ? texts.get('hurry') : Number(vars.get('act')) === 1 && this.since < 2 ? texts.get('run') : ' ';
    if (line.text !== say) line.text = say;
  }
}
