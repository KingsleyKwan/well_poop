import {
  STOOL_TYPES,
  TOILET_DESIGNS,
  WATER_DEPTHS,
  TITLE_CATALOG,
  getTitleById,
} from './levels.js';
import { decodeCompactChallenge, fetchShortShare } from './share-codec.js';

function cleanName(raw, fallback = '朋友') {
  const s = (raw || '').replace(/[\r\n\t<>]/g, '').trim().slice(0, 12);
  return s || fallback;
}

function escapeJsonForScript(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
}

function base64ToUint8Array(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

function buildMetaFromRecord(kind, payload) {
  if (!payload || typeof payload !== 'object') return null;
  const who = cleanName(payload.challengerName || payload.by, '朋友');

  if (kind === 'story') {
    const ts = Number(payload.totalScore ?? payload.ts);
    const ch = Math.max(0, Math.min(10, parseInt(payload.completedCount ?? payload.ch ?? '0', 10) || 0));
    const rk = String(payload.overallRank ?? payload.rk ?? 'A').slice(0, 3);
    const scoreStr = Number.isFinite(ts) ? Math.round(ts).toLocaleString() : '0';
    const prog = ch >= 10 ? '全 10 關通關！' : `已完成 ${ch}/10 關`;
    return {
      title: `${who} 故事模式 ${scoreStr} 分 (${rk})｜順暢大師 Well Poop`,
      ogTitle: `${who}｜故事模式${prog} · ${scoreStr} 分 (${rk})`,
      ogDesc: `第一章《普通香港人嘅如廁日常》10 場如廁挑戰，撳入嚟同我較量！`,
    };
  }

  if (kind === 'collection') {
    const tc = Math.max(0, parseInt(payload.count ?? payload.tc ?? '0', 10) || 0);
    const tt = Math.max(1, parseInt(payload.total ?? payload.tt ?? String(TITLE_CATALOG.length), 10) || TITLE_CATALOG.length);
    const pct = Math.min(100, Math.round((tc / tt) * 100));
    return {
      title: `${who} 收集咗 ${tc}/${tt} 個稱號 (${pct}%)｜順暢大師`,
      ogTitle: `${who} 嘅稱號圖鑑：${tc} / ${tt}（${pct}%）`,
      ogDesc: `順暢大師 Well Poop 共有 ${tt} 個爆笑＋隱藏彩蛋稱號，撳入嚟睇吓你解鎖到幾多個！`,
    };
  }

  if (kind === 'title') {
    const tid = payload.titleId || payload.tid || '';
    const titleObj = getTitleById(tid);
    const tc = Math.max(0, parseInt(payload.count ?? payload.tc ?? '0', 10) || 0);
    const tt = Math.max(1, parseInt(payload.total ?? payload.tt ?? String(TITLE_CATALOG.length), 10) || TITLE_CATALOG.length);
    if (titleObj) {
      return {
        title: `${who} 解鎖【${titleObj.name}】｜順暢大師`,
        ogTitle: `${who} 解鎖稱號【${titleObj.name}】`,
        ogDesc: `${titleObj.hint}（目前圖鑑 ${tc}/${tt}）撳入嚟挑戰解鎖！`,
      };
    }
  }

  if (kind === 'challenge') {
    const stool = STOOL_TYPES[payload.stoolId];
    const toilet = TOILET_DESIGNS[payload.toiletId];
    if (!stool || !toilet) return null;
    const depth = WATER_DEPTHS[payload.waterDepth] || WATER_DEPTHS.medium;
    const depthLabel = toilet.isDryPit ? '無水乾坑' : depth.name;
    const grams = Math.max(50, Math.min(600, parseInt(payload.targetGrams ?? '180', 10) || 180));
    const score = Math.round(Number(payload.score) || 0);
    const rank = String(payload.rank || 'B').slice(0, 3);
    const tm = Number(payload.elapsed);
    const sh = parseInt(payload.splashHits ?? '0', 10) || 0;
    const rp = parseInt(payload.ripCount ?? '0', 10) || 0;
    const badgeObj = payload.badgeId ? getTitleById(payload.badgeId) : null;

    const timePart = Number.isFinite(tm) && tm > 0 ? `${tm.toFixed(2)}s` : '';
    const splashPart = toilet.isDryPit
      ? '無水乾坑'
      : sh === 0
        ? '零水花'
        : `彈水 ${sh}次`;
    const ripPart = rp > 0 ? ` · 壓水 ${rp}次` : '';
    const badgePart = badgeObj ? ` · ${badgeObj.name}` : '';

    return {
      title: `${who} ${score}分 (${rank})｜${stool.name} x ${toilet.name}`,
      ogTitle: `${who}｜${score} 分 (${rank})${badgePart}`,
      ogDesc: `${stool.name} x ${toilet.name}（${depthLabel} · ${grams}g）｜${[timePart, splashPart].filter(Boolean).join(' · ')}${ripPart} — 撳入嚟同場挑機！`,
    };
  }

  return null;
}

function buildDynamicMetaFromQuery(url) {
  const p = url.searchParams;
  const mode = p.get('mode');
  const who = cleanName(p.get('by'), '朋友');

  if (mode === 'story') {
    return buildMetaFromRecord('story', {
      by: who,
      ts: p.get('ts'),
      ch: p.get('ch'),
      rk: p.get('rk'),
    });
  }
  if (mode === 'collection') {
    return buildMetaFromRecord('collection', {
      by: who,
      tc: p.get('tc'),
      tt: p.get('tt'),
    });
  }
  if (mode === 'title') {
    return buildMetaFromRecord('title', {
      by: who,
      tid: p.get('tid'),
      tc: p.get('tc'),
      tt: p.get('tt'),
    });
  }
  if (p.has('sc') && p.has('s') && p.has('t')) {
    return buildMetaFromRecord('challenge', {
      challengerName: who,
      stoolId: p.get('s'),
      toiletId: p.get('t'),
      waterDepth: p.get('w') || 'medium',
      targetGrams: p.get('g') || '180',
      score: p.get('sc'),
      rank: p.get('rk') || 'B',
      elapsed: p.get('tm'),
      splashHits: p.get('sh') || '0',
      ripCount: p.get('rp') || '0',
      badgeId: p.get('bd') || '',
    });
  }
  return null;
}

function rewriteHtmlResponse(response, { meta, pageUrl, ogImageUrl, injectBase = false, shareInject = null }) {
  let rewriter = new HTMLRewriter();

  if (injectBase || shareInject) {
    rewriter = rewriter.on('head', {
      element(el) {
        if (injectBase) {
          el.prepend('<base href="/" />', { html: true });
        }
        if (shareInject) {
          el.append(
            `<script id="wp-share-data" type="application/json">${escapeJsonForScript(shareInject)}</script>`,
            { html: true }
          );
        }
      },
    });
  }

  if (meta) {
    rewriter = rewriter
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
          el.setAttribute('content', ogImageUrl);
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
          el.setAttribute('content', ogImageUrl);
        },
      });
  }

  const transformed = rewriter.transform(response);
  const headers = new Headers(transformed.headers);
  // Always revalidate in browsers so shared links never display stale UI versions
  headers.set('Cache-Control', 'public, max-age=0, s-maxage=60, must-revalidate');
  return new Response(transformed.body, {
    status: transformed.status,
    statusText: transformed.statusText,
    headers,
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    const isRead = request.method === 'GET' || request.method === 'HEAD';

    // 0. Edge-cached Hong Kong Daily Minimum Temperature: GET /api/hk-temp?day=YYYY-MM-DD
    if (isRead && path === '/api/hk-temp') {
      const reqDay = String(url.searchParams.get('day') || '').trim();
      const dateKey = /^\d{4}-\d{2}-\d{2}$/.test(reqDay)
        ? reqDay
        : new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Hong_Kong', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
      const ymdCompact = dateKey.replace(/-/g, '');
      let tempC = null;
      let source = 'none';
      try {
        const res = await fetch('https://data.weather.gov.hk/weatherAPI/opendata/weather.php?dataType=fnd&lang=tc', {
          cf: { cacheTtl: 10800, cacheEverything: true },
        });
        if (res.ok) {
          const data = await res.json();
          const match = Array.isArray(data?.weatherForecast)
            ? data.weatherForecast.find((d) => String(d.forecastDate) === ymdCompact)
            : null;
          const v = Number(match?.forecastMintemp?.value);
          if (Number.isFinite(v)) {
            tempC = Math.round(v * 10) / 10;
            source = 'hko';
          }
        }
      } catch (_) {}
      if (tempC === null) {
        try {
          const res = await fetch(
            'https://api.open-meteo.com/v1/forecast?latitude=22.302&longitude=114.174&daily=temperature_2m_min&timezone=Asia%2FHong_Kong&forecast_days=2',
            { cf: { cacheTtl: 10800, cacheEverything: true } }
          );
          if (res.ok) {
            const om = await res.json();
            const idx = Array.isArray(om?.daily?.time) ? om.daily.time.indexOf(dateKey) : -1;
            const v = Number(idx >= 0 ? om.daily.temperature_2m_min?.[idx] : om?.daily?.temperature_2m_min?.[0]);
            if (Number.isFinite(v)) {
              tempC = Math.round(v * 10) / 10;
              source = 'open-meteo';
            }
          }
        } catch (_) {}
      }
      if (tempC === null) {
        try {
          const res = await fetch('https://data.weather.gov.hk/weatherAPI/opendata/weather.php?dataType=rhrread&lang=tc', {
            cf: { cacheTtl: 3600, cacheEverything: true },
          });
          if (res.ok) {
            const cur = await res.json();
            const list = cur?.temperature?.data;
            const st = Array.isArray(list)
              ? (list.find((x) => /香港天文台|Hong Kong Observatory/i.test(String(x.place || ''))) || list[0])
              : null;
            const v = Number(st?.value);
            if (Number.isFinite(v)) {
              tempC = Math.round(v * 10) / 10;
              source = 'hko-now';
            }
          }
        } catch (_) {}
      }
      return new Response(JSON.stringify({ dateKey, tempC, source }), {
        status: tempC !== null ? 200 : 503,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': tempC !== null ? 'public, max-age=21600' : 'no-store',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    // 1. Dynamic OG Preview Image: GET/HEAD /og/<code>.jpg (Signal/WhatsApp/iMessage often probe with HEAD!)
    const ogMatch = isRead ? path.match(/^\/og\/([a-z0-9]{4,12})\.jpg$/i) : null;
    if (ogMatch) {
      const code = ogMatch[1].toLowerCase();
      const row = await fetchShortShare(code, { includeImage: true });
      if (row && typeof row.og_image_b64 === 'string' && row.og_image_b64.length > 100) {
        try {
          const bytes = base64ToUint8Array(row.og_image_b64);
          // Validate JPEG SOI header (0xFF 0xD8)
          if (bytes.length > 256 && bytes[0] === 0xff && bytes[1] === 0xd8) {
            return new Response(request.method === 'HEAD' ? null : bytes, {
              status: 200,
              headers: {
                'Content-Type': 'image/jpeg',
                'Content-Length': String(bytes.byteLength),
                'Cache-Control': 'public, max-age=31536000, immutable',
                'X-Content-Type-Options': 'nosniff',
              },
            });
          }
        } catch (_) {}
      }
      // Clean fallback to default preview image
      return env.ASSETS.fetch(new Request(new URL('/assets/preview.jpg', url.origin), request));
    }

    // 2. Short Share Link: GET/HEAD /c/<code>
    const shortMatch = isRead ? path.match(/^\/c\/([a-z0-9]{4,12})\/?$/i) : null;
    if (shortMatch) {
      const code = shortMatch[1].toLowerCase();
      const [assetRes, row] = await Promise.all([
        env.ASSETS.fetch(new Request(new URL('/', url.origin), request)),
        fetchShortShare(code, { includeImage: false }),
      ]);
      const meta = row ? buildMetaFromRecord(row.kind, row.payload) : null;
      const ogImageUrl = row?.has_image
        ? `${url.origin}/og/${code}.jpg`
        : `${url.origin}/assets/preview.jpg?v=3`;
      const shareInject = row ? { kind: row.kind, payload: row.payload, code } : null;
      return rewriteHtmlResponse(assetRes, {
        meta,
        pageUrl: url.toString(),
        ogImageUrl,
        injectBase: true,
        shareInject,
      });
    }

    // 3. Compact Offline Fallback Link: GET/HEAD /p/<packed>
    const packedMatch = isRead ? path.match(/^\/p\/([A-Za-z0-9_-]{12,160})\/?$/) : null;
    if (packedMatch) {
      const decoded = decodeCompactChallenge(packedMatch[1]);
      const assetRes = await env.ASSETS.fetch(new Request(new URL('/', url.origin), request));
      const meta = decoded ? buildMetaFromRecord('challenge', decoded) : null;
      const ogImageUrl = `${url.origin}/assets/preview.jpg?v=3`;
      const shareInject = decoded ? { kind: 'challenge', payload: decoded } : null;
      return rewriteHtmlResponse(assetRes, {
        meta,
        pageUrl: url.toString(),
        ogImageUrl,
        injectBase: true,
        shareInject,
      });
    }

    // 4. Standard Root / Legacy Query-Param Share Links
    const meta = isRead ? buildDynamicMetaFromQuery(url) : null;
    const response = await env.ASSETS.fetch(request);
    if (!meta) {
      return response;
    }
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('text/html')) {
      return response;
    }

    return rewriteHtmlResponse(response, {
      meta,
      pageUrl: url.toString(),
      ogImageUrl: `${url.origin}/assets/preview.jpg?v=3`,
      injectBase: false,
      shareInject: null,
    });
  },
};
