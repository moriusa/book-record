"use strict";
const $ = id => document.getElementById(id);
const esc = x => String(x ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const n = x => x.toLocaleString("ja-JP");
const fmt = (x,i) => x == null ? "—" : i < 2 ? n(x) : i === 2 ? (100*x).toFixed(2)+"%" : x.toFixed(1)+"位";
const date = iso => iso ? new Date(iso).toLocaleString("sv-SE",{timeZone:"Asia/Tokyo"}).slice(0,16) : "—";
const labels = ["クリック数","表示回数","CTR","平均掲載順位"];
const days = new Map(source.days), articles = new Map(source.articles.map(p=>[p.id,p]));
const cats = [...new Set(source.articles.map(p=>p.category))].sort();
const count = (arr,fn) => arr.filter(fn).length;
const badge = (s,c="neutral") => '<span class="'+c+'">'+esc(s)+'</span>';
const empty = '<p class="sub">この条件に一致するデータはありません。</p>';
const show = (el,html) => $(el).innerHTML=html;
const opts = obj => Object.entries(obj).map(([v,s])=>'<option value="'+esc(v)+'">'+esc(s)+'</option>').join("");
const tb = (heads,rows) => rows.length ? '<table><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join("")+'</tr></thead><tbody>'+rows.join("")+'</tbody></table>' : empty;
const tr = (cells,attr="") => '<tr '+attr+'>'+cells.map(v=>'<td>'+v+'</td>').join("")+'</tr>';
const nameBtn = x => '<button>'+esc(x)+'</button>';
const link = id => '<a target="_blank" rel="noopener" href="https://tsumihon.com/blog/'+encodeURIComponent(id)+'">'+esc(articles.get(id)?.title||id)+' ↗</a>';
const by = i => (a,b) => (b.m?.[i]??-1)-(a.m?.[i]??-1);
const metricCells = m => labels.map((_,i)=>fmt(m?.[i],i));
const diff = (m,o,i) => m?.[i]!=null && o?.[i]!=null ? m[i]-o[i] : null;
function delta(m,o,i) {
  const x=diff(m,o,i);
  if (x==null) return "—";
  const v=i===2 ? (x*100).toFixed(2) : i===3 ? x.toFixed(1) : n(x);
  const flat=Number(v.replaceAll(",",""))===0;
  return badge((x>0&&!flat?"+":"")+v+["","","pt","位"][i],flat?"neutral":(i===3?x<0:x>0)?"up":"down");
}
let period=28,metric=1,tab="overview",page=0,rows=[],pages,terms,report,draw;
const isLow=r=>r.m && r.m[1]>=50 && r.m[3]<=10 && r.m[2]<.02;
const isNear=r=>r.m && r.m[1]>=10 && r.m[3]>10 && r.m[3]<=20;
const fallen=r=>r.m && r.prev && Math.min(r.m[1],r.prev[1])>=10 && r.m[3]-r.prev[3]>=3;
const overlap=r=>count(r.pairs,p=>p.m[1]>=5)>1;
const alerts=r=>r.attention;
function prepare(){
  report=source[period];
  const now=new Map(report.pages),prev=new Map(report.previous),before=new Map(report.before);
  const byId=new Map(),byTerm=new Map();
  function add(map,key,item){if(!map.has(key))map.set(key,[]);map.get(key).push(item)}
  for(const [id,q,m] of report.pairs) {
    add(byId,id,{id,q,m});add(byTerm,q,{id,q,m});
  }
  pages=source.articles.map(p=>({...p,name:p.title,m:now.get(p.id),prev:prev.get(p.id),pairs:(byId.get(p.id)||[]).sort(by(1))}));
  terms=report.terms.map(([q,m])=>({name:q,m,prev:before.get(q),pairs:(byTerm.get(q)||[]).sort(by(1))}));
  const r=report.range;
  $("range").textContent=r.start+" 〜 "+r.end+"　／　比較 "+r.previousStart+" 〜 "+r.previousEnd+"（米国太平洋時間）";
  document.querySelectorAll("#period button").forEach(b=>{b.classList.toggle("active",+b.dataset.period===period);b.setAttribute("aria-pressed",+b.dataset.period===period)});
}
function kpi(){
  show("kpi",labels.map((s,i)=>'<button class="card '+(i===metric?"active":"")+'" data-metric="'+i+'" aria-pressed="'+(i===metric)+'"><strong>'+s+'</strong><b>'+fmt(report.now?.[i],i)+'</b><small>前期 '+fmt(report.prev?.[i],i)+' '+delta(report.now,report.prev,i)+'</small></button>').join(""));
  chart();
}
function dates(start) {
  return Array.from({length:period},(_,i)=>new Date(Date.parse(start)+86400000*i).toISOString().slice(0,10));
}
function chart(){
  if(tab!=="overview")return;
  $("chartTitle").textContent=labels[metric]+"の推移";
  const W=$("chart").clientWidth,H=220,L=metric===2?60:48,R=W-18;
  const series=[dates(report.range.start),dates(report.range.previousStart)];
  const values=series.flat().map(d=>days.get(d)?.[metric]).filter(v=>v!=null);
  if(!values.length){show("chart",empty);$("readout").textContent="";return}
  const min=metric===3?1:0,peak=Math.max(...values,min+0.0001);
  const unit=10**Math.floor(Math.log10((peak-min)/4));
  const step=Math.max(metric===2 ? .0001 : 1,Math.ceil((peak-min)/4/unit)*unit);
  const x=i=>L+(R-L)*i/(period-1),y=v=>16+166*(metric===3?(v-min)/(4*step):1-(v-min)/(4*step));
  let html='<svg width="100%" height="'+H+'" role="img" aria-label="今回と直前の期間を比較" font-size="11" fill="#5e737a">';
  for(let i=0;i<=4;i++){
    const v=min+i*step;
    html+='<path d="M'+L+' '+y(v)+'H'+R+'" stroke="#e4ecea"/><text text-anchor="end" x="'+(L-8)+'" y="'+(y(v)+4)+'">'+(metric===2?+(v*100).toFixed(2)+"%":n(v))+'</text>';
  }
  const ticks=W<480?4:7;
  for(let j=0;j<ticks;j++){
    const i=Math.round(j*(period-1)/(ticks-1));
    html+='<text text-anchor="middle" x="'+x(i)+'" y="206">'+series[0][i].slice(5).replace("-","/")+'</text>';
  }
  for(const k of [1,0]){
    let path="",points="",prev=false;
    series[k].forEach((d,i)=>{
      const v=days.get(d)?.[metric];
      if(v==null){prev=false;return}
      path+=(prev?"L":"M")+x(i)+" "+y(v);prev=true;
      points+='<circle cx="'+x(i)+'" cy="'+y(v)+'" r="'+(k?2:3)+'"/>';
    });
    html+='<g fill="'+(k?"#90a5ad":"#076859")+'"><path d="'+path+'" fill="none" stroke="'+(k?"#90a5ad":"#076859")+'" stroke-width="'+(k?2:3)+'" stroke-dasharray="'+(k?"5 4":"none")+'" stroke-linejoin="round"/>'+points+'</g>';
  }
  show("chart",html+'<path id="hair" stroke="#d68847" stroke-dasharray="3 3"/></svg>');
  const read=i=>{
    $("hair").setAttribute("d","M"+x(i)+" 14V183");
    $("readout").textContent=series.map(a=>a[i].slice(5).replace("-","/")+"　"+fmt(days.get(a[i])?.[metric],metric)).join("　／　前期 ")+(metric===3?"　上ほど高順位":"");
  };
  let cursor=period-1;
  read(cursor);
  $("chart").tabIndex=0;
  $("chart").onpointermove=e=>read(cursor=Math.max(0,Math.min(period-1,Math.round((e.clientX-$("chart").getBoundingClientRect().left-L)/(R-L)*(period-1)))));
  $("chart").onkeydown=e=>{if(["ArrowLeft","ArrowRight"].includes(e.key)){e.preventDefault();read(cursor=Math.max(0,Math.min(period-1,cursor+(e.key==="ArrowLeft"?-1:1))))}};
}
function ring(){
  const ok=count(pages,p=>p.ok),unknown=count(pages,p=>p.label==="未認識"),other=pages.length-ok-unknown;
  const rate=100*ok/pages.length;
  const line=(s,c,color,f)=>'<button class="line" data-go="index" data-filter="'+f+'"><i style="background:'+color+'"></i>'+s+'<b>'+c+' 件</b></button>';
  const rest=pages.filter(tests.other);
  const label=other && rest.every(p=>p.label===rest[0].label) ? rest[0].label : "その他・未検査";
  show("ring",'<div class="between"><h2>インデックス登録率</h2><button class="link" data-tab="index">詳細 →</button></div><div class="donut" style="background:conic-gradient(#087460 '+rate+'%,#efbd78 '+rate+'% '+(100*(ok+unknown)/pages.length)+'%,#bc6046 0)"><div><b>'+rate.toFixed(1)+'%</b><small>公開 '+pages.length+' 件</small></div></div>'+
  line("登録済み",ok,"#087460","ok")+line("Google 未認識",unknown,"#efbd78","unknown")+line(label,other,"#bc6046","other"));
}
function weeklySummary(){
  const {now,prev,range:r,previous,pages:current}=source[7];
  const prior=new Map(previous);
  const list=current.filter(([id])=>articles.has(id)&&prior.has(id)).map(([id,m])=>({id,m,old:prior.get(id)}));
  const change=(p,i)=>p.m[i]-p.old[i];
  const movers=[0,1].map(i=>{
    const ordered=list.slice().sort((a,b)=>change(b,i)-change(a,i));
    return '<div><h3>'+labels[i]+'の変化が大きい記事</h3>'+[ordered[0],ordered.at(-1)].map((p,j)=>{
      if(!p || (j ? change(p,i)>=0 : change(p,i)<=0))return "";
      return '<button class="rank" data-week="'+esc(p.id)+'"><div><span>'+esc(articles.get(p.id).title)+'</span><small>前週 '+n(p.old[i])+' 回 → 今週 '+n(p.m[i])+' 回</small></div>'+delta(p.m,p.old,i)+'</button>';
    }).join("")+'</div>';
  });
  const range=(a,b)=>a.slice(5).replace("-","/")+" 〜 "+b.slice(5).replace("-","/");
  show("weekly",'<div class="scroll">'+tb(["集計期間",...labels],[
    tr([range(r.start,r.end),...metricCells(now)]),tr([range(r.previousStart,r.previousEnd),...metricCells(prev)]),
    tr(["前週との差",...labels.map((_,i)=>delta(now,prev,i))])
  ])+'</div>'+(list.length?'<div class="two">'+movers.join("")+'</div>':"")+
  '<p class="sub">両方の週に実績行がある記事を比較。'+(period===28&&report.prev?.[1]<50?"前の28日間は表示が"+n(report.prev[1])+"回と少ないため、週ごとの比較を優先してください。":"")+'</p>');
}
function focus(){
  const item=(label,title,desc,to,filter,cls)=>'<button class="focus" data-go="'+to+'" data-filter="'+filter+'">'+badge(label,cls)+'<div><strong>'+esc(title)+'</strong><small>'+esc(desc)+'</small></div><span>一覧へ →</span></button>';
  let out="";
  const checks=pages.filter(alerts).sort((a,b)=>a.published.localeCompare(b.published));
  if(checks.length){
    const r=checks[0];
    out+=item("要確認",checks.length+"件の登録状況を点検",r.name+"　／　"+(r.listed===false?"サイトマップに未掲載":r.mismatch?"正規URLに相違":r.label)+"。検査日と更新後の取得状況を確認します。","index","attention","down");
  }
  const candidates=[
    [isLow,"低CTR","表示されてもクリックが少ない記事","low","検索語とタイトルが合うか確認"],
    [fallen,"順位低下","平均順位が3位以上下がった記事","fall","前期と同じ検索語で順位を確認"],
    [isNear,"上位候補","平均順位が10位超〜20位の記事","near","検索語への答えが本文にあるか確認"],
  ];
  for(const [fn,label,head,filter,action] of candidates){
    const list=pages.filter(fn).sort(by(1)),r=list[0];
    if(!r)continue;
    const q=r.pairs[0]?.q;
    out+=item(label,head+"　"+list.length+"件",r.name+"　／　"+n(r.m[1])+"回表示・"+fmt(r.m[2],2)+"・"+fmt(r.m[3],3)+(q?"　主な検索語「"+q+"」":"")+"。"+(r.fresh===false?"再クロールを待ってから":"")+action+"。","pages",filter,filter==="near"?"up":"badge");
  }
  if(terms.some(overlap))out+=item("重複候補","複数の記事が表示された検索語　"+count(terms,overlap)+"件","同じ検索語で各5回以上表示。記事ごとに応えている疑問を見比べます。","terms","overlap");
  show("focus",out||empty);
}
function rank(list,i,type){
  const top=list.filter(p=>p.m?.[i]>0).sort(by(i)).slice(0,5);
  return top.map((p,j)=>'<button class="rank" data-rank="'+type+'" data-name="'+esc(p.name)+'" data-id="'+esc(p.id)+'"><small>0'+(j+1)+'</small><div><span>'+esc(p.name)+'</span><i style="width:'+(100*p.m[i]/top[0].m[i])+'%"></i></div><b>'+n(p.m[i])+'回</b></button>').join("")||empty;
}
function total(list){
  let a=0,b=0,c=0;
  for(const p of list)if(p.m){a+=p.m[0];b+=p.m[1];c+=p.m[1]*p.m[3]}
  return b?[a,b,a/b,c/b]:null;
}
function overview(){
  kpi();ring();weeklySummary();focus();show("top",rank(pages,0,"pages"));show("keywords",rank(terms,1,"terms"));
  const grouped=cats.map(cat=>{const list=pages.filter(p=>p.category===cat);return {cat,list,m:total(list)}}).sort(by(0));
  show("categories",tb(["カテゴリ","公開","登録済み",...labels],grouped.map(({cat,list,m})=>tr([nameBtn(cat),list.length,count(list,p=>p.ok),...metricCells(m)],'data-cat="'+esc(cat)+'"'))));
}

const filters={
  pages:{all:"全記事",low:"低CTR",near:"上位候補",fall:"順位低下",gain:"クリック増加",loss:"クリック減少",none:"実績行なし"},
  terms:{all:"すべての検索語",overlap:"複数記事が表示",low:"低CTR",near:"上位候補",fall:"順位低下",zero:"クリックなし",new:"前期の行なし"},
  index:{all:"全記事",attention:"要確認",ok:"登録済み",unknown:"未認識",other:"その他・未検査",missing:"登録未確認すべて",old:"更新後の取得待ち",absent:"サイトマップ未掲載",mismatch:"正規URLの相違",unchecked:"未検査"}
};
const tests={
  all:()=>true,low:isLow,near:isNear,fall:fallen,gain:r=>diff(r.m,r.prev,0)>0,loss:r=>diff(r.m,r.prev,0)<0,
  none:r=>!r.m,overlap,zero:r=>r.m[0]===0,new:r=>!r.prev,attention:alerts,ok:r=>r.ok,
  unknown:r=>r.label==="未認識",other:r=>!r.ok&&r.label!=="未認識",missing:r=>!r.ok,
  old:r=>r.fresh===false,absent:r=>r.listed===false,mismatch:r=>r.mismatch,unchecked:r=>!r.checked
};
const desc={
  low:"50回以上表示、平均10位以内、CTR 2%未満。",near:"10回以上表示、平均10位超〜20位。",
  fall:"前期・今回とも10回以上表示され、平均掲載順位が3位以上低下。",overlap:"各5回以上表示された記事が複数ある検索語。競合かどうかは内容を確認してください。",
  attention:"公開14日以降も登録未確認、検査でエラー、正規URLに相違、またはサイトマップ未掲載。"
};
const order={
  clicks:by(0),views:by(1),ctr:by(2),position:(a,b)=>(a.m?.[3]??Infinity)-(b.m?.[3]??Infinity),
  gain:(a,b)=>(diff(b.m,b.prev,0)??-Infinity)-(diff(a.m,a.prev,0)??-Infinity),
  loss:(a,b)=>(diff(a.m,a.prev,0)??Infinity)-(diff(b.m,b.prev,0)??Infinity),
  drop:(a,b)=>(diff(b.m,b.prev,3)??-Infinity)-(diff(a.m,a.prev,3)??-Infinity),
  recent:(a,b)=>b.published.localeCompare(a.published),oldest:(a,b)=>a.published.localeCompare(b.published),
  check:(a,b)=>(a.checked||"").localeCompare(b.checked||""),priority:(a,b)=>Number(b.attention)-Number(a.attention)||Number(a.ok)-Number(b.ok)||a.published.localeCompare(b.published)
};
const tag=r=>badge(r.label,r.ok?"up":r.attention?"down":"badge");
const listed=p=>p.listed===undefined?"未確認":p.listed?"掲載済み":"未掲載";
const fresh=p=>p.fresh===null?"比較不可":p.fresh?"更新後に取得":"更新後は未確認";
function intro(){
  if(tab==="index"){
    const card=(s,v,f)=>'<button class="card" data-go="index" data-filter="'+f+'">'+s+'<b>'+v+'</b></button>';
    show("intro",'<div class="grid">'+card("サイトマップ掲載",pages[0].listed===undefined?"未確認":count(pages,p=>p.listed)+" / "+pages.length,"all")+
    card("Google 登録済み",count(pages,p=>p.ok),"ok")+card("更新後の取得待ち",count(pages,tests.old),"old")+card("要確認",count(pages,alerts),"attention")+'</div>');
  }else if(tab==="terms"){
    const m=total(terms);
    show("intro",'<p class="note">検索語別に確認できる範囲　'+n(terms.length)+'語　／　'+fmt(m?.[0],0)+' クリック　／　'+fmt(m?.[1],1)+' 回表示。匿名化などにより記事別の合計とは差があります。</p>');
  }else{
    show("intro",'<p class="note">公開 '+pages.length+'件　／　実績あり '+count(pages,p=>p.m)+'件　／　クリックあり '+count(pages,p=>p.m?.[0]>0)+'件　／　実績行なし '+count(pages,p=>!p.m)+'件</p>');
  }
}
function listing(){
  const isIndex=tab==="index",isTerm=tab==="terms",filter=$("filter").value;
  const needle=$("search").value.trim().toLowerCase(),category=$("cat").value;
  rows=(isTerm?terms:pages).filter(r=>tests[filter](r)&&(!category||r.category===category)&&(!needle||
    [r.name,r.id,r.reason,...r.pairs.map(p=>isTerm?[p.id,articles.get(p.id)?.title].join(" "):p.q)].join(" ").toLowerCase().includes(needle))).sort(order[$("sort").value]);
  $("count").textContent=n(rows.length)+" 件";
  $("hint").textContent=(desc[filter]||"")+(isIndex?"記事名から取得日時やGoogleの判定を確認できます。":"各数値の下に前期との差を表示。名前を選ぶと内訳が開きます。");
  const heads=isIndex?["記事・公開日","登録状況","検査日","最終クロール","サイトマップ","更新後の取得"]:[isTerm?"検索キーワード":"記事名",...labels,isTerm?"表示記事数":"登録状況"];
  const start=page*20;
  const lines=rows.slice(start,start+20).map((r,j)=>{
    const name=nameBtn(r.name)+(isTerm?"":'<small>'+esc(r.category)+"　"+r.published+'</small>');
    return tr(isIndex?[name,tag(r)+(r.mismatch?"<br>正規URL相違":""),r.checked||"—",date(r.crawl),listed(r),fresh(r)]:
      [name,...metricCells(r.m).map((v,i)=>v+(r.m&&r.prev?'<br>'+delta(r.m,r.prev,i):"")),isTerm?r.pairs.length||"—":tag(r)],'data-open="'+(start+j)+'"');
  });
  show("detail",tb(heads,lines));
  show("pager",!rows.length?"":'<button data-step="-1" '+(!page?"disabled":"")+'>← 前へ</button><span>'+(start+1)+' 〜 '+(start+lines.length)+' / '+n(rows.length)+'</span><button data-step="1" '+(start+20>=rows.length?"disabled":"")+'>次へ →</button>');
}
function switchTo(next,filter="all",category="",scroll=true){
  tab=next;page=0;
  document.querySelectorAll("nav button").forEach(b=>{b.classList.toggle("active",b.dataset.tab===tab);b.setAttribute("aria-pressed",b.dataset.tab===tab)});
  $("overview").hidden=tab!=="overview";$("explore").hidden=tab==="overview";
  $("period").hidden=tab==="index";$("period").style.display=tab==="index"?"none":"";
  document.querySelector("h1").textContent=tab==="index"?"インデックス登録状況":"検索パフォーマンス";
  if(tab==="index")$("range").textContent=source.today+" 時点で公開中の全記事　／　検査日は記事ごとに異なります";
  else prepare();
  if(scroll)window.scrollTo(0,0);
  if(tab==="overview"){overview();return}
  $("listTitle").textContent={index:"記事ごとの検査記録",terms:"検索キーワード別の実績",pages:"記事別の実績"}[tab];
  $("search").value="";$("cat").hidden=tab==="terms";$("cat").value=category;
  show("filter",opts(filters[tab]));$("filter").value=filter;
  show("sort",opts(tab==="index"?{priority:"要確認を優先",recent:"公開が新しい順",oldest:"公開が古い順",check:"検査が古い順"}:
    {clicks:"クリックの多い順",views:"表示の多い順",ctr:"CTRの高い順",position:"平均順位の高い順",gain:"クリック増加順",loss:"クリック減少順",drop:"順位下落順"}));
  if(tab!=="index")$("sort").value=filter==="fall"?"drop":tab==="terms"||filter!=="all"?"views":"clicks";
  intro();listing();
}
function openRow(r){
  const term=!r.id;
  $("caption").textContent=(term?"検索語":"記事")+"の詳細　／　直近"+period+"日";
  const detail=term?"":'<h3>インデックス検査</h3><p>'+tag(r)+'　'+esc(r.reason)+'　'+(r.mismatch?"正規URLの相違あり":"")+'</p>'+
    '<p>公開日　'+r.published+'　／　検査日　'+(r.checked||"—")+'<br>サイトマップ　'+listed(r)+'　／　'+fresh(r)+'<br>更新日時　'+date(r.modified)+'<br>最終クロール　'+date(r.crawl)+'</p>';
  const advice=[];
  if(r.listed===false)advice.push("サイトマップへの掲載を先に確認してください。");
  if(r.mismatch)advice.push("Googleが選んだ正規URLと、記事が指定したURLを確認してください。");
  if(r.fresh===false)advice.push("最後のクロールは更新前です。再取得後に改稿の効果を確認してください。");
  if(!term&&!r.ok)advice.push(r.attention?"検査の判定を読み、内部リンクや重複する内容を点検してください。":"検査予定は公開日と公開3・7・14日後です。次の判定を待ちます。");
  if(isLow(r))advice.push("表示の多い検索語で、題名が読者の疑問と合うか確認してください。");
  if(isNear(r))advice.push("上位10位に近い候補です。本文に検索語への具体的な答えがあるか確認してください。");
  if(fallen(r))advice.push("平均順位が前期より3位以上低下しました。検索語の構成の変化も確認してください。");
  if(term&&overlap(r))advice.push("複数の記事に表示実績があります。記事ごとの役割を確認してください。");
  const related=r.pairs.map(p=>tr([term?link(p.id):esc(p.q),...metricCells(p.m)]));
  show("body",'<h2>'+(term?esc(r.name):link(r.id))+'</h2><p class="sub">'+$("range").textContent.replace(/.*時点.*/,report.range.start+" 〜 "+report.range.end+"（米国太平洋時間）")+'</p>'+
    '<div class="scroll">'+tb(["期間",...labels],[tr(["今回",...metricCells(r.m)]),tr(["前期",...metricCells(r.prev)]),tr(["差",...labels.map((_,i)=>delta(r.m,r.prev,i))])])+'</div>'+
    detail+(advice.length?'<div class="note">'+advice.join("<br>")+'</div>':"")+
    '<h3>'+(term?"表示された記事":"この記事が表示された検索語")+'　'+related.length+'件</h3><div class="scroll related">'+tb([term?"記事":"検索語",...labels],related)+'</div><p class="sub">検索語別に取得できた行だけを表示しています。</p>');
  $("drawer").showModal();$("drawer").scrollTop=0;
}
$("stamp").textContent="更新　"+date(source.timestamp)+"（日本時間）";
$("warning").textContent=source.warning;
show("cat",'<option value="">全カテゴリ</option>'+cats.map(c=>'<option>'+esc(c)+'</option>').join(""));
$("close").onclick=()=>$("drawer").close();
document.addEventListener("click",e=>{
  const el=e.target.closest("button[data-tab],button[data-period],button[data-metric],[data-go],[data-cat],[data-step],[data-open],[data-rank],[data-week]");
  if(!el)return;
  const d=el.dataset;
  if(d.period){period=+d.period;prepare();if(tab==="overview")overview();else{page=0;intro();listing()}}
  if(d.period&&el.classList.contains("link"))window.scrollTo(0,0);
  if(d.week){period=7;prepare();overview();openRow(pages.find(r=>r.id===d.week))}
  if(d.metric!=null){metric=+d.metric;kpi();$("kpi").children[metric].focus({preventScroll:true})}
  if(d.tab)switchTo(d.tab);
  if(d.go)switchTo(d.go,d.filter);
  if(d.cat)switchTo("pages","all",d.cat);
  if(d.step){page+=+d.step;listing();$("explore").scrollIntoView()}
  if(d.open!=null)openRow(rows[+d.open]);
  if(d.rank)openRow(d.rank==="terms"?terms.find(r=>r.name===d.name):pages.find(r=>r.id===d.id));
});
for(const id of ["search","sort","cat","filter"])$(id).oninput=()=>{page=0;listing()};
$("reset").onclick=()=>switchTo(tab);
window.addEventListener("resize",()=>{cancelAnimationFrame(draw);draw=requestAnimationFrame(chart)});
switchTo("overview","all","",false);
