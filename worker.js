import {
  STOOL_TYPES,
  TOILET_DESIGNS,
  WATER_DEPTHS,
  TITLE_CATALOG,
  getTitleById,
} from './levels.js';

function cleanName(raw, fallback = '朋友') {
  const s = (raw || '').replace(/[\r\n\t<>]/g, '').trim().slice(0, 12);
  return s || fallback;
}

function buildDynamicMeta(url) {
  const p = url.searchParams;
  const mode = p.get('mode');
  const who = cleanName(p.get('by'), '朋友');

  // 1. Story Mode Total Score Share (?mode=story&ts=...&ch=...&rk=...&by=...)
  if (mode === 'story') {
    const ts = Number(p.get('ts'));
    const ch = Math.max(0, Math.min(10, parseInt(p.get('ch') || '0', 10) || 0));
    const rk = (p.get('rk') || 'A').slice(0, 3);
    const scoreStr = Number.isFinite(ts) ? Math.round(ts).toLocaleString() : '0';
    const prog = ch >= 10 ? '全 10 章通關！' : `已完成 ${ch}/10 章`;
    return {
      title: `📖 ${who} 故事模式 ${scoreStr} 分 (${rk})｜順暢大師 Well Poop`,
      ogTitle: `📖 ${who}｜故事模式${prog} 總分 ${scoreStr} 分 (${rk})`,
      ogDesc: `《普通香港人嘅如廁日常》10 場日常如廁挑戰！撳入嚟體驗香港人嘅如廁故事同我較量！`,
    };
  }

  // 2. Whole Title Collection Share (?mode=collection&tc=...&tt=...&by=...)
  if (mode === 'collection') {
    const tc = Math.max(0, parseInt(p.get('tc') || '0', 10) || 0);
    const tt = Math.max(1, parseInt(p.get('tt') || String(TITLE_CATALOG.length), 10) || TITLE_CATALOG.length);
    const pct = Math.min(100, Math.round((tc / tt) * 100));
    return {
      title: `🏅 ${who} 收集咗 ${tc}/${tt} 個稱號 (${pct}%)｜順暢大師`,
      ogTitle: `🏅 ${who} 嘅稱號圖鑑：${tc} / ${tt}（${pct}%）`,
      ogDesc: `順暢大師 Well Poop 共有 ${tt} 個爆笑＋隱藏彩蛋稱號，撳入嚟睇吓你解鎖到幾多個！`,
    };
  }

  // 3. Individual Achievement / Title Share (?mode=title&tid=...&tc=...&tt=...&by=...)
  if (mode === 'title') {
    const tid = p.get('tid') || '';
    const titleObj = getTitleById(tid);
    const tc = Math.max(0, parseInt(p.get('tc') || '0', 10) || 0);
    const tt = Math.max(1, parseInt(p.get('tt') || String(TITLE_CATALOG.length), 10) || TITLE_CATALOG.length);
    if (titleObj) {
      return {
        title: `🎖️ ${who} 解鎖【${titleObj.emoji} ${titleObj.name}】｜順暢大師`,
        ogTitle: `🎖️ ${who} 解鎖稱號【${titleObj.emoji} ${titleObj.name}】！`,
        ogDesc: `${titleObj.hint}（目前圖鑑 ${tc}/${tt}）撳入嚟挑戰解鎖！`,
      };
    }
  }

  // 4. Head-to-Head Challenge Share (?s=...&t=...&w=...&g=...&sc=...&rk=...&tm=...&sh=...&rp=...&bd=...&by=...)
  if (p.has('sc') && p.has('s') && p.has('t')) {
    const stool = STOOL_TYPES[p.get('s')];
    const toilet = TOILET_DESIGNS[p.get('t')];
    if (stool && toilet) {
      const depth = WATER_DEPTHS[p.get('w')] || WATER_DEPTHS.medium;
      const depthLabel = toilet.isDryPit ? '無水乾坑' : depth.name;
      const grams = Math.max(50, Math.min(600, parseInt(p.get('g') || '180', 10) || 180));
      const score = Math.round(Number(p.get('sc')) || 0);
      const rank = (p.get('rk') || 'B').slice(0, 3);
      const tm = Number(p.get('tm'));
      const sh = parseInt(p.get('sh') || '0', 10) || 0;
      const rp = parseInt(p.get('rp') || '0', 10) || 0;
      const badgeObj = p.get('bd') ? getTitleById(p.get('bd')) : null;

      const timePart = Number.isFinite(tm) && tm > 0 ? `⏱️ ${tm.toFixed(2)}s` : '';
      const splashPart = toilet.isDryPit
        ? '🕳️ 無水乾坑'
        : sh === 0
          ? '💧 零水花完美'
          : `💦 水花 ${sh}次`;
      const ripPart = rp > 0 ? ` · 🏅 壓水 ${rp}次` : '';
      const badgePart = badgeObj ? `｜${badgeObj.emoji} ${badgeObj.name}` : '';

      return {
        title: `🏆 ${who} ${score}分 (${rank})｜${stool.emoji}${stool.name} × ${toilet.emoji}${toilet.name}`,
        ogTitle: `🏆 ${who} 拎咗 ${score} 分 (${rank})${badgePart}`,
        ogDesc: `📍 ${stool.emoji} ${stool.name} × ${toilet.emoji} ${toilet.name}（${depthLabel} · ${grams}g）｜${[timePart, splashPart].filter(Boolean).join(' · ')}${ripPart} — 撳入嚟用同一場景挑機！`,
      };
    }
  }

  return null;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const meta = request.method === 'GET' ? buildDynamicMeta(url) : null;

    const response = await env.ASSETS.fetch(request);
    if (!meta) {
      return response;
    }

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('text/html')) {
      return response;
    }

    const pageUrl = url.toString();
    const previewImgUrl = `${url.origin}/assets/preview.jpg?v=2`;

    const rewriter = new HTMLRewriter()
      .on('title', {
        element(el) {
          el.setInnerContent(meta.title);
        },
      })
      .on('meta[property="og:title"]', {
        element(el) {
          el.setAttribute('content', meta.ogTitle);
        },
      })
      .on('meta[property="og:description"]', {
        element(el) {
          el.setAttribute('content', meta.ogDesc);
        },
      })
      .on('meta[property="og:url"]', {
        element(el) {
          el.setAttribute('content', pageUrl);
        },
      })
      .on('meta[property="og:image"]', {
        element(el) {
          el.setAttribute('content', previewImgUrl);
        },
      })
      .on('meta[name="twitter:title"]', {
        element(el) {
          el.setAttribute('content', meta.ogTitle);
        },
      })
      .on('meta[name="twitter:description"]', {
        element(el) {
          el.setAttribute('content', meta.ogDesc);
        },
      })
      .on('meta[name="twitter:image"]', {
        element(el) {
          el.setAttribute('content', previewImgUrl);
        },
      });

    const transformed = rewriter.transform(response);
    const headers = new Headers(transformed.headers);
    headers.set('Cache-Control', 'public, max-age=300');
    return new Response(transformed.body, {
      status: transformed.status,
      statusText: transformed.statusText,
      headers,
    });
  },
};
