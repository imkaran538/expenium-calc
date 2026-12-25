// Expenium app code. Vercel turns this into app.js when you deploy.
declare var supabase: any, XLSX: any, claude: any;
type Expense = { id: string; name: string; cents: number; date: string; category: string; pay: string; created: number };
type Period = "Weekly" | "Monthly" | "Yearly";
type Recurring = { id: string; name: string; cents: number; period: Period; every: number; category: string; pay: string; paid: boolean; cycleStart: string; loggedExpId: string | null };
type State = { expenses: Expense[]; recurring: Recurring[]; currency: string; budget: { week: number; month: number }; theme: string };
(function(){
  
  var SUPABASE_URL="https://xvbgdtuhuljmivphrcld.supabase.co",SUPABASE_KEY="sb_publishable_XqIvMMPlrG4vxki6iYGC_Q_rDMoTcRC";
  var CATS=[["Food","#c2570c"],["Transport","#1d6fb8"],["Housing","#6a4fb3"],["Utilities","#0f8a7a"],["Shopping","#b8326b"],["Health","#2e8b3d"],["Entertainment","#b8890f"],["Education","#3b5bb0"]];
  var COLORS:{[k:string]:string}={};CATS.forEach(function(c){COLORS[c[0]]=c[1]});COLORS.Other="#6b7785";
  var EXTRA=["#8a5a2b","#2b7a8a","#7a3b8a","#5a8a2b","#a33b3b","#3b6aa3","#8a7a2b","#2b8a5a"];
  function col(c){c=String(c);if(!COLORS[c]){var h=0;for(var i=0;i<c.length;i++)h=(h*31+c.charCodeAt(i))>>>0;COLORS[c]=EXTRA[h%EXTRA.length]}return COLORS[c]}
  var PAYS=["Cash","UPI","Credit card","Fund transfer"],CURRENCIES=["INR","USD","EUR","GBP","AED","AUD","CAD","JPY"];
  var MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  var TITLES={home:"Today",ins:"Insights",bud:"Budget"};
  var state:State={expenses:[],recurring:[],currency:"INR",budget:{week:0,month:0},theme:"auto"};
  var filters={cat:"all",pay:"all",from:"",to:"",sort:"new"};
  var tab="home",per="day",editingId=null,recEditingId=null,confirmId=null,confirmTimer,tt,dl=null,user=null,sb=null,mode="in",custom=[],prevCat="Food",prevRecCat="Food",catTarget="category",welcome="";
  var baseTheme=document.documentElement.getAttribute("data-theme");
  var $=function(id:string):any{return document.getElementById(id)};

  function pad(n){return n<10?"0"+n:""+n}
  function ds(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())}
  function today(){return ds(new Date())}
  function addDays(d,n){return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n)}
  function addMonths(d,m){return new Date(d.getFullYear(),d.getMonth()+m,d.getDate())}
  function addYears(d,y){return new Date(d.getFullYear()+y,d.getMonth(),d.getDate())}
  function weekStart(d){return addDays(d,-((d.getDay()+6)%7))}
  function validDate(s){return typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(new Date(s+"T00:00:00").getTime())}
  function parseDate(s){var p=s.split("-");return new Date(+p[0],+p[1]-1,+p[2])}
  function fmtDate(s){return parseDate(s).toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"})}
  function money(c){try{return new Intl.NumberFormat(undefined,{style:"currency",currency:state.currency}).format(c/100)}catch(e){return (c/100).toFixed(2)+" "+state.currency}}
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
  function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
  function toast(m){var t=$("toast");t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(function(){t.hidden=true},3200)}
  function rng(a,b){var r={c:0,n:0};state.expenses.forEach(function(e){if(e.date>=a&&e.date<=b){r.c+=e.cents;r.n++}});return r}
  function pr(){var n=new Date(),w=weekStart(n);return{t:ds(n),ws:ds(w),we:ds(addDays(w,6)),ms:ds(new Date(n.getFullYear(),n.getMonth(),1)),me:ds(new Date(n.getFullYear(),n.getMonth()+1,0))}}

  function freqLabel(every,period){
    var n=Math.max(1,+every||1);
    var unit={Weekly:n===1?"week":"weeks",Monthly:n===1?"month":"months",Yearly:n===1?"year":"years"}[period]||"months";
    return "Every "+n+" "+unit;
  }
  function nextCycleDate(anchorStr,every,period){
    var base=validDate(anchorStr)?parseDate(anchorStr):new Date();
    var n=Math.max(1,+every||1);
    if(period==="Weekly")return ds(addDays(base,n*7));
    if(period==="Yearly")return ds(addYears(base,n));
    return ds(addMonths(base,n));
  }
  function syncRecurringCycles(){
    if(!user||!state.recurring.length)return;
    var t=today(),changed=false; /* rows are saved one by one */
    state.recurring.forEach(function(r){
      var before=r.paid+"|"+r.cycleStart;
      var every=Math.max(1,+r.every||1);
      var period=(r.period==="Weekly"||r.period==="Yearly")?r.period:"Monthly";
      r.every=every;r.period=period as Period;
      if(!validDate(r.cycleStart))r.cycleStart=t;
      if(r.paid){
        var nextDue=nextCycleDate(r.cycleStart,every,period);
        if(t>=nextDue){
          r.paid=false;
          r.loggedExpId=null;
          r.cycleStart=nextDue;
          changed=true;
        }
      }else{
        var nextReset=nextCycleDate(r.cycleStart,every,period);
        while(t>=nextReset){
          r.cycleStart=nextReset;
          nextReset=nextCycleDate(r.cycleStart,every,period);
          changed=true;
        }
      }
      if(before!==r.paid+"|"+r.cycleStart)saveRec(r);
    });
  }

  function isValid(e){return e&&typeof e.name==="string"&&typeof e.cents==="number"&&isFinite(e.cents)&&e.cents>0&&validDate(e.date)&&e.category&&e.id}
  function load(){try{var t=localStorage.getItem("expense-theme");if(t==="light"||t==="dark")state.theme=t}catch(e){}}
  function save(){try{localStorage.setItem("expense-theme",state.theme)}catch(e){}}
  function toRec(r){return{user_id:user.id,id:r.id,name:r.name,cents:r.cents,period:r.period,every:r.every,category:r.category,pay:r.pay,paid:!!r.paid,cycle_start:r.cycleStart,logged_exp_id:r.loggedExpId||null}}
  function fromRec(x){return{id:x.id,name:x.name,cents:+x.cents,period:x.period,every:x.every,category:x.category,pay:x.pay||"",paid:x.paid,cycleStart:x.cycle_start,loggedExpId:x.logged_exp_id}}
  function saveRec(r){if(!user)return;sb.from("recurring").upsert(toRec(r),{onConflict:"user_id,id"}).then(function(x){if(x.error)toast("Could not save recurring expense. Check your connection.")})}
  /* one-time move of data saved on this phone into the database */
  function move(key,table,conflict,map){
    var a=[];try{a=JSON.parse(localStorage.getItem(key)||"[]")}catch(e){}
    if(!Array.isArray(a)||!a.length)return Promise.resolve();
    return sb.from(table).upsert(a.map(map),{onConflict:conflict,ignoreDuplicates:true}).then(function(x){if(!x.error)try{localStorage.removeItem(key)}catch(e){}});
  }
  function migrate(){
    return Promise.all([
      move("expense-rec:"+user.id,"recurring","user_id,id",function(r){return toRec(Object.assign({},r,{period:(r.period==="Weekly"||r.period==="Yearly")?r.period:"Monthly",every:Math.max(1,+r.every||1),cycleStart:validDate(r.cycleStart)?r.cycleStart:today()}))}),
      move("expense-cats:"+user.id,"categories","user_id,name",function(n){return{user_id:user.id,name:n}})
    ]);
  }

  /* ---------- charts ---------- */
  function buckets(mode){
    var n=new Date(),out=[],i,d,e;
    if(mode==="day"){for(i=13;i>=0;i--){d=addDays(n,-i);out.push({from:ds(d),to:ds(d),label:""+d.getDate(),full:fmtDate(ds(d))})}}
    else if(mode==="week"){for(i=7;i>=0;i--){d=addDays(weekStart(n),-7*i);e=addDays(d,6);out.push({from:ds(d),to:ds(e),label:d.getDate()+" "+MON[d.getMonth()],full:fmtDate(ds(d))+" – "+fmtDate(ds(e))})}}
    else{for(i=5;i>=0;i--){d=new Date(n.getFullYear(),n.getMonth()-i,1);e=new Date(d.getFullYear(),d.getMonth()+1,0);out.push({from:ds(d),to:ds(e),label:MON[d.getMonth()],full:MON[d.getMonth()]+" "+d.getFullYear()})}}
    out.forEach(function(b){b.cents=0;b.n=0;b.cat={}});
    state.expenses.forEach(function(x){out.forEach(function(b){if(x.date>=b.from&&x.date<=b.to){b.cents+=x.cents;b.n++;b.cat[x.category]=(b.cat[x.category]||0)+x.cents}})});
    return out;
  }
  function prog(label,spent,bud){
    var h='<div class="bud"><div class="top"><span>'+label+'</span><span>'+esc(money(spent))+(bud?' of '+esc(money(bud)):'')+'</span></div>';
    if(!bud)return h+'<div class="meta">No budget set</div></div>';
    var p=spent/bud*100,c=p>100?"over":p>=80?"warn":"",l=bud-spent;
    return h+'<div class="track"><div class="fill '+c+'" style="width:'+Math.min(p,100).toFixed(1)+'%"></div></div><div class="meta '+c+'">'+(l>=0?esc(money(l))+' left':esc(money(-l))+' over budget')+'</div></div>';
  }
  function bar(bs,bud){
    var W=360,H=200,L=8,T=20,B=24,n=bs.length,ih=H-T-B,bw=(W-2*L)/n,y0=T+ih,mx=Math.max(1,bud,Math.max.apply(null,bs.map(function(b){return b.cents})));
    var s='<svg class="chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Bar chart of spending"><line class="gl" x1="'+L+'" x2="'+(W-L)+'" y1="'+y0+'" y2="'+y0+'"/><line class="gl" x1="'+L+'" x2="'+(W-L)+'" y1="'+T+'" y2="'+T+'"/><text class="tx" x="'+L+'" y="'+(T-5)+'">'+esc(money(mx))+'</text>';
    bs.forEach(function(b,i){var h=b.cents/mx*ih;s+='<rect class="bar" x="'+(L+i*bw+bw*.18).toFixed(1)+'" y="'+(y0-h).toFixed(1)+'" width="'+(bw*.64).toFixed(1)+'" height="'+h.toFixed(1)+'" rx="3"><title>'+esc(b.full+": "+money(b.cents))+'</title></rect><text class="tx" x="'+(L+(i+.5)*bw).toFixed(1)+'" y="'+(H-8)+'" text-anchor="middle">'+esc(b.label)+'</text>'});
    if(bud){var y=y0-bud/mx*ih;s+='<line class="bl" x1="'+L+'" x2="'+(W-L)+'" y1="'+y+'" y2="'+y+'"/><text class="tx" x="'+(W-L)+'" y="'+(y-4)+'" text-anchor="end">Budget</text>'}
    return s+'</svg>';
  }
  function pie(bs){
    var by={},tot=0,off=0,c;
    bs.forEach(function(b){for(c in b.cat){by[c]=(by[c]||0)+b.cat[c];tot+=b.cat[c]}});
    var cats=Object.keys(by).sort(function(a,b){return by[b]-by[a]});
    if(!tot)return '<div class="empty">No spending in this period.</div>';
    var s='<svg class="donut" viewBox="0 0 42 42" role="img" aria-label="Spending by category"><circle class="ring" cx="21" cy="21" r="15.9155" fill="none" stroke-width="6"/>';
    cats.forEach(function(k){var p=by[k]/tot*100;s+='<circle cx="21" cy="21" r="15.9155" fill="none" stroke="'+col(k)+'" stroke-width="6" stroke-dasharray="'+p.toFixed(3)+' '+(100-p).toFixed(3)+'" stroke-dashoffset="'+(25-off).toFixed(3)+'"><title>'+esc(k+": "+money(by[k]))+'</title></circle>';off+=p});
    s+='<text class="ctr" x="21" y="22.2" text-anchor="middle">'+esc(money(tot))+'</text></svg><ul class="leg">';
    cats.forEach(function(k){s+='<li><span><span class="dot" style="background:'+col(k)+'"></span>'+esc(k)+'</span><span>'+esc(money(by[k]))+' ('+Math.round(by[k]/tot*100)+'%)</span></li>'});
    allCats().forEach(function(k){if(!by[k])s+='<li style="color:var(--muted)"><span><span class="dot" style="background:'+col(k)+'"></span>'+esc(k)+'</span><span>'+esc(money(0))+' (0%)</span></li>'});
    return s+'</ul>';
  }
  function hbars(by,tot){
    if(!tot)return '<li style="color:var(--muted);font-size:.92rem">No spending in this period.</li>';
    return Object.keys(by).sort(function(a,b){return by[b]-by[a]}).map(function(k){var p=Math.round(by[k]/tot*100);
      return '<li><div class="top"><span>'+esc(k)+'</span><span class="v">'+esc(money(by[k]))+' <span style="color:var(--muted);font-weight:400">('+p+'%)</span></span></div><div class="track"><div class="fill" style="width:'+p+'%"></div></div></li>'}).join("");
  }

  /* ---------- lists ---------- */
  function item(e,showDate){
    var ask=confirmId===e.id;
    return '<li class="item'+(editingId===e.id?' editing':'')+'" data-id="'+e.id+'"><div><div class="name">'+esc(e.name)+'</div><div class="meta"><span class="dot" style="background:'+col(e.category)+'"></span>'+esc(e.category)+(showDate?' · '+esc(fmtDate(e.date)):'')+(e.pay?' · '+esc(e.pay):'')+'</div></div><div class="amount">'+esc(money(e.cents))+'</div><div class="actions"><button class="btn small" data-act="edit" aria-label="Edit '+esc(e.name)+'">Edit</button><button class="btn small danger'+(ask?' confirm':'')+'" data-act="delete" aria-label="Delete '+esc(e.name)+'">'+(ask?'Confirm delete':'Delete')+'</button></div></li>';
  }
  function recItem(r){
    var ask=confirmId===r.id,fl=freqLabel(r.every,r.period),nextStr=nextCycleDate(r.cycleStart,r.every,r.period);
    return '<li class="item'+(recEditingId===r.id?' editing':'')+'" data-rec-id="'+r.id+'">'
      +'<div><div class="name">'+esc(r.name)+'<span class="badge '+(r.paid?'paid':'unpaid')+'">'+(r.paid?'Paid':'Unpaid')+'</span></div>'
      +'<div class="meta"><span class="dot" style="background:'+col(r.category)+'"></span>'+esc(r.category)+' · '+esc(fl)+(r.pay?' · '+esc(r.pay):'')+(r.paid?' · Resets '+esc(fmtDate(nextStr)):'')+'</div></div>'
      +'<div class="amount">'+esc(money(r.cents))+'</div>'
      +'<div class="actions">'
      +'<button class="btn small'+(r.paid?'':' paid-btn')+'" data-rec-act="toggle">'+(r.paid?'Mark Unpaid':'Mark Paid')+'</button>'
      +'<button class="btn small" data-rec-act="edit">Edit</button>'
      +'<button class="btn small danger'+(ask?' confirm':'')+'" data-rec-act="delete">'+(ask?'Confirm delete':'Delete')+'</button>'
      +'</div></li>';
  }
  function hist(){
    var f=filters;if(f.from&&f.to&&f.from>f.to)return [];
    var by={new:function(a,b){return a.date<b.date?1:a.date>b.date?-1:b.created-a.created},old:function(a,b){return a.date<b.date?-1:a.date>b.date?1:a.created-b.created},high:function(a,b){return b.cents-a.cents},low:function(a,b){return a.cents-b.cents},cat:function(a,b){return a.category.localeCompare(b.category)||(a.date<b.date?1:-1)}};
    return state.expenses.filter(function(e){return(f.cat==="all"||e.category===f.cat)&&(f.pay==="all"||e.pay===f.pay)&&(!f.from||e.date>=f.from)&&(!f.to||e.date<=f.to)}).sort(by[f.sort]);
  }
  function renderHome(){
    var t=today(),rows=state.expenses.filter(function(e){return e.date===t}).sort(function(a,b){return b.created-a.created});
    var sum=rows.reduce(function(s,e){return s+e.cents},0),p=pr(),b=state.budget;
    $("todayAmt").textContent=money(sum);
    $("todayMeta").textContent=rows.length+(rows.length===1?" expense":" expenses")+" today";
    $("homeBud").innerHTML=(b.week?prog("This week",rng(p.ws,p.we).c,b.week):"")+(b.month?prog("This month",rng(p.ms,p.me).c,b.month):"");
    $("todayCount").textContent=rows.length?rows.length+(rows.length===1?" entry":" entries"):"";
    $("todayList").innerHTML=rows.map(function(e){return item(e,false)}).join("");
    var em=$("todayEmpty");em.hidden=!!rows.length;
    if(!rows.length)em.innerHTML='<strong>No expenses today</strong>Add your first one using the form above.';
  }
  function renderInsights(){
    var p=pr(),b=state.budget;
    $("stats").innerHTML=[["Today",rng(p.t,p.t)],["This week",rng(p.ws,p.we)],["This month",rng(p.ms,p.me)]].map(function(x:any){return '<div class="card stat"><div class="lbl">'+x[0]+'</div><div class="big">'+esc(money(x[1].c))+'</div><div class="meta">'+x[1].n+(x[1].n===1?' expense':' expenses')+'</div></div>'}).join("");
    var bs=buckets(per),has=bs.some(function(x){return x.n}),label={day:"Last 14 days",week:"Last 8 weeks",month:"Last 6 months"}[per];
    $("chart").innerHTML=has?bar(bs,per==="week"?b.week:per==="month"?b.month:0):'<div class="empty"><strong>No spending to chart yet</strong>Add expenses on the Home tab to see your trend.</div>';
    $("pieSub").textContent=label;$("paySub").textContent=label;
    $("pie").innerHTML=pie(bs);
    var f0=bs[0].from,f1=bs[bs.length-1].to,pb={},pt=0;
    state.expenses.forEach(function(e){if(e.date>=f0&&e.date<=f1){var k=e.pay||"Not recorded";pb[k]=(pb[k]||0)+e.cents;pt+=e.cents}});
    $("payBars").innerHTML=hbars(pb,pt);
    var rows=bs.filter(function(x){return x.n}).reverse();
    $("plist").innerHTML=rows.map(function(x){return '<li class="item"><div><div class="name">'+esc(x.full)+'</div><div class="meta">'+x.n+(x.n===1?' expense':' expenses')+'</div></div><div class="amount">'+esc(money(x.cents))+'</div></li>'}).join("");
    $("plEmpty").hidden=!!rows.length;if(!rows.length)$("plEmpty").innerHTML='<strong>No totals yet</strong>Totals appear once you add expenses.';
  }
  function renderRecurring(){
    syncRecurringCycles();
    var list=state.recurring,unpaidTot=list.filter(function(r){return !r.paid}).reduce(function(s,r){return s+r.cents},0);
    $("recSum").textContent=list.length?("Unpaid: "+money(unpaidTot)):"";
    $("recList").innerHTML=list.map(recItem).join("");
    var em=$("recEmpty");em.hidden=!!list.length;
    if(!list.length)em.innerHTML='<strong>No recurring expenses</strong>Add rent, subscriptions, or bills above.';
  }
  function renderBudget(){
    var p=pr(),b=state.budget,rows=hist(),all=state.expenses,f=filters;
    $("bars").innerHTML=prog("This week",rng(p.ws,p.we).c,b.week)+prog("This month",rng(p.ms,p.me).c,b.month);
    renderRecurring();
    var sum=rows.reduce(function(s,e){return s+e.cents},0);
    $("histSum").textContent=!all.length?"":(f.from&&f.to&&f.from>f.to)?"The start date is after the end date.":"Showing "+rows.length+" of "+all.length+" · Total "+money(sum);
    $("histList").innerHTML=rows.map(function(e){return item(e,true)}).join("");
    var em=$("histEmpty");em.hidden=!!rows.length;
    if(!all.length)em.innerHTML='<strong>No history yet</strong>Expenses you add will be listed here.';
    else if(!rows.length)em.innerHTML='<strong>No expenses match these filters</strong>Try a different category, payment mode or date range.';
  }
  function render(){buildCats();renderHome();renderInsights();renderBudget()}

  /* ---------- form ---------- */
  function setErr(id,msg){var el=$(id+"Err"),i=$(id);el.textContent=msg||"";if(msg)i.setAttribute("aria-invalid","true");else i.removeAttribute("aria-invalid")}
  function validate(){
    var name=$("name").value.trim(),raw=$("amount").value.trim(),date=$("date").value,ok=true,amt=Number(raw),am="";
    setErr("name",name?"":"Enter a name for this expense.");if(!name)ok=false;
    if(!raw)am="Enter an amount.";else if(!isFinite(amt)||amt<=0)am="Amount must be greater than zero.";else if(amt>1e9)am="Amount is too large.";else if(Math.round(amt*100)<=0)am="Amount must be at least 0.01.";
    setErr("amount",am);if(am)ok=false;
    var dm=!date?"Choose a date.":(!validDate(date)?"Enter a valid date.":"");setErr("date",dm);if(dm)ok=false;
    return ok?{name:name,cents:Math.round(amt*100),date:date,category:$("category").value,pay:$("pay").value}:null;
  }
  function resetForm(){
    editingId=null;$("form").reset();$("date").value=today();$("category").value=CATS[0][0];prevCat=CATS[0][0];$("pay").value=PAYS[0];
    ["name","amount","date"].forEach(function(i){setErr(i,"")});
    $("formTitle").textContent="Add expense";$("submitBtn").textContent="Add expense";$("cancelBtn").hidden=true;
  }
  $("form").addEventListener("submit",function(ev){
    ev.preventDefault();var v=validate();if(!v)return;
    var was=editingId,row={name:v.name,cents:v.cents,date:v.date,category:v.category,pay:v.pay},btn=$("submitBtn");
    btn.disabled=true;
    (was?sb.from("expenses").update(row).eq("id",was).select().single():sb.from("expenses").insert(row).select().single()).then(function(r){
      btn.disabled=false;
      if(r.error||!r.data){toast("Could not save. Check your connection and try again.");return}
      var x=fromRow(r.data);
      state.expenses=was?state.expenses.map(function(e){return e.id===was?x:e}):state.expenses.concat([x]);
      resetForm();render();toast(was?"Changes saved.":"Expense added.");$("name").focus();
    });
  });
  $("cancelBtn").addEventListener("click",function(){resetForm();render()});

  /* ---------- recurring form & actions ---------- */
  function syncEveryPrompt(){
    var perVal=$("rPeriod").value;
    var noun=perVal==="Weekly"?"weeks":(perVal==="Yearly"?"years":"months");
    $("rEveryLbl").textContent="Billing frequency ("+noun+")";
  }
  $("rPeriod").addEventListener("change",syncEveryPrompt);

  function validateRec(){
    var name=$("rName").value.trim(),raw=$("rAmount").value.trim(),evRaw=$("rEvery").value.trim(),ok=true;
    var amt=Number(raw),ev=Number(evRaw),am="",evm="";
    setErr("rName",name?"":"Enter a name for this recurring expense.");if(!name)ok=false;
    if(!raw)am="Enter an amount.";else if(!isFinite(amt)||amt<=0)am="Amount must be greater than zero.";else if(amt>1e9)am="Amount is too large.";else if(Math.round(amt*100)<=0)am="Amount must be at least 0.01.";
    setErr("rAmount",am);if(am)ok=false;
    if(!evRaw||!Number.isInteger(ev)||ev<1||ev>120)evm="Enter a whole number between 1 and 120.";
    setErr("rEvery",evm);if(evm)ok=false;
    return ok?{name:name,cents:Math.round(amt*100),period:$("rPeriod").value,every:ev,category:$("rCat").value,pay:$("rPay").value,paid:$("rPaid").value==="true"}:null;
  }
  function resetRecForm(){
    recEditingId=null;$("recForm").reset();$("rPeriod").value="Monthly";$("rEvery").value="1";syncEveryPrompt();
    $("rCat").value=CATS[0][0];prevRecCat=CATS[0][0];$("rPay").value=PAYS[0];$("rPaid").value="false";
    ["rName","rAmount","rEvery"].forEach(function(i){setErr(i,"")});
    $("rSubmitBtn").textContent="Add recurring expense";$("rCancelBtn").hidden=true;
  }
  function logRecurringExpense(rec){
    var row={name:rec.name+" ("+freqLabel(rec.every,rec.period)+")",cents:rec.cents,date:today(),category:rec.category,pay:rec.pay};
    return sb.from("expenses").insert(row).select().single().then(function(res){
      if(res.error||!res.data){toast("Marked paid, but could not log to today's expenses.");return null}
      var x=fromRow(res.data);
      state.expenses=state.expenses.concat([x]);
      return x.id;
    });
  }
  $("recForm").addEventListener("submit",function(ev){
    ev.preventDefault();var v=validateRec();if(!v)return;
    var was=recEditingId,t=today();
    if(was){
      var existing=state.recurring.filter(function(x){return x.id===was})[0];
      var becamePaid=existing&&!existing.paid&&v.paid;
      var updated=Object.assign({},existing,v);
      if(becamePaid)updated.cycleStart=t;
      var finish=function(expId){
        if(expId)updated.loggedExpId=expId;
        state.recurring=state.recurring.map(function(x){return x.id===was?updated:x});
        saveRec(updated);resetRecForm();render();toast("Recurring expense updated.");
      };
      if(becamePaid)logRecurringExpense(updated).then(finish);
      else if(existing&&existing.paid&&existing.loggedExpId){
        var expRow={name:updated.name+" ("+freqLabel(updated.every,updated.period)+")",cents:updated.cents,category:updated.category,pay:updated.pay};
        sb.from("expenses").update(expRow).eq("id",existing.loggedExpId).select().single().then(function(res){
          if(!res.error&&res.data){
            var ux=fromRow(res.data);
            state.expenses=state.expenses.map(function(e){return e.id===existing.loggedExpId?ux:e});
          }
          finish(existing.loggedExpId);
        });
      }else finish(existing?existing.loggedExpId:null);
    }else{
      var itemObj=Object.assign({id:uid(),loggedExpId:null,cycleStart:t},v);
      var finishAdd=function(expId){
        if(expId)itemObj.loggedExpId=expId;
        state.recurring.unshift(itemObj);
        saveRec(itemObj);resetRecForm();render();toast("Recurring expense added.");
      };
      if(v.paid)logRecurringExpense(itemObj).then(finishAdd);
      else finishAdd(null);
    }
  });
  $("rCancelBtn").addEventListener("click",function(){resetRecForm();render()});

  document.addEventListener("click",function(ev){
    var rb:any=(ev.target as Element).closest("button[data-rec-act]");
    if(rb){
      var rid=rb.closest(".item").getAttribute("data-rec-id"),r=state.recurring.filter(function(x){return x.id===rid})[0];if(!r)return;
      var act=rb.dataset.recAct;
      if(act==="toggle"){
        var nextPaid=!r.paid;
        if(nextPaid){
          logRecurringExpense(r).then(function(expId){
            r.paid=true;r.cycleStart=today();r.loggedExpId=expId;saveRec(r);render();toast("Marked as paid & logged to expenses.");
          });
        }else{
          var oldExpId=r.loggedExpId;
          r.paid=false;r.loggedExpId=null;saveRec(r);
          if(oldExpId){
            sb.from("expenses").delete().eq("id",oldExpId).then(function(res){
              if(!res.error)state.expenses=state.expenses.filter(function(x){return x.id!==oldExpId});
              render();toast("Marked as unpaid.");
            });
          }else{render();toast("Marked as unpaid.")}
        }
      }else if(act==="edit"){
        recEditingId=rid;confirmId=null;buildCats();
        $("rName").value=r.name;$("rAmount").value=(r.cents/100).toFixed(2);
        $("rPeriod").value=(r.period==="Weekly"||r.period==="Yearly")?r.period:"Monthly";
        $("rEvery").value=String(Math.max(1,+r.every||1));
        syncEveryPrompt();
        $("rCat").value=r.category;prevRecCat=r.category;$("rPay").value=r.pay||PAYS[0];$("rPaid").value=r.paid?"true":"false";
        ["rName","rAmount","rEvery"].forEach(function(i){setErr(i,"")});
        $("rSubmitBtn").textContent="Save changes";$("rCancelBtn").hidden=false;
        render();$("recCard").scrollIntoView({behavior:"smooth",block:"start"});$("rAmount").focus({preventScroll:true});
      }else if(act==="delete"){
        if(confirmId===rid){
          clearTimeout(confirmTimer);confirmId=null;
          state.recurring=state.recurring.filter(function(x){return x.id!==rid});
          if(recEditingId===rid)resetRecForm();
          render();sb.from("recurring").delete().eq("id",rid).then(function(x){toast(x.error?"Could not delete. Check your connection.":"Recurring expense deleted.")});
        }else{confirmId=rid;render();clearTimeout(confirmTimer);confirmTimer=setTimeout(function(){confirmId=null;render()},4000)}
      }
      return;
    }

    var b:any=(ev.target as Element).closest("button[data-act]");if(!b)return;
    var id=b.closest(".item").getAttribute("data-id"),e=state.expenses.filter(function(x){return x.id===id})[0];if(!e)return;
    if(b.dataset.act==="edit"){
      setTab("home");editingId=id;confirmId=null;buildCats();
      $("name").value=e.name;$("amount").value=(e.cents/100).toFixed(2);$("date").value=e.date;$("category").value=e.category;prevCat=e.category;$("pay").value=e.pay||PAYS[0];
      ["name","amount","date"].forEach(function(i){setErr(i,"")});
      $("formTitle").textContent="Edit expense";$("submitBtn").textContent="Save changes";$("cancelBtn").hidden=false;
      render();$("formCard").scrollIntoView({behavior:"smooth",block:"start"});$("name").focus({preventScroll:true});
    }else if(confirmId===id){
      clearTimeout(confirmTimer);confirmId=null;sb.from("expenses").delete().eq("id",id).then(function(r){if(r.error){toast("Could not delete. Check your connection.");render();return}state.expenses=state.expenses.filter(function(x){return x.id!==id});if(editingId===id)resetForm();render();toast("Expense deleted.")});
    }else{confirmId=id;render();clearTimeout(confirmTimer);confirmTimer=setTimeout(function(){confirmId=null;render()},4000)}
  });

  /* ---------- tabs, filters, budgets, theme ---------- */
  function fillBud(){$("bWeek").value=state.budget.week?(state.budget.week/100).toFixed(2):"";$("bMonth").value=state.budget.month?(state.budget.month/100).toFixed(2):"";$("bErr").textContent=""}
  function setTab(t){
    confirmId=null;clearTimeout(confirmTimer);
    tab=t;["home","ins","bud"].forEach(function(k){$("v"+k).hidden=k!==t;$("n"+k).setAttribute("aria-selected",k===t)});
    $("pageTitle").textContent=TITLES[t];if(t==="bud")fillBud();render();window.scrollTo(0,0);
  }
  ["home","ins","bud"].forEach(function(k){$("n"+k).addEventListener("click",function(){setTab(k)})});
  $("perSeg").addEventListener("click",function(ev){var b=ev.target.closest("button[data-p]");if(!b)return;per=b.dataset.p;Array.prototype.forEach.call(this.children,function(x){x.setAttribute("aria-pressed",x===b)});renderInsights()});
  [["fSort","sort"],["fCat","cat"],["fPay","pay"],["fFrom","from"],["fTo","to"]].forEach(function(p){$(p[0]).addEventListener("change",function(){filters[p[1]]=this.value;renderBudget()})});
  $("clearBtn").addEventListener("click",function(){filters={cat:"all",pay:"all",from:"",to:"",sort:filters.sort};$("fCat").value="all";$("fPay").value="all";$("fFrom").value="";$("fTo").value="";renderBudget()});
  $("currency").addEventListener("change",function(){state.currency=this.value;saveSettings();render()});
  $("bSave").addEventListener("click",function(){
    var v=["bWeek","bMonth"].map(function(i){var r=$(i).value.trim();return r===""?0:Number(r)});
    if(v.some(function(x){return !isFinite(x)||x<0||x>1e9})){$("bErr").textContent="Enter 0 or more, or leave a field blank for no budget.";return}
    $("bErr").textContent="";state.budget={week:Math.round(v[0]*100),month:Math.round(v[1]*100)};saveSettings().then(function(ok){render();toast(ok?"Budgets saved.":"Could not save budgets. Check your connection.")});
  });
  function applyTheme(){
    var t=state.theme,h=document.documentElement;
    if(t==="auto"){if(baseTheme)h.setAttribute("data-theme",baseTheme);else h.removeAttribute("data-theme")}else h.setAttribute("data-theme",t);
    $("themeBtn").textContent="Theme: "+t.charAt(0).toUpperCase()+t.slice(1);
  }
  $("themeBtn").addEventListener("click",function(){state.theme={auto:"light",light:"dark",dark:"auto"}[state.theme];applyTheme();save()});

  /* ---------- Excel export ---------- */
  function getDl(){return dl?Promise.resolve(dl):(window.claude&&claude.use?claude.use("downloads").then(function(d){dl=d;return d},function(){return null}):Promise.resolve(null))}
  function grp(f){var m={};state.expenses.forEach(function(e){var k=f(e);m[k]=(m[k]||0)+e.cents});return m}
  function tbl(m,byAmt?){return Object.keys(m).sort(byAmt?function(a,b){return m[b]-m[a]}:undefined).map(function(k){return[k,m[k]/100]})}
  $("exportBtn").addEventListener("click",function(){
    if(!state.expenses.length){toast("Add at least one expense before exporting.");return}
    if(typeof XLSX==="undefined"){toast("The Excel tool did not load. Check your connection and reload.");return}
    getDl().then(function(d){
      var cu=state.currency,tot=state.expenses.reduce(function(s,e){return s+e.cents},0),p=pr(),w=rng(p.ws,p.we),m=rng(p.ms,p.me),bd=state.budget,A=" ("+cu+")";
      var rows:any[][]=[["Date","Name","Category","Payment mode","Amount"+A]];
      state.expenses.slice().sort(function(a,b){return a.date<b.date?1:a.date>b.date?-1:0}).forEach(function(e){rows.push([e.date,e.name,e.category,e.pay||"",e.cents/100])});
      var S:any[]=[["Expense summary"],["Created on",p.t],["Currency",cu],[],["Total spending",tot/100],["Number of expenses",state.expenses.length],[],["Budgets"],["Weekly budget",bd.week?bd.week/100:"Not set"],["Spent this week",w.c/100],["Monthly budget",bd.month?bd.month/100:"Not set"],["Spent this month",m.c/100],[],["By category","Amount"+A,"Share"]]
        .concat(tbl(grp(function(e){return e.category}),1).map(function(r){return[r[0],r[1],((r[1] as number)*10000/tot).toFixed(1)+"%"]}),
          [[],["By payment mode","Amount"+A]],tbl(grp(function(e){return e.pay||"Not recorded"}),1),
          [[],["By month","Amount"+A]],tbl(grp(function(e){return e.date.slice(0,7)})));
      var wb=XLSX.utils.book_new(),a1=XLSX.utils.aoa_to_sheet(rows),s1=XLSX.utils.aoa_to_sheet(S);
      a1["!cols"]=[{wch:12},{wch:30},{wch:16},{wch:18},{wch:16}];s1["!cols"]=[{wch:26},{wch:20},{wch:10}];
      XLSX.utils.book_append_sheet(wb,a1,"Expenses");XLSX.utils.book_append_sheet(wb,s1,"Summary");
      var blob=new Blob([XLSX.write(wb,{bookType:"xlsx",type:"array"})],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}),fn="expenses-"+p.t+".xlsx";
      if(d)return d.save({filename:fn,data:blob}).then(function(){toast("Excel file saved.")},function(err){if(!err||err.code!=="declined")toast("The file could not be saved.")});
      var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=fn;document.body.appendChild(a);a.click();a.remove();toast("Download started.");
    });
  });

  /* ---------- account and data (Supabase) ---------- */
  function fromRow(r){return{id:r.id,created:Date.parse(r.created_at)||0,name:r.name,cents:r.cents,date:r.date,category:r.category,pay:PAYS.indexOf(r.pay)<0?"":r.pay}}
  function loadData(){
    return migrate().then(function(){return Promise.all([sb.from("expenses").select("*").order("date",{ascending:false}).range(0,4999),sb.from("settings").select("*").maybeSingle(),sb.from("recurring").select("*").order("created_at",{ascending:false}),sb.from("categories").select("name")])}).then(function(x){
      if(x[0].error){toast("Could not load your expenses. Check your connection.");return}
      state.expenses=x[0].data.map(fromRow).filter(isValid);
      var s=x[1].data;if(s){if(CURRENCIES.indexOf(s.currency)>-1)state.currency=s.currency;state.budget={week:+s.week_budget||0,month:+s.month_budget||0}}
      if(x[2].error||x[3].error)toast("Could not load recurring expenses or categories.");
      if(!x[2].error)state.recurring=x[2].data.map(fromRec);
      if(!x[3].error)custom=x[3].data.map(function(c){return c.name});
      $("currency").value=state.currency;syncRecurringCycles();render();
    });
  }
  function saveSettings(){return sb.from("settings").upsert({user_id:user.id,currency:state.currency,week_budget:state.budget.week,month_budget:state.budget.month},{onConflict:"user_id"}).then(function(r){return!r.error})}
  var EMAIL_DOMAIN="example.com"; /* usernames are stored as name@example.com; no email is ever sent */
  function aErr(m){$("aErr").textContent=m||""}
  function setMode(m){
    mode=m;aErr("");var up=m==="up";
    $("authTitle").textContent=up?"Create account":"Log in";
    $("aSubmit").textContent=up?"Create account":"Log in";
    $("aSwitch").textContent=up?"I already have an account":"Create an account";
    $("aPass").setAttribute("autocomplete",up?"new-password":"current-password");
    $("authHint").textContent=up?"Choose a username (3 to 20 letters, numbers, dots or underscores) and a password of at least 8 characters. Passwords cannot be reset yet, so keep yours safe.":"";
  }
  $("authForm").addEventListener("submit",function(ev){
    ev.preventDefault();aErr("");
    var un=$("aUser").value.trim().toLowerCase(),pw=$("aPass").value,btn=$("aSubmit"),up=mode==="up";
    if(!/^[a-z0-9._]{3,20}$/.test(un)){aErr(up?"Username must be 3 to 20 letters, numbers, dots or underscores.":"Enter your username.");return}
    if(!pw){aErr("Enter your password.");return}
    if(up&&pw.length<8){aErr("Password must be at least 8 characters.");return}
    var cred={email:un+"@"+EMAIL_DOMAIN,password:pw};
    welcome=up?"new":"back";
    btn.disabled=true;
    (up?sb.auth.signUp(cred):sb.auth.signInWithPassword(cred)).then(function(r){
      btn.disabled=false;
      if(r.error)welcome="";
      if(!r.error){if(up&&!r.data.session)aErr("Sign up is waiting for email confirmation. Turn off Confirm email in Supabase.");return}
      var m=r.error.message||"";
      if(/not confirmed/i.test(m))aErr("Turn off Confirm email in Supabase (Authentication, Providers, Email).");
      else if(up&&/already registered/i.test(m))aErr("That username is taken. Try another.");
      else if(up)aErr(m);
      else aErr("Incorrect username or password. If you do not have an account, please select Create an account.");
    });
  });
  $("aSwitch").addEventListener("click",function(){setMode(mode==="in"?"up":"in")});
  $("logoutBtn").addEventListener("click",function(){
    this.disabled=true;this.textContent="Logging out…";
    /* clear this browser's saved login even if Supabase fails or never answers */
    var done=function(){
      try{localStorage.removeItem("sb-"+SUPABASE_URL.split("//")[1].split(".")[0]+"-auth-token")}catch(e){}
      location.reload();
    };
    setTimeout(done,2500);
    sb.auth.signOut({scope:"local"}).then(done,done);
  });
  /* ---------- categories ---------- */
  function allCats(){
    var base=CATS.map(function(c){return c[0]}),seen={};base.forEach(function(c){seen[c.toLowerCase()]=1});
    var extra=custom.concat(state.expenses.map(function(e){return e.category}),state.recurring.map(function(r){return r.category})).filter(function(c){if(!c)return false;var k=c.toLowerCase();if(seen[k])return false;seen[k]=1;return true});
    return base.concat(extra.sort(function(a,b){return a.localeCompare(b)}));
  }
  function buildCats(){
    var cs=allCats(),mk=function(l){return l.map(function(c){return '<option>'+esc(c)+'</option>'}).join("")},ed=editingId&&state.expenses.filter(function(x){return x.id===editingId})[0],fc=cs.filter(function(c){return c!=="Other"||custom.indexOf(c)>-1||(ed&&ed.category===c)}),opt=mk(cs),f=$("category"),rf=$("rCat"),keep=f.value,rkeep=rf.value,fk=$("fCat").value;
    f.innerHTML=mk(fc)+'<option value="__new">+ Add new category</option>';
    rf.innerHTML=mk(fc)+'<option value="__new">+ Add new category</option>';
    $("fCat").innerHTML='<option value="all">All categories</option>'+opt;
    f.value=fc.indexOf(keep)>-1?keep:fc[0];prevCat=f.value;
    rf.value=cs.indexOf(rkeep)>-1?rkeep:cs[0];
    $("fCat").value=(fk==="all"||cs.indexOf(fk)>-1)?fk:"all";filters.cat=$("fCat").value;
  }
  function saveCustom(n){sb.from("categories").upsert({user_id:user.id,name:n},{onConflict:"user_id,name",ignoreDuplicates:true}).then(function(x){if(x.error)toast("Could not save the category.")})}
  function openCat(targetId){catTarget=targetId||"category";$("cmName").value="";$("cmErr").textContent="";$("catModal").hidden=false;setTimeout(function(){$("cmName").focus()},0)}
  function closeCat(){$("catModal").hidden=true;$(catTarget).focus()}
  $("category").addEventListener("change",function(){if(this.value==="__new"){this.value=prevCat;openCat("category")}else prevCat=this.value});
  $("rCat").addEventListener("change",function(){if(this.value==="__new"){this.value=prevRecCat;openCat("rCat")}else prevRecCat=this.value});
  $("cmCancel").addEventListener("click",closeCat);
  $("cmForm").addEventListener("submit",function(ev){
    ev.preventDefault();
    var n=$("cmName").value.trim().replace(/\s+/g," "),low=n.toLowerCase();
    if(!n){$("cmErr").textContent="Enter a category name.";return}
    if(allCats().some(function(c){return c.toLowerCase()===low})){$("cmErr").textContent="That category already exists.";return}
    custom.push(n);saveCustom(n);buildCats();
    if(catTarget==="rCat"){$("rCat").value=n;prevRecCat=n}else{$("category").value=n;prevCat=n}
    closeCat();toast("Category added.");
  });
  /* ---------- sidebar ---------- */
  function drawer(open){
    $("drawer").classList.toggle("open",open);$("scrim").hidden=!open;$("drawer").setAttribute("aria-hidden",!open);$("menuBtn").setAttribute("aria-expanded",open);
    (open?$("logoutBtn"):$("menuBtn")).focus();
  }
  $("menuBtn").addEventListener("click",function(){drawer(true)});
  $("scrim").addEventListener("click",function(){drawer(false)});
  document.addEventListener("keydown",function(ev){if(ev.key!=="Escape")return;if(!$("catModal").hidden)closeCat();else if($("drawer").classList.contains("open"))drawer(false)});

    /* ---------- feedback ---------- */
  document.body.insertAdjacentHTML("beforeend", `
    <dialog id="fbBox" style="width:85%;max-width:340px;border:0;border-radius:12px;padding:16px;margin:auto">
      <p>Tell us what to improve</p>
      <textarea id="fbText" rows="4" maxlength="1000" style="width:100%;box-sizing:border-box"></textarea>
      <p id="fbStatus"></p>
      <button type="button" id="fbSend">Send</button>
      <button type="button" id="fbClose">Close</button>
    </dialog>
  `);

  const fbBox = document.getElementById("fbBox") as HTMLDialogElement;
  const fbText = document.getElementById("fbText") as HTMLTextAreaElement;
  const fbStatus = document.getElementById("fbStatus") as HTMLElement;
  const fbSend = document.getElementById("fbSend") as HTMLButtonElement;
  const logoutEl = document.getElementById("logoutBtn") as HTMLElement;

  const fbOpen = document.createElement("button");
  fbOpen.type = "button";
  fbOpen.textContent = "Feedback";
  fbOpen.className = logoutEl.className;
  fbOpen.style.marginTop = "8px";
  logoutEl.insertAdjacentElement("afterend", fbOpen);

  fbOpen.onclick = () => { drawer(false); fbStatus.textContent = ""; fbBox.showModal(); };
  (document.getElementById("fbClose") as HTMLElement).onclick = () => fbBox.close();

  fbSend.onclick = async () => {
    const message = fbText.value.trim();
    if (!message || !sb) return;
    fbSend.disabled = true;
    const { error } = await sb.from("feedback").insert({ message });
    fbSend.disabled = false;
    fbStatus.textContent = error ? "Could not send. Try again." : "Thanks for your feedback!";
    if (!error) fbText.value = "";
  };
  
  function enter(){document.body.classList.add("in");$("auth").hidden=true;var nm=(user.email||"").split("@")[0];$("acctEmail").textContent=nm;$("avatar").textContent=(nm.charAt(0)||"?").toUpperCase();state.recurring=[];custom=[];
    $("greet").textContent="Welcome, "+nm;
    if(welcome){toast(welcome==="new"?"Welcome to Expenium, "+nm+". Your account is ready.":"Welcome back, "+nm+".");welcome=""}setTab("home");loadData()}
  function leave(){
    state.expenses=[];state.recurring=[];state.budget={week:0,month:0};custom=[];$("drawer").classList.remove("open");$("scrim").hidden=true;document.body.classList.remove("in");
    $("auth").hidden=false;$("authSub").textContent="Expense Calculator: Track your spending and keep it safe.";$("authCard").hidden=false;
    $("aPass").value="";setMode("in");render();
  }
  function initAuth(){
    if(!/^https:\/\/[a-z0-9-]+\.supabase\.co/.test(SUPABASE_URL)||typeof supabase==="undefined"){
      $("authSub").textContent="This app is not connected to its database yet. Add your Supabase project URL and key near the top of index.html.";return}
    sb=supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
    sb.auth.onAuthStateChange(function(ev,session){
      setTimeout(function(){
        if(session&&session.user){var isNew=!user||user.id!==session.user.id;user=session.user;if(isNew)enter()}
        else{user=null;leave()}
      },0);
    });
  }


  /* ---------- init ---------- */
  load();
  var payOpts=PAYS.map(function(p){return '<option>'+p+'</option>'}).join("");
  buildCats();$("pay").innerHTML=payOpts;$("rPay").innerHTML=payOpts;
  syncEveryPrompt();
  
  $("fPay").innerHTML='<option value="all">All payment modes</option>'+payOpts;
  $("currency").innerHTML=CURRENCIES.map(function(c){return '<option'+(c===state.currency?' selected':'')+'>'+c+'</option>'}).join("");
  $("date").value=today();
  applyTheme();getDl();render();initAuth();
  document.addEventListener("visibilitychange",function(){if(!document.hidden){if(user)loadData();else render()}});
})();


