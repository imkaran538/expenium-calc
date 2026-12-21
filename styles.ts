// All app styles. ui.ts adds them to the page.

// Background doodle on the sign-in screen (used by both mask and -webkit-mask).
const PATTERN = `url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20width%3D%22360%22%20height%3D%22360%22%20fill%3D%22none%22%20stroke%3D%22%23000%22%20stroke-width%3D%221.2%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20transform%3D%22translate%2834%2028%29%20rotate%28-19%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M3%206h18v12H3zM3%2010h18M6%2015h4%22/%3E%3Cpath%20transform%3D%22translate%2889%2031%29%20rotate%28-19%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M4%209h16v4H4zM6%2013v8h12v-8M12%209v12M12%209C6%209%208%202%2012%209c4-7%206%200%200%200%22/%3E%3Cpath%20transform%3D%22translate%28154%2027%29%20rotate%2811%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M11%204a8%208%200%20108%209h-8zM14%203a7%207%200%20016%207h-6z%22/%3E%3Cpath%20transform%3D%22translate%28206%2029%29%20rotate%286%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M6%203h12v18H6zM9%206h6v3H9zM9%2013h.1M12%2013h.1M15%2013h.1M9%2017h.1M12%2017h.1M15%2017h.1%22/%3E%3Cpath%20transform%3D%22translate%28274%2032%29%20rotate%2824%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M2%204h3l3%2011h10l3-8H6M9%2020h.1M17%2020h.1%22/%3E%3Cpath%20transform%3D%22translate%28331%2033%29%20rotate%2812%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M5%208h14l1%2013H4zM9%2011V6a3%203%200%20016%200v5%22/%3E%3Cpath%20transform%3D%22translate%2833%2091%29%20rotate%28-6%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M4%205h16v16H4zM4%2010h16M8%203v4M16%203v4%22/%3E%3Cpath%20transform%3D%22translate%2889%2088%29%20rotate%2819%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M5%204h14v13H5zM5%2011h14M8%2017v3M16%2017v3M8%2014h.1M16%2014h.1%22/%3E%3Cpath%20transform%3D%22translate%28149%2087%29%20rotate%2811%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M5%208h11v7a5%205%200%2001-5%205h-1a5%205%200%2001-5-5zM16%2010h2a3%203%200%20010%206h-2M9%203v2M12%203v2%22/%3E%3Cpath%20transform%3D%22translate%28210%2094%29%20rotate%286%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M3%208h16a2%202%200%20012%202v8a2%202%200%2001-2%202H5a2%202%200%2001-2-2zM3%208l12-4v4M16%2014h2%22/%3E%3Cpath%20transform%3D%22translate%28271%2093%29%20rotate%28-7%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M12%203a9%209%200%20100%2018a9%209%200%20100-18M9%208h6M9%2011h6M9%208c5%200%205%206%200%206l5%204%22/%3E%3Cpath%20transform%3D%22translate%28327%2087%29%20rotate%287%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M3%2011l9-8%209%208M5%2010v10h14V10M10%2020v-6h4v6%22/%3E%3Cpath%20transform%3D%22translate%2832%20148%29%20rotate%2823%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M5%2013a7%205%200%201014%200a7%205%200%2010-14%200M19%2011h2v4h-2M8%2017v3M16%2017v3M10%2011h4%22/%3E%3Cpath%20transform%3D%22translate%2891%20148%29%20rotate%286%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M5%203h14v18l-3-2-2%202-2-2-2%202-2-2-3%202zM8%208h8M8%2012h8%22/%3E%3Cpath%20transform%3D%22translate%28152%20146%29%20rotate%2817%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M4%2020v-9M10%2020V4M16%2020v-6M2%2020h20%22/%3E%3Cpath%20transform%3D%22translate%28207%20154%29%20rotate%2811%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M2%204h3l3%2011h10l3-8H6M9%2020h.1M17%2020h.1%22/%3E%3Cpath%20transform%3D%22translate%28271%20151%29%20rotate%2819%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M4%2020v-9M10%2020V4M16%2020v-6M2%2020h20%22/%3E%3Cpath%20transform%3D%22translate%28331%20153%29%20rotate%2812%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M5%203h14v18l-3-2-2%202-2-2-2%202-2-2-3%202zM8%208h8M8%2012h8%22/%3E%3Cpath%20transform%3D%22translate%2833%20207%29%20rotate%28-20%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M3%2011l9-8%209%208M5%2010v10h14V10M10%2020v-6h4v6%22/%3E%3Cpath%20transform%3D%22translate%2890%20213%29%20rotate%2819%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M6%203h12v18H6zM9%206h6v3H9zM9%2013h.1M12%2013h.1M15%2013h.1M9%2017h.1M12%2017h.1M15%2017h.1%22/%3E%3Cpath%20transform%3D%22translate%28147%20206%29%20rotate%2821%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M5%208h14l1%2013H4zM9%2011V6a3%203%200%20016%200v5%22/%3E%3Cpath%20transform%3D%22translate%28210%20213%29%20rotate%28-7%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M5%204h14v13H5zM5%2011h14M8%2017v3M16%2017v3M8%2014h.1M16%2014h.1%22/%3E%3Cpath%20transform%3D%22translate%28272%20211%29%20rotate%28-24%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M12%203a9%209%200%20100%2018a9%209%200%20100-18M9%208h6M9%2011h6M9%208c5%200%205%206%200%206l5%204%22/%3E%3Cpath%20transform%3D%22translate%28333%20211%29%20rotate%28-15%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M4%205h16v16H4zM4%2010h16M8%203v4M16%203v4%22/%3E%3Cpath%20transform%3D%22translate%2827%20273%29%20rotate%28-22%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M5%208h11v7a5%205%200%2001-5%205h-1a5%205%200%2001-5-5zM16%2010h2a3%203%200%20010%206h-2M9%203v2M12%203v2%22/%3E%3Cpath%20transform%3D%22translate%2889%20270%29%20rotate%28-17%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M4%209h16v4H4zM6%2013v8h12v-8M12%209v12M12%209C6%209%208%202%2012%209c4-7%206%200%200%200%22/%3E%3Cpath%20transform%3D%22translate%28149%20272%29%20rotate%280%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M3%206h18v12H3zM3%2010h18M6%2015h4%22/%3E%3Cpath%20transform%3D%22translate%28213%20267%29%20rotate%28-15%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M3%208h16a2%202%200%20012%202v8a2%202%200%2001-2%202H5a2%202%200%2001-2-2zM3%208l12-4v4M16%2014h2%22/%3E%3Cpath%20transform%3D%22translate%28273%20272%29%20rotate%2810%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M11%204a8%208%200%20108%209h-8zM14%203a7%207%200%20016%207h-6z%22/%3E%3Cpath%20transform%3D%22translate%28330%20268%29%20rotate%282%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M5%2013a7%205%200%201014%200a7%205%200%2010-14%200M19%2011h2v4h-2M8%2017v3M16%2017v3M10%2011h4%22/%3E%3Cpath%20transform%3D%22translate%2834%20330%29%20rotate%2820%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M4%2020v-9M10%2020V4M16%2020v-6M2%2020h20%22/%3E%3Cpath%20transform%3D%22translate%2892%20331%29%20rotate%2818%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M5%208h14l1%2013H4zM9%2011V6a3%203%200%20016%200v5%22/%3E%3Cpath%20transform%3D%22translate%28152%20329%29%20rotate%28-16%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M4%209h16v4H4zM6%2013v8h12v-8M12%209v12M12%209C6%209%208%202%2012%209c4-7%206%200%200%200%22/%3E%3Cpath%20transform%3D%22translate%28207%20328%29%20rotate%28-16%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M4%205h16v16H4zM4%2010h16M8%203v4M16%203v4%22/%3E%3Cpath%20transform%3D%22translate%28269%20329%29%20rotate%28-25%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M3%208h16a2%202%200%20012%202v8a2%202%200%2001-2%202H5a2%202%200%2001-2-2zM3%208l12-4v4M16%2014h2%22/%3E%3Cpath%20transform%3D%22translate%28333%20328%29%20rotate%28-9%29%20scale%281.5%29%20translate%28-12%20-12%29%22%20d%3D%22M3%2011l9-8%209%208M5%2010v10h14V10M10%2020v-6h4v6%22/%3E%3Cpath%20d%3D%22M56%2060h8M60%2056v8%22/%3E%3Ccircle%20cx%3D%22120%22%20cy%3D%2260%22%20r%3D%223%22/%3E%3Ccircle%20cx%3D%22180%22%20cy%3D%2260%22%20r%3D%223%22/%3E%3Cpath%20d%3D%22M236%2060h8M240%2056v8%22/%3E%3Cpath%20d%3D%22M296%2060h8M300%2056v8%22/%3E%3Cpath%20d%3D%22M56%20120h8M60%20116v8%22/%3E%3Ccircle%20cx%3D%22120%22%20cy%3D%22120%22%20r%3D%223%22/%3E%3Ccircle%20cx%3D%22180%22%20cy%3D%22120%22%20r%3D%223%22/%3E%3Cpath%20d%3D%22M236%20120h8M240%20116v8%22/%3E%3Cpath%20d%3D%22M296%20120h8M300%20116v8%22/%3E%3Cpath%20d%3D%22M56%20180h8M60%20176v8%22/%3E%3Cpath%20d%3D%22M116%20180h8M120%20176v8%22/%3E%3Cpath%20d%3D%22M176%20180h8M180%20176v8%22/%3E%3Ccircle%20cx%3D%22240%22%20cy%3D%22180%22%20r%3D%223%22/%3E%3Cpath%20d%3D%22M296%20180h8M300%20176v8%22/%3E%3Cpath%20d%3D%22M56%20240h8M60%20236v8%22/%3E%3Ccircle%20cx%3D%22120%22%20cy%3D%22240%22%20r%3D%223%22/%3E%3Ccircle%20cx%3D%22180%22%20cy%3D%22240%22%20r%3D%223%22/%3E%3Ccircle%20cx%3D%22240%22%20cy%3D%22240%22%20r%3D%223%22/%3E%3Ccircle%20cx%3D%22300%22%20cy%3D%22240%22%20r%3D%223%22/%3E%3Cpath%20d%3D%22M56%20300h8M60%20296v8%22/%3E%3Ccircle%20cx%3D%22120%22%20cy%3D%22300%22%20r%3D%223%22/%3E%3Ccircle%20cx%3D%22180%22%20cy%3D%22300%22%20r%3D%223%22/%3E%3Cpath%20d%3D%22M236%20300h8M240%20296v8%22/%3E%3Ccircle%20cx%3D%22300%22%20cy%3D%22300%22%20r%3D%223%22/%3E%3C/svg%3E")`;

const STYLES = `
:root{
  --bg:#f4f6f9;--surface:#fff;--text:#1a2533;--muted:#5a6a7a;--line:#dce2e9;
  --accent:#1d58b8;--accent-ink:#fff;--soft:#e8eff9;--danger:#b42318;--danger-soft:#fdeceb;
  --ok:#15803d;--ok-soft:#dcfce7;--warn:#b45309;--warn-soft:#fef3c7;
  box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);color-scheme:light;
}
@media (prefers-color-scheme:dark){
  :root:not([data-theme="light"]){--bg:#0f151c;--surface:#171f29;--text:#e7ecf1;--muted:#97a5b4;--line:#2a3542;--accent:#6fa6ff;--accent-ink:#0b1420;--soft:#1c2a3d;--danger:#ff8a80;--danger-soft:#3a1f1f;--ok:#4ade80;--ok-soft:#143321;--warn:#fbbf24;--warn-soft:#382812;color-scheme:dark}
}
:root[data-theme="dark"]{--bg:#0f151c;--surface:#171f29;--text:#e7ecf1;--muted:#97a5b4;--line:#2a3542;--accent:#6fa6ff;--accent-ink:#0b1420;--soft:#1c2a3d;--danger:#ff8a80;--danger-soft:#3a1f1f;--ok:#4ade80;--ok-soft:#143321;--warn:#fbbf24;--warn-soft:#382812;color-scheme:dark}
html{scroll-padding-top:env(safe-area-inset-top,0px)}
*,*::before,*::after{box-sizing:border-box}
[hidden]{display:none!important}
body{margin:0;background:var(--bg);color:var(--text);font:400 16px/1.5 "IBM Plex Sans",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.app{max-width:640px;margin:0 auto;padding:12px 16px 100px}
.bar{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px}
h1{font-size:1.35rem;line-height:1.2;margin:0;font-weight:600}
h2{font-size:1rem;margin:0 0 12px;font-weight:600}
.tools{display:flex;gap:8px;align-items:center}
.view{display:grid;gap:14px}
label{display:block;font-size:.85rem;font-weight:500;margin-bottom:4px}
input,select,button{font:inherit;color:inherit}
input,select{width:100%;min-width:0;min-height:44px;padding:8px 10px;background:var(--surface);border:1px solid var(--line);border-radius:8px}
input:focus-visible,select:focus-visible,button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
input[aria-invalid="true"]{border-color:var(--danger)}
.cur{width:auto;min-height:36px;padding:4px 8px}
.card{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:16px}
.sub{margin:-6px 0 12px;color:var(--muted);font-size:.88rem}
.row,.filters{display:grid;gap:12px;grid-template-columns:1fr 1fr;align-items:end}
.row>*,.filters>*{min-width:0}
.w{grid-column:1/-1}
.field{margin-bottom:12px}
.err{color:var(--danger);font-size:.82rem;margin:4px 0 0}
.btns{display:flex;gap:8px;margin-top:4px}
.btn{min-height:44px;padding:8px 16px;border-radius:8px;border:1px solid var(--line);background:var(--surface);cursor:pointer;font-weight:500}
.btn.primary{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);flex:1}
.btn.small{min-height:36px;padding:4px 12px;font-size:.88rem}
.btn.danger{color:var(--danger);border-color:var(--danger)}
.btn.danger.confirm{background:var(--danger);color:#fff}
.btn.paid-btn{color:var(--ok);border-color:var(--ok)}
.badge{display:inline-block;padding:2px 8px;border-radius:999px;font-size:.75rem;font-weight:600;margin-left:6px;vertical-align:middle}
.badge.paid{background:var(--ok-soft);color:var(--ok)}
.badge.unpaid{background:var(--warn-soft);color:var(--warn)}
.hero .lbl,.stat .lbl,.meta{color:var(--muted);font-size:.85rem}
.hero .amt{font-size:clamp(2rem,10vw,2.7rem);font-weight:600;line-height:1.15;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.stats{display:grid;gap:10px;grid-template-columns:repeat(3,1fr)}
.stat{padding:12px}
.stat .big{font-size:1rem;font-weight:600;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.hd{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px}
.hd h2{margin:0}.hd span{color:var(--muted);font-size:.85rem}
.seg{display:inline-flex;border:1px solid var(--line);border-radius:8px;overflow:hidden}
.seg button{border:0;background:transparent;padding:6px 12px;min-height:36px;cursor:pointer;font-weight:500}
.seg button[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink)}
.bud{margin-top:14px}.bud .top,.bk .top{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:.92rem}
.bud .meta{margin-top:4px}.bud .meta.over{color:var(--danger)}
.track{height:6px;background:var(--soft);border-radius:3px;margin-top:5px;overflow:hidden}
.fill{height:100%;border-radius:3px;background:var(--accent)}
.fill.warn{background:#d38b12}.fill.over{background:var(--danger)}
.bk{display:grid;gap:12px;margin:0;padding:0;list-style:none}.bk .v{font-weight:500;font-variant-numeric:tabular-nums}
.dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:8px}
.list{list-style:none;margin:0;padding:0}
.item{display:grid;grid-template-columns:1fr auto;gap:4px 12px;padding:12px 0;border-top:1px solid var(--line)}
.item:first-child{border-top:0;padding-top:0}
.item .name{font-weight:500;overflow-wrap:anywhere}
.item .amount{font-weight:600;font-variant-numeric:tabular-nums;text-align:right}
.item .actions{grid-column:1/-1;display:flex;gap:8px;margin-top:4px;flex-wrap:wrap}
.item.editing{background:var(--soft);margin:0 -16px;padding-left:16px;padding-right:16px;border-radius:8px}
.empty{text-align:center;padding:24px 8px;color:var(--muted)}
.empty strong{display:block;color:var(--text);margin-bottom:4px}
.chart{display:block;width:100%;max-width:560px;height:auto;margin:0 auto}
.chart .bar{fill:var(--accent)}.chart .gl{stroke:var(--line)}.chart .bl{stroke:#d38b12;stroke-width:1.5;stroke-dasharray:4 3}
.chart .tx{fill:var(--muted);font-size:9px}.donut .ctr{fill:var(--text);font-size:3px;font-weight:600}
.donut{display:block;width:100%;max-width:220px;margin:0 auto 12px}.donut .ring{stroke:var(--soft)}
.leg{list-style:none;margin:0;padding:0;display:grid;gap:8px}.leg li{display:flex;justify-content:space-between;gap:8px;font-size:.92rem}
.nav{position:fixed;left:0;right:0;bottom:0;background:var(--surface);border-top:1px solid var(--line);padding-bottom:env(safe-area-inset-bottom,0px);z-index:10}
.nav>div{display:flex;max-width:640px;margin:0 auto}
.nav button{flex:1;border:0;background:none;display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px 10px;min-height:58px;color:var(--muted);font-size:.75rem;font-weight:500;cursor:pointer}
.nav button[aria-selected="true"]{color:var(--accent)}
.nav svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.toast{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom,0px));background:var(--text);color:var(--bg);padding:10px 16px;border-radius:8px;font-size:.9rem;z-index:20;max-width:90%;text-align:center}
.auth{max-width:420px;margin:0 auto;padding:56px 16px}
.auth h1{margin-bottom:4px}
body:not(.in) .app,body:not(.in) .nav{display:none}
.bar{flex-wrap:wrap}.tools{margin-left:auto}
.ttl{display:flex;align-items:center;gap:8px;min-width:0}
.icon{width:44px;height:44px;flex:none;border:1px solid var(--line);border-radius:8px;background:var(--surface);display:grid;place-items:center;cursor:pointer;color:var(--text)}
.icon svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round}
.scrim{position:fixed;inset:0;background:rgba(0,0,0,.4);z-index:45}
.drawer{position:fixed;top:0;bottom:0;left:0;width:min(300px,84vw);background:var(--surface);border-right:1px solid var(--line);transform:translateX(-100%);visibility:hidden;transition:transform .2s,visibility .2s;z-index:50;display:flex;flex-direction:column;gap:16px;padding:calc(20px + env(safe-area-inset-top,0px)) 16px calc(20px + env(safe-area-inset-bottom,0px))}
.drawer.open{transform:none;visibility:visible}
.dh{display:flex;align-items:center;gap:12px;padding-bottom:16px;border-bottom:1px solid var(--line)}
.avatar{width:44px;height:44px;border-radius:50%;background:var(--accent);color:var(--accent-ink);display:grid;place-items:center;font-weight:600;font-size:1.1rem;flex:none}
.uname{font-weight:600;overflow-wrap:anywhere}
.modal{position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:16px;z-index:60}
.modal .card{width:100%;max-width:380px}
@media (prefers-reduced-motion:reduce){.drawer{transition:none}}
.greet{margin:0;font-size:1.05rem;font-weight:600;overflow-wrap:anywhere}
/* brand colours from the logo */
:root{--bg:#f5f6fb;--text:#111a38;--muted:#59627f;--line:#dde1ee;--accent:#0b1e5b;--accent-ink:#fff;--soft:#eaedf7}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#090e22;--surface:#121a36;--text:#eef0f8;--muted:#a0a9c6;--line:#29335a;--accent:#ffb81c;--accent-ink:#0b1e5b;--soft:#1d2750}}
:root[data-theme="dark"]{--bg:#090e22;--surface:#121a36;--text:#eef0f8;--muted:#a0a9c6;--line:#29335a;--accent:#ffb81c;--accent-ink:#0b1e5b;--soft:#1d2750}
.card.hero{--text:#fff;--muted:#c3cbe6;--soft:rgba(255,255,255,.18);--accent:#ffb81c;--danger:#ff9d94;background:#0b1e5b;color:#fff;border-color:#2a3a78;border-bottom:4px solid #ffb81c}
.fill.warn{background:#f97316}
.chart .bl{stroke:var(--muted)}
.nav button[aria-selected="true"]{box-shadow:inset 0 3px 0 #ffb81c}
.brand{display:flex;align-items:center;gap:8px;margin-bottom:10px;font-weight:600;font-size:1.05rem}
.brand img{width:28px;height:28px;border-radius:7px}
.auth-logo{display:block;width:72px;height:72px;border-radius:16px;margin-bottom:12px}
body:not(.in)::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:var(--accent);opacity:.16;-webkit-mask:${PATTERN} 0 0/360px 360px repeat;mask:${PATTERN} 0 0/360px 360px repeat}
`;
