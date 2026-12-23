"use strict";
(() => {
  const {controllers,validate,index,search}=AlarmLookup;
  const $=id=>document.getElementById(id);
  const file=$("file"), query=$("search"), results=$("results"), status=$("status"), notice=$("notice");
  const filters=[...document.querySelectorAll("[data-filter]")];
  const fmt=new Intl.NumberFormat();
  const narrow=matchMedia("(max-width: 600px)");
  const alarmPage=$("alarm-page");
  let alarmOpen=null, listScroll=0;
  const detailKey="robotAlarmDetail";
  if(history.state?.[detailKey]) history.replaceState(null,"");
  let active="all", entries=[], groups=[], shown=0, timer=0, installEvent=null;
  let saved=false, usingImport=false, publicRows=[], dbConnection=null;
  const pageSize=24;
  const make=(tag,text,cls)=>{
    const e=document.createElement(tag);
    if(text!==undefined)e.textContent=text;
    if(cls)e.className=cls;
    return e;
  };
  function inform(text,isError=false){
    notice.textContent=text;notice.classList.toggle("error",isError);
  }
  function db(){
    if (!dbConnection) dbConnection=new Promise((resolve,reject)=>{
      const req=indexedDB.open("robot-alarm-lookup:"+new URL("./",location.href).pathname,1);
      req.onupgradeneeded=()=>req.result.createObjectStore("data");
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>reject(req.error);
      req.onblocked=()=>reject(new Error("Storage is busy."));
    }).catch(error=>{dbConnection=null;throw error;});
    return dbConnection;
  }
  async function dataStore(mode,action){
    const d=await db();
    return new Promise((resolve,reject)=>{
      const tx=d.transaction("data",mode);
      const req=action(tx.objectStore("data"));
      tx.oncomplete=()=>resolve(req.result);
      tx.onerror=()=>reject(tx.error || req.error);
      tx.onabort=()=>reject(tx.error || new Error("The browser stopped the storage operation."));
    });
  }
  function refresh(){
    $("empty").hidden=entries.length>0;
    $("lookup").hidden=!entries.length;
    $("settings").hidden=!entries.length;
    $("remove").hidden=!usingImport;
    if (!entries.length) showSettings(false);
    $("clear").hidden=!query.value;
    results.replaceChildren();
    shown=0;
    const filteredCount=active==="all"?entries.length:entries.filter(e=>e.controller===active).length;
    groups=entries.length?search(entries, query.value, active):[];
    $("more").hidden=groups.length<=pageSize;
    if (!entries.length){status.textContent="";return;}
    if (!filteredCount && active!=="all"){
      status.textContent=controllers[active]+" data isn’t included in this file. Select All or import the updated alarm file in Device settings.";
      return;
    }
    if (!query.value.trim()){
      status.textContent=fmt.format(filteredCount)+" records loaded"+(active==="all"?"":" for "+controllers[active])+". Enter an alarm code or keyword to start.";
      return;
    }
    const count=groups.reduce((a,g)=>a+g.items.length,0);
    status.textContent=groups.length
      ? fmt.format(groups.length)+" "+(groups.length===1?"alarm":"alarms")+" · "+fmt.format(count)+" matching "+(count===1?"entry":"entries")
      : "No alarms found. Try a shorter code or select All.";
    renderPage();
  }
  function addField(dl,label,value,allowBlank=false,block=false){
    if(!value&&!allowBlank)return;
    const dt=make("dt",label), dd=make("dd",value||"Not specified",value?"":"blank");
    if(!block){dl.append(dt,dd);return;}
    const field=make("div",undefined,label==="Remedy"?"alarm-field alarm-remedy":"alarm-field");
    field.append(dt,dd);dl.append(field);
  }
  function renderItem(hit, manyTitles, mobile=false) {
    const [ctl,,type,msg,contents,sub,meaning,cause,remedy]=hit.entry.row;
    const div=make("div",undefined,"record");
    if (sub || manyTitles) div.append(make("h3", sub ? "Subcode "+sub+(manyTitles?" · "+msg:"") : msg));
    const dl=make("dl");
    if (ctl==="fanuc") addField(dl,"Type / severity",type,!mobile,mobile);
    addField(dl,"Contents",contents,false,mobile);
    addField(dl,"Subcode meaning",meaning,false,mobile);
    addField(dl,"Cause",cause,true,mobile);addField(dl,"Remedy",remedy,true,mobile);
    div.append(dl);
    return div;
  }
  function showAlarm(group, trigger, push=true){
    if(!narrow.matches || alarmOpen)return;
    if(push) history.pushState({[detailKey]:group.key},"");
    listScroll=window.scrollY;
    alarmOpen={key:group.key,trigger};
    const first=group.items[0].entry;
    $("alarm-brand").textContent=controllers[first.controller];
    $("alarm-brand").dataset.controller=first.controller;
    $("alarm-code").textContent=first.code;
    $("alarm-message").textContent=first.row[3];
    const parts=document.createDocumentFragment();
    const manyTitles=new Set(group.items.map(hit=>hit.entry.row[3])).size>1;
    for(const hit of group.items)parts.append(renderItem(hit,manyTitles,true));
    $("alarm-fields").replaceChildren(parts);
    $("alarm-count").textContent=group.items.length===1?"1 matching entry":fmt.format(group.items.length)+" matching entries";
    $("search-page").hidden=true;$("search-footer").hidden=true;alarmPage.hidden=false;
    $("alarm-code").focus({preventScroll:true});window.scrollTo(0,0);
  }
  function restoreList(){
    if(!alarmOpen)return;
    const {key,trigger}=alarmOpen;
    alarmOpen=null;
    alarmPage.hidden=true;$("search-page").hidden=false;$("search-footer").hidden=false;
    const target=trigger?.isConnected ? trigger : Array.from(results.querySelectorAll("summary")).find(el=>el.dataset.alarmKey===key);
    (target || query).focus({preventScroll:true});
    window.scrollTo(0,listScroll);
  }
  function closeAlarm(){
    if(!alarmOpen)return;
    if(history.state?.[detailKey]) history.back();
    else restoreList();
  }
  $("alarm-back").addEventListener("click",closeAlarm);
  window.addEventListener("popstate",event=>{
    const key=event.state?.[detailKey];
    if(!key||!narrow.matches){restoreList();return;}
    const group=groups.find(g=>g.key===key);
    if(group)showAlarm(group,null,false);
  });
  narrow.addEventListener("change",event=>{
    if(!event.matches && alarmOpen){restoreList();if(history.state?.[detailKey]) history.back();}
  });
  function card(group){
    const first=group.items[0].entry;
    const d=make("details"), sm=make("summary");
    const key=make("span",first.code,"code");
    const badge=make("small",controllers[first.controller],"controller-badge");
    badge.dataset.controller=first.controller;
    key.append(badge);
    const title=make("span",first.row[3],"alarm-title");
    title.append(make("small",group.items.length+" "+(group.items.length===1?"entry":"entries")+(first.s?" · Subcode "+first.row[5]:"")));
    sm.append(key,title);d.append(sm);
    sm.dataset.alarmKey=group.key;
    sm.addEventListener("click",event=>{
      if(narrow.matches){event.preventDefault();showAlarm(group,sm);}
    });
    d.addEventListener("toggle",()=>{
      if (!d.open||d.childElementCount>1)return;
      const unique=new Set(group.items.map(x=>x.entry.row[3])).size>1;
      const frag=document.createDocumentFragment();
      for (const hit of group.items) frag.append(renderItem(hit,unique));
      d.append(frag);
    });
    if (groups.length===1 && !narrow.matches) d.open=true;
    return d;
  }
  function renderPage(){
    const fragment=document.createDocumentFragment();
    for(const g of groups.slice(shown, shown+pageSize))fragment.append(card(g));
    shown+=fragment.childElementCount;
    results.append(fragment);
    $("more").hidden=shown>=groups.length;
  }
  function showSettings(open){
    $("settings").setAttribute("aria-expanded",String(open));
    $("device-panel").hidden=!open;
  }
  $("settings").addEventListener("click",()=>showSettings($("device-panel").hidden));
  for (const b of [$("replace"),$("empty-import")]) b.addEventListener("click",()=>file.click());
  file.addEventListener("change",async()=>{
    const f=file.files[0];file.value="";
    if(!f)return;
    $("replace").disabled=true;$("empty-import").disabled=true;
    try {
      if(f.size>25_000_000)throw new Error("Choose a data file smaller than 25 MB.");
      const payload=JSON.parse(await f.text());
      const rows=validate(payload);
      const incoming=index(rows);
      let persist=true;
      try {await dataStore("readwrite",s=>s.put(payload,"alarm-pack"));}catch{persist=false;}
      entries=incoming;saved=persist;usingImport=true;
      inform(persist?"Alarm data saved in this browser.":"Data is loaded for this session only. This browser didn’t allow saving it.");
      showSettings(false);refresh();query.focus();
    } catch(error) {
      inform(error instanceof SyntaxError?"This isn’t valid JSON. Choose the separate robot-alarms-data.json file.":error.message,true);
    } finally {$("replace").disabled=false;$("empty-import").disabled=false;}
  });
  $("remove").addEventListener("click",async()=>{
    if(!confirm("Remove your imported file from this browser? The shared list will still be available if it has loaded."))return;
    try {
      if(saved)await dataStore("readwrite",s=>s.delete("alarm-pack"));
      saved=false;usingImport=false;entries=publicRows;query.value="";
      showSettings(false);refresh();inform("Imported file removed.");
      (entries.length ? query : $("empty-import")).focus();
    }catch{inform("Couldn’t remove the stored data. Try again or clear this site’s browser data.",true);}
  });
  query.addEventListener("input",()=>{
    $("clear").hidden=!query.value;clearTimeout(timer);timer=setTimeout(refresh,65);
  });
  query.addEventListener("keydown",e=>{if(e.key==="Enter"){clearTimeout(timer);refresh();}});
  $("clear").addEventListener("click",()=>{query.value="";clearTimeout(timer);refresh();query.focus();});
  $("more").addEventListener("click",renderPage);
  for(const b of filters) b.addEventListener("click",()=>{
    active=b.dataset.filter;
    for(const c of filters)c.setAttribute("aria-pressed",String(c===b));
    clearTimeout(timer);refresh();
  });
  document.addEventListener("keydown",e=>{
    if(alarmOpen){if(e.key==="Escape"){e.preventDefault();closeAlarm();}return;}
    if(e.key==="/"&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!["INPUT","TEXTAREA","SELECT"].includes(document.activeElement.tagName)){e.preventDefault();query.focus();}
  });
  window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installEvent=e;$("install").hidden=false;});
  $("install").addEventListener("click",async()=>{
    if(!installEvent)return;
    const e=installEvent;installEvent=null;$("install").hidden=true;
    try{await e.prompt();}catch{inform("Use your browser menu to install the app.");}
  });
  window.addEventListener("appinstalled",()=>{$("install").hidden=true;});
  if("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js?v=7", {updateViaCache:"none"}).catch(()=>{});
  async function readPack(key){
    try {
      const p=await dataStore("readonly",s=>s.get(key));
      return p ? index(validate(p)) : [];
    }catch{return [];}
  }
  (async()=>{
    const [custom,cached] = await Promise.all([readPack("alarm-pack"),readPack("public-pack")]);
    if (custom.length){entries=custom;usingImport=true;saved=true;}
    publicRows=cached;
    if (!usingImport) entries=publicRows;
    if (cached.length) $("download-data").hidden=false;
    if (entries.length) refresh();
    try {
      const response=await fetch("./alarm-data.json",{cache:"no-cache",signal:AbortSignal.timeout(15000)});
      if (!response.ok) throw new Error("Shared file unavailable.");
      const p=await response.json();
      publicRows=index(validate(p));
      $("download-data").hidden=false;
      if (!usingImport){entries=publicRows;refresh();}
      try {await dataStore("readwrite",s=>s.put(p,"public-pack"));}
      catch {if (!usingImport&&!cached.length) inform("The list is ready to search, but this browser couldn’t save it for offline use.");}
    }catch{if (!entries.length) refresh();}
  })();
})();
