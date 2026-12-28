module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const target = req.query.url;

  if (!target || !/mediafire\.com\/file\//i.test(target)) {
    return res.status(400).json({ ok: false, error: 'URL MediaFire tidak valid' });
  }

  try {
    const r = await fetch(target, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9'
      },
      redirect: 'follow'
    });

    const html = await r.text();
    let direct = null;

    const btnTag = html.match(/<a[^>]*id=["']downloadButton["'][^>]*>/i);
    if (btnTag) {
      const hrefMatch = btnTag[0].match(/href=["']([^"']+)["']/i);
      if (hrefMatch) direct = hrefMatch[1];
    }

    if (!direct) {
      const m1 = html.match(/href=["'](https:\/\/download[^"']+)["']/i);
      const m2 = html.match(/https:\/\/download[0-9]*\.mediafire\.com\/[^\s"'<>]+/i);
      direct = (m1 && m1[1]) || (m2 && m2[0]) || null;
    }

    if (!direct) {
      return res.status(422).json({
        ok: false,
        error: 'Link direct tidak ditemukan (kemungkinan captcha/JS challenge MediaFire)'
      });
    }

    direct = direct.replace(/&amp;/g, '&');
    return res.status(200).json({ ok: true, direct });
  } catch (e) {
    return res.status(500).json({ ok: false, error: e.message || 'Fetch gagal' });
  }
};
