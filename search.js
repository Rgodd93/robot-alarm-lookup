"use strict";
(() => {
  const controllers = Object.freeze({fanuc:"FANUC", yaskawa:"Yaskawa"});
  const controllerId = id => id === "dx100" ? "yaskawa" : id;
  const normalize = s => s.normalize("NFKC").toLowerCase().replace(/[‐‑‒–—−]/g,"-").replace(/\s+/g," ").trim();
  const compact = s => s.replace(/[^a-z0-9]/g,"");
  const limit = 50000;
  function validate(payload) {
    if (!payload || payload.schema !== 1 || !Array.isArray(payload.rows) || !payload.rows.length || payload.rows.length > limit) {
      throw new Error("Choose a valid Robot Alarm Lookup data file.");
    }
    for (const row of payload.rows) {
      if (!Array.isArray(row) || row.length !== 9 || row.some(v=>typeof v !== "string" || v.length > 40000) ||
          !Object.hasOwn(controllers,controllerId(row[0])) || !row[1].trim() || !row[3].trim()) {
        throw new Error("The data file contains an invalid alarm row.");
      }
    }
    return payload.rows;
  }
  function index(rows) {
    return rows.map((original, i) => {
      // Generalize the model name in displayed Yaskawa prose without touching the source pack.
      const row = controllerId(original[0]) === "yaskawa"
        ? original.map((v,j)=>j===0 ? "yaskawa" : [3,4,6,7,8].includes(j) ? v.replace(/\bDX[\s-]*100\b/gi,"controller") : v)
        : original;
      const [controller, code, type, message, contents, sub, subContents, cause, remedy] = row;
      const c = normalize(code), s = normalize(sub), title = normalize(message);
      const name = normalize(controllers[controller]);
      const numeric = controller === "yaskawa" ? c.replace(/^0+(?=\d)/,"") : "";
      const rangeMatch = /^kalm-(\d+)-kalm-(\d+)$/.exec(c);
      const range = rangeMatch && rangeMatch.slice(1).map(Number);
      const all = [c,compact(c),numeric,s,compact(s),title,name,type,contents,subContents,cause,remedy].map(normalize).join(" ");
      return { row, i, controller, code, c, key: controller+"|"+code, condensed:compact(c), numeric, s, title, all, range };
    });
  }
  function search(entries, input, filter="all") {
    filter=controllerId(filter);
    const q = normalize(input).slice(0,150);
    if (!q) return [];
    const tokens = q.split(" ").filter(Boolean);
    const codeOnly = /^[a-z][a-z0-9-]*[ -]*\d{2,5}$/.test(q) || /^\d{1,5}$/.test(q);
    const qShort = compact(q);
    const numeric = /^\d{1,5}$/.test(q) ? q.replace(/^0+(?=\d)/,"") : null;
    const pair = /^(\d{1,4})\s+(-?\d+|[0-9*]+(?:_[0-9*]+)+)$/.exec(q);
    const qRange = /^kalm[- ]?(\d{3})$/.exec(q);
    const groups = new Map();
    for (const e of entries) {
      if (filter!=="all" && e.controller!==filter) continue;
      if (pair && (e.controller!=="yaskawa" || e.numeric!==pair[1].replace(/^0+(?=\d)/,"") || e.s!==pair[2])) continue;
      const exact = e.c===q || (codeOnly && e.condensed===qShort) || (numeric!==null && e.numeric===numeric);
      const inRange = qRange && e.range && +qRange[1]>=e.range[0] && +qRange[1]<=e.range[1];
      if (!exact && !inRange && !tokens.every(t=>e.all.includes(t))) continue;
      let score = exact ? 1000 : inRange ? 900 : e.c.startsWith(q) ? 230 : 0;
      if (e.title.includes(q)) score+=100;
      if (e.s && (tokens.length>1 && tokens.at(-1)===e.s)) score+=125;
      for (const t of tokens) {
        if (e.c===t || (e.numeric && e.numeric===t)) score+=100;
        else if (e.c.startsWith(t)) score+=25;
        if (e.title.includes(t)) score+=12;
        if (e.s===t) score+=8;
      }
      const hit={entry:e,score};
      const group=groups.get(e.key) || {key:e.key, score, items:[]};
      group.items.push(hit);
      group.score=Math.max(score,group.score);
      groups.set(e.key,group);
    }
    for (const g of groups.values()) g.items.sort((a,b)=>b.score-a.score || a.entry.i-b.entry.i);
    return [...groups.values()].sort((a,b)=>b.score-a.score || a.items[0].entry.i-b.items[0].entry.i);
  }
  globalThis.AlarmLookup = Object.freeze({controllers, validate, index, search});
})();
