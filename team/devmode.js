/* CDP Prototype Lab · Dev mode
   Every screen as a 375 wide frame on one canvas. Hover to inspect, click to select,
   hover another layer to measure. Inspect + Interactions panels copy straight into an IDE.
   Open: "Dev mode" button in the rail, Shift+D, or add #dev to the URL. */
(()=>{
if(window.__dvLoaded)return;window.__dvLoaded=1;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const FW=375,FH=812;
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=v=>{v=Math.round(v*10)/10;return (Object.is(v,-0)?0:v)+''};
const pxv=s=>parseFloat(s)||0;
const vis=el=>!!(el&&el.getClientRects().length);

/* ================= styles ================= */
const CSS=`
#dv-root{position:fixed;inset:0;z-index:2147483000;display:none;grid-template-columns:232px minmax(0,1fr) 340px;grid-template-rows:48px minmax(0,1fr);background:#0F0F10;color:#E8E8E8;font:12px/1.4 Inter,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased;color-scheme:dark}
#dv-root.open{display:grid}
#dv-root>:not(.dv-vp) *,.dv-flab,.dv-flab *{box-sizing:border-box}
#dv-root>:not(.dv-vp) :is(button,select),.dv-flab button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
#dv-root>:not(.dv-vp) svg{display:inline-block}
.dv-top{grid-column:1/-1;display:flex;align-items:center;gap:10px;padding:0 12px;background:#18181A;border-bottom:1px solid #2A2A2D}
.dv-brand{display:flex;align-items:center;gap:8px;font-weight:700;font-size:13px;white-space:nowrap}
.dv-brand i{width:22px;height:22px;border-radius:6px;display:grid;place-items:center;background:#14AE5C;color:#06210F;font-style:normal;font-size:11px;font-weight:800;font-family:ui-monospace,Menlo,monospace}
.dv-seg{display:flex;gap:2px;padding:2px;border-radius:8px;background:#0F0F10;border:1px solid #2A2A2D}
.dv-seg button{height:26px;padding:0 10px;border-radius:6px;color:#A3A3A8!important;white-space:nowrap}
.dv-seg button:hover{color:#fff!important}
.dv-seg button[aria-pressed="true"]{background:#2C2C30!important;color:#fff!important}
.dv-sp{flex:1}
.dv-sel{height:30px;padding:0 8px;border-radius:8px;background:#0F0F10!important;border:1px solid #2A2A2D!important;max-width:220px}
.dv-ic{height:30px;min-width:30px;padding:0 8px;border-radius:8px;display:grid;place-items:center;color:#C9C9CE!important;border:1px solid transparent!important}
.dv-ic:hover{background:#242427!important}
.dv-tg{display:flex;align-items:center;gap:6px;height:30px;padding:0 10px;border-radius:8px;color:#A3A3A8!important}
.dv-tg:hover{background:#242427!important}
.dv-tg b{width:26px;height:16px;border-radius:9px;background:#3A3A3F;position:relative;transition:background .2s}
.dv-tg b::after{content:"";position:absolute;left:2px;top:2px;width:12px;height:12px;border-radius:50%;background:#fff;transition:transform .2s}
.dv-tg[aria-pressed="true"]{color:#fff!important}
.dv-tg[aria-pressed="true"] b{background:#14AE5C}
.dv-tg[aria-pressed="true"] b::after{transform:translateX(10px)}
.dv-zoom{min-width:52px;text-align:center;font-variant-numeric:tabular-nums}
.dv-close{height:30px;padding:0 12px;border-radius:8px;background:#fff!important;color:#111!important;font-weight:650}
.dv-left{background:#18181A;border-right:1px solid #2A2A2D;overflow-y:auto;padding:10px 8px 20px}
.dv-left h5,.dv-pan h5{margin:6px 8px 6px;font-size:11px;font-weight:600;color:#8A8A90;letter-spacing:.02em}
.dv-fl{display:flex;flex-direction:column;gap:1px}
.dv-fl button{display:flex;align-items:center;gap:8px;width:100%;padding:6px 8px;border-radius:6px;text-align:left;color:#C9C9CE!important}
.dv-fl button:hover{background:#242427!important}
.dv-fl button.cur{background:#0D99FF22!important;color:#fff!important}
.dv-fl button span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dv-fl button em{font-style:normal;color:#6E6E74;font-size:10.5px}
.dv-fl .dv-rh{padding:10px 8px 4px;font-size:10.5px;font-weight:700;color:#6E6E74;text-transform:uppercase;letter-spacing:.06em}
.dv-vp{position:relative;overflow:hidden;background:#0F0F10;background-image:radial-gradient(#232326 1px,transparent 1px);background-size:20px 20px;cursor:default;touch-action:none}
.dv-vp.pan,.dv-vp.space{cursor:grab}.dv-vp.pan{cursor:grabbing}
.dv-world{position:absolute;left:0;top:0;transform-origin:0 0;display:flex;flex-direction:column;gap:calc(110px * var(--dv-inv,1));padding:0;--dv-inv:1}
.dv-rowsec h3{margin:0 0 calc(18px*var(--dv-inv));font:600 calc(15px*var(--dv-inv))/1.2 Inter,sans-serif;color:#C9C9CE;white-space:nowrap}
.dv-rowf{display:flex;gap:80px;align-items:flex-start}
.dv-frame{flex:none;width:${FW}px}
.dv-flab{display:flex;align-items:center;gap:calc(8px*var(--dv-inv));height:calc(24px*var(--dv-inv));margin-bottom:calc(6px*var(--dv-inv));font-size:calc(11.5px*var(--dv-inv));color:#9A9AA0;white-space:nowrap}
.dv-flab span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;cursor:pointer}
.dv-flab span:hover{color:#fff}
.dv-flab.cur span{color:#0D99FF}
.dv-flab button{display:none;flex:none;padding:0 calc(6px*var(--dv-inv));height:calc(20px*var(--dv-inv));border-radius:calc(5px*var(--dv-inv));color:#8A8A90!important;font-size:calc(11px*var(--dv-inv))!important;white-space:nowrap}
.dv-frame:hover .dv-flab button{display:block}
.dv-flab button:hover{background:#242427!important;color:#fff!important}
.dv-fbox{position:relative;width:${FW}px;font:14px/1.45 Inter,system-ui,-apple-system,"Segoe UI",sans-serif;color:#F4F2EE;text-align:left;box-shadow:0 0 0 1px #2A2A2D}
.dv-fbox>.device{width:auto!important;height:auto!important;padding:0!important;border-radius:0!important;background:none!important;box-shadow:none!important}
.dv-fbox>.device::before,.dv-fbox>.device::after{display:none!important}
.dv-fbox .screen{width:${FW}px!important;height:${FH}px!important;border-radius:0!important}
.dv-fbox .island{display:none!important}
.dv-ph{width:${FW}px;height:${FH}px;display:grid;place-items:center;background:#161618;color:#6E6E74;font-size:13px}
#dv-root.full .dv-fbox .screen:not(.discuss){height:auto!important;min-height:${FH}px}
#dv-root.full .dv-fbox .screen:not(.discuss)>.pg,#dv-root.full .dv-fbox .screen:not(.discuss)>.wfpg{position:relative!important;inset:auto!important;height:auto!important;overflow:visible!important}
.dv-ov{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:5}
.dv-ob{position:absolute}
.dv-hov{box-shadow:0 0 0 1px #0D99FF}
.dv-selb{box-shadow:0 0 0 1.5px #0D99FF}
.dv-kid{outline:1px dashed #0D99FF88}
.dv-pad{background:#14AE5C30}
.dv-mar{background:#FF8A0030}
.dv-gap{background:repeating-linear-gradient(45deg,#9747FF40 0 3px,transparent 3px 6px)}
.dv-tag{position:absolute;padding:1px 5px;border-radius:3px;font:600 10.5px/15px Inter,sans-serif;white-space:nowrap;transform:translate(-50%,-50%);color:#fff}
.dv-tag.b{background:#0D99FF}.dv-tag.r{background:#F24822}.dv-tag.g{background:#14AE5C}.dv-tag.o{background:#FF8A00;color:#2A1500}.dv-tag.p{background:#9747FF}
.dv-tag.tl{transform:translate(0,-100%)}.dv-tag.bc{transform:translate(-50%,0)}
.dv-ln{position:absolute;background:#F24822}
.dv-ln.h{height:1px}.dv-ln.v{width:1px}
.dv-ln.h::before,.dv-ln.h::after{content:"";position:absolute;top:-3px;width:1px;height:7px;background:#F24822}.dv-ln.h::before{left:0}.dv-ln.h::after{right:0}
.dv-ln.v::before,.dv-ln.v::after{content:"";position:absolute;left:-3px;height:1px;width:7px;background:#F24822}.dv-ln.v::before{top:0}.dv-ln.v::after{bottom:0}
.dv-gd{position:absolute;border:0 dashed #F2482299}
.dv-hint{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);z-index:6;padding:7px 12px;border-radius:8px;background:#18181AEE;border:1px solid #2A2A2D;color:#8A8A90;font-size:11px;white-space:nowrap;pointer-events:none}
.dv-hint b{color:#C9C9CE;font-weight:600}
.dv-prog{position:absolute;left:50%;top:14px;transform:translateX(-50%);z-index:7;display:none;align-items:center;gap:10px;padding:8px 14px;border-radius:8px;background:#18181A;border:1px solid #2A2A2D;font-size:12px}
.dv-prog.on{display:flex}.dv-prog i{width:120px;height:4px;border-radius:2px;background:#2A2A2D;overflow:hidden}.dv-prog i u{display:block;height:100%;width:0;background:#14AE5C;transition:width .2s}
.dv-pan{background:#18181A;border-left:1px solid #2A2A2D;overflow-y:auto;display:flex;flex-direction:column}
.dv-ph2{padding:14px 14px 0}
.dv-nm{font-size:14px;font-weight:700;color:#fff;word-break:break-all;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.dv-sub{margin-top:3px;color:#8A8A90;font-size:11.5px}
.dv-bc{display:flex;flex-wrap:wrap;gap:2px 0;margin-top:8px;font-size:11px;font-family:ui-monospace,Menlo,monospace}
.dv-bc button{padding:1px 4px;border-radius:4px;color:#8A8A90!important}
.dv-bc button:hover{background:#242427!important;color:#fff!important}
.dv-bc span{color:#4A4A4F;padding:1px 0}
.dv-tabs{display:flex;gap:2px;margin:12px 14px 0;padding:2px;border-radius:8px;background:#0F0F10;border:1px solid #2A2A2D;position:sticky;top:0;z-index:2}
.dv-tabs button{flex:1;height:28px;border-radius:6px;color:#A3A3A8!important;font-weight:600}
.dv-tabs button[aria-selected="true"]{background:#2C2C30!important;color:#fff!important}
.dv-body{padding:4px 0 30px}
.dv-sec{padding:12px 14px;border-bottom:1px solid #242427}
.dv-sec h4{display:flex;align-items:center;gap:8px;margin:0 0 8px;font-size:11.5px;font-weight:700;color:#fff}
.dv-sec h4 small{margin-left:auto;font-weight:500;color:#6E6E74;font-size:10.5px}
.dv-grid{display:grid;grid-template-columns:1fr 1fr;gap:4px}
.dv-row{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;min-height:26px;padding:4px 8px;border-radius:6px;background:#202023!important;text-align:left}
.dv-row:hover{background:#2A2A2E!important}
.dv-row span{color:#8A8A90;flex:none}
.dv-row b{font-weight:500;color:#E8E8E8;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;text-align:right;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:flex;align-items:center;gap:6px}
.dv-row.wide{grid-column:1/-1}
.dv-row.wrap b{white-space:normal;word-break:break-word;text-align:left}
.dv-sw{flex:none;width:14px;height:14px;border-radius:4px;background:linear-gradient(var(--c),var(--c)),repeating-conic-gradient(#555 0 25%,#999 0 50%) 0 0/8px 8px;box-shadow:inset 0 0 0 1px #ffffff26}
.dv-bm{position:relative;margin-top:2px;padding:20px 26px;border-radius:6px;border:1px dashed #FF8A0080;background:#FF8A0012;font-family:ui-monospace,Menlo,monospace;font-size:10.5px;text-align:center}
.dv-bm .in{position:relative;padding:20px 26px;border:1px solid #6E6E74;border-radius:4px;background:#14AE5C14}
.dv-bm .ct{padding:8px 4px;border:1px dashed #0D99FF88;background:#0D99FF14;color:#fff}
.dv-bm em{position:absolute;font-style:normal;color:#C9C9CE}
.dv-bm .lb{position:absolute;left:6px;top:3px;color:#6E6E74;font-size:9.5px;font-family:Inter,sans-serif}
.dv-bm em.t{top:3px;left:50%;transform:translateX(-50%)}.dv-bm em.b{bottom:3px;left:50%;transform:translateX(-50%)}.dv-bm em.l{left:6px;top:50%;transform:translateY(-50%)}.dv-bm em.r{right:6px;top:50%;transform:translateY(-50%)}
.dv-ty{margin-bottom:8px;padding:10px;border-radius:6px;background:#202023;color:#fff;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.dv-code{position:relative;margin-top:2px;border-radius:8px;background:#0F0F10;border:1px solid #2A2A2D}
.dv-code pre{margin:0;padding:12px;max-height:360px;overflow:auto;font:11px/1.55 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;color:#D4D4D8;white-space:pre;tab-size:2}
.dv-code .c{color:#6E6E74}.dv-code .k{color:#7CC4FF}.dv-code .s{color:#F5C2E7}.dv-code .n{color:#FAB387}
.dv-cp{position:absolute;right:6px;top:6px;height:24px;padding:0 9px;border-radius:6px;background:#2C2C30!important;color:#fff!important;font-size:11px!important;font-weight:600}
.dv-cp:hover{background:#3A3A3F!important}
.dv-lang{margin-left:auto;height:24px;padding:0 6px;border-radius:6px;background:#0F0F10!important;border:1px solid #2A2A2D!important;font-size:11px!important;font-weight:500}
.dv-note{color:#8A8A90;font-size:11.5px;line-height:1.5}
.dv-note b{color:#C9C9CE;font-weight:600}
.dv-pill{display:inline-flex;align-items:center;height:18px;padding:0 6px;border-radius:4px;background:#2C2C30;color:#C9C9CE;font-size:10.5px;font-weight:600;margin:0 4px 4px 0}
.dv-pill.g{background:#14AE5C26;color:#5BE08F}.dv-pill.b{background:#0D99FF26;color:#6CC2FF}.dv-pill.o{background:#FF8A0026;color:#FFB766}.dv-pill.r{background:#F2482226;color:#FF8B6E}
.dv-tr{display:grid;grid-template-columns:52px 1fr;gap:10px;align-items:center;padding:8px;border-radius:6px;background:#202023;margin-bottom:4px;cursor:pointer}
.dv-tr:hover{background:#2A2A2E}
.dv-tr svg{width:52px;height:36px;overflow:visible}
.dv-tr b{display:block;color:#fff;font-weight:600;font-family:ui-monospace,Menlo,monospace;font-size:11px}
.dv-tr small{display:block;color:#8A8A90;font-family:ui-monospace,Menlo,monospace;font-size:10.5px;margin-top:2px;word-break:break-all}
.dv-st{margin-bottom:6px;border-radius:6px;background:#202023;overflow:hidden}
.dv-st header{display:flex;flex-wrap:wrap;align-items:center;gap:0;padding:7px 8px 3px}
.dv-st pre{margin:0;padding:4px 8px 8px;font:10.5px/1.5 ui-monospace,Menlo,monospace;color:#C9C9CE;white-space:pre-wrap;word-break:break-all}
.dv-st pre i{color:#6E6E74;font-style:normal}
.dv-empty{padding:40px 20px;text-align:center;color:#6E6E74;line-height:1.6}
.dv-empty b{display:block;color:#C9C9CE;font-size:13px;margin-bottom:4px}
.dv-pal{display:flex;flex-direction:column;gap:3px}
.dv-toast{position:fixed;left:50%;bottom:28px;transform:translate(-50%,10px);opacity:0;z-index:2147483001;padding:8px 14px;border-radius:8px;background:#fff;color:#111;font:600 12px Inter,sans-serif;transition:.2s;pointer-events:none}
.dv-toast.on{opacity:1;transform:translate(-50%,0)}
.dv-entry{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:40px;margin-top:14px;border-radius:12px;border:1px solid #2A2A2E;color:#E8E8E8;font:600 13px Inter,sans-serif;background:#141416;cursor:pointer}
.dv-entry:hover{border-color:#14AE5C;color:#fff}
.dv-entry i{font-style:normal;font-family:ui-monospace,Menlo,monospace;font-size:12px;color:#14AE5C;font-weight:700}
.dv-entry kbd{margin-left:auto;margin-right:-2px;font:500 10.5px ui-monospace,Menlo,monospace;color:#6E6E74}
`;
const st=document.createElement('style');st.id='dv-css';st.textContent=CSS;document.head.appendChild(st);

/* ================= prototype state driving ================= */
const scr=()=>$('#scaler .screen');
const pressed=b=>b&&b.getAttribute('aria-pressed')==='true';
function getState(){
  const tb=$$('#titles button');
  return {c:$('#cases [aria-pressed="true"]')?.dataset.c||'movie',
    t:Math.max(0,tb.findIndex(pressed)),
    o:$('#opts .opt[aria-pressed="true"]')?.dataset.o||'1',
    sub:$('#subSeg [data-sub][aria-pressed="true"]')?.dataset.sub??'',
    ls:$('#lstate [aria-pressed="true"]')?.dataset.ls||'live'};
}
async function clickIf(b,ms){if(b&&!pressed(b)){b.click();await sleep(ms)}}
async function applyState(s){
  await closeDiscuss();
  await clickIf($(`#cases [data-c="${s.c}"]`),160);
  await clickIf($$('#titles button')[s.t],180);
  if(s.c==='live'&&s.ls)await clickIf($(`#lstate [data-ls="${s.ls}"]`),140);
  await clickIf($(`#opts .opt[data-o="${s.o}"]`),180);
  await clickIf($(`#subSeg [data-sub="${s.sub||''}"]`),150);
}
function viewBtn(v){const s=scr();if(!s)return null;
  const c=$$(`[data-view="${v}"]`,s).filter(vis);if(c.length)return c[0];
  if(v==='discuss')return $('.pill.fab .fabb',s)||$('.pill button:last-child',s);
  return $('.rback',s)||$('.mback',s);}
async function openDiscuss(){const s=scr();if(!s||s.classList.contains('discuss'))return;viewBtn('discuss')?.click();await sleep(800)}
async function closeDiscuss(){const s=scr();if(!s||!s.classList.contains('discuss'))return;viewBtn('watch')?.click();await sleep(500)}
function discussTabs(){const r=$('#scaler .screen .room');if(!r)return[];
  for(const q of ['.rnav button','.tb3 button','.rpills button']){const l=$$(q,r).filter(vis);if(l.length)return l}return[]}
function pageTabs(){return $$('#scaler .screen .tabs button,#scaler .screen .wtabs button').filter(vis)}
const lbl=b=>(b?.querySelector('b')?.textContent||b?.textContent||'').replace(/\s+/g,' ').trim();
function resetScroll(){const s=scr();s&&$$('.pg,.wfpg',s).forEach(p=>p.scrollTop=0)}

const CASES=[['movie','Movie'],['tv','TV show'],['live','Live']];
let CAT=null; // {movie:[titles],...}
async function scanTitles(){
  if(CAT)return CAT;const keep=getState();CAT={};
  for(const [c] of CASES){const b=$(`#cases [data-c="${c}"]`);if(!b)continue;if(!pressed(b)){b.click();await sleep(160)}CAT[c]=$$('#titles button').map(lbl)}
  await applyState(keep);return CAT;
}

/* ================= snapshot ================= */
function snapshot(){
  const src=scr();if(!src)return null;
  const cl=src.cloneNode(true),so=src.querySelectorAll('*'),cs=cl.querySelectorAll('*');
  const scrolls=[];so.forEach((e,i)=>{if(e.scrollTop||e.scrollLeft)scrolls.push([cs[i],e.scrollTop,e.scrollLeft])});
  so.forEach((e,i)=>{if((e.tagName==='INPUT'||e.tagName==='TEXTAREA')&&e.value)cs[i].value=e.value});
  cs.forEach(n=>{for(const a of [...n.attributes])if(/^on/i.test(a.name))n.removeAttribute(a.name)});
  cl.querySelectorAll('video').forEach(v=>{v.removeAttribute('autoplay');v.autoplay=false;v.preload='none';try{v.pause()}catch(e){}});
  cl.querySelectorAll('iframe,script').forEach(n=>n.remove());
  cl.classList.remove('scrolled');
  const wrap=document.createElement('div');wrap.className='device';wrap.appendChild(cl);
  return {node:wrap,scrolls};
}
async function captureSpec(sp){
  await applyState(sp.st);
  if(sp.view==='discuss'){await openDiscuss();if(sp.pane!=null){discussTabs()[sp.pane]?.click();await sleep(500)}}
  else{resetScroll();if(sp.tab!=null){pageTabs()[sp.tab]?.click();await sleep(700)}else await sleep(450)}
  return snapshot();
}

/* ================= frame sets ================= */
const SETS=[['titles','All titles'],['tabs','Page tabs'],['discuss','Discuss'],['designs','Designs'],['situations','Situations']];
const DESIGNS=['1','11','6','7','8','2'];
let base=null;
const baseName=()=>{const n=CAT?.[base.c]?.[base.t];return `${n||'Title'} · ${CASES.find(x=>x[0]===base.c)?.[1]||''}`};
async function buildSpecs(key){
  const B={...base},specs=[];
  if(key==='titles'){
    for(const [c,cn] of CASES)(CAT[c]||[]).forEach((t,i)=>specs.push({row:cn,label:t,st:{c,t:i,o:'1',sub:'',ls:'live'}}));
  }else if(key==='tabs'){
    await applyState(B);resetScroll();await sleep(300);
    specs.push({row:baseName(),label:'Top of page',st:B});
    pageTabs().forEach((b,i)=>specs.push({row:baseName(),label:'Tab · '+lbl(b),st:B,tab:i}));
  }else if(key==='discuss'){
    await applyState(B);await openDiscuss();
    const tabs=discussTabs().map(lbl);await closeDiscuss();
    specs.push({row:baseName(),label:'Watch',st:B});
    if(!tabs.length)specs.push({row:baseName(),label:'Discuss',st:B,view:'discuss'});
    tabs.forEach((t,i)=>specs.push({row:baseName(),label:'Discuss · '+t,st:B,view:'discuss',pane:i}));
  }else if(key==='designs'){
    DESIGNS.forEach(o=>{const b=$(`#opts .opt[data-o="${o}"]`);if(b)specs.push({row:baseName(),label:o==='1'?'Ambient':lbl(b)||('Design '+o),st:{...B,o,sub:o==='1'?B.sub:''}})});
  }else if(key==='situations'){
    await applyState({...B,o:'1'});
    $$('#subSeg [data-sub]').filter(vis).forEach(b=>specs.push({row:baseName(),label:lbl(b)||'Default',st:{...B,o:'1',sub:b.dataset.sub}}));
    if(B.c==='live')['up','live','end'].forEach(ls=>specs.push({row:'Match state',label:{up:'Upcoming',live:'Live',end:'Ended'}[ls],st:{...B,o:'1',sub:'',ls}}));
  }
  return specs;
}

/* ================= UI shell ================= */
const R=document.createElement('div');R.id='dv-root';R.setAttribute('role','dialog');R.setAttribute('aria-label','Dev mode');
R.innerHTML=`
<div class="dv-top">
  <div class="dv-brand"><i>&lt;/&gt;</i>Dev mode</div>
  <div class="dv-seg" id="dvSets">${SETS.map(([k,n])=>`<button data-set="${k}" aria-pressed="false">${n}</button>`).join('')}</div>
  <select class="dv-sel" id="dvBase" title="Title the frame sets are built from"></select>
  <span class="dv-sp"></span>
  <button class="dv-tg" id="dvFull" aria-pressed="true" title="Show the whole page, or one 812 tall viewport"><b></b>Full length</button>
  <button class="dv-tg" id="dvRed" aria-pressed="true" title="Padding, gaps and child bounds on the selected layer"><b></b>Redlines</button>
  <button class="dv-ic" id="dvZo" title="Zoom out">−</button><button class="dv-ic dv-zoom" id="dvZf" title="Zoom to fit (Shift+1)">100%</button><button class="dv-ic" id="dvZi" title="Zoom in">+</button>
  <button class="dv-ic" id="dvRe" title="Recapture frames">↻</button>
  <button class="dv-close" id="dvX">Exit dev mode</button>
</div>
<aside class="dv-left"><h5>Frames</h5><div class="dv-fl" id="dvFl"></div></aside>
<div class="dv-vp" id="dvVp"><div class="dv-world" id="dvW"></div><div class="dv-ov" id="dvOv"></div>
  <div class="dv-prog" id="dvProg"><span id="dvProgT">Capturing</span><i><u></u></i></div>
  <div class="dv-hint"><b>Click</b> to inspect · hover another layer to measure · <b>↑</b> parent · <b>Enter</b> child · <b>⌘/Ctrl + scroll</b> zoom · <b>drag</b> empty space to pan · <b>Alt + scroll</b> scrolls a frame</div>
</div>
<aside class="dv-pan" id="dvPan"></aside>`;
document.body.appendChild(R);
const VP=$('#dvVp',R),W=$('#dvW',R),OV=$('#dvOv',R),PAN=$('#dvPan',R),FL=$('#dvFl',R);
const toastEl=document.createElement('div');toastEl.className='dv-toast';document.body.appendChild(toastEl);
let tT;function toast(t){toastEl.textContent=t;toastEl.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>toastEl.classList.remove('on'),1300)}
async function copy(t){try{await navigator.clipboard.writeText(t)}catch(e){const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(_){}a.remove()}toast('Copied')}

/* entry points */
function addEntry(){
  const host=$('.rail .rhd')||$('.rail');if(!host||$('.dv-entry'))return;
  const b=document.createElement('button');b.className='dv-entry';b.type='button';
  b.innerHTML='<i>&lt;/&gt;</i>Dev mode<kbd>⇧D</kbd>';b.addEventListener('click',()=>openDev());host.appendChild(b);
}
addEntry();

/* ================= canvas: pan + zoom ================= */
let sc=1,tx=40,ty=40;
function applyT(){W.style.transform=`translate(${tx}px,${ty}px) scale(${sc})`;W.style.setProperty('--dv-inv',1/sc);$('#dvZf',R).textContent=Math.round(sc*100)+'%';draw()}
function zoomAt(cx,cy,f){const v=VP.getBoundingClientRect(),px=cx-v.left,py=cy-v.top,ns=Math.min(4,Math.max(.06,sc*f));tx=px-(px-tx)*(ns/sc);ty=py-(py-ty)*(ns/sc);sc=ns;applyT()}
function fit(el){
  const v=VP.getBoundingClientRect();
  if(el){const r=el.getBoundingClientRect(),w=r.width/sc,h=Math.min(r.height/sc,1400),ox=(r.left-v.left-tx)/sc,oy=(r.top-v.top-ty)/sc;
    sc=Math.min(2,(v.width-120)/w,(v.height-120)/h);tx=(v.width-w*sc)/2-ox*sc;ty=60-oy*sc;applyT();return}
  const w=W.scrollWidth,h=Math.min(W.scrollHeight,2600);sc=Math.max(.06,Math.min(1,(v.width-80)/w,(v.height-80)/h));tx=40;ty=40;applyT();
}
$('#dvZi',R).onclick=()=>{const v=VP.getBoundingClientRect();zoomAt(v.left+v.width/2,v.top+v.height/2,1.25)};
$('#dvZo',R).onclick=()=>{const v=VP.getBoundingClientRect();zoomAt(v.left+v.width/2,v.top+v.height/2,.8)};
$('#dvZf',R).onclick=()=>fit();
VP.addEventListener('wheel',e=>{
  e.preventDefault();
  if(e.altKey){let n=e.target;while(n&&n!==VP){const cs=getComputedStyle(n);if(/(auto|scroll)/.test(cs.overflowY)&&n.scrollHeight>n.clientHeight){n.scrollTop+=e.deltaY;draw();return}n=n.parentElement}}
  if(e.ctrlKey||e.metaKey)zoomAt(e.clientX,e.clientY,Math.exp(-e.deltaY*.0022));
  else{tx-=e.deltaX;ty-=e.deltaY;applyT()}
},{passive:false});
let space=false,drag=null;
VP.addEventListener('pointerdown',e=>{
  const onContent=e.target.closest('.dv-fbox');
  if(e.button===1||space||(!onContent&&e.button===0&&!e.target.closest('.dv-flab'))){drag={x:e.clientX,y:e.clientY,tx,ty,moved:false};VP.classList.add('pan');VP.setPointerCapture(e.pointerId);e.preventDefault()}
});
VP.addEventListener('pointermove',e=>{if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>3)drag.moved=true;tx=drag.tx+dx;ty=drag.ty+dy;applyT()}});
VP.addEventListener('pointerup',e=>{if(drag){const m=drag.moved;drag=null;VP.classList.remove('pan');if(!m&&!e.target.closest('.dv-fbox')){sel=null;render()}}});
VP.addEventListener('scroll',()=>draw(),true);
new ResizeObserver(()=>draw()).observe(VP);

/* ================= frames ================= */
let curSet='titles',frames=[],busy=false,cache={};
function setProg(i,n){const p=$('#dvProg',R);p.classList.toggle('on',i<n);$('#dvProgT',R).textContent=`Capturing ${Math.min(i+1,n)} of ${n}`;$('u',p).style.width=(i/n*100)+'%'}
function frameList(){
  let h='',row=null;frames.forEach((f,i)=>{if(f.row!==row){row=f.row;h+=`<div class="dv-rh">${esc(row)}</div>`}h+=`<button data-fi="${i}" class="${selFrame()===f.el?'cur':''}"><span>${esc(f.label)}</span><em>${FW}</em></button>`});
  FL.innerHTML=h;
}
FL.addEventListener('click',e=>{const b=e.target.closest('[data-fi]');if(!b)return;const f=frames[+b.dataset.fi];sel=f.box.querySelector('.screen')||f.box;render();fit(f.el)});
async function renderSet(key,force){
  if(busy)return;busy=true;curSet=key;sel=null;hov=null;
  $$('#dvSets button',R).forEach(b=>b.setAttribute('aria-pressed',b.dataset.set===key));
  const ck=key+'|'+(key==='titles'?'':JSON.stringify(base));
  W.innerHTML='';frames=[];
  if(cache[ck]&&!force){frames=cache[ck];mountRows(frames);frameList();fit();render();busy=false;return}
  const keep=getState(),specs=await buildSpecs(key);
  specs.forEach(sp=>{const el=document.createElement('div');el.className='dv-frame';
    el.innerHTML=`<div class="dv-flab"><span title="Select frame">${esc(sp.label)}</span><button title="Open this state in the prototype">Open ↗</button></div><div class="dv-fbox"><div class="dv-ph">Capturing…</div></div>`;
    frames.push({...sp,el,box:$('.dv-fbox',el)})});
  mountRows(frames);frameList();fit();render();
  for(let i=0;i<frames.length;i++){setProg(i,frames.length);const f=frames[i];
    try{const snap=await captureSpec(f);if(snap){f.box.innerHTML='';f.box.appendChild(snap.node);snap.scrolls.forEach(([n,t,l])=>{n.scrollTop=t;n.scrollLeft=l})}else f.box.innerHTML='<div class="dv-ph">Not available for this state</div>'}
    catch(err){f.box.innerHTML='<div class="dv-ph">Could not capture</div>'}}
  setProg(1,1);await applyState(keep);resetScroll();
  cache[ck]=frames;busy=false;draw();
}
function mountRows(list){
  W.innerHTML='';const rows=new Map();
  list.forEach(f=>{if(!rows.has(f.row)){const s=document.createElement('section');s.className='dv-rowsec';s.innerHTML=`<h3>${esc(f.row)}</h3><div class="dv-rowf"></div>`;W.appendChild(s);rows.set(f.row,$('.dv-rowf',s))}rows.get(f.row).appendChild(f.el)});
}
W.addEventListener('click',async e=>{
  const fl=e.target.closest('.dv-flab');if(!fl)return;const f=frames.find(x=>x.el.contains(fl));if(!f)return;
  if(e.target.closest('button')){closeDev();await applyState(f.st);if(f.view==='discuss'){await openDiscuss();if(f.pane!=null)discussTabs()[f.pane]?.click()}else if(f.tab!=null)pageTabs()[f.tab]?.click();return}
  sel=f.box.querySelector('.screen')||f.box;render();
});
$('#dvSets',R).addEventListener('click',e=>{const b=e.target.closest('[data-set]');if(b)renderSet(b.dataset.set)});
$('#dvRe',R).onclick=()=>renderSet(curSet,true);
$('#dvBase',R).addEventListener('change',e=>{const [c,t]=e.target.value.split(':');base={...base,c,t:+t,sub:'',ls:'live'};if(curSet!=='titles')renderSet(curSet)});
$('#dvFull',R).onclick=e=>{const on=e.currentTarget.getAttribute('aria-pressed')!=='true';e.currentTarget.setAttribute('aria-pressed',on);R.classList.toggle('full',on);draw()};
$('#dvRed',R).onclick=e=>{const on=e.currentTarget.getAttribute('aria-pressed')!=='true';e.currentTarget.setAttribute('aria-pressed',on);redl=on;draw()};
$('#dvX',R).onclick=()=>closeDev();
R.classList.add('full');let redl=true;

/* ================= inspect: hover / select / measure ================= */
let hov=null,sel=null;
const inFrame=el=>el&&el.closest&&el.closest('.dv-fbox');
const frameRoot=el=>inFrame(el)?.querySelector('.screen')||inFrame(el);
const selFrame=()=>sel?inFrame(sel)?.closest('.dv-frame'):null;
VP.addEventListener('mousemove',e=>{if(drag)return;const t=e.target;const n=inFrame(t)&&t!==inFrame(t)&&!t.classList.contains('device')?t:null;if(n!==hov){hov=n;draw()}});
VP.addEventListener('mouseleave',()=>{hov=null;draw()});
VP.addEventListener('click',e=>{const t=e.target;if(!inFrame(t))return;e.preventDefault();e.stopPropagation();if(t===inFrame(t)||t.classList.contains('device'))return;sel=t;render()},true);
['mousedown','mouseup','pointerup','touchstart','focusin','submit'].forEach(ev=>VP.addEventListener(ev,e=>{if(inFrame(e.target)){if(ev==='mousedown')e.preventDefault();e.stopPropagation()}},false));
R.addEventListener('click',e=>e.stopPropagation());

function rr(el){const r=el.getBoundingClientRect(),v=VP.getBoundingClientRect();return {l:r.left-v.left,t:r.top-v.top,r:r.right-v.left,b:r.bottom-v.top,w:r.width,h:r.height}}
function dbox(R_,cls){const d=document.createElement('div');d.className='dv-ob '+cls;d.style.cssText=`left:${R_.l}px;top:${R_.t}px;width:${Math.max(0,R_.w)}px;height:${Math.max(0,R_.h)}px`;OV.appendChild(d);return d}
function dtag(t,x,y,c){const d=document.createElement('div');d.className='dv-tag '+c;d.textContent=t;d.style.left=x+'px';d.style.top=y+'px';OV.appendChild(d)}
function hline(x1,x2,y,lab){if(Math.abs(x2-x1)<.5)return;const l=Math.min(x1,x2),w=Math.abs(x2-x1);const d=document.createElement('div');d.className='dv-ln h';d.style.cssText=`left:${l}px;top:${y}px;width:${w}px`;OV.appendChild(d);dtag(fmt(w/sc),l+w/2,y+11,'r')}
function vline(y1,y2,x){if(Math.abs(y2-y1)<.5)return;const t=Math.min(y1,y2),h=Math.abs(y2-y1);const d=document.createElement('div');d.className='dv-ln v';d.style.cssText=`left:${x}px;top:${t}px;height:${h}px`;OV.appendChild(d);dtag(fmt(h/sc),x+6,t+h/2,'r tlx');OV.lastChild.style.transform='translate(0,-50%)'}
function guide(x1,y1,x2,y2){const d=document.createElement('div');d.className='dv-gd';if(x1===x2){d.style.cssText=`left:${x1}px;top:${Math.min(y1,y2)}px;height:${Math.abs(y2-y1)}px;border-left-width:1px`}else{d.style.cssText=`left:${Math.min(x1,x2)}px;top:${y1}px;width:${Math.abs(x2-x1)}px;border-top-width:1px`}OV.appendChild(d)}
let raf=0;function draw(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;paint()})}
function sizeOf(el){if(el instanceof HTMLElement&&el.offsetWidth!==undefined&&el.offsetParent!==null||el.classList?.contains('screen'))return [el.offsetWidth,el.offsetHeight];const r=el.getBoundingClientRect();return [r.width/sc,r.height/sc]}
function paint(){
  OV.innerHTML='';if(!R.classList.contains('open'))return;
  if(sel&&document.contains(sel)){
    const a=rr(sel),cs=getComputedStyle(sel);
    if(redl&&!sel.classList.contains('screen')){
      const p=['Top','Right','Bottom','Left'].map(k=>pxv(cs['padding'+k])*sc),m=['Top','Right','Bottom','Left'].map(k=>pxv(cs['margin'+k])*sc);
      if(p[0])dbox({l:a.l,t:a.t,w:a.w,h:p[0]},'dv-pad');if(p[2])dbox({l:a.l,t:a.b-p[2],w:a.w,h:p[2]},'dv-pad');
      if(p[3])dbox({l:a.l,t:a.t+p[0],w:p[3],h:a.h-p[0]-p[2]},'dv-pad');if(p[1])dbox({l:a.r-p[1],t:a.t+p[0],w:p[1],h:a.h-p[0]-p[2]},'dv-pad');
      if(m[0]>0)dbox({l:a.l,t:a.t-m[0],w:a.w,h:m[0]},'dv-mar');if(m[2]>0)dbox({l:a.l,t:a.b,w:a.w,h:m[2]},'dv-mar');
      if(m[3]>0)dbox({l:a.l-m[3],t:a.t,w:m[3],h:a.h},'dv-mar');if(m[1]>0)dbox({l:a.r,t:a.t,w:m[1],h:a.h},'dv-mar');
      if(p[0]>14)dtag(fmt(p[0]/sc),a.l+a.w/2,a.t+p[0]/2,'g');if(p[2]>14)dtag(fmt(p[2]/sc),a.l+a.w/2,a.b-p[2]/2,'g');
      if(p[3]>18)dtag(fmt(p[3]/sc),a.l+p[3]/2,a.t+a.h/2,'g');if(p[1]>18)dtag(fmt(p[1]/sc),a.r-p[1]/2,a.t+a.h/2,'g');
      const kids=[...sel.children].filter(k=>vis(k)&&getComputedStyle(k).position!=='absolute'&&getComputedStyle(k).position!=='fixed');
      const flex=/flex|grid/.test(cs.display),row=cs.display.includes('flex')?!cs.flexDirection.startsWith('column'):null;
      kids.forEach((k,i)=>{const b=rr(k);dbox(b,'dv-kid');
        if(flex&&i>0){const pb=rr(kids[i-1]);
          if(row!==false&&b.l>=pb.r-.5&&b.l-pb.r>=1){dbox({l:pb.r,t:Math.min(pb.t,b.t),w:b.l-pb.r,h:Math.max(pb.b,b.b)-Math.min(pb.t,b.t)},'dv-gap');if(b.l-pb.r>10)dtag(fmt((b.l-pb.r)/sc),(pb.r+b.l)/2,(Math.min(pb.t,b.t)+Math.max(pb.b,b.b))/2,'p')}
          else if(row!==true&&b.t>=pb.b-.5&&b.t-pb.b>=1){dbox({l:Math.min(pb.l,b.l),t:pb.b,w:Math.max(pb.r,b.r)-Math.min(pb.l,b.l),h:b.t-pb.b},'dv-gap');if(b.t-pb.b>10)dtag(fmt((b.t-pb.b)/sc),(Math.min(pb.l,b.l)+Math.max(pb.r,b.r))/2,(pb.b+b.t)/2,'p')}}});
    }
    dbox(a,'dv-selb');const [w,h]=sizeOf(sel);dtag(`${fmt(w)} × ${fmt(h)}`,a.l+a.w/2,a.b+6,'b bc');
    if(hov&&hov!==sel&&inFrame(hov)===inFrame(sel))measure(a,rr(hov));
  }
  if(hov&&hov!==sel&&document.contains(hov)){const b=rr(hov);dbox(b,'dv-hov');if(!sel||inFrame(hov)!==inFrame(sel)){const [w,h]=sizeOf(hov);dtag(`${nm(hov)}  ${fmt(w)} × ${fmt(h)}`,b.l,b.t-3,'b tl')}}
}
function measure(a,b){
  const ins=(p,q)=>p.l>=q.l-.5&&p.r<=q.r+.5&&p.t>=q.t-.5&&p.b<=q.b+.5;
  dbox(b,'dv-hov');
  if(ins(a,b)||ins(b,a)){const i=ins(a,b)?a:b,o=i===a?b:a,cy=i.t+i.h/2,cx=i.l+i.w/2;hline(o.l,i.l,cy);hline(i.r,o.r,cy);vline(o.t,i.t,cx);vline(i.b,o.b,cx);return}
  const oy=[Math.max(a.t,b.t),Math.min(a.b,b.b)],ox=[Math.max(a.l,b.l),Math.min(a.r,b.r)];
  const y=oy[0]<oy[1]?(oy[0]+oy[1])/2:a.t+a.h/2,x=ox[0]<ox[1]?(ox[0]+ox[1])/2:a.l+a.w/2;
  let any=false;
  if(a.r<=b.l){hline(a.r,b.l,y);any=true;if(!(oy[0]<oy[1]))guide(b.l,y,b.l,b.t<y?b.t:b.b)}
  else if(b.r<=a.l){hline(b.r,a.l,y);any=true;if(!(oy[0]<oy[1]))guide(b.r,y,b.r,b.t<y?b.t:b.b)}
  if(a.b<=b.t){vline(a.b,b.t,x);any=true;if(!(ox[0]<ox[1]))guide(x,b.t,b.l>x?b.l:b.r,b.t)}
  else if(b.b<=a.t){vline(b.b,a.t,x);any=true;if(!(ox[0]<ox[1]))guide(x,b.b,b.l>x?b.l:b.r,b.b)}
  if(!any){hline(Math.min(a.l,b.l),Math.max(a.l,b.l),y);vline(Math.min(a.t,b.t),Math.max(a.t,b.t),x)}
}

/* ================= value helpers ================= */
function pcol(s){if(!s)return null;let m=s.match(/rgba?\(([^)]+)\)/);if(m){const p=m[1].split(/[\s,\/]+/).filter(Boolean).map(v=>v.endsWith('%')?parseFloat(v)/100:parseFloat(v));return {r:p[0],g:p[1],b:p[2],a:p[3]??1}}
  m=s.match(/color\(srgb\s+([^)]+)\)/);if(m){const p=m[1].split(/[\s\/]+/).filter(Boolean).map(v=>v.endsWith('%')?parseFloat(v)/100:parseFloat(v));return {r:p[0]*255,g:p[1]*255,b:p[2]*255,a:p[3]??1}}
  m=s.match(/#([0-9a-f]{3,8})\b/i);if(m){let h=m[1];if(h.length<6)h=h.split('').map(c=>c+c).join('');return {r:parseInt(h.slice(0,2),16),g:parseInt(h.slice(2,4),16),b:parseInt(h.slice(4,6),16),a:h.length>6?parseInt(h.slice(6,8),16)/255:1}}return null}
const h2=v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0').toUpperCase();
const hex=c=>'#'+h2(c.r)+h2(c.g)+h2(c.b);
const cstr=c=>c?`${hex(c)}${c.a<1?' '+Math.round(c.a*100)+'%':''}`:'';
const ccss=c=>`rgba(${Math.round(c.r)},${Math.round(c.g)},${Math.round(c.b)},${+c.a.toFixed(3)})`;
const colorsIn=s=>(s.match(/rgba?\([^)]+\)|color\(srgb[^)]+\)|#[0-9a-f]{3,8}\b/gi)||[]).map(pcol).filter(Boolean);
const urlRel=s=>s.replace(/url\("?([^")]+)"?\)/g,(m,u)=>{const i=u.indexOf('/assets/');return `url(${i>=0?u.slice(i+1):u})`});
function nm(el){if(el.classList?.contains('screen')&&inFrame(el))return 'Frame';const t=el.tagName.toLowerCase(),c=[...(el.classList||[])].filter(x=>!x.startsWith('dv-'))[0];return c?`${t}.${c}`:t}
function ownText(el){if(el.tagName==='INPUT'||el.tagName==='TEXTAREA')return el.value||el.placeholder||'';return [...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').replace(/\s+/g,' ').trim()}
const isText=el=>!!ownText(el)||/^(INPUT|TEXTAREA)$/.test(el.tagName);
function corners(cs){const v=['TopLeft','TopRight','BottomRight','BottomLeft'].map(k=>cs[`border${k}Radius`]);if(v.every(x=>x===v[0]))return v[0]==='0px'?'':(pxv(v[0])>=9999?'999px':v[0]);return v.join(' ')}
const box4=v=>{v=v.map(x=>fmt(pxv(x)));if(v.every(x=>x===v[0]))return v[0]+'px';if(v[0]===v[2]&&v[1]===v[3])return `${v[0]}px ${v[1]}px`;return v.map(x=>x+'px').join(' ')};
const W8={100:'ultraLight',200:'thin',300:'light',400:'regular',500:'medium',600:'semibold',700:'bold',800:'heavy',900:'black'};
function props(el){
  const cs=getComputedStyle(el),[w,h]=sizeOf(el),fr=frameRoot(el),a=el.getBoundingClientRect(),f=fr.getBoundingClientRect();
  const P=['Top','Right','Bottom','Left'];
  const o={w,h,x:(a.left-f.left)/sc,y:(a.top-f.top)/sc,cs,
    pad:P.map(k=>pxv(cs['padding'+k])),mar:P.map(k=>pxv(cs['margin'+k])),
    radius:corners(cs),display:cs.display,dir:cs.flexDirection,jc:cs.justifyContent,ai:cs.alignItems,gap:cs.gap,wrap:cs.flexWrap,
    bg:pcol(cs.backgroundColor),bgi:cs.backgroundImage!=='none'?urlRel(cs.backgroundImage):'',
    bw:P.map(k=>pxv(cs[`border${k}Width`])),bc:pcol(cs.borderTopColor),bs:cs.borderTopStyle,
    sh:cs.boxShadow!=='none'?cs.boxShadow:'',op:+cs.opacity,
    bf:(cs.backdropFilter||cs.webkitBackdropFilter||'none'),fl:cs.filter,blend:cs.mixBlendMode,
    pos:cs.position,z:cs.zIndex,ov:cs.overflow,
    text:isText(el)?ownText(el):''};
  if(o.text||/^(INPUT|TEXTAREA)$/.test(el.tagName)){
    o.ty={fam:cs.fontFamily.split(',')[0].replace(/["']/g,'').trim(),size:pxv(cs.fontSize),wt:cs.fontWeight,lh:cs.lineHeight==='normal'?'normal':pxv(cs.lineHeight),
      ls:cs.letterSpacing==='normal'?0:pxv(cs.letterSpacing),col:pcol(cs.color),tt:cs.textTransform,ta:cs.textAlign,dec:cs.textDecorationLine,style:cs.fontStyle,ff:cs.fontFamily}}
  if(el.tagName==='IMG')o.src=urlRel(`url(${el.currentSrc||el.src})`).slice(4,-1);
  if(el.tagName==='svg'||el.closest?.('svg'))o.svg=true;
  return o;
}

/* ================= CSS rule index (states, keyframes) ================= */
let RULES=null,KF=null;
function indexCSS(){RULES=[];KF={};const walk=rs=>{for(const r of rs){if(r.type===1)RULES.push(r);else if(r.type===7)KF[r.name]=r;else if(r.cssRules)try{walk(r.cssRules)}catch(e){}}};
  for(const s of document.styleSheets){if(s.ownerNode&&s.ownerNode.id==='dv-css')continue;try{walk(s.cssRules)}catch(e){}}}
const STATES=['on','open','show','active','d','discuss','voted','done','playing','ready','scrolled','past','docked','stacked','right','wrong','lead','flash','hold','pop','clear','pulling','ldhide','pthon','me','sel','cur','expanded','loading','in','sw','bump','spoil','lk'];
const RX_PS=/(?<!:):(hover|active|focus-visible|focus-within|focus|disabled|checked|placeholder-shown)(?![\w-])/g;
const RX_PE=/::?(before|after|placeholder|-webkit-[\w-]+)(?![\w-])/g;
const RX_AR=/\[(?:aria-(?:pressed|selected|expanded|checked|current|disabled|hidden)|disabled|hidden|open)(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\]]*))?\]/g;
const RX_SC=new RegExp('\\.('+STATES.join('|')+')(?![\\w-])','g');
const RX_ANY=new RegExp(RX_PS.source+'|'+RX_AR.source+'|'+RX_SC.source);
const okm=(el,s)=>{try{return el.matches(s)}catch(e){return false}};
function splitSel(s){const out=[];let d=0,cur='';for(const ch of s){if(ch==='('||ch==='[')d++;if(ch===')'||ch===']')d--;if(ch===','&&!d){out.push(cur.trim());cur=''}else cur+=ch}if(cur.trim())out.push(cur.trim());return out}
const TRIG={':hover':'Hover',':active':'Pressed (touch down)',':focus-visible':'Keyboard focus',':focus':'Focus',':focus-within':'Focus inside',':disabled':'Disabled',':checked':'Checked',':placeholder-shown':'Empty field',
  '.on':'Active (.on)','.open':'Open','.show':'Shown','.discuss':'Discuss view open','.d':'Discuss side selected','.voted':'After voting','.done':'Completed','.playing':'Trailer playing','.ready':'After a switch','.scrolled':'Page scrolled','.past':'Scrolled past header','.docked':'Player docked','.stacked':'Browse stack open','.right':'Correct answer','.wrong':'Wrong answer','.lead':'Leading option','.me':'Your choice','.pop':'Pop in','.flash':'Flash','.hold':'Long press','.pulling':'Pulling down','.spoil':'Spoiler hidden','.lk':'Locked'};
function trigName(t){if(TRIG[t])return TRIG[t];const m=t.match(/\[aria-(\w+)(?:="?(\w+)"?)?\]/);if(m)return `${m[1][0].toUpperCase()+m[1].slice(1)} = ${m[2]||'set'}`;if(/^\[disabled/.test(t))return 'Disabled';return t}
function stateRules(el){
  if(!RULES)indexCSS();const out=[],seen=new Set();
  for(const r of RULES){const st=r.selectorText;if(!st||!RX_ANY.test(st))continue;
    for(const s of splitSel(st)){if(!RX_ANY.test(s))continue;let pe='';let t=s.replace(RX_PE,m=>{pe=m;return ''});const trig=[];
      t=t.replace(RX_PS,m=>{trig.push(m);return ''}).replace(RX_AR,m=>{trig.push(m);return ''}).replace(RX_SC,m=>{trig.push(m);return ''}).replace(/:not\(\s*\)/g,'').replace(/:has\(\s*\)/g,'').trim();
      if(!trig.length||!t||/[>+~]\s*$/.test(t))continue;
      if(!okm(el,t))continue;const full=s.replace(RX_PE,'');const active=okm(el,full);
      const key=s+'{'+r.style.cssText;if(seen.has(key))continue;seen.add(key);
      out.push({sel:s,trig:[...new Set(trig)],active,pe,css:r.style.cssText,anim:r.style.animationName&&r.style.animationName!=='none'?r.style.animationName.split(',').map(x=>x.trim()):[]});
      if(out.length>60)return out}}
  return out;
}
function baseRulesWithMotion(el){if(!RULES)indexCSS();const o=[];for(const r of RULES){const st=r.selectorText;if(!st)continue;if(!/transition|animation/.test(r.style.cssText))continue;if(okm(el,st))o.push({sel:st,css:r.style.cssText});if(o.length>12)break}return o}
function lists(cs,pfx){const g=k=>cs[pfx+k].split(',').map(x=>x.trim());return g}
function transitions(cs){const P=cs.transitionProperty.split(',').map(x=>x.trim()),D=splitSel(cs.transitionDuration),T=splitSel(cs.transitionTimingFunction),L=splitSel(cs.transitionDelay);
  return P.map((p,i)=>({prop:p,dur:pxv(D[i%D.length])*(/ms$/.test(D[i%D.length])?1:1000),ease:T[i%T.length],delay:pxv(L[i%L.length])*(/ms$/.test(L[i%L.length])?1:1000)})).filter(t=>t.dur>0)}
function animations(cs){if(!cs.animationName||cs.animationName==='none')return[];const N=splitSel(cs.animationName),D=splitSel(cs.animationDuration),T=splitSel(cs.animationTimingFunction),L=splitSel(cs.animationDelay),I=splitSel(cs.animationIterationCount),Dr=splitSel(cs.animationDirection),F=splitSel(cs.animationFillMode);
  const ms=v=>pxv(v)*(/ms$/.test(v)?1:1000);return N.map((n,i)=>({name:n,dur:ms(D[i%D.length]),ease:T[i%T.length],delay:ms(L[i%L.length]),iter:I[i%I.length],dir:Dr[i%Dr.length],fill:F[i%F.length]})).filter(a=>a.name!=='none')}
const NAMED={ease:[.25,.1,.25,1],'ease-in':[.42,0,1,1],'ease-out':[0,0,.58,1],'ease-in-out':[.42,0,.58,1],linear:[0,0,1,1]};
function bez(e){if(NAMED[e])return NAMED[e];const m=e.match(/cubic-bezier\(([^)]+)\)/);return m?m[1].split(',').map(Number):null}
function curve(e){const b=bez(e);if(!b)return `<svg viewBox="0 0 52 36"><text x="26" y="22" fill="#8A8A90" font-size="9" text-anchor="middle">${esc(e.slice(0,10))}</text></svg>`;
  const X=v=>4+v*44,Y=v=>30-v*24;return `<svg viewBox="0 0 52 36"><rect x="4" y="6" width="44" height="24" fill="none" stroke="#2A2A2D"/><path d="M${X(0)},${Y(0)} C${X(b[0])},${Y(b[1])} ${X(b[2])},${Y(b[3])} ${X(1)},${Y(1)}" fill="none" stroke="#14AE5C" stroke-width="1.6"/><line x1="${X(0)}" y1="${Y(0)}" x2="${X(b[0])}" y2="${Y(b[1])}" stroke="#555" stroke-width=".8"/><line x1="${X(1)}" y1="${Y(1)}" x2="${X(b[2])}" y2="${Y(b[3])}" stroke="#555" stroke-width=".8"/></svg>`}
function kfObj(name){const k=KF?.[name];if(!k)return null;const o={};for(const f of k.cssRules){const d={};for(let i=0;i<f.style.length;i++){const p=f.style[i];d[p]=f.style.getPropertyValue(p)}o[f.keyText]=d}return o}
const prettyCss=t=>t.replace(/;\s*/g,';\n  ').replace(/\n\s*$/,'');

/* ================= code generators ================= */
let LANG='css';try{LANG=localStorage.getItem('dv-lang')||'css'}catch(e){}
const LANGS=[['css','CSS'],['compose','Compose'],['swiftui','SwiftUI'],['json','JSON']];
const clsName=el=>[...(el.classList||[])].filter(x=>!x.startsWith('dv-'))[0]||el.tagName.toLowerCase();
const kc=c=>`Color(0x${h2(c.a*255)}${h2(c.r)}${h2(c.g)}${h2(c.b)})`;
const sc_=c=>`Color(red: ${+(c.r/255).toFixed(3)}, green: ${+(c.g/255).toFixed(3)}, blue: ${+(c.b/255).toFixed(3)}${c.a<1?`, opacity: ${+c.a.toFixed(2)}`:''})`;
const camel=s=>s.replace(/[-.](\w)/g,(m,c)=>c.toUpperCase()).replace(/^\w/,c=>c.toLowerCase());
function cssCode(el,o){const L=[],a=(k,v)=>L.push(`  ${k}: ${v};`),cs=o.cs;
  a('width',fmt(o.w)+'px');a('height',fmt(o.h)+'px');
  if(/flex/.test(o.display)){a('display',o.display);if(o.dir!=='row')a('flex-direction',o.dir);if(o.wrap!=='nowrap')a('flex-wrap',o.wrap);if(!/normal|flex-start/.test(o.jc))a('justify-content',o.jc);if(!/normal|stretch/.test(o.ai))a('align-items',o.ai);if(!/normal|^0px$/.test(o.gap))a('gap',o.gap)}
  else if(/grid/.test(o.display)){a('display',o.display);a('grid-template-columns',cs.gridTemplateColumns);if(!/normal|^0px$/.test(o.gap))a('gap',o.gap);if(!/normal|stretch/.test(o.ai))a('align-items',o.ai)}
  if(o.pad.some(Boolean))a('padding',box4(o.pad.map(x=>x+'px')));if(o.mar.some(Boolean))a('margin',box4(o.mar.map(x=>x+'px')));
  if(o.pos==='sticky')a('position',`sticky; top: ${cs.top}`);
  if(o.radius)a('border-radius',o.radius);
  if(o.bg&&o.bg.a>0)a('background-color',cstr(o.bg).includes('%')?ccss(o.bg):hex(o.bg));
  if(o.bgi)a('background-image',o.bgi);
  if(o.bw.some(Boolean)&&o.bc&&o.bs!=='none')a('border',`${fmt(o.bw[0])}px ${o.bs} ${o.bc.a<1?ccss(o.bc):hex(o.bc)}`);
  if(o.sh)a('box-shadow',o.sh);if(o.op<1)a('opacity',o.op);
  if(o.bf!=='none')a('backdrop-filter',o.bf);if(o.fl!=='none')a('filter',o.fl);if(o.blend!=='normal')a('mix-blend-mode',o.blend);
  if(o.ty){const t=o.ty;a('font-family',`"${t.fam}", sans-serif`);a('font-size',fmt(t.size)+'px');a('font-weight',t.wt);a('line-height',t.lh==='normal'?'normal':fmt(t.lh)+'px');if(t.ls)a('letter-spacing',fmt(t.ls)+'px');if(t.col)a('color',t.col.a<1?ccss(t.col):hex(t.col));if(t.tt!=='none')a('text-transform',t.tt);if(!/start|left/.test(t.ta))a('text-align',t.ta);if(t.style!=='normal')a('font-style',t.style)}
  const tr=transitions(cs);if(tr.length)a('transition',tr.map(t=>`${t.prop} ${t.dur}ms ${t.ease}${t.delay?` ${t.delay}ms`:''}`).join(', '));
  const an=animations(cs);if(an.length)a('animation',an.map(x=>`${x.name} ${x.dur}ms ${x.ease}${x.delay?` ${x.delay}ms`:''} ${x.iter} ${x.dir}`).join(', '));
  return `.${clsName(el)} {\n${L.join('\n')}\n}`}
function composeCode(el,o){const L=[],m=[];const r=o.radius?`RoundedCornerShape(${fmt(pxv(o.radius))}.dp)`:'';
  m.push(`.size(width = ${fmt(o.w)}.dp, height = ${fmt(o.h)}.dp)`);
  if(o.sh)m.push(`.shadow(8.dp${r?`, ${r}`:''}) // box-shadow: ${o.sh}`);
  if(r)m.push(`.clip(${r})`);
  if(o.bg&&o.bg.a>0)m.push(`.background(${kc(o.bg)})`);
  if(o.bgi)m.push(`// background-image: ${o.bgi}`);
  if(o.bw.some(Boolean)&&o.bc)m.push(`.border(${fmt(o.bw[0])}.dp, ${kc(o.bc)}${r?`, ${r}`:''})`);
  if(o.bf!=='none')m.push(`// backdrop-filter: ${o.bf} (use Modifier.blur on the layer behind, or Haze)`);
  if(o.op<1)m.push(`.alpha(${o.op}f)`);
  if(o.pad.some(Boolean))m.push(`.padding(start = ${fmt(o.pad[3])}.dp, top = ${fmt(o.pad[0])}.dp, end = ${fmt(o.pad[1])}.dp, bottom = ${fmt(o.pad[2])}.dp)`);
  const mod=`Modifier\n        ${m.join('\n        ')}`;
  const gap=pxv(o.gap);let open='Box(\n    modifier = '+mod;
  if(/flex/.test(o.display)){const col=o.dir.startsWith('column');const jc={center:'Center','space-between':'SpaceBetween','flex-end':'End',end:'End'}[o.jc];const ai={center:'CenterVertically','flex-end':'Bottom',end:'Bottom'}[o.ai];
    open=col?`Column(\n    modifier = ${mod},\n    verticalArrangement = Arrangement.${gap?`spacedBy(${fmt(gap)}.dp)`:jc==='Center'?'Center':'Top'}${o.ai==='center'?',\n    horizontalAlignment = Alignment.CenterHorizontally':''}`
      :`Row(\n    modifier = ${mod},\n    horizontalArrangement = Arrangement.${gap?`spacedBy(${fmt(gap)}.dp${jc==='Center'?', Alignment.CenterHorizontally':''})`:(jc||'Start')}${ai?`,\n    verticalAlignment = Alignment.${ai}`:''}`}
  L.push(`// ${nm(el)}`,open+'\n) {');
  if(o.ty){const t=o.ty;L.push(`    Text(\n        text = "${(o.text||'').replace(/"/g,'\\"')}",\n        color = ${t.col?kc(t.col):'Color.White'},\n        style = TextStyle(\n            fontFamily = FontFamily(Font(R.font.${camel(t.fam.toLowerCase().replace(/\s+/g,'_'))})),\n            fontSize = ${fmt(t.size)}.sp,\n            fontWeight = FontWeight(${t.wt}),\n            lineHeight = ${t.lh==='normal'?'TextUnit.Unspecified':fmt(t.lh)+'.sp'},\n            letterSpacing = ${fmt(t.ls)}.sp${t.tt==='uppercase'?' // uppercase()':''}\n        )\n    )`)}
  else L.push('    // children');
  L.push('}');return L.join('\n')}
function swiftCode(el,o){const L=[],r=o.radius?fmt(pxv(o.radius)):'';
  if(o.ty){const t=o.ty;L.push(`Text("${(o.text||'').replace(/"/g,'\\"')}")`,`    .font(.custom("${t.fam}", size: ${fmt(t.size)}).weight(.${W8[Math.round(+t.wt/100)*100]||'regular'}))`);
    if(t.lh!=='normal')L.push(`    .lineSpacing(${fmt(Math.max(0,t.lh-t.size*1.2))}) // line-height ${fmt(t.lh)}`);if(t.ls)L.push(`    .kerning(${fmt(t.ls)})`);if(t.tt==='uppercase')L.push('    .textCase(.uppercase)');if(t.col)L.push(`    .foregroundStyle(${sc_(t.col)})`)}
  else if(/flex/.test(o.display)){const col=o.dir.startsWith('column');L.push(`${col?'VStack':'HStack'}(${col?(o.ai==='center'?'alignment: .center, ':'alignment: .leading, '):(o.ai==='center'?'alignment: .center, ':'')}spacing: ${fmt(pxv(o.gap))}) {`,'    // children','}')}
  else L.push('ZStack {','    // children','}');
  if(o.pad.some(Boolean))L.push(`    .padding(EdgeInsets(top: ${fmt(o.pad[0])}, leading: ${fmt(o.pad[3])}, bottom: ${fmt(o.pad[2])}, trailing: ${fmt(o.pad[1])}))`);
  L.push(`    .frame(width: ${fmt(o.w)}, height: ${fmt(o.h)})`);
  if(o.bg&&o.bg.a>0)L.push(`    .background(${sc_(o.bg)})`);
  if(o.bgi)L.push(`    // background-image: ${o.bgi}`);
  if(o.bf!=='none')L.push(`    .background(.ultraThinMaterial) // ${o.bf}`);
  if(r)L.push(`    .clipShape(RoundedRectangle(cornerRadius: ${r}, style: .continuous))`);
  if(o.bw.some(Boolean)&&o.bc)L.push(`    .overlay(RoundedRectangle(cornerRadius: ${r||0}, style: .continuous).stroke(${sc_(o.bc)}, lineWidth: ${fmt(o.bw[0])}))`);
  if(o.sh)L.push(`    .shadow(color: .black.opacity(0.35), radius: 12, y: 8) // ${o.sh}`);
  if(o.op<1)L.push(`    .opacity(${o.op})`);
  return `// ${nm(el)}\n`+L.join('\n')}
function jsonSpec(el,o){const j={layer:nm(el),frame:`${FW}×${FH}`,size:{w:+fmt(o.w),h:+fmt(o.h)},position:{x:+fmt(o.x),y:+fmt(o.y)}};
  if(/flex|grid/.test(o.display))j.layout={display:o.display,direction:o.dir,justify:o.jc,align:o.ai,gap:o.gap};
  if(o.pad.some(Boolean))j.padding={top:o.pad[0],right:o.pad[1],bottom:o.pad[2],left:o.pad[3]};
  if(o.mar.some(Boolean))j.margin={top:o.mar[0],right:o.mar[1],bottom:o.mar[2],left:o.mar[3]};
  if(o.radius)j.radius=o.radius;if(o.bg&&o.bg.a>0)j.fill=cstr(o.bg);if(o.bgi)j.backgroundImage=o.bgi;
  if(o.bw.some(Boolean)&&o.bc)j.stroke={width:o.bw[0],color:cstr(o.bc)};if(o.sh)j.shadow=o.sh;if(o.bf!=='none')j.backdropFilter=o.bf;if(o.op<1)j.opacity=o.op;
  if(o.ty){const t=o.ty;j.text={content:o.text,family:t.fam,size:t.size,weight:+t.wt,lineHeight:t.lh,letterSpacing:t.ls,color:t.col?cstr(t.col):null,transform:t.tt}}
  return JSON.stringify(j,null,2)}
function interCode(el,data){
  const {tr,an,states}=data,nmx=clsName(el),lang=LANG;
  if(lang==='css'){const L=[`/* ${nm(el)} · interactions */`];
    const base=baseRulesWithMotion(el);base.forEach(b=>L.push(`${b.sel} {\n  ${prettyCss(b.css)}\n}`));
    if(!base.length&&tr.length)L.push(`.${nmx} {\n  transition: ${tr.map(t=>`${t.prop} ${t.dur}ms ${t.ease}${t.delay?` ${t.delay}ms`:''}`).join(',\n              ')};\n}`);
    states.forEach(s=>L.push(`/* ${s.trig.map(trigName).join(' + ')} */\n${s.sel} {\n  ${prettyCss(s.css)}\n}`));
    const names=new Set([...an.map(a=>a.name),...states.flatMap(s=>s.anim)]);names.forEach(n=>KF[n]&&L.push(KF[n].cssText.replace(/\{ /g,'{\n  ').replace(/; \}/g,';\n}').replace(/\} /g,'}\n')));
    return L.join('\n\n')}
  if(lang==='json'){const names=new Set([...an.map(a=>a.name),...states.flatMap(s=>s.anim)]);
    return JSON.stringify({layer:nm(el),trigger:behaviour(el).map(b=>b.replace(/<[^>]+>/g,'')),
      transitions:tr.map(t=>({property:t.prop,durationMs:t.dur,delayMs:t.delay,easing:bez(t.ease)?{type:'cubic-bezier',points:bez(t.ease)}:t.ease})),
      animations:an.map(a=>({...a,keyframes:kfObj(a.name)})),
      states:states.map(s=>({when:s.trig.map(trigName),activeNow:s.active,selector:s.sel,style:Object.fromEntries(s.css.split(';').map(x=>x.trim()).filter(Boolean).map(x=>{const i=x.indexOf(':');return [x.slice(0,i).trim(),x.slice(i+1).trim()]}))})),
      keyframes:Object.fromEntries([...names].map(n=>[n,kfObj(n)]).filter(x=>x[1]))},null,2)}
  if(lang==='compose'){const L=[`// ${nm(el)} · interactions (Jetpack Compose)`];
    const ease=e=>{const b=bez(e);return b?`CubicBezierEasing(${b.map(v=>v+'f').join(', ')})`:(e==='linear'?'LinearEasing':`FastOutSlowInEasing /* ${e} */`)};
    if(states.length)L.push(`// States: ${[...new Set(states.flatMap(s=>s.trig.map(trigName)))].join(', ')}\nval interaction = remember { MutableInteractionSource() }\nval pressed by interaction.collectIsPressedAsState()\nvar selected by remember { mutableStateOf(false) }`);
    tr.forEach(t=>{const v=camel(t.prop==='all'?'progress':t.prop);L.push(`// ${t.prop} · ${t.dur}ms${t.delay?` after ${t.delay}ms`:''} · ${t.ease}\nval ${v}Anim by animateFloatAsState(\n    targetValue = if (selected) 1f else 0f,\n    animationSpec = tween(durationMillis = ${t.dur}, delayMillis = ${t.delay}, easing = ${ease(t.ease)}),\n    label = "${t.prop}"\n)`)});
    an.forEach(a=>{const k=kfObj(a.name),inf=a.iter==='infinite';L.push(`// @keyframes ${a.name} · ${a.dur}ms · ${a.iter} · ${a.dir}\n${k?Object.entries(k).map(([s,d])=>`//   ${s}: ${Object.entries(d).map(([p,v])=>p+': '+v).join('; ')}`).join('\n'):''}\n${inf?`val ${camel(a.name)} = rememberInfiniteTransition(label = "${a.name}")\nval ${camel(a.name)}Value by ${camel(a.name)}.animateFloat(\n    initialValue = 0f, targetValue = 1f,\n    animationSpec = infiniteRepeatable(\n        animation = keyframes {\n            durationMillis = ${a.dur}\n${k?Object.keys(k).map(s=>`            ${(parseFloat(s)||(s==='to'?100:0))/100}f at ${Math.round((parseFloat(s)||(s==='to'?100:0))/100*a.dur)} using ${ease(a.ease)}`).join('\n'):''}\n        },\n        repeatMode = RepeatMode.${/alternate/.test(a.dir)?'Reverse':'Restart'}\n    ),\n    label = "${a.name}"\n)`:`val ${camel(a.name)} = remember { Animatable(0f) }\nLaunchedEffect(trigger) {\n    delay(${a.delay})\n    ${camel(a.name)}.animateTo(1f, keyframes {\n        durationMillis = ${a.dur}\n${k?Object.keys(k).map(s=>`        ${(parseFloat(s)||(s==='to'?100:0))/100}f at ${Math.round((parseFloat(s)||(s==='to'?100:0))/100*a.dur)} using ${ease(a.ease)}`).join('\n'):''}\n    })\n}`}`)});
    states.forEach(s=>L.push(`// when ${s.trig.map(trigName).join(' + ')}:\n//   ${s.css.split(';').map(x=>x.trim()).filter(Boolean).join('\n//   ')}`));
    if(L.length===1)L.push('// No motion or state styles on this layer. Try its parent (↑).');
    return L.join('\n\n')}
  const L=[`// ${nm(el)} · interactions (SwiftUI)`];
  const ease=(e,d,dl)=>{const b=bez(e);return (b?`.timingCurve(${b.join(', ')}, duration: ${d/1000})`:e==='linear'?`.linear(duration: ${d/1000})`:`.easeInOut(duration: ${d/1000})`)+(dl?`.delay(${dl/1000})`:'')};
  if(states.length)L.push(`// States: ${[...new Set(states.flatMap(s=>s.trig.map(trigName)))].join(', ')}\n@State private var isSelected = false\n@GestureState private var isPressed = false`);
  tr.forEach(t=>L.push(`// ${t.prop}\n.animation(${ease(t.ease,t.dur,t.delay)}, value: isSelected)`));
  an.forEach(a=>{const k=kfObj(a.name);L.push(`// @keyframes ${a.name}\n${k?Object.entries(k).map(([s,d])=>`//   ${s}: ${Object.entries(d).map(([p,v])=>p+': '+v).join('; ')}`).join('\n'):''}\nwithAnimation(${ease(a.ease,a.dur,a.delay)}${a.iter==='infinite'?`.repeatForever(autoreverses: ${/alternate/.test(a.dir)})`:+a.iter>1?`.repeatCount(${a.iter}, autoreverses: ${/alternate/.test(a.dir)})`:''}) {\n    phase = 1 // drive the keyframe values from phase\n}`)});
  states.forEach(s=>L.push(`// when ${s.trig.map(trigName).join(' + ')}:\n//   ${s.css.split(';').map(x=>x.trim()).filter(Boolean).join('\n//   ')}`));
  if(L.length===1)L.push('// No motion or state styles on this layer. Try its parent (↑).');
  return L.join('\n\n');
}
function hl(code,lang){let h=esc(code);
  if(lang==='css')h=h.replace(/(\/\*[\s\S]*?\*\/)/g,'<span class="c">$1</span>').replace(/^(\s+)([\w-]+)(:)/gm,'$1<span class="k">$2</span>$3');
  else if(lang==='json')h=h.replace(/(&quot;[^&]*?&quot;)(\s*:)/g,'<span class="k">$1</span>$2').replace(/(:\s*)(-?\d+\.?\d*)/g,'$1<span class="n">$2</span>');
  else h=h.replace(/(\/\/[^\n]*)/g,'<span class="c">$1</span>').replace(/(&quot;[^&\n]*?&quot;)/g,'<span class="s">$1</span>');
  return h}
const codeBlock=(code,lang)=>`<div class="dv-code"><button class="dv-cp" data-copy="${esc(code)}">Copy</button><pre>${hl(code,lang)}</pre></div>`;
const langSel=()=>`<select class="dv-lang" data-lang>${LANGS.map(([k,n])=>`<option value="${k}"${k===LANG?' selected':''}>${n}</option>`).join('')}</select>`;

/* ================= behaviour notes ================= */
function behaviour(el){
  const out=[],cs=getComputedStyle(el),btn=el.closest('button,a,[role="button"],[role="tab"],input,textarea,label');
  if(btn===el){const t=el.tagName.toLowerCase(),[w,h]=sizeOf(el),ok=w>=44&&h>=44;
    out.push(`<span class="dv-pill b">${t==='input'||t==='textarea'?'Text input':'Tap target'}</span>${fmt(w)} × ${fmt(h)} <span class="dv-pill ${ok?'g':'o'}">${ok?'≥ 44 ok':'under 44pt / 48dp'}</span>`);}
  else if(btn)out.push(`Part of <b>${esc(nm(btn))}</b>. Select it (↑) for its tap states.`);
  ['aria-pressed','aria-selected','aria-expanded','aria-checked','aria-label','role'].forEach(a=>{if(el.hasAttribute(a))out.push(`<span class="dv-pill">${a}</span>${esc(el.getAttribute(a))}`)});
  [...el.attributes].filter(a=>a.name.startsWith('data-')).forEach(a=>out.push(`<span class="dv-pill">${esc(a.name)}</span>${esc(a.value)} <i style="color:#6E6E74;font-style:normal">action hook</i>`));
  if(/(auto|scroll)/.test(cs.overflowX)&&el.scrollWidth>el.clientWidth+1)out.push(`<span class="dv-pill b">Horizontal scroll</span>${cs.scrollSnapType!=='none'?'snap '+cs.scrollSnapType:'free scroll'}${pxv(cs.scrollPaddingLeft)?' · padding '+cs.scrollPaddingLeft:''}`);
  if(/(auto|scroll)/.test(cs.overflowY)&&el.scrollHeight>el.clientHeight+1)out.push(`<span class="dv-pill b">Vertical scroll</span>${cs.overscrollBehaviorY!=='auto'?'overscroll '+cs.overscrollBehaviorY:''}`);
  if(cs.scrollSnapAlign&&cs.scrollSnapAlign!=='none')out.push(`<span class="dv-pill">Snap align</span>${cs.scrollSnapAlign}`);
  if(cs.position==='sticky')out.push(`<span class="dv-pill b">Sticky</span>top ${cs.top}`);
  if(cs.touchAction&&cs.touchAction!=='auto')out.push(`<span class="dv-pill">Touch action</span>${cs.touchAction}`);
  if(cs.pointerEvents==='none')out.push(`<span class="dv-pill o">Not tappable</span>pointer-events: none`);
  if(cs.userSelect==='none'&&btn!==el)out.push(`<span class="dv-pill">user-select</span>none`);
  return out;
}

/* ================= panel ================= */
let tab='inspect';
const row=(k,v,copy,cls='')=>`<button class="dv-row ${cls}" data-copy="${esc(copy??String(v).replace(/<[^>]+>/g,''))}"><span>${k}</span><b>${v}</b></button>`;
const sw=c=>`<i class="dv-sw" style="--c:${ccss(c)}"></i>`;
const sec=(t,b,x='')=>`<section class="dv-sec"><h4>${t}${x}</h4>${b}</section>`;
function render(){
  if(!sel||!document.contains(sel)){sel=null;PAN.innerHTML=`<div class="dv-empty"><b>Select a layer</b>Hover any frame to see its layers. Click to inspect spacing, type, colour and interactions. With a layer selected, hover another to measure the distance between them.</div>`;$$('.dv-flab',R).forEach(x=>x.classList.remove('cur'));frameList();draw();return}
  $$('.dv-flab',R).forEach(x=>x.classList.toggle('cur',x.parentElement===selFrame()));frameList();
  const f=frames.find(x=>x.el===selFrame()),isF=sel.classList.contains('screen')&&inFrame(sel);
  const anc=[];let n=sel;while(n&&inFrame(n)&&!n.classList.contains('dv-fbox')&&!n.classList.contains('device')){anc.unshift(n);n=n.parentElement}
  const bc=anc.slice(-5).map((a,i,arr)=>`<button data-anc="${anc.indexOf(a)}">${esc(i===0&&anc.indexOf(a)===0?'Frame':nm(a))}</button>`).join('<span>›</span>');
  window.__dvAnc=anc;
  let h=`<div class="dv-ph2"><div class="dv-nm">${esc(isF?(f?.label||'Frame'):nm(sel))}</div><div class="dv-sub">${esc(f?f.row+' · '+f.label:'')} · ${FW} wide</div><div class="dv-bc">${bc}</div></div>`;
  if(isF){PAN.innerHTML=h+frameSummary(sel);draw();return}
  h+=`<div class="dv-tabs" role="tablist"><button role="tab" data-tab="inspect" aria-selected="${tab==='inspect'}">Inspect</button><button role="tab" data-tab="inter" aria-selected="${tab==='inter'}">Interactions</button></div><div class="dv-body">`;
  h+=tab==='inspect'?inspectHTML(sel):interHTML(sel);
  PAN.innerHTML=h+'</div>';draw();
}
function inspectHTML(el){
  const o=props(el);let h='';
  h+=sec('Layout',`<div class="dv-grid">${row('W',fmt(o.w))}${row('H',fmt(o.h))}${row('X',fmt(o.x))}${row('Y',fmt(o.y))}</div>`+
    (/flex|grid/.test(o.display)?`<div class="dv-grid" style="margin-top:4px">${row('Display',o.display+(o.display.includes('flex')?' · '+o.dir:''),null,'wide')}${row('Justify',o.jc)}${row('Align',o.ai)}${!/normal/.test(o.gap)?row('Gap',o.gap,null,'wide'):''}</div>`:'')+
    `<div class="dv-grid" style="margin-top:4px">${o.radius?row('Radius',o.radius):''}${o.pos!=='static'?row('Position',o.pos):''}${o.z!=='auto'?row('Z-index',o.z):''}${o.ov!=='visible'?row('Overflow',o.ov):''}</div>`,`<small>1px = 1pt = 1dp at ${FW}</small>`);
  const P=o.pad,M=o.mar;
  h+=sec('Spacing',`<div class="dv-bm"><span class="lb">margin</span><em class="t">${fmt(M[0])}</em><em class="r">${fmt(M[1])}</em><em class="b">${fmt(M[2])}</em><em class="l">${fmt(M[3])}</em><div class="in"><span class="lb">padding</span><em class="t">${fmt(P[0])}</em><em class="r">${fmt(P[1])}</em><em class="b">${fmt(P[2])}</em><em class="l">${fmt(P[3])}</em><div class="ct">${fmt(o.w-P[1]-P[3]-o.bw[1]-o.bw[3])} × ${fmt(o.h-P[0]-P[2]-o.bw[0]-o.bw[2])}</div></div></div>
    <div class="dv-grid" style="margin-top:6px">${row('Padding',box4(P.map(x=>x+'px')))}${row('Margin',box4(M.map(x=>x+'px')))}</div>`);
  if(o.ty){const t=o.ty;const lum=t.col?(t.col.r*.299+t.col.g*.587+t.col.b*.114)/255:1;h+=sec('Typography',`<div class="dv-ty" style="${lum<.45?'background:#E8E8EA;':''}font-family:${esc(t.ff)};font-size:${Math.min(t.size,22)}px;font-weight:${t.wt};letter-spacing:${t.ls}px;${t.col?'color:'+ccss(t.col):''};text-transform:${t.tt}">${esc(o.text||'Ag')}</div><div class="dv-grid">${row('Font',esc(t.fam),t.fam,'wide')}${row('Size',fmt(t.size))}${row('Weight',t.wt)}${row('Line height',t.lh==='normal'?'normal':fmt(t.lh)+' <i style="color:#6E6E74;font-style:normal">'+fmt(t.lh/t.size*100)/1+'%</i>',t.lh==='normal'?'normal':fmt(t.lh)+'px')}${row('Letter sp.',fmt(t.ls))}${t.col?row('Color',sw(t.col)+cstr(t.col),cstr(t.col),'wide'):''}${t.tt!=='none'?row('Case',t.tt):''}${!/start|left/.test(t.ta)?row('Align',t.ta):''}</div>`+(o.text?`<div style="margin-top:4px">${row('Content',esc(o.text.length>60?o.text.slice(0,60)+'…':o.text),o.text,'wide wrap')}</div>`:''))}
  let fills='';if(o.bg&&o.bg.a>0)fills+=row('Fill',sw(o.bg)+cstr(o.bg),cstr(o.bg),'wide');
  if(o.bgi){colorsIn(o.bgi).forEach((c,i)=>fills+=row(i?'':'Gradient',sw(c)+cstr(c),cstr(c),'wide'));fills+=row('Image',esc(o.bgi.length>80?o.bgi.slice(0,80)+'…':o.bgi),o.bgi,'wide wrap')}
  if(o.src)fills+=row('Asset',esc(o.src),o.src,'wide wrap');
  if(o.bw.some(Boolean)&&o.bc&&o.bs!=='none')fills+=row('Stroke',sw(o.bc)+`${box4(o.bw.map(x=>x+'px'))} ${cstr(o.bc)}`,`${o.bw[0]}px ${o.bs} ${cstr(o.bc)}`,'wide');
  if(o.svg){const cs=o.cs,fc=pcol(cs.fill),sk=pcol(cs.stroke);if(fc&&fc.a)fills+=row('SVG fill',sw(fc)+cstr(fc),cstr(fc),'wide');if(sk&&sk.a&&cs.stroke!=='none')fills+=row('SVG stroke',sw(sk)+cstr(sk)+' · '+cs.strokeWidth,cstr(sk),'wide')}
  if(fills)h+=sec('Fill & stroke',`<div class="dv-grid">${fills}</div>`);
  let fx='';if(o.sh){colorsIn(o.sh).slice(0,3);fx+=row('Shadow',esc(o.sh),o.sh,'wide wrap')}
  if(o.bf!=='none')fx+=row('Backdrop',esc(o.bf),o.bf,'wide wrap');if(o.fl!=='none')fx+=row('Filter',esc(o.fl),o.fl,'wide wrap');
  if(o.op<1)fx+=row('Opacity',Math.round(o.op*100)+'%',o.op+'');if(o.blend!=='normal')fx+=row('Blend',o.blend);
  const mk=o.cs.maskImage||o.cs.webkitMaskImage;if(mk&&mk!=='none')fx+=row('Mask',esc(mk.length>70?mk.slice(0,70)+'…':mk),mk,'wide wrap');
  if(fx)h+=sec('Effects',`<div class="dv-grid">${fx}</div>`);
  const code=LANG==='css'?cssCode(el,o):LANG==='compose'?composeCode(el,o):LANG==='swiftui'?swiftCode(el,o):jsonSpec(el,o);
  h+=sec('Code',codeBlock(code,LANG),langSel());
  return h;
}
function interHTML(el){
  const cs=getComputedStyle(el),tr=transitions(cs),an=[...animations(cs),...animations(getComputedStyle(el,'::before')).map(a=>({...a,pe:'::before'})),...animations(getComputedStyle(el,'::after')).map(a=>({...a,pe:'::after'}))];
  const states=stateRules(el);let h='';
  const bh=behaviour(el);h+=sec('Behaviour',bh.length?bh.map(b=>`<div class="dv-note" style="margin-bottom:6px">${b}</div>`).join(''):'<div class="dv-note">Static layer. No tap target, scroll or state hooks here. Try the parent (↑).</div>');
  h+=sec('Transitions',tr.length?tr.map(t=>`<div class="dv-tr" data-copy="${esc(`transition: ${t.prop} ${t.dur}ms ${t.ease}${t.delay?' '+t.delay+'ms':''};`)}">${curve(t.ease)}<div><b>${esc(t.prop)} · ${t.dur}ms${t.delay?` +${t.delay}ms`:''}</b><small>${esc(t.ease)}${(bez(t.ease)||[]).some(v=>v>1||v<0)?' · overshoots (spring feel)':''}</small></div></div>`).join(''):'<div class="dv-note">No transitions on this layer.</div>',tr.length?`<small>${tr.length}</small>`:'');
  if(an.length)h+=sec('Animations',an.map(a=>{const k=KF?.[a.name]||(indexCSS(),KF[a.name]);return `<div class="dv-tr" data-copy="${esc(k?k.cssText:a.name)}">${curve(a.ease)}<div><b>@${esc(a.name)}${a.pe?' '+a.pe:''} · ${a.dur}ms</b><small>${esc(a.ease)} · ${a.iter==='infinite'?'loops':a.iter+'×'} · ${a.dir}${a.delay?` · delay ${a.delay}ms`:''}</small></div></div>`}).join(''));
  h+=sec('States',states.length?states.map(s=>`<div class="dv-st"><header>${s.trig.map(t=>`<span class="dv-pill ${s.active?'g':''}">${esc(trigName(t))}</span>`).join('')}${s.active?'<span class="dv-pill g">active now</span>':''}${s.pe?`<span class="dv-pill">${esc(s.pe)}</span>`:''}</header><pre><i>${esc(s.sel)}</i>\n${esc(s.css.split(';').map(x=>x.trim()).filter(Boolean).join(';\n'))}</pre></div>`).join(''):'<div class="dv-note">No hover, pressed, selected or toggled styles reach this layer.</div>',states.length?`<small>${states.length} rule${states.length>1?'s':''}</small>`:'');
  h+=sec('Paste into your IDE',codeBlock(interCode(el,{tr,an,states}),LANG),langSel());
  return h;
}
function frameSummary(fr){
  const pal=new Map(),typ=new Map();let n=0;
  for(const el of fr.querySelectorAll('*')){if(++n>6000)break;if(!vis(el))continue;const cs=getComputedStyle(el);if(cs.visibility==='hidden'||cs.opacity==='0')continue;
    const add=(c,k)=>{if(!c||c.a<.02)return;const key=cstr(c);const v=pal.get(key)||{c,n:0,k:new Set()};v.n++;v.k.add(k);pal.set(key,v)};
    if(isText(el)){add(pcol(cs.color),'text');const t=`${cs.fontFamily.split(',')[0].replace(/["']/g,'')}|${pxv(cs.fontSize)}|${cs.fontWeight}|${cs.lineHeight==='normal'?'normal':fmt(pxv(cs.lineHeight))}|${cs.letterSpacing==='normal'?0:fmt(pxv(cs.letterSpacing))}`;typ.set(t,(typ.get(t)||0)+1)}
    add(pcol(cs.backgroundColor),'fill');if(cs.backgroundImage!=='none')colorsIn(cs.backgroundImage).forEach(c=>add(c,'gradient'));if(pxv(cs.borderTopWidth))add(pcol(cs.borderTopColor),'stroke')}
  const P=[...pal.values()].sort((a,b)=>b.n-a.n).slice(0,24),T=[...typ.entries()].sort((a,b)=>pxv(b[0].split('|')[1])-pxv(a[0].split('|')[1])||b[1]-a[1]).slice(0,24);
  const tokens=`/* ${FW}×${FH} frame tokens */\n:root {\n${P.map((p,i)=>`  --color-${i+1}: ${p.c.a<1?ccss(p.c):hex(p.c)}; /* ${[...p.k].join(', ')} · ×${p.n} */`).join('\n')}\n}\n\n${T.map(([k])=>{const [f,s,w,l,ls]=k.split('|');return `.text-${s}-${w} { font: ${w} ${s}px/${l==='normal'?'normal':l+'px'} "${f}"; letter-spacing: ${ls}px; }`}).join('\n')}`;
  return `<div class="dv-body">`+sec('Frame',`<div class="dv-grid">${row('W',FW)}${row('H',fmt(fr.offsetHeight))}${row('Safe area top','54')}${row('Bottom bar','34')}</div>`)+
   sec('Colours used',`<div class="dv-pal">${P.map(p=>row(`<span style="display:flex;align-items:center;gap:8px;color:#E8E8E8">${sw(p.c)}${cstr(p.c)}</span>`,`<i style="font-style:normal;color:#6E6E74">${[...p.k].join(' · ')} ×${p.n}</i>`,cstr(p.c),'wide')).join('')}</div>`,`<small>${pal.size} total</small>`)+
   sec('Text styles',`<div class="dv-pal">${T.map(([k,c])=>{const [f,s,w,l,ls]=k.split('|');return row(`<span style="color:#E8E8E8">${f} ${s}/${l==='normal'?'auto':l}</span>`,`${w}${+ls?` · ${ls}`:''} <i style="font-style:normal;color:#6E6E74">×${c}</i>`,`font: ${w} ${s}px/${l==='normal'?'normal':l+'px'} "${f}";${+ls?` letter-spacing: ${ls}px;`:''}`,'wide')}).join('')}</div>`,`<small>${typ.size} styles</small>`)+
   sec('Tokens',codeBlock(tokens,'css'))+`</div>`;
}
PAN.addEventListener('click',e=>{
  const a=e.target.closest('[data-anc]');if(a){sel=window.__dvAnc[+a.dataset.anc];render();return}
  const t=e.target.closest('[data-tab]');if(t){tab=t.dataset.tab;render();return}
  const c=e.target.closest('[data-copy]');if(c&&!e.target.closest('select'))copy(c.dataset.copy);
});
PAN.addEventListener('change',e=>{if(e.target.matches('[data-lang]')){LANG=e.target.value;try{localStorage.setItem('dv-lang',LANG)}catch(_){}render()}});

/* ================= keys ================= */
window.addEventListener('keydown',e=>{
  const typing=/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)||document.activeElement?.isContentEditable;
  if(e.shiftKey&&(e.key==='D'||e.key==='d')&&!typing&&!e.metaKey&&!e.ctrlKey){e.preventDefault();R.classList.contains('open')?closeDev():openDev();return}
  if(!R.classList.contains('open'))return;
  if(e.key===' '&&!typing){space=true;VP.classList.add('space');e.preventDefault()}
  if(e.key==='Escape'){e.preventDefault();if(sel){sel=null;render()}}
  else if(sel&&(e.key==='ArrowUp'||(e.key==='Enter'&&e.shiftKey))){e.preventDefault();const p=sel.parentElement;if(p&&inFrame(p)&&!p.classList.contains('device')&&!p.classList.contains('dv-fbox')){sel=p;render()}}
  else if(sel&&e.key==='Enter'){e.preventDefault();const c=[...sel.children].find(vis);if(c){sel=c;render()}}
  else if(sel&&(e.key==='ArrowDown'||e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();const sib=e.key==='ArrowLeft'?sel.previousElementSibling:e.key==='ArrowRight'?sel.nextElementSibling:[...sel.children].find(vis);if(sib){sel=sib;render()}}
  else if(e.shiftKey&&e.key==='!'){e.preventDefault();fit()}
  else if(e.shiftKey&&e.key===')'){e.preventDefault();const v=VP.getBoundingClientRect();zoomAt(v.left+v.width/2,v.top+v.height/2,1/sc)}
  else if((e.key==='='||e.key==='+')&&!e.metaKey&&!e.ctrlKey){const v=VP.getBoundingClientRect();zoomAt(v.left+v.width/2,v.top+v.height/2,1.25)}
  else if(e.key==='-'&&!e.metaKey&&!e.ctrlKey){const v=VP.getBoundingClientRect();zoomAt(v.left+v.width/2,v.top+v.height/2,.8)}
  else return;
  e.stopPropagation();
},true);
window.addEventListener('keyup',e=>{if(e.key===' '){space=false;VP.classList.remove('space')}},true);

/* ================= open / close ================= */
async function openDev(){
  if(R.classList.contains('open'))return;R.classList.add('open');indexCSS();render();
  if(!CAT){W.innerHTML='';$('#dvProg',R).classList.add('on');$('#dvProgT',R).textContent='Reading titles';await scanTitles()}
  base=getState();
  $('#dvBase',R).innerHTML=CASES.map(([c,cn])=>`<optgroup label="${cn}">${(CAT[c]||[]).map((t,i)=>`<option value="${c}:${i}"${c===base.c&&i===base.t?' selected':''}>${esc(t)}</option>`).join('')}</optgroup>`).join('');
  try{if(location.hash!=='#dev')history.replaceState(null,'',location.pathname+location.search+'#dev')}catch(e){}
  renderSet(curSet);
}
function closeDev(){R.classList.remove('open');OV.innerHTML='';try{if(location.hash==='#dev')history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
window.cdpDevMode={open:openDev,close:closeDev};
if(location.hash==='#dev')setTimeout(openDev,600);
})();
