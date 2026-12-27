/** Pictures in the size of the game: the same puppeteer that the headless runner uses, with a larger canvas in its page. */
const { default: pp } = (await import('/root/retro32/node_modules/.pnpm/puppeteer-core@24.43.1_bare-buffer@3.7.4/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js' as string)) as any;
const W = Number(process.env.W ?? 1280), H = Number(process.env.H ?? 720), old = pp.launch.bind(pp);
pp.launch = async (o: any) => {
  const b = await old({ ...o, defaultViewport: { width: W, height: H } }), ctx = b.createBrowserContext.bind(b);
  b.createBrowserContext = async (...a: any[]) => { const c = await ctx(...a), page = c.newPage.bind(c); c.newPage = async () => { const p = await page(); await p.evaluateOnNewDocument(`new MutationObserver(() => { const c = document.getElementById('view'); if (c && c.width === 640) { c.width = ${W}; c.height = ${H}; } }).observe(document, { childList: true, subtree: true });`); return p; }; return c; };
  return b;
};
export {};
