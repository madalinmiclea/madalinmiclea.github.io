(async () => {
  const NEW = 'https://vyraj.pages.dev';
  const LIMIT = 1000000;
  const SKIP = /^eve-(market:(prices|listed-types)|intel:(hub-prices|scan)|skins:prices|tools:lp-offers|live:kills|fit:sso-pending)$/;
  let target;
  if (location.pathname === '/vyraj-move.html') {
    const to = new URLSearchParams(location.search).get('to') || '/';
    target = to.startsWith('/') && !to.startsWith('//') ? to : '/';
  } else {
    target = (location.pathname.replace(/^\/vyraj(?=\/|$)/, '') || '/') + location.search + location.hash;
  }
  const cut = target.indexOf('#');
  const path = cut < 0 ? target : target.slice(0, cut);
  const h = cut < 0 ? '' : target.slice(cut);
  const go = (url) => location.replace(url);
  try {
    const entries = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('eve-') && !SKIP.test(k)) entries.push([k, localStorage.getItem(k) || '']);
    }
    entries.sort((a, b) => a[1].length - b[1].length);
    while (entries.length) {
      const json = JSON.stringify({ d: Object.fromEntries(entries), h });
      const buf = await new Response(new Blob([json]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
      const bytes = new Uint8Array(buf);
      let bin = '';
      for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
      const data = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      if (data.length <= LIMIT) return go(NEW + path + '#vyraj-move=' + data);
      entries.pop();
    }
  } catch (e) {}
  go(NEW + target);
})();
