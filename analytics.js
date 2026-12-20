"use strict";
/* 順暢大師 Well Poop — 數據分析中心（唯讀 GET，無 inline script 以符合嚴格 CSP，支援 iPhone Safari）
 * 連接資料來自 repo cloud-config.js（publishable key 本身設計係公開畀前端用） */
const SUPABASE_URL = "https://xgvkvgbafmjnedndvbzj.supabase.co";
const SUPABASE_KEY = "sb_publishable_-hTcz0xe-zp9Kk6gi-GQ6g_ajEBE0IZ";
const PAGE = 1000;
const PASS_SCORE = 1350;

/* 只揀需要嘅欄位；排行榜唔揀 name／player_key，問卷唔揀 voter_key */
const TABLES = [
  { name: "well_poop_stats_events", label: "遊玩事件", select: "id,day,device_key,event_type,mode,chapter,score,rank,language,created_at", order: "id.asc" },
  { name: "well_poop_stats_daily", label: "每日摘要", select: "day,devices,starts,completes,avg_score,pass_count,modes,chapters,ranks,updated_at", order: "day.asc" },
  { name: "well_poop_poll_votes", label: "問卷投票", select: "week_id,choice,created_at", order: "week_id.asc,created_at.asc" },
  { name: "well_poop_shares", label: "分享連結", select: "code,kind,created_at", order: "code.asc" },
  { name: "well_poop_daily_leaderboard", label: "每日挑戰排行榜", select: "day,score,created_at", order: "day.asc,score.desc,created_at.asc" },
];

const STAGE_TITLES = {
  1: "晨早出門黃金十分鐘",
  2: "中環寫字樓帶薪如廁",
  3: "凍奶茶雪糕後商場激戰",
  4: "連日 OT 乾旱羊屎危機",
  5: "街市公廁嘅巨蟒試煉",
  6: "三萬呎紅眼機麻辣警報",
  7: "馬拉松起跑前黑暗五分鐘",
  8: "離島露營海邊自然解放",
  9: "東京五星免治嘅救贖",
  10: "婆婆唐樓紅膠桶最終關",
  11: "酒店第一晚唔好塞喉",
  12: "民宿蹲廁排隊壓力",
  13: "溫泉旅館雪糕放題",
  14: "郵輪巨蟒大考驗",
  15: "趕飛機前最後一痾",
  16: "裝病唔返工嘅黃金香蕉",
  17: "請假煲劇羊屎粒練習",
  18: "放工摸魚雪糕局",
  19: "通宵打機麻辣夜食",
  20: "瞓到晏晝嘅巨蟒午後",
};

const MODE_LABELS = { campaign: "故事模式", daily: "每日挑戰", random: "隨機廁所", custom: "自由配搭", challenge: "好友挑戰" };
const RANK_ORDER = ["S+", "S", "A", "B", "C", "D", "F"];
const POLL_BANK = [
  { id: "washlet", question: "有冇人真係用過日式馬桶個清潔功能？", options: ["用過，好正！", "用過，唔敢再用", "未用過，唔敢試", "未見過呢啲馬桶"] },
  { id: "lid", question: "沖廁冚唔冚蓋？", options: ["一定冚", "唔冚", "有時先冚"] },
  { id: "flush-then-cover", question: "聽過有人話，有經驗嘅人屙完屎一定係沖咗先炆屎", options: ["沖咗先炆", "炆咗先沖"] },
  { id: "phone", question: "去廁所帶唔帶手機？", options: ["必帶", "唔帶", "帶，但唔睇"] },
  { id: "hover", question: "無影凳定坐落去？你係邊派？", options: ["無影凳派", "坐落去派", "睇乾唔乾淨"] },
  { id: "paper", question: "廁紙卷：紙頭向外定向內？", options: ["向外", "向內", "冇留意過"] },
  { id: "lock", question: "屋企廁所門：鎖唔鎖？", options: ["一定鎖", "唔鎖", "屋企冇人先唔鎖"] },
  { id: "airplane", question: "有冇試過喺飛機去廁所？", options: ["試過", "未試過，忍到落機", "未搭過飛機"] },
];
const POLL_ANCHOR = "2026-12-11";

/* ---------- helpers ---------- */
const $ = (id) => document.getElementById(id);
function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function fmtInt(x) { return (x === null || x === undefined) ? "—" : Math.round(x).toLocaleString("en-US"); }
function fmtPct(x, d = 1) { return (x === null || x === undefined || !isFinite(x)) ? "—" : (x * 100).toFixed(d) + "%"; }
function pyRound(x) { // Python round(): 四捨五入到偶數
  const f = Math.floor(x), diff = x - f;
  if (Math.abs(diff - 0.5) < 1e-9) return f % 2 === 0 ? f : f + 1;
  return Math.round(x);
}
function hktToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Hong_Kong", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}
function hktStamp(d) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Hong_Kong", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(d).map((x) => [x.type, x.value]));
  return p.year + "-" + p.month + "-" + p.day + " " + p.hour + ":" + p.minute + ":" + p.second + " HKT";
}
function addDays(dayStr, n) {
  const [y, m, d] = dayStr.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d) + n * 86400000);
  return t.toISOString().slice(0, 10);
}
function daysBetween(a, b) {
  const p = (s) => { const [y, m, d] = s.split("-").map(Number); return Date.UTC(y, m - 1, d); };
  return Math.round((p(b) - p(a)) / 86400000);
}
function mdLabel(s) { const [, m, d] = s.split("-"); return Number(m) + "/" + Number(d); }
function stageLabel(ch) {
  if (ch <= 10) return "第一章第 " + ch + " 關";
  if (ch <= 15) return "第二章第 " + (ch - 10) + " 關";
  if (ch <= 20) return "第三章第 " + (ch - 15) + " 關";
  return "第 " + (Math.floor((ch - 11) / 5) + 2) + " 章第 " + (((ch - 11) % 5) + 1) + " 關";
}
function stageShort(ch) {
  if (ch <= 10) return "第 " + ch + " 關";
  if (ch <= 15) return "第二章第 " + (ch - 10) + " 關";
  if (ch <= 20) return "第三章第 " + (ch - 15) + " 關";
  return "第 " + (Math.floor((ch - 11) / 5) + 2) + " 章第 " + (((ch - 11) % 5) + 1) + " 關";
}
const isNum = (x) => typeof x === "number" && isFinite(x);

/* ---------- fetch with full pagination (iOS Safari friendly: uses limit/offset query params) ---------- */
function parseRange(cr) {
  if (!cr) return null;
  const m = /^\s*(\*|\d+-\d+)\/(\*|\d+)\s*$/.exec(cr);
  if (!m) return null;
  return { total: m[2] === "*" ? null : Number(m[2]), empty: m[1] === "*" };
}
async function fetchPage(t, offset) {
  const url =
    SUPABASE_URL +
    "/rest/v1/" +
    t.name +
    "?select=" +
    encodeURIComponent(t.select) +
    "&order=" +
    encodeURIComponent(t.order) +
    "&limit=" +
    PAGE +
    "&offset=" +
    offset;
  let res;
  try {
    res = await fetch(url, {
      method: "GET",
      mode: "cors",
      credentials: "omit",
      cache: "no-store",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: "Bearer " + SUPABASE_KEY,
        Accept: "application/json",
        Prefer: "count=exact",
      },
    });
  } catch (e) {
    throw new Error("網絡錯誤或者瀏覽器擋住請求：" + (e && e.message ? e.message : e));
  }
  const text = await res.text();
  if (!(res.ok || res.status === 206)) {
    let msg = text.slice(0, 200);
    try { const j = JSON.parse(text); msg = [j.code, j.message, j.details, j.hint].filter(Boolean).join(" · "); } catch (_) {}
    throw new Error("HTTP " + res.status + (msg ? "：" + msg : ""));
  }
  let body;
  try { body = JSON.parse(text); } catch (_) { throw new Error("回應唔係 JSON"); }
  if (!Array.isArray(body)) throw new Error("回應格式唔係列表");
  return { rows: body, range: parseRange(res.headers.get("content-range")), status: res.status };
}
async function fetchAll(t) {
  const rows = [];
  let offset = 0, total = null, pages = 0;
  while (true) {
    pages++;
    if (pages > 500) throw new Error("分頁次數異常");
    const p = await fetchPage(t, offset);
    if (p.range && p.range.total !== null) {
      if (total === null) total = p.range.total;
      else if (p.range.total !== total) throw new Error("讀取期間總行數變咗（" + total + " → " + p.range.total + "），請再刷新一次");
    }
    for (const r of p.rows) rows.push(r);
    if (total !== null) {
      if (rows.length >= total) break;
      if (p.rows.length === 0) throw new Error("分頁未讀晒：讀到 " + rows.length + " 行，Content-Range 總數 " + total);
    } else {
      if (p.rows.length < PAGE) { total = rows.length; break; }
    }
    offset += p.rows.length;
  }
  if (total !== null && rows.length !== total) throw new Error("行數對唔上 Content-Range：讀到 " + rows.length + " 行，總數 " + total);
  return { rows, total: total !== null ? total : rows.length, pages };
}

/* ---------- compute (same logic as snapshot, extended to Chapter 3: 16–20) ---------- */
function compute(data, today) {
  const yesterday = addDays(today, -1);
  const events = data.well_poop_stats_events;
  const daily = data.well_poop_stats_daily;
  const polls = data.well_poop_poll_votes;
  const shares = data.well_poop_shares;
  const lb = data.well_poop_daily_leaderboard;
  const out = { today, yesterday };

  const dayFromEvents = (d) => {
    if (!events) return null;
    const ev = events.filter((e) => e.day === d);
    const devices = new Set(ev.filter((e) => e.device_key).map((e) => e.device_key)).size;
    const starts = ev.filter((e) => e.event_type === "round_start").length;
    const comps = ev.filter((e) => e.event_type === "round_complete");
    const completes = comps.length;
    const share_clicks = ev.filter((e) => e.event_type === "share_click").length;
    const scores = comps.map((e) => e.score).filter(isNum);
    const avg_score = scores.length ? pyRound(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
    const pass_count = scores.filter((s) => s >= PASS_SCORE).length;
    return {
      day: d, source: "raw_events", devices, starts, completes, share_clicks, avg_score, pass_count,
      completion_rate: starts ? completes / starts : null,
      pass_rate: completes ? pass_count / completes : null,
      share_rate: completes ? share_clicks / completes : null,
      event_count: ev.length,
    };
  };
  const dayFromDaily = (r) => {
    const starts = r.starts || 0, completes = r.completes || 0;
    return {
      day: r.day, source: "daily_summary", devices: r.devices || 0, starts, completes, share_clicks: null,
      avg_score: isNum(r.avg_score) ? r.avg_score : null, pass_count: r.pass_count || 0,
      completion_rate: starts ? completes / starts : null,
      pass_rate: completes ? (r.pass_count || 0) / completes : null,
      share_rate: null,
    };
  };
  const dailyByDay = {};
  if (daily) for (const r of daily) dailyByDay[r.day] = r;
  const eventDays = events ? new Set(events.map((e) => e.day)) : new Set();

  const finishedDay = (d) => {
    if (daily && dailyByDay[d]) {
      const m = dayFromDaily(dailyByDay[d]);
      if (events && eventDays.has(d)) { const raw = dayFromEvents(d); m.share_clicks = raw.share_clicks; m.share_rate = raw.share_rate; }
      return m;
    }
    if (!daily) {
      if (events && eventDays.has(d)) { const m = dayFromEvents(d); m.source = "raw_events_daily_unavailable"; return m; }
      return null;
    }
    if (events && eventDays.has(d)) return dayFromEvents(d);
    return null;
  };

  out.today_m = events ? dayFromEvents(today) : null;
  out.yesterday_m = finishedDay(yesterday);

  // trend: last 30 days
  out.trend = [];
  for (let i = 29; i >= 0; i--) {
    const d = addDays(today, -i);
    let m;
    if (d === today) m = out.today_m;
    else m = finishedDay(d);
    if (!m) continue;
    out.trend.push({ day: d, devices: m.devices, starts: m.starts, completes: m.completes, avg_score: m.avg_score, share_clicks: m.share_clicks, source: m.source });
  }

  if (events) {
    const st = {}, cp = {}, sc = {}, ps = {};
    for (const e of events) {
      if (e.chapter === null || e.chapter === undefined) continue;
      const ch = Number(e.chapter);
      if (!isFinite(ch)) continue;
      if (e.event_type === "round_start") st[ch] = (st[ch] || 0) + 1;
      else if (e.event_type === "round_complete") {
        cp[ch] = (cp[ch] || 0) + 1;
        if (isNum(e.score)) {
          (sc[ch] = sc[ch] || []).push(e.score);
          if (e.score >= PASS_SCORE) ps[ch] = (ps[ch] || 0) + 1;
        }
      }
    }
    const extraChs = [...new Set(Object.keys(st).concat(Object.keys(cp)).map(Number))]
      .filter((c) => isFinite(c) && c > 20)
      .sort((a, b) => a - b);
    const allChs = [];
    for (let ch = 1; ch <= 20; ch++) allChs.push(ch);
    for (const ch of extraChs) allChs.push(ch);
    out.stages = [];
    for (const ch of allChs) {
      const s = st[ch] || 0, c = cp[ch] || 0, arr = sc[ch] || [];
      out.stages.push({
        chapter: ch,
        title: STAGE_TITLES[ch] || ("chapter " + ch),
        starts: s,
        completes: c,
        completion_rate: s ? c / s : null,
        avg_score: arr.length ? pyRound(arr.reduce((a, b) => a + b, 0) / arr.length) : null,
        pass_count: ps[ch] || 0,
        pass_rate: c ? (ps[ch] || 0) / c : null,
      });
    }
    out.otherChapters = extraChs;
    out.hardest = out.stages.filter((s) => s.completes >= 5 && s.pass_rate !== null).sort((a, b) => (a.pass_rate - b.pass_rate) || ((a.avg_score || 0) - (b.avg_score || 0)));
    const campaignStarts = events.filter((e) => e.event_type === "round_start" && e.mode === "campaign");
    out.campaignStarts = campaignStarts.length;
    out.campaignStartsCh1 = campaignStarts.filter((e) => Number(e.chapter) >= 1 && Number(e.chapter) <= 10).length;
    out.campaignStartsCh2 = campaignStarts.filter((e) => Number(e.chapter) >= 11 && Number(e.chapter) <= 15).length;
    out.campaignStartsCh3 = campaignStarts.filter((e) => Number(e.chapter) >= 16 && Number(e.chapter) <= 20).length;
    out.chaptersSeen = [...new Set(events.filter((e) => e.chapter !== null && e.chapter !== undefined).map((e) => Number(e.chapter)))].sort((a, b) => a - b);

    const ms = {};
    for (const e of events) if (e.event_type === "round_start" && e.mode) ms[e.mode] = (ms[e.mode] || 0) + 1;
    const mTotal = Object.values(ms).reduce((a, b) => a + b, 0);
    const known = ["campaign", "daily", "random", "custom", "challenge"];
    out.modes = known.concat(Object.keys(ms).filter((k) => !known.includes(k))).map((m) => ({ mode: m, label: MODE_LABELS[m] || m, starts: ms[m] || 0, share: mTotal ? (ms[m] || 0) / mTotal : null }));
    out.modeTotal = mTotal;

    const rc = {};
    for (const e of events) if (e.event_type === "round_complete" && e.rank) rc[e.rank] = (rc[e.rank] || 0) + 1;
    const rTotal = Object.values(rc).reduce((a, b) => a + b, 0);
    out.ranks = RANK_ORDER.concat(Object.keys(rc).filter((k) => !RANK_ORDER.includes(k))).map((r) => ({ rank: r, count: rc[r] || 0, share: rTotal ? (rc[r] || 0) / rTotal : null }));

    const buckets = [["<0", (s) => s < 0], ["0–799", (s) => s < 800], ["800–1099", (s) => s < 1100], ["1100–1349", (s) => s < 1350], ["1350–1599", (s) => s < 1600], ["1600–1899", (s) => s < 1900], ["1900+", () => true]];
    out.scoreBuckets = buckets.map(([l]) => ({ label: l, count: 0 }));
    for (const e of events) if (e.event_type === "round_complete" && isNum(e.score)) {
      const s = Math.trunc(e.score);
      const idx = buckets.findIndex(([, f]) => f(s));
      out.scoreBuckets[idx].count++;
    }

    out.shareClicks = events.filter((e) => e.event_type === "share_click").length;
    out.completesAll = events.filter((e) => e.event_type === "round_complete").length;
    out.realShareRate = out.completesAll ? out.shareClicks / out.completesAll : null;
    out.shareByDay = {};
    for (const e of events) if (e.event_type === "share_click") out.shareByDay[e.day] = (out.shareByDay[e.day] || 0) + 1;
    out.devicesWindow = new Set(events.filter((e) => e.device_key).map((e) => e.device_key)).size;
    out.eventTypes = {};
    for (const e of events) out.eventTypes[e.event_type] = (out.eventTypes[e.event_type] || 0) + 1;
    const ds = [...eventDays].sort();
    out.eventDayRange = ds.length ? [ds[0], ds[ds.length - 1]] : null;
  }

  // language breakdown
  if (events) {
    const LANG_ROWS = [
      ["總體", null],
      ["粵", "zh-HK"],
      ["日", "ja"],
      ["Eng", "en"],
      ["未記錄語言", "__none__"],
    ];
    const playedEver = new Set(events.filter((e) => e.event_type === "round_start" && e.device_key).map((e) => e.device_key));
    const firstSeen = {};
    const sortedEv = events.slice().sort((a, b) => {
      const ta = a.created_at || "", tb = b.created_at || "";
      if (ta !== tb) return ta < tb ? -1 : 1;
      return (a.id || 0) - (b.id || 0);
    });
    for (const e of sortedEv) {
      if (!e.device_key) continue;
      if (!(e.device_key in firstSeen)) firstSeen[e.device_key] = e.created_at || null;
    }
    out.firstSeen = firstSeen;
    out.playedEver = playedEver;
    out.langs = LANG_ROWS.map(([label, code]) => {
      let evs;
      if (code === null) evs = events;
      else if (code === "__none__") evs = events.filter((e) => !e.language);
      else evs = events.filter((e) => e.language === code);
      if (!evs.length) return { label, code, empty: true };
      const devs = new Set(evs.filter((e) => e.device_key).map((e) => e.device_key));
      let ss = 0, starts = 0, completes = 0, sharesCount = 0;
      for (const e of evs) {
        if (e.event_type === "session_start") ss++;
        else if (e.event_type === "round_start") starts++;
        else if (e.event_type === "round_complete") completes++;
        else if (e.event_type === "share_click") sharesCount++;
      }
      let played = 0;
      for (const d of devs) if (playedEver.has(d)) played++;
      return { label, code, empty: false, events: evs.length, devices: devs.size, session_start: ss, starts, completes, share_clicks: sharesCount, devices_started: played, devices_only_open: devs.size - played };
    });
    const withLang = events.filter((e) => e.language);
    out.langMeta = {
      withLang: withLang.length,
      earliestLang: withLang.length ? withLang.map((e) => e.created_at).filter(Boolean).sort()[0] : null,
      latestEvent: events.map((e) => e.created_at).filter(Boolean).sort().slice(-1)[0] || null,
    };
  }

  // post-traffic windows (no referrer — never claim visitors came from a post)
  if (events && events.some((e) => e.created_at)) {
    const parseTs = (iso) => {
      if (!iso) return null;
      const d = new Date(iso);
      return isNaN(d.getTime()) ? null : d;
    };
    const hktParts = (d) => Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Hong_Kong", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(d).map((x) => [x.type, x.value]));
    const hktDay = (d) => { const p = hktParts(d); return p.year + "-" + p.month + "-" + p.day; };
    const hktHM = (d) => { const p = hktParts(d); return p.hour + ":" + p.minute; };
    const hktHMS = (d) => { const p = hktParts(d); return p.hour + ":" + p.minute + ":" + p.second; };
    const fromHktLocal = (ymd, hms) => {
      const [Y, M, D] = ymd.split("-").map(Number);
      const [h, m, s] = (hms || "00:00:00").split(":").map(Number);
      return new Date(Date.UTC(Y, M - 1, D, h - 8, m, s || 0));
    };
    const shiftDays = (d, n) => new Date(d.getTime() + n * 86400000);
    const firstSeen = out.firstSeen || {};
    const playedEver = out.playedEver || new Set();
    const withTs = events.map((e) => ({ e, t: parseTs(e.created_at) })).filter((x) => x.t);
    const latestT = withTs.reduce((a, b) => (a.t > b.t ? a : b)).t;
    const latestDay = hktDay(latestT);
    const yday = addDays(latestDay, -1);
    const endExclusive = new Date(latestT.getTime() + 1000);
    const winStats = (A, B) => {
      const evs = withTs.filter((x) => x.t >= A && x.t < B).map((x) => x.e);
      const devs = new Set(evs.filter((e) => e.device_key).map((e) => e.device_key));
      let ss = 0, starts = 0, completes = 0;
      for (const e of evs) {
        if (e.event_type === "session_start") ss++;
        else if (e.event_type === "round_start") starts++;
        else if (e.event_type === "round_complete") completes++;
      }
      let played = 0, onlyOpen = 0, neu = 0, neuPlayed = 0;
      for (const d of devs) {
        const didPlay = playedEver.has(d);
        if (didPlay) played++; else onlyOpen++;
        const fs = firstSeen[d] ? parseTs(firstSeen[d]) : null;
        if (fs && fs >= A && fs < B) {
          neu++;
          if (didPlay) neuPlayed++;
        }
      }
      return { active: devs.size, played, only_open: onlyOpen, ss, neu, neu_played: neuPlayed, starts, completes, events: evs.length };
    };
    const md = (ymd) => { const [, m, d] = ymd.split("-"); return Number(m) + "/" + Number(d); };
    const rows = [];
    const pushPair = (labelNow, A, B, labelPrev, Ap, Bp, hard) => {
      rows.push({ label: labelNow, ...winStats(A, B), hard: !!hard });
      rows.push({ label: labelPrev, ...winStats(Ap, Bp), hard: false });
    };
    const ltHM = hktHM(latestT);
    const ltHMS = hktHMS(latestT);
    const today0 = fromHktLocal(latestDay, "00:00:00");
    const yday0 = fromHktLocal(yday, "00:00:00");
    pushPair(
      md(latestDay) + " 00:00–" + ltHM, today0, endExclusive,
      md(yday) + " 00:00–" + ltHM + "（前一日同一時間）", yday0, shiftDays(endExclusive, -1), true
    );
    const anchors = [
      { day: "2026-12-13", hm: "19:36", tag: "19:36 之後" },
      { day: "2026-12-13", hm: "22:50", tag: null },
      { day: "2026-12-13", hm: "23:06", tag: null },
    ];
    for (const a of anchors) {
      const A = fromHktLocal(a.day, a.hm + ":00");
      if (endExclusive <= A) continue;
      const Ap = shiftDays(A, -1);
      const labSuffix = a.tag ? "（" + a.tag + "）" : "";
      const prevSuffix = "（前一晚同一時間）";
      const aMd = md(a.day);
      const prevDay = addDays(a.day, -1);
      pushPair(
        aMd + " " + a.hm + "–" + md(latestDay) + " " + ltHM + labSuffix, A, endExclusive,
        md(prevDay) + " " + a.hm + "–" + md(yday) + " " + ltHM + prevSuffix, Ap, shiftDays(endExclusive, -1), false
      );
    }
    const qA = fromHktLocal(latestDay, "01:00:00");
    const qB = fromHktLocal(latestDay, "07:00:00");
    if (endExclusive > qA) {
      const B = endExclusive < qB ? endExclusive : qB;
      rows.push({ label: md(latestDay) + " 01:00–07:00", ...winStats(qA, B), hard: false });
      rows.push({ label: md(yday) + " 01:00–07:00（前一日同一時間）", ...winStats(shiftDays(qA, -1), shiftDays(B, -1)), hard: false });
    }
    const hourRows = [];
    let h = fromHktLocal(yday, "17:00:00");
    const lastHourStart = fromHktLocal(latestDay, hktParts(latestT).hour + ":00:00");
    while (h <= lastHourStart && h < endExclusive) {
      const nxt = new Date(h.getTime() + 3600000);
      const B = nxt < endExclusive ? nxt : endExclusive;
      const p = hktParts(h);
      let rowlab = p.month + "/" + p.day + " " + p.hour + ":00";
      if (h.getTime() === lastHourStart.getTime() && B < nxt) rowlab += "（至 " + ltHM + "）";
      const stWin = winStats(h, B);
      hourRows.push({ label: rowlab, short: (p.day === latestDay.slice(-2) && p.hour === "00" ? md(latestDay) + " 00:00" : p.hour + ":00"), ...stWin });
      h = nxt;
    }
    out.posts = {
      latest_hms: ltHMS,
      latest_hm: ltHM,
      latest_day: latestDay,
      yday,
      rows,
      hourRows,
      today: winStats(today0, endExclusive),
      ydaySame: winStats(yday0, shiftDays(endExclusive, -1)),
    };
  }

  out.generatedLinks = shares ? shares.length : null;

  if (polls) {
    const idx = Math.max(0, Math.floor(daysBetween(POLL_ANCHOR, today) / 7));
    const ws = addDays(POLL_ANCHOR, idx * 7);
    const q = POLL_BANK[idx % POLL_BANK.length];
    const wv = polls.filter((p) => p.week_id === ws);
    const cc = {};
    for (const p of wv) { const c = Number(p.choice); if (isFinite(c)) cc[c] = (cc[c] || 0) + 1; }
    const tot = Object.values(cc).reduce((a, b) => a + b, 0);
    out.poll = {
      week_id: ws,
      week_end: addDays(ws, 6),
      question: q.question,
      total: tot,
      weeksSeen: [...new Set(polls.map((p) => p.week_id))].sort(),
      options: q.options.map((label, i) => ({ index: i, label, votes: cc[i] || 0, share: tot ? (cc[i] || 0) / tot : null })),
    };
  }

  if (lb) {
    const by = {};
    for (const r of lb) if (isNum(r.score)) (by[r.day] = by[r.day] || []).push(Math.trunc(r.score));
    out.leaderboard = Object.keys(by).sort().reverse().slice(0, 7).map((d) => {
      const s = by[d].slice().sort((a, b) => b - a);
      return { day: d, entries: s.length, top_score: s[0] ?? null, top10: s.slice(0, 10) };
    });
  }
  return out;
}

/* ---------- render ---------- */
function deltaCell(cur, prev, kind) {
  if (cur === null || cur === undefined || prev === null || prev === undefined) return '<span class="flat">—</span>';
  const d = cur - prev;
  const cls = d > 0 ? "up" : d < 0 ? "down" : "flat";
  const arrow = d > 0 ? "▲ " : d < 0 ? "▼ " : "";
  if (kind === "rate") return '<span class="' + cls + '">' + arrow + (d > 0 ? "+" : "") + (d * 100).toFixed(1) + " pt</span>";
  return '<span class="' + cls + '">' + arrow + (d > 0 ? "+" : d < 0 ? "−" : "") + Math.abs(Math.round(d)).toLocaleString("en-US") + "</span>";
}
function barsHtml(items, max, hlIdx) {
  return '<div class="bars">' + items.map((it, i) => {
    const w = max > 0 ? Math.max(0, Math.min(100, (it.value / max) * 100)) : 0;
    return '<div class="bar' + (i === hlIdx ? " hl" : "") + '"><div>' + esc(it.label) + '</div><div class="track"><div class="fill" style="width:' + w.toFixed(1) + '%"></div></div><div class="val"><b>' + esc(it.display) + "</b>" + (it.meta ? " · " + esc(it.meta) : "") + "</div></div>";
  }).join("") + "</div>";
}
function unavailable(tables, errors, what) {
  return '<div class="unavailable">讀唔到' + esc(what) + "：" + tables.map((t) => esc(t) + "（" + esc(errors[t] || "讀取失敗") + "）").join("；") + "。唔會用估嘅數字頂替。</div>";
}
function lineChart(trend) {
  const W = 900, H = 300, L = 56, R = 16, T = 14, B = 40;
  const n = trend.length;
  const maxV = Math.max(1, ...trend.map((t) => Math.max(t.devices || 0, t.starts || 0, t.completes || 0)));
  const mag = Math.pow(10, Math.floor(Math.log10(maxV)));
  const step = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((s) => maxV / s <= 5) || mag * 10;
  const top = Math.ceil(maxV / step) * step;
  const x = (i) => n === 1 ? (L + W - R) / 2 : L + (i * (W - L - R)) / (n - 1);
  const y = (v) => T + (H - T - B) * (1 - v / top);
  let s = '<svg viewBox="0 0 ' + W + " " + H + '" width="100%" role="img" aria-label="走勢圖">';
  for (let v = 0; v <= top + 1e-9; v += step) {
    s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#e2dccf"/>';
    s += '<text x="' + (L - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end" font-size="12" fill="#6d665b">' + Math.round(v).toLocaleString("en-US") + "</text>";
  }
  const series = [["starts", "#c8702a"], ["completes", "#3b6ea8"], ["devices", "#2f6f5e"]];
  for (const [k, col] of series) {
    const pts = trend.map((t, i) => x(i) + "," + y(t[k] || 0)).join(" ");
    if (n > 1) s += '<polyline fill="none" stroke="' + col + '" stroke-width="' + (k === "devices" ? 3 : 2) + '" points="' + pts + '"/>';
    trend.forEach((t, i) => { s += '<circle cx="' + x(i) + '" cy="' + y(t[k] || 0) + '" r="' + (k === "devices" ? 4.5 : 3.5) + '" fill="' + col + '"><title>' + esc(t.day + " " + k + " " + (t[k] ?? "—")) + "</title></circle>"; });
  }
  const every = Math.ceil(n / 15);
  trend.forEach((t, i) => { if (i % every === 0 || i === n - 1) s += '<text x="' + x(i) + '" y="' + (H - B + 20) + '" text-anchor="middle" font-size="12" fill="#6d665b">' + mdLabel(t.day) + "</text>"; });
  s += "</svg>";
  return s;
}
function stageTable(stages, hardestCh) {
  let h = '<div class="table-wrap"><table style="min-width:560px"><thead><tr><th>關卡</th><th>關名</th><th class="n">開局</th><th class="n">完成</th><th class="n">完成率</th><th class="n">平均分</th><th class="n">過關率（≥1,350）</th></tr></thead><tbody>';
  for (const s of stages) {
    h += '<tr' + (s.chapter === hardestCh ? ' class="hard"' : "") + '><td>' + esc(stageShort(s.chapter)) + (s.chapter === hardestCh ? " 🔥最難" : "") + "</td><td>" + esc(s.title) + '</td><td class="n">' + fmtInt(s.starts) + '</td><td class="n">' + fmtInt(s.completes) + '</td><td class="n">' + fmtPct(s.completion_rate) + '</td><td class="n">' + fmtInt(s.avg_score) + '</td><td class="n">' + fmtPct(s.pass_rate) + "</td></tr>";
  }
  return h + "</tbody></table></div>";
}

let lastGoodAt = null;
let loading = false;

function render(res, c) {
  const E = res.errors;
  const ok = (t) => !E[t];
  const evOK = ok("well_poop_stats_events");

  // alerts
  let alertHtml = "";
  if (window.location && window.location.protocol === "file:") {
    alertHtml += '<div class="callout"><span class="lead">📱 iPhone 提示：你而家係開緊本機檔案</span><br>iOS 系統會鎖死本機 HTML 嘅連網權限。請直接用 iPhone Safari 打開 HTTPS 網址：<a href="https://well-poop.sley.workers.dev/analytics.html">well-poop.sley.workers.dev/analytics.html</a>（或 Beta：<a href="https://kingsleykwan.github.io/well_poop/analytics.html">kingsleykwan.github.io/well_poop/analytics.html</a>）。</div>';
  }
  const failed = TABLES.filter((t) => E[t.name]);
  if (failed.length) {
    alertHtml += '<div class="callout bad"><span class="lead">有 ' + failed.length + ' 張表讀唔到</span><ul>' + failed.map((t) => "<li><b>" + esc(t.name) + "</b>（" + esc(t.label) + "）：" + esc(E[t.name]) + "</li>").join("") + "</ul>受影響嘅部分會標明讀唔到，唔會用估嘅數字頂替。</div>";
  }
  $("alerts").innerHTML = alertHtml;

  // status
  let st = '<div class="table-wrap"><table style="min-width:560px"><thead><tr><th>表</th><th>內容</th><th class="n">讀到行數</th><th class="n">Content-Range 總數</th><th class="n">分頁次數</th><th>狀態</th></tr></thead><tbody>';
  for (const t of TABLES) {
    const r = res.tables[t.name];
    st += "<tr><td><code>" + t.name + "</code></td><td>" + esc(t.label) + '</td><td class="n">' + (r.ok ? fmtInt(r.rows.length) : "—") + '</td><td class="n">' + (r.ok ? fmtInt(r.total) : "—") + '</td><td class="n">' + (r.ok ? r.pages : "—") + "</td><td>" + (r.ok ? '<span class="up">讀取成功</span>' : '<span class="down">讀唔到：' + esc(r.error) + "</span>") + "</td></tr>";
  }
  st += "</tbody></table></div>";
  st += '<p class="small muted" style="margin-top:8px">今日 ' + esc(c.today) + "（香港時間）。";
  if (evOK && c.eventDayRange) st += "raw events 保留期：" + esc(c.eventDayRange[0]) + " 至 " + esc(c.eventDayRange[1]) + "，共 " + fmtInt(c.devicesWindow) + " 個唔同裝置。";
  st += "每次讀取都用分頁（每頁最多 1,000 行），並核對 Content-Range 總數。</p>";
  $("statusBody").innerHTML = st;

  // languages
  if (!evOK) {
    $("langsCap").textContent = "";
    $("langsBody").innerHTML = unavailable(["well_poop_stats_events"], E, "語言統計");
  } else {
    $("langsCap").textContent = "語言欄喺 2026-12-14 約 00:17 HKT 先開始記（當時只喺 beta）；正式版約 00:52 HKT 都開始記。下面係呢次讀到嘅數。某種語言如果一單都冇，顯示「未有記錄」，唔係 0。";
    const rows = c.langs || [];
    const withLang = (c.langMeta && c.langMeta.withLang) || 0;
    const total = rows.find((r) => r.label === "總體");
    let lead = "";
    if (total && !total.empty) {
      const parts = [];
      for (const lab of ["粵", "Eng", "日"]) {
        const r = rows.find((x) => x.label === lab);
        if (!r || r.empty) parts.push(lab + "未有記錄");
        else parts.push(lab + " " + fmtInt(r.events) + " 單／" + fmtInt(r.devices) + " 個裝置");
      }
      lead = '<div class="callout info"><span class="lead">有語言嘅事件</span><br>' + fmtInt(total.events) + " 單事件入面，" + fmtInt(withLang) + " 單有語言（" + esc(parts.join("；")) + "）。其餘見「未記錄語言」。同一部機如果轉過語言，可以同時計入多過一種語言，所以粵、日、Eng 嘅裝置數加埋，未必等於總體。數據冇記低事件係 beta 定正式版嚟，所以分唔開。之前冇語言嘅紀錄拆唔返。</div>";
    }
    let h = lead;
    h += '<div class="table-wrap"><table style="min-width:640px"><thead><tr><th>範圍</th><th class="n">事件</th><th class="n">裝置</th><th class="n">session_start</th><th class="n">開局</th><th class="n">完成</th><th class="n">真分享</th><th class="n">有開局嘅裝置</th></tr></thead><tbody>';
    for (const r of rows) {
      const cls = r.label === "總體" ? ' class="hard"' : "";
      if (r.empty) {
        h += "<tr" + cls + "><td>" + esc(r.label) + '</td><td class="n" colspan="7">未有記錄</td></tr>';
      } else {
        h += "<tr" + cls + "><td>" + esc(r.label) + '</td><td class="n">' + fmtInt(r.events) + '</td><td class="n">' + fmtInt(r.devices) + '</td><td class="n">' + fmtInt(r.session_start) + '</td><td class="n">' + fmtInt(r.starts) + '</td><td class="n">' + fmtInt(r.completes) + '</td><td class="n">' + fmtInt(r.share_clicks) + '</td><td class="n">' + fmtInt(r.devices_started) + "</td></tr>";
      }
    }
    h += "</tbody></table></div>";
    const bullets = [];
    for (const lab of ["粵", "日", "Eng"]) {
      const r = rows.find((x) => x.label === lab);
      if (!r || r.empty) bullets.push(lab + "：未有記錄");
      else bullets.push(lab + "：" + fmtInt(r.events) + " 單，來自 " + fmtInt(r.devices) + " 個裝置；其中 " + fmtInt(r.devices_started) + " 個喺保留期內有開局，" + fmtInt(r.devices_only_open) + " 個只打開冇開局。");
    }
    const none = rows.find((x) => x.label === "未記錄語言");
    if (none && !none.empty) bullets.push("未記錄語言：" + fmtInt(none.events) + " 單／" + fmtInt(none.devices) + " 個裝置（多數係語言欄開始記之前嘅事件）。");
    if (c.langMeta && c.langMeta.earliestLang) {
      const ep = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Hong_Kong", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(new Date(c.langMeta.earliestLang)).map((x) => [x.type, x.value]));
      bullets.push("有語言嘅事件最早大約 " + ep.month + "/" + ep.day + " " + ep.hour + ":" + ep.minute + ":" + ep.second + " HKT。");
    }
    h += "<ul>" + bullets.map((b) => "<li>" + esc(b) + "</li>").join("") + "</ul>";
    $("langsBody").innerHTML = h;
  }

  // posts
  if (!evOK) {
    $("postsCap").textContent = "";
    $("postsBody").innerHTML = unavailable(["well_poop_stats_events"], E, "post 後人流比較");
  } else if (!c.posts) {
    $("postsCap").textContent = "";
    $("postsBody").innerHTML = '<p class="muted">事件冇 created_at，做唔到時段比較。</p>';
  } else {
    const p = c.posts;
    $("postsCap").textContent = "比較用呢次讀到嘅 raw events（最新事件 " + p.latest_hms + " HKT）。全部香港時間。裝置 = distinct device_key。數據冇 referrer，分唔到訪客係咪由 post 入嚟，亦唔會話佢哋係由 post 嚟。";
    const t0 = p.today, y0 = p.ydaySame;
    let verdict;
    if (t0.active > y0.active * 1.15) verdict = "今日至今活躍裝置多過尋日同一時間，但數據冇 referrer，唔可以當係 post 帶嚟。";
    else if (t0.active < y0.active * 0.85) verdict = "仲未見到日文／英文 post 帶嚟明顯多人：今日至今活躍裝置少過尋日同一時間。";
    else verdict = "今日至今同尋日同一時間嘅活躍裝置差唔多，睇唔到明顯多咗人；而且數據冇 referrer，分唔到係咪由 post 入嚟。";
    let h = '<div class="callout">未公開確認到 post 確實發出時間，所以用「今日至今 vs 尋日同一時段」，同埋 12/13 19:36／22:50／23:06 呢幾個之前用過嘅錨點，對比前一日同一時間。</div>';
    h += '<div class="callout info"><span class="lead">簡短答案：</span>' + esc(verdict) + " 今日 00:00 至 " + esc(p.latest_hm) + " 有 " + fmtInt(t0.active) + " 個裝置（" + fmtInt(t0.played) + " 個有開局，" + fmtInt(t0.neu) + " 個新裝置）；尋日同一時間有 " + fmtInt(y0.active) + " 個裝置（" + fmtInt(y0.played) + " 個有開局，" + fmtInt(y0.neu) + " 個新裝置）。</div>";
    h += '<div class="table-wrap"><table style="min-width:640px"><thead><tr><th style="white-space:nowrap">時段</th><th class="n">活躍裝置</th><th class="n">其中有開局</th><th class="n">其中只打開冇開局</th><th class="n">session_start</th><th class="n">新裝置</th><th class="n">新裝置有開局</th><th class="n">開局</th></tr></thead><tbody>';
    for (const r of p.rows) {
      h += "<tr" + (r.hard ? ' class="hard"' : "") + '><td style="white-space:nowrap">' + esc(r.label) + '</td><td class="n">' + fmtInt(r.active) + '</td><td class="n">' + fmtInt(r.played) + '</td><td class="n">' + fmtInt(r.only_open) + '</td><td class="n">' + fmtInt(r.ss) + '</td><td class="n">' + fmtInt(r.neu) + '</td><td class="n">' + fmtInt(r.neu_played) + '</td><td class="n">' + fmtInt(r.starts) + "</td></tr>";
    }
    h += "</tbody></table></div>";
    if (p.hourRows && p.hourRows.length) {
      h += '<h3 class="small" style="margin-top:14px">每小時活躍裝置</h3>';
      h += '<p class="small muted">由尋日 17:00 計到最新事件；唔造數。</p>';
      const maxA = Math.max(1, ...p.hourRows.map((r) => r.active));
      h += barsHtml(p.hourRows.map((r) => ({ label: r.label, value: r.active, display: fmtInt(r.active), meta: fmtInt(r.starts) + " 開局" })), maxA, -1);
    }
    h += '<ul class="small"><li>活躍裝置＝時段內有任何事件嘅 distinct device_key。</li><li>新裝置＝第一次出現（保留期內 earliest created_at）落喺呢個時段嘅裝置。</li><li>有開局＝喺成個 raw events 保留期內曾經有 round_start（唔限呢個時段）。</li><li>生成分享連結唔當真分享；真分享只計 share_click。</li></ul>';
    $("postsBody").innerHTML = h;
  }

  // today
  const t = c.today_m, y = c.yesterday_m;
  if (!evOK) {
    $("todayCap").textContent = "";
    $("todayBody").innerHTML = unavailable(["well_poop_stats_events"], E, "今日數字");
  } else {
    let cap = "今日（" + c.today + "）由 raw events 即時計。";
    if (y) cap += y.source === "daily_summary" ? "尋日（" + c.yesterday + "）用每日摘要" + (y.share_clicks !== null ? "，真分享由 raw events 補" : "") + "。" : y.source === "raw_events_daily_unavailable" ? "尋日（" + c.yesterday + "）嘅每日摘要讀唔到（well_poop_stats_daily：" + E["well_poop_stats_daily"] + "），改用 raw events。" : "尋日（" + c.yesterday + "）每日摘要未有，所以尋日都用 raw events。";
    else cap += ok("well_poop_stats_daily") ? "尋日（" + c.yesterday + "）冇數據。" : "尋日數字讀唔到：well_poop_stats_daily（" + E["well_poop_stats_daily"] + "）。";
    if (t.event_count === 0) cap += "今日暫時未有事件。";
    $("todayCap").textContent = cap;
    const yv = (k) => (y ? y[k] : null);
    let h = '<div class="grid kpis">';
    const kpi = (label, val, detail) => '<div class="kpi"><div class="l">' + label + '</div><div class="v">' + val + '</div><div class="d">' + detail + "</div></div>";
    h += kpi("今日裝置數", fmtInt(t.devices), "尋日 " + fmtInt(yv("devices")) + " · " + deltaCell(t.devices, yv("devices")));
    h += kpi("今日開局", fmtInt(t.starts), "尋日 " + fmtInt(yv("starts")) + " · " + deltaCell(t.starts, yv("starts")));
    h += kpi("今日完成", fmtInt(t.completes), "完成率 " + fmtPct(t.completion_rate));
    h += kpi("今日平均分", fmtInt(t.avg_score), "尋日 " + fmtInt(yv("avg_score")) + " · " + deltaCell(t.avg_score, yv("avg_score")));
    h += kpi("今日真分享", fmtInt(t.share_clicks), "share_click，唔係連結數");
    h += "</div>";
    h += '<p class="small muted">今日仲未完，絕對數會隨時間增加；同尋日全日比，唔好直接當升跌。</p>';
    h += '<div class="table-wrap"><table><thead><tr><th>指標</th><th class="n">今日</th><th class="n">尋日</th><th class="n">升跌</th></tr></thead><tbody>';
    const rows = [["裝置數", "devices", "int"], ["開局", "starts", "int"], ["完成", "completes", "int"], ["完成率", "completion_rate", "rate"], ["平均分", "avg_score", "int"], ["真分享", "share_clicks", "int"], ["過關率（≥1,350）", "pass_rate", "rate"], ["真分享率", "share_rate", "rate"]];
    for (const [lab, k, kind] of rows) {
      const f = kind === "rate" ? fmtPct : fmtInt;
      h += "<tr><td>" + lab + '</td><td class="n">' + f(t[k]) + '</td><td class="n">' + (y ? f(y[k]) : "—") + '</td><td class="n">' + deltaCell(t[k], yv(k), kind) + "</td></tr>";
    }
    h += "</tbody></table></div>";
    $("todayBody").innerHTML = h;
  }

  // trend
  if (!evOK) {
    $("trendCap").textContent = "";
    $("trendBody").innerHTML = unavailable(["well_poop_stats_events"], E, "趨勢");
  } else {
    const tr = (c.trend || []).slice(-4);
    $("trendCap").textContent = "近四日走勢：有 " + tr.length + " 日數據" + (tr.length ? "（" + tr[0].day + " 至 " + tr[tr.length - 1].day + "）" : "") + "；追蹤由有數據開始，未夠 14–30 日就有幾多日顯示幾多日，唔造數。今日用 raw events，已完結日子優先用每日摘要。";
    let h = "";
    if (!ok("well_poop_stats_daily")) h += '<div class="callout">每日摘要 well_poop_stats_daily 讀唔到（' + esc(E["well_poop_stats_daily"]) + "），已完結日子只顯示 raw events 仲保留到嘅日子。</div>";
    if (tr.length) {
      h += '<div class="legend"><span><i style="background:#2f6f5e"></i>裝置數</span><span><i style="background:#c8702a"></i>開局</span><span><i style="background:#3b6ea8"></i>完成</span></div>';
      h += lineChart(tr);
      h += '<div class="table-wrap"><table style="min-width:560px"><thead><tr><th>日子</th><th class="n">裝置</th><th class="n">開局</th><th class="n">完成</th><th class="n">平均分</th><th class="n">真分享</th><th>來源</th></tr></thead><tbody>';
      for (const d of tr) h += "<tr><td>" + esc(d.day) + (d.day === c.today ? "（進行中）" : "") + '</td><td class="n">' + fmtInt(d.devices) + '</td><td class="n">' + fmtInt(d.starts) + '</td><td class="n">' + fmtInt(d.completes) + '</td><td class="n">' + fmtInt(d.avg_score) + '</td><td class="n">' + fmtInt(d.share_clicks) + "</td><td>" + (d.source === "daily_summary" ? "每日摘要" + (d.share_clicks !== null ? " + raw 補分享" : "") : d.source === "raw_events_daily_unavailable" ? "raw events（每日摘要讀唔到）" : "raw events") + "</td></tr>";
      h += "</tbody></table></div>";
    }
    $("trendBody").innerHTML = h;
  }

  // stages (Ch1: 1–10, Ch2: 11–15, Ch3: 16–20)
  const hardest = evOK && c.hardest.length ? c.hardest[0] : null;
  const hardestCh = hardest ? hardest.chapter : null;
  if (!evOK) {
    $("hardestBody").innerHTML = unavailable(["well_poop_stats_events"], E, "每關數據");
    $("ch1Body").innerHTML = unavailable(["well_poop_stats_events"], E, "第一章每關明細");
    $("ch2Body").innerHTML = unavailable(["well_poop_stats_events"], E, "第二章每關明細");
    $("ch3Body").innerHTML = unavailable(["well_poop_stats_events"], E, "第三章每關明細");
  } else {
    if (hardest) {
      let h = '<div class="callout"><span class="lead">' + esc(stageLabel(hardest.chapter)) + "最難過</span><br>《" + esc(hardest.title) + "》過關率淨係 " + fmtPct(hardest.pass_rate) + "（" + fmtInt(hardest.pass_count) + " / " + fmtInt(hardest.completes) + " 完成局達 ≥1,350），平均分 " + fmtInt(hardest.avg_score) + "。開局 " + fmtInt(hardest.starts) + "，完成率 " + fmtPct(hardest.completion_rate) + "。</div>";
      if (c.hardest.length > 1) h += '<p class="small">其次：' + c.hardest.slice(1, 3).map((s) => esc(stageLabel(s.chapter)) + "《" + esc(s.title) + "》過關率 " + fmtPct(s.pass_rate)).join("；") + "</p>";
      const sorted = c.stages.filter((s) => s.pass_rate !== null).sort((a, b) => b.pass_rate - a.pass_rate);
      h += '<p class="small muted">按過關率由高到低排；橙色係最難嗰關。最少要有 5 局完成先計入最難排名。</p>';
      h += barsHtml(sorted.map((s) => ({ label: stageShort(s.chapter), value: s.pass_rate * 100, display: fmtPct(s.pass_rate), meta: fmtInt(s.completes) + " 完成" })), 100, sorted.findIndex((s) => s.chapter === hardestCh));
      $("hardestBody").innerHTML = h;
    } else {
      $("hardestBody").innerHTML = '<p class="muted">暫時未有足夠完成局數判斷邊關最難。</p>';
    }

    $("ch1Body").innerHTML = stageTable(c.stages.filter((s) => s.chapter >= 1 && s.chapter <= 10), hardestCh);

    const ch2 = c.stages.filter((s) => s.chapter >= 11 && s.chapter <= 15);
    const ch2Events = ch2.reduce((a, s) => a + s.starts + s.completes, 0);
    if (ch2Events === 0) {
      $("ch2Body").innerHTML = '<div class="callout"><span class="lead">第二章暫時未有新記錄</span><br>數據本身讀得到，唔係讀取失敗。遊戲記錄故事模式時，會將第二章第 1–5 關寫成 chapter 11–15；而家統計表入面呢五個編號一單事件都冇。故事模式開局共 ' + fmtInt(c.campaignStarts) + " 次，其中 " + fmtInt(c.campaignStartsCh1) + " 次喺第一章第 1–10 關；出現過嘅 chapter：" + esc(c.chaptersSeen.join("、") || "冇") + "。<br>之前正式資料庫嘅 chapter 限制只准 1–10，已喺 2026-12-13 01:53 HKT 放寬到 1–15。呢度嘅 0 代表暫時未有第二章事件記入，唔係讀取失敗。</div>" + stageTable(ch2, null);
    } else {
      $("ch2Body").innerHTML = stageTable(ch2, hardestCh);
    }

    const ch3 = c.stages.filter((s) => s.chapter >= 16 && s.chapter <= 20);
    const ch3Events = ch3.reduce((a, s) => a + s.starts + s.completes, 0);
    if (ch3Events === 0) {
      $("ch3Body").innerHTML = '<div class="callout"><span class="lead">第三章暫時未有記錄</span><br>數據本身讀得到，唔係讀取失敗。遊戲記錄故事模式時，會將第三章第 1–5 關寫成 chapter 16–20；目前統計表入面呢五個編號暫時未有事件（故事模式開局共 ' + fmtInt(c.campaignStarts) + " 次：第一章 " + fmtInt(c.campaignStartsCh1) + "、第二章 " + fmtInt(c.campaignStartsCh2) + "；出現過嘅 chapter：" + esc(c.chaptersSeen.join("、") || "冇") + "）。<br>💡 提提你：如果之前 Supabase 嘅 <code>well_poop_stats_events</code> 表只放寬咗 chapter 限制到 1–15，記得喺 Supabase SQL Editor 改為 <code>chapter &gt;= 1</code>（取消上限），第三章及將來第 4、5 章都會自動寫得入！</div>" + stageTable(ch3, null);
    } else {
      $("ch3Body").innerHTML = stageTable(ch3, hardestCh);
    }

    const chExtraSec = $("chExtra");
    const chExtra = c.stages.filter((s) => s.chapter > 20);
    if (chExtraSec) {
      if (chExtra.length > 0) {
        chExtraSec.style.display = "";
        $("chExtraBody").innerHTML = stageTable(chExtra, hardestCh);
      } else {
        chExtraSec.style.display = "none";
      }
    }
  }

  // modes
  if (!evOK) $("modesBody").innerHTML = unavailable(["well_poop_stats_events"], E, "模式分佈");
  else {
    const sorted = c.modes.slice().sort((a, b) => b.starts - a.starts);
    $("modesBody").innerHTML = '<p class="small muted">開局合共 ' + fmtInt(c.modeTotal) + " 次。</p>" + barsHtml(sorted.map((m) => ({ label: m.label, value: m.starts, display: fmtInt(m.starts), meta: fmtPct(m.share) })), sorted[0] ? sorted[0].starts : 0, 0);
  }

  // ranks
  if (!evOK) $("ranksBody").innerHTML = unavailable(["well_poop_stats_events"], E, "評級分佈");
  else {
    const maxR = Math.max(0, ...c.ranks.map((r) => r.count));
    const maxB = Math.max(0, ...c.scoreBuckets.map((b) => b.count));
    $("ranksBody").innerHTML = '<div class="grid two"><div><h3 class="small">評級</h3>' + barsHtml(c.ranks.map((r) => ({ label: r.rank, value: r.count, display: fmtInt(r.count), meta: fmtPct(r.share) })), maxR, -1) + '</div><div><h3 class="small">分數帶</h3>' + barsHtml(c.scoreBuckets.map((b) => ({ label: b.label, value: b.count, display: fmtInt(b.count) })), maxB, -1) + "</div></div>";
  }

  // share
  if (!evOK) $("shareBody").innerHTML = unavailable(["well_poop_stats_events"], E, "分享成效");
  else {
    let h = "<p>真分享 = stats 入面嘅 share_click。生成咗分享連結（well_poop_shares）唔等於真分享。</p>";
    h += '<div class="grid kpis">';
    h += '<div class="kpi"><div class="l">真分享率</div><div class="v">' + fmtPct(c.realShareRate, 2) + '</div><div class="d">share_click ÷ 完成局數</div></div>';
    h += '<div class="kpi"><div class="l">真分享（share_click）</div><div class="v">' + fmtInt(c.shareClicks) + '</div><div class="d">raw events 保留期合計</div></div>';
    h += '<div class="kpi"><div class="l">完成局數</div><div class="v">' + fmtInt(c.completesAll) + '</div><div class="d">raw events 保留期合計</div></div>';
    h += '<div class="kpi"><div class="l">生成連結數</div><div class="v">' + (ok("well_poop_shares") ? fmtInt(c.generatedLinks) : "讀唔到") + '</div><div class="d">' + (ok("well_poop_shares") ? "唔當分享" : "well_poop_shares：" + esc(E["well_poop_shares"])) + "</div></div>";
    h += "</div>";
    const days = Object.keys(c.shareByDay).sort();
    if (days.length) h += '<h3 class="small" style="margin-top:12px">每日真分享次數</h3>' + barsHtml(days.map((d) => ({ label: d, value: c.shareByDay[d], display: fmtInt(c.shareByDay[d]) })), Math.max(...days.map((d) => c.shareByDay[d])), -1);
    $("shareBody").innerHTML = h;
  }

  // poll
  if (!ok("well_poop_poll_votes")) $("pollBody").innerHTML = unavailable(["well_poop_poll_votes"], E, "問卷結果");
  else {
    const p = c.poll;
    let h = '<p class="cap">週期 ' + esc(p.week_id) + " → " + esc(p.week_end) + "（五至四）；今期合共 " + fmtInt(p.total) + " 票</p><p><b>" + esc(p.question) + "</b></p>";
    const sorted = p.options.slice().sort((a, b) => b.votes - a.votes);
    h += barsHtml(sorted.map((o) => ({ label: o.label, value: o.votes, display: fmtInt(o.votes) + " 票", meta: fmtPct(o.share) })), sorted[0] ? sorted[0].votes : 0, 0);
    $("pollBody").innerHTML = h;
  }

  // leaderboard
  if (!ok("well_poop_daily_leaderboard")) $("lbBody").innerHTML = unavailable(["well_poop_daily_leaderboard"], E, "排行榜");
  else if (!c.leaderboard.length) $("lbBody").innerHTML = '<p class="muted">排行榜暫時冇分數。</p>';
  else {
    let h = '<div class="table-wrap"><table style="min-width:520px"><thead><tr><th>日子</th><th class="n">頭位分數</th><th class="n">上榜分數數目</th><th>頭 10 名分數（由高到低）</th></tr></thead><tbody>';
    for (const d of c.leaderboard) h += "<tr><td>" + esc(d.day) + (d.day === c.today ? "（今日）" : d.day === c.yesterday ? "（尋日）" : "") + '</td><td class="n"><b>' + fmtInt(d.top_score) + '</b></td><td class="n">' + fmtInt(d.entries) + "</td><td>" + d.top10.map(fmtInt).join("、") + "</td></tr>";
    $("lbBody").innerHTML = h + "</tbody></table></div>";
  }
}

async function load() {
  if (loading) return;
  loading = true;
  const btn = $("refresh");
  btn.disabled = true;
  btn.textContent = "讀緊最新數據…";
  $("updatedNote").textContent = lastGoodAt ? "（刷新中，下面仲係上次數字）" : "";
  const res = { tables: {}, errors: {} };
  const data = {};
  await Promise.all(TABLES.map(async (t) => {
    try {
      const r = await fetchAll(t);
      res.tables[t.name] = { ok: true, rows: r.rows, total: r.total, pages: r.pages };
      data[t.name] = r.rows;
    } catch (e) {
      const msg = e && e.message ? e.message : String(e);
      res.tables[t.name] = { ok: false, error: msg };
      res.errors[t.name] = msg;
      data[t.name] = null;
    }
  }));
  const fetchedAt = new Date();
  if (!window.__wpLastGoodTables) window.__wpLastGoodTables = {};
  for (const t of TABLES) {
    if (res.tables[t.name].ok) {
      window.__wpLastGoodTables[t.name] = { rows: data[t.name], total: res.tables[t.name].total, pages: res.tables[t.name].pages };
    } else if (window.__wpLastGoodTables[t.name]) {
      data[t.name] = window.__wpLastGoodTables[t.name].rows;
    }
  }
  const c = compute(data, hktToday());
  render(res, c);
  const stamp = hktStamp(fetchedAt);
  const anyFail = Object.keys(res.errors).length > 0;
  const kept = TABLES.filter((t) => res.errors[t.name] && window.__wpLastGoodTables[t.name]).map((t) => t.name);
  $("updatedAt").textContent = stamp;
  if (anyFail && kept.length) $("updatedNote").textContent = "（部分表讀唔到；" + kept.join("、") + " 暫時沿用上次成功數字）";
  else if (anyFail) $("updatedNote").textContent = "（部分表讀唔到，見上面）";
  else $("updatedNote").textContent = "（即時讀取）";
  if (!anyFail || Object.values(res.tables).some((t) => t.ok)) lastGoodAt = stamp;
  window.__wpState = {
    updated: stamp,
    errors: res.errors,
    rows: Object.fromEntries(TABLES.map((t) => [t.name, res.tables[t.name].ok ? res.tables[t.name].rows.length : (window.__wpLastGoodTables[t.name] ? window.__wpLastGoodTables[t.name].rows.length : null)])),
    computed: {
      today_m: c.today_m,
      langs: c.langs,
      posts: c.posts ? { latest_hms: c.posts.latest_hms, today: c.posts.today, ydaySame: c.posts.ydaySame } : null,
      devicesWindow: c.devicesWindow,
      eventTypes: c.eventTypes,
      chaptersSeen: c.chaptersSeen,
    },
    keptPrevious: kept,
  };
  btn.disabled = false;
  btn.textContent = "刷新最新數據";
  loading = false;
}
$("refresh").addEventListener("click", load);
if (document.readyState === "loading") {
  window.addEventListener("DOMContentLoaded", load, { once: true });
} else {
  load();
}
