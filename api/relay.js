// Relay Vercel: meneruskan permintaan Adralok ke API LokLok dari server (bukan dari HP).
// Persis cara kerja filmhot (src/services/client.ts): header lang / versioncode / clienttype.
const ORIGIN = 'https://ga-mobile-api.loklok.tv/cms/app/';

module.exports = async (req, res) => {
  try {
    const p = [].concat(req.query.p || []).join('/');
    if (!p) return res.status(400).json({ code: 'RELAY', msg: 'path kosong' });

    const url = new URL(ORIGIN + p);
    for (const [k, v] of Object.entries(req.query)) {
      if (k === 'p') continue;
      for (const x of [].concat(v)) url.searchParams.append(k, x);
    }

    const init = {
      method: req.method,
      headers: { lang: 'en', versioncode: '11', clienttype: 'ios_jike_default' },
    };
    if (req.method === 'POST') {
      init.headers['content-type'] = 'application/json';
      init.body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body ?? {});
    }

    const r = await fetch(url, init);
    const text = await r.text();
    res.status(r.status);
    res.setHeader('content-type', 'application/json; charset=utf-8');
    res.setHeader('access-control-allow-origin', '*');
    res.send(text);
  } catch (e) {
    res.status(502).json({ code: 'RELAY', msg: String(e) });
  }
};
