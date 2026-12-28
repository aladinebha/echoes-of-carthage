import { audio, Behavior, input, texts, vars, world } from 'retro32';

/** Rania's notebook. A press opens the newest page that has not been read, and then the older ones, one after the other. */
export default class Notes extends Behavior<{
  /** The dialogue with the pages. */
  book: string;
  /** The pages in their order, each with what has to have happened: "gold=heard_gold dancer=met_dancer"; "word_said" alone is the page of that name. */
  pages: string;
}> {
  since = 0;
  last = -1;

  onUpdate(dt: number): void {
    this.since += dt;
    const talk = world.find('Talk')?.dialogue;
    if (!talk || talk.playing || Number(vars.get('busy')) > 0) return;
    const open = this.props.pages.split(' ').map((p) => (p.includes('=') ? p.split('=') : [p, p])).filter(([, when = '']) => vars.get(when) === true).map(([page = '']) => page);
    if (open.length === 0) return;
    const read = String(vars.get('pages_read'));
    const news = open.filter((p) => !read.includes(`${p} `));
    if (news.length > 0 && this.since > 9 && this.since < 13 && !(Number(vars.get('prompted')) > 0)) {
      vars.set('prompt', texts.get('notes_new'));
      vars.set('prompted', 3);
    }
    if (!input.pressed('notebook')) return;
    this.last = news.length > 0 ? open.indexOf(news[news.length - 1] ?? '') : (this.last + open.length - 1 + (this.last < 0 ? 1 : 0)) % open.length;
    const page = open[this.last];
    if (!page) return;
    if (!read.includes(`${page} `)) vars.set('pages_read', `${read}${page} `);
    audio.play('step', { pitch: 1.8, volume: 0.5 });
    talk.play(this.props.book, page);
  }
}
