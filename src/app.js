/* =========================================================
   龙栖城 · 3D 城市沙盘
   ========================================================= */
const $ = id => document.getElementById(id);

/* =========================================================
   i18n & 主题：每次打开都回到默认 英文 + 深色，不持久化任何设定
   ========================================================= */
let LANG = "en", THEME = "dark";
/* 清掉历史版本遗留的 localStorage 键，保证"不存任何东西到下一次打开" */
try{
  ["ld3_lang","ld3_theme","ld3_sfx","ld3_save","ld3_taught"].forEach(k=>localStorage.removeItem(k));
}catch(e){}
const tr = (zh, en) => LANG === "en" ? en : zh;

/* 设施 / 分类 / 生态等级 / 部门建议 的英文词典（中文原文留在 DATA 里） */
const EN_FAC = {
  market:  {name:"Market Square", desc:"Packed with stalls, the city's cash cow. Lively, but not exactly clean."},
  weaver:  {name:"Weaving Workshop", desc:"The dye vats run a bit dirty, but they support a lot of families."},
  tower:   {name:"Merchants' Tower", desc:"The hub of the trade routes, and the first bone of the skyline."},
  academy: {name:"Academy", desc:"Trains talent for long-term returns. Unassuming, but it makes the Observatory possible."},
  observ:  {name:"Observatory", desc:"Calendars and star charts: income from brainpower, not a wisp of smoke."},
  vault:   {name:"Long Dragon Vault", desc:"A bank bearing the Long Dragon crest. Every coin in the city passes through here."},
  inn:     {name:"Inn", desc:"More and more visitors come to see the Long Dragons. They need somewhere to stay."},
  snack:   {name:"Street Food Stall", desc:"A few pots and two tables. Costs next to nothing and puts some life on the street."},
  mill:    {name:"Mill", desc:"Water turns the mill and grain prices settle at once. The ditch below runs a little murky."},
  ferry:   {name:"Ferry Crossing", desc:"A wooden pier reaches into the water and freight moves twice as fast. The shore is never quiet again."},
  lane:    {name:"Flagstone Avenue", desc:"Stitches the blocks together so goods can move."},
  house:   {name:"Townhouses", desc:"More residents make it feel like a real city. Wood fires always bring some smoke."},
  school:  {name:"Primary School", desc:"One classroom, one blackboard. Required for the Academy."},
  clinic:  {name:"Clinic", desc:"A public service that disturbs nothing."},
  garden:  {name:"City Garden", desc:"A patch of lawn. Long Dragons are happy to land nearby."},
  well:    {name:"Water Well", desc:"One well serves dozens of households. Cleaner than the river, and the Long Dragons drink here too."},
  veg:     {name:"Vegetable Plot", desc:"A market plot at the edge of town, reassuringly green. Long Dragons occasionally sneak a bite."},
  aqueduct:{name:"Aqueduct", desc:"Brings clean water down from upstream. It's how the Long Dragons drink."},
  tannery: {name:"Tannery", desc:"Hides are worth money; the soak water isn't. The ditch is right at the door."},
  kiln:    {name:"Brick Kiln", desc:"Bricks and tiles: the dirtiest basic trade in town. Black smoke goes straight up."},
  lumber:  {name:"Logging Camp", desc:"No beams without felling trees. Fell too many, and the Long Dragons have nowhere to land."},
  quarry:  {name:"Quarry", desc:"Hollows out hills for stone. Dust drifts on the wind into the grove."},
  forge:   {name:"Blacksmith Forge", desc:"Furnaces burning day and night, wastewater straight into the ditch."},
  dye:     {name:"Dye Works", desc:"Hugely profitable. The river will turn its color."},
  bridge:  {name:"Stone Arch Bridge", desc:"A five-arch stone bridge, very grand. Once the piers stand, the river is never the same."},
  watch:   {name:"Ecology Watchtower", desc:"Keeps an eye on chimneys and outfalls. You need one before you can create a Reserve."},
  reed:    {name:"Reed Marsh", desc:"A shallow reed marsh that cleans water on its own. The cheapest piece of good ecology."},
  grove:   {name:"Long Dragon Grove", desc:"Plant a grove back. The Long Dragons will really fly over to rest."},
  lake:    {name:"Drinking Lake", desc:"Dig a lake of clean water. The Long Dragons drink and bathe here."},
  shrine:  {name:"Long Dragon Shrine", desc:"A shrine the townsfolk built for the Long Dragons. It doesn't change the water; it changes hearts."},
  nest:    {name:"Long Dragon Hatchery", desc:"When Long Dragons lay eggs here, they've made this place home."},
  reserve: {name:"Reserve", desc:"Rope off an area: no entry. Trade some income for a quiet grove."}
};
const EN_CAT = { economic:"Market & Industry", infra:"Town & Housing", industrial:"Workshops & Mining", eco:"Long Dragon Habitat" };
const EN_ECO = { severe:"Harms Long Dragons", high:"Heavy", mid:"Moderate", good:"Positive", restore:"Restorative" };
const EN_SUG = {
  market:  {from:"Chamber of Commerce", text:"The city doesn't even have a proper market — goods are piled up by the roadside. Build a Market Square: fastest payback, and not that dirty."},
  lumber:  {from:"Forestry Officer", text:"The woods outside town are just sitting there. Fell them for beams and money — the Long Dragons may not be too pleased, though."},
  kiln:    {from:"Workshop Bureau", text:"Bricks and tiles are step one of city building. Black smoke is guaranteed; just don't put it next to the Long Dragon Grove."},
  house:   {from:"Civil Affairs Officer", text:"More and more people, and barely anywhere to live. Time to put up some townhouses."},
  tower:   {from:"Chamber of Commerce", text:"Trade routes stretch farther every year. We need a proper tower to show some stature. If materials suffice, work can start now."},
  inn:     {from:"Post Station Chief", text:"Outsiders keep coming to see the Long Dragons, and there's nowhere for them to stay. How about opening an inn?"},
  shrine:  {from:"Rites Officer", text:"The city takes its name from the Long Dragons. There ought to be a shrine so visitors know what this place reveres."},
  quarry:  {from:"Public Works", text:"We're short on stone, and the brick kilns can't keep up. Open a quarry — dust is unavoidable, so mind where you put it."},
  forge:   {from:"Workshop Bureau", text:"With a brick kiln you can add a blacksmith forge. Once the furnace burns, money comes fast — and so does dirty water."},
  garden:  {from:"Parks Officer", text:"A city needs a few lawns. Costs little, and Long Dragons like to land there."},
  dye:     {from:"Trade Envoy", text:"One Dye Works matches three brick kilns. The price? The river will turn its color — weigh it yourself."},
  academy: {from:"Education Commissioner", text:"Selling muscle alone won't last. Build an Academy: it pays off in ten years, but it's the foundation."},
  aqueduct:{from:"Water Bureau", text:"Water from upstream can't get in, and the wells are nearly dry. Time to build an Aqueduct."},
  observ:  {from:"Astronomy Office", text:"The Academy has produced talent, so an Observatory can rise. Accurate calendars benefit both farming and merchant ships."},
  bridge:  {from:"Transport Office", text:"Crossing the river means waiting for the ferry — too slow. Build a stone arch bridge; just know the piers will change the river."},
  vault:   {from:"Bank Guild", text:"The tower and the market are both in place. Time to raise the Long Dragon Vault — the city's silver needs a home."},
  watch:   {from:"Environmental Office", text:"To manage emissions you first need eyes. Build a watchtower before we talk about a Reserve."},
  grove:   {from:"Forestry Officer", text:"The grove is receding too fast; the Long Dragons are running out of places to land. Plant it back — a little a year, slow but it works."},
  lake:    {from:"Water Bureau", text:"The aqueduct only brings water in; it can't store any. Dig a lake — that's where the Long Dragons drink, too."},
  reserve: {from:"Environmental Office", text:"With the watchtower up, we can set aside a Reserve. Give up some income for a quiet grove."},
  nest:    {from:"Shrine Priest", text:"The Long Dragons are dwindling. Old lore says they need a safe place to lay eggs — otherwise they won't stay."}
};
const fName = d => (LANG === "en" && EN_FAC[d.id]) ? EN_FAC[d.id].name : d.name;
const fDesc = d => (LANG === "en" && EN_FAC[d.id]) ? EN_FAC[d.id].desc : d.desc;
const catName = c => LANG === "en" ? (EN_CAT[c] || c) : DATA.cats[c];
const ecoName = k => LANG === "en" ? (EN_ECO[k] || k) : DATA.ecolog[k];
const sugFrom = s => (LANG === "en" && EN_SUG[s.id]) ? EN_SUG[s.id].from : s.from;
const sugText = s => (LANG === "en" && EN_SUG[s.id]) ? EN_SUG[s.id].text : s.text;

/* 静态 DOM 文案：中文原文启动时从页面抓取，英文在这里 */
const STATIC_EN = {
  brandSub: "3D City Sandbox",
  yearUnit: "",
  unitYi: "×100M",
  btnHelp: "How to Play",
  btnReset: "Restart",
  hudPop: "Long Dragons",
  popUnit: "",
  hudEco: "Long Dragon Grove",
  hudGdp: "Economy",
  gdpUnit: "pts",
  tipTxt: "Drag to rotate · Scroll to zoom · Right-drag to pan · Click an empty plot to build",
  camIso: "Overview", camTop: "Top", camPark: "Park", camLow: "Street",
  rankCap: "City Rating",
  feedTitle: "City Brief", feedAll: "Mark all read", feedFold: "Collapse",
  feedEmpty: "No messages yet.<br>Official notices and city updates will appear here as time passes.",
  helpTitle: "How to Play",
  helpSub: "A hundred years · One city · A flock of Long Dragons",
  helpList: `<li><b>Click an empty plot</b> and the buildings you can construct appear on the right. Click one to start work on the spot. Buildable land is scarce: only a dozen-odd empty plots plus a few clearable old houses — most of the old town is a protected historic quarter that can't be demolished. <b>Each type of building can be built only once in the whole city</b> — demolish it if you want to build it somewhere else. <b>The old town's layout is re-shuffled every new game</b> — the counts of empty plots, clearable old houses and protected blocks stay the same, only their positions change.</li>
    <li><b>Workshops, brick kilns and tanneries harm Long Dragons</b> — the farther from the Long Dragon Grove, the smaller the harm; move them out of town and the Long Dragons can tolerate them.</li>
    <li><b>Plant groves, dig lakes and lay reed marshes to protect the Long Dragons</b>, and they will come back. A rating every 5 years, final settlement in 2026.</li>
    <li><b>Don't expect one fix to last</b>: the bigger the city, the more the grove and water recede on their own; the more Long Dragons thrive, the more they consume. Invest in conservation every year, or things start collapsing after 1951.</li>
    <li><b>GDP decides your city tier</b>: Tier 2 ≥ 200 ×100M, Tier 1 ≥ 500 ×100M. <b>Stay in Tier 3 for 10 years in a row with GDP below 150, and your superiors will transfer you out</b> — protecting the grove without growing industry loses your job all the same.</li>
    <li><b>Department proposals pay off</b>: open an official notice in the City Brief and accept it with “Pick a plot” — the department chips in, covering 15% of the cost and cutting build time by 35%; once finished the building carries “Dept. support”, raising its positive effects (income, water cleanup, grove restoration) by +20% (harm to Long Dragons, pollution and other negative effects stay as they are). Build it yourself and you pay full price with no support.</li>`,
  helpWhy: `Only three numbers matter: <b style="color:var(--c2)">Long Dragons</b> is the result, <b style="color:var(--up)">Long Dragon Grove</b> is the cause, <b style="color:var(--gold)">Economy</b> is the price.<br>
    <b>Money is always tight</b>: every building burns upkeep each year, more expensive as the years pass, and each building can only be built once — so choose its plot carefully; income only follows GDP and Long Dragons, so without new industry you can't keep up.<br>
    <b>The grove keeps receding</b>: the bigger the city and the more Long Dragons, the faster forest land and water quality fall each year. Planting once won't last a lifetime — you have to keep tending it.<br>
    <b>Damage is far stronger than repair</b>: a brick kiln next to the grove = forest −2.5/year, while one Long Dragon Grove restores only +1.6/year; move the same kiln out of town and the damage drops to −0.7.<br>
    <b>Long Dragons leave at a moment's notice</b>: when ecology collapses, their numbers halve within two or three years; if forest land falls below 42 or water quality below 32, they fly off in flocks overnight.<br>
    Four dead ends (all on a <b>3-year</b> countdown): <b>deficit</b>, <b>water quality &lt; 25</b>, <b>forest land &lt; 25</b>, <b>public anger (happiness &lt; 30)</b>; Long Dragons &lt; 22 for 3 full years → the Long Dragons leave; a rating below 60 demands a rectification payment, and two ratings below 50 mean immediate removal; <b>10 consecutive years in Tier 3 with GDP &lt; 150 → removed</b> — <em>if you can't keep the Long Dragons, a rich city is just an empty grove; if you only protect the grove with no money, your post won't survive either.</em>`,
  helpClose: "Got it",
  coachSkip: "Skip",
  introTitle: "DRAGON CITY",
  introLd: "One city and a flock of Long Dragons · 1926 — 2026",
  introSt: `In 1926, you take over this city. At its heart lies a <em>Long Dragon Grove</em> — a flock of Long Dragons has settled here.<br>
    Where every building goes is up to you. The closer workshops and brick kilns sit to the grove, the faster the Long Dragons leave.<br>
    Money isn't free: buildings need upkeep, the grove keeps receding, and more Long Dragons means more mouths to feed.<br>
    <em>A hundred years from now — an empty grove or a city of Long Dragons? It all depends on how you lay it out.</em>`,
  introHi: "Click “START” first. Top-left shows three numbers: Long Dragons / Long Dragon Grove / Economy.",
  introStart: "START",
  introFt: "Standard mode · Review every 5 years · Space to pause · Drag to rotate the view · Long Dragon asset by Dragon Studio",
  replayIntro: "Replay intro",
  docTitle: "Dragon City · 3D City Sandbox"
};
const STATIC_ZH = {};
function initStatic(){
  document.querySelectorAll("[data-i18n]").forEach(el => {
    STATIC_ZH[el.dataset.i18n] = el.innerHTML;
  });
}
function applyStatic(){
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const k = el.dataset.i18n;
    const v = LANG === "en" ? STATIC_EN[k] : STATIC_ZH[k];
    if(v == null) return;
    el.innerHTML = v;
    el.style.display = (v === "") ? "none" : "";
  });
  document.title = LANG === "en" ? STATIC_EN.docTitle : (STATIC_ZH.docTitle || "龙栖城 · 3D 城市沙盘");
  document.documentElement.lang = LANG === "en" ? "en" : "zh-CN";
}
function applyTheme(){
  document.documentElement.setAttribute("data-theme", THEME);
  const sun = THEME === "dark" ? "#i-sun" : "#i-moon";
  const ico = $("themeIco"); if(ico) ico.setAttribute("href", sun);
  const itIco = $("itThemeIco"); if(itIco) itIco.setAttribute("href", sun);
  const tip = THEME === "dark" ? tr("切换到浅色模式","Switch to light mode") : tr("切换到深色模式","Switch to dark mode");
  const tb = $("themeBtn"); if(tb) tb.title = tip;
  const itb = $("itThemeBtn"); if(itb) itb.title = tip;
}
function toggleTheme(){
  THEME = THEME === "dark" ? "light" : "dark";
  applyTheme();
}
function syncPlayBtn(){
  const b = $("playBtn");
  if(!b) return;
  if(S && S.watch){ b.textContent = tr("观景中","Viewing"); b.classList.add("dim"); return; }
  b.classList.remove("dim");
  b.textContent = (S && S.paused) ? tr("继续","Resume") : tr("暂停","Pause");
}
function applyLangUI(keepOver){
  applyStatic();
  applyTheme();
  SFX.syncSfxBtn();
  const lb = $("langBtn");
  if(lb){
    lb.textContent = LANG === "en" ? "中文" : "EN";
    lb.title = LANG === "en" ? "切换到中文" : "Switch to English";
  }
  const ilb = $("itLangBtn");   // 开始界面语言按钮同步
  if(ilb){
    ilb.textContent = LANG === "en" ? "中文" : "EN";
    ilb.title = LANG === "en" ? "切换到中文" : "Switch to English";
  }
  const rib = $("replayIntroBtn");   // 重播片头按钮的悬停提示
  if(rib) rib.title = tr("重播片头","Replay intro");
  if(S){
    if(S.title) S.title = titleFor(S.level);
    paintHUD(true);
    renderFeed();
    if(sel && !S.watch) openPanel();
    if(lastEnd && S.over){
      if(keepOver){
        /* 分享弹窗内切语言：先只更新静态文案，关闭弹窗时再静默重铺谢幕，别打断当前屏幕 */
      } else if(S.watch) renderOver(true);   // 观景中切语言：静默重铺谢幕（保持隐藏）
      else renderOver();
    }
    if(coachStep >= 0) showCoach(coachStep);
    syncPlayBtn();
    syncWatchUI();
  }
  const wm = $("weedModal");
  if(wm && wm.classList.contains("on")) renderWeedCredit();
}
function toggleLang(){
  LANG = LANG === "en" ? "zh" : "en";
  applyLangUI();
}
const cl = (v,a,b) => Math.max(a, Math.min(b, v));
const lerp = (v,p) => { if(v<=p[0][0])return p[0][1]; for(let i=1;i<p.length;i++){ if(v<p[i][0]){ const[a,x]=p[i-1],[b,y]=p[i]; return x+(y-x)*(v-a)/(b-a);} } return p[p.length-1][1]; };
const rnd = (a,b) => a + Math.random()*(b-a);
const hash2 = (i,j,s=0) => { const n = Math.sin(i*127.1+j*311.7+s*74.7)*43758.5453; return n-Math.floor(n); };

/* ---------------- 世界常量 ---------------- */
const T = 4.2;          // 每格世界边长
const N = 13;           // 13 x 13
const CX = 6, CY = 6;   // 中心格索引
const PARK = { gx:4, gy:4, w:5, d:5 };   // 龙栖林 5x5（占掉中间两条路，视野更开阔）
const PARK_CX = PARK.gx + (PARK.w-1)/2;  // 6
const PARK_CY = PARK.gy + (PARK.d-1)/2;  // 6
const wx = g => (g - CX) * T;
const wz = g => (g - CY) * T;
const TS = 0.02;        // 时间标定：×4 ≈ 12s/年

/* 用地规划：道路每 3 格一条，街区是 2x2。龙栖林占掉正中的 4 个街区，剩下 12 个街区 48 格。
   其中只有 12 格空地 + 11 栋可拆迁旧屋能建，其余 25 栋是受保护的老城历史街区。
   近林（距林心 ≤5 格）16 格，外圈 32 格；想拿远离龙栖林的安全地就得花钱拆旧屋。
   —— 每次新开一局按 layoutSeed 重排：近林/外圈各自的数量不变，具体落在哪些格随机；
      seed=0 时沿用旧版固定布局，让没有 layoutSeed 的老存档仍对得上原来的街区。 */
const LAND_QUOTA = { m:{free:5, old:4}, f:{free:7, old:7} };
let PLOT_KIND = new Map();   // "gx,gy" -> "free" | "old" | "locked"
function makeLayout(seed){
  const map = new Map();
  const bands = { m:[], f:[] };
  const s = 27 + ((seed || 0) % 1000003);
  for(let gy=0; gy<N; gy++) for(let gx=0; gx<N; gx++){
    if(cellType(gx, gy) !== "plot") continue;
    const d = Math.hypot(gx - PARK_CX, gy - PARK_CY);
    const b = d <= 5 ? "m" : "f";
    bands[b].push([hash2(gx, gy, s), gx, gy]);
  }
  for(const b of ["m","f"]){
    bands[b].sort((a,c)=>a[0]-c[0]);
    const q = LAND_QUOTA[b];
    bands[b].forEach((it, i)=>{
      map.set(it[1]+","+it[2], i < q.free ? "free" : i < q.free + q.old ? "old" : "locked");
    });
  }
  return map;
}
PLOT_KIND = makeLayout(0);

/* =========================================================
   数据层
   ========================================================= */
const DATA = {
  startYear:1926, endYear:2026,
  reviewYears:[1931,1936,1941,1946,1951,1956,1961,1966,1971,1976,1981,1986,1991,1996,2001,2006,2011,2016,2021,2026],
  init:{gdp:100,gRate:2,budget:900,happiness:70,habitat:100,water:96,pop:120,pollution:0},
  facilities:[
    /* ========== 市集与产业 ========== */
    {id:"market",name:"集市广场",cat:"economic",cost:260,years:2,boost:1.4,boostY:7,habY:0,waterY:0,pol:.02,happy:1,desc:"摊贩云集，城市的现金牛。热闹，但不算干净。",eco:"mid",
      b:{w:.9,d:.9,h:4.2,c:"#c9a86b",roof:"pitch"}},
    {id:"weaver",name:"织造工坊",cat:"economic",cost:420,years:2,boost:1.6,boostY:8,habY:0,waterY:-.1,pol:.10,happy:1,desc:"染缸排水有点脏，但能养不少人。",eco:"mid",
      b:{w:.84,d:.7,h:6,c:"#b8926a",roof:"pitch"}},
    {id:"tower",name:"商会塔楼",cat:"economic",cost:780,years:3,boost:2.4,boostY:10,habY:0,waterY:0,pol:.03,happy:1,desc:"商路枢纽，城市天际线的第一根骨头。",eco:"mid",
      b:{w:.78,d:.78,h:22,c:"#4a90a8",roof:"antenna"}},
    {id:"academy",name:"学宫",cat:"economic",cost:1100,years:5,boost:1,boostY:12,habY:0,waterY:0,pol:0,happy:2,req:["school"],desc:"培养人才，长期收益。看着不起眼，但撑得起观星台。",eco:"good",
      b:{w:.9,d:.82,h:8,c:"#d8cfb6",roof:"pitch"}},
    {id:"observ",name:"观星台",cat:"economic",cost:950,years:4,boost:2.8,boostY:10,habY:0,waterY:0,pol:0,happy:1,req:["academy"],desc:"历法与天象，靠脑子赚钱，一根烟都不冒。",eco:"good",
      b:{w:.72,d:.72,h:26,c:"#8fb8cc",roof:"dome"}},
    {id:"vault",name:"龙纹金库",cat:"economic",cost:1500,years:5,boost:3.4,boostY:10,habY:0,waterY:0,pol:0,happy:0,req:["tower","market"],minGDP:300,desc:"以龙为纹的银号，全城的钱都从这里过。",eco:"good",
      b:{w:.82,d:.82,h:30,c:"#5fc6e6",roof:"antenna"}},
    {id:"inn",name:"旅栈",cat:"economic",cost:300,years:2,boost:1.3,boostY:7,habY:0,waterY:-.1,pol:.08,happy:2,desc:"来看龙的人越来越多，总得有地方住。",eco:"mid",
      b:{w:.8,d:.68,h:7,c:"#a8b89a",roof:"pitch"}},
    {id:"snack",name:"小吃摊",cat:"economic",cost:70,years:1,boost:.34,boostY:5,habY:0,waterY:-.05,pol:.04,happy:1,desc:"几口锅、两张桌。扔不了几个钱，先让街上有烟火气。",eco:"mid",
      b:{w:.6,d:.6,h:2.4,c:"#c9a86b",roof:"pitch"}},
    {id:"mill",name:"磨坊",cat:"economic",cost:160,years:2,boost:.75,boostY:6,habY:0,waterY:-.12,pol:.06,happy:1,desc:"借水推磨，粮价立刻稳下来。磨盘下面的沟有点浑。",eco:"mid",
      b:{w:.74,d:.66,h:5.2,c:"#a89a78",roof:"pitch"}},
    {id:"ferry",name:"渡口",cat:"economic",cost:240,years:2,boost:1.05,boostY:7,habY:-.2,waterY:-.15,pol:.04,happy:1,desc:"木栈桥伸进水里，货走水路快一半。岸边从此就吵了。",eco:"mid",
      b:{w:.86,d:.52,h:1.6,c:"#8a7a62",roof:"flat"}},

    /* ========== 城坊民居 ========== */
    {id:"lane",name:"石板大道",cat:"infra",cost:200,years:1,boost:.4,boostY:5,habY:0,waterY:0,pol:.02,happy:0,desc:"把街区缝起来，货才走得动。",eco:"mid",
      b:{w:.92,d:.46,h:1.5,c:"#54636e",roof:"flat"}},
    {id:"house",name:"民居街坊",cat:"infra",cost:300,years:2,boost:.5,boostY:6,habY:0,waterY:0,pol:.18,happy:3,desc:"住的人多了，城市才像城市。烧柴取暖总有烟。",eco:"mid",
      b:{w:.86,d:.76,h:9,c:"#8a9aa8",roof:"pitch"}},
    {id:"school",name:"启蒙学堂",cat:"infra",cost:100,years:1,boost:.2,boostY:5,habY:0,waterY:0,pol:0,happy:3,desc:"一间教室、一块黑板。学宫的前置。",eco:"good",
      b:{w:.78,d:.64,h:6,c:"#d4c49a",roof:"pitch"}},
    {id:"clinic",name:"医馆",cat:"infra",cost:130,years:1,boost:.2,boostY:5,habY:0,waterY:0,pol:0,happy:3,desc:"民生设施，不惊扰任何东西。",eco:"good",
      b:{w:.76,d:.76,h:9,c:"#e8eef2",roof:"flat"}},
    {id:"garden",name:"城中花园",cat:"infra",cost:80,years:1,boost:.1,boostY:4,habY:.2,waterY:.1,pol:0,happy:2,desc:"一小片草地。龙会愿意在附近落一落。",eco:"good",
      b:{w:.95,d:.95,h:0,c:"#3f8f5e",roof:"none"}},
    {id:"well",name:"水井",cat:"infra",cost:90,years:1,boost:.1,boostY:4,habY:0,waterY:.2,pol:0,happy:2,desc:"一口井养几十户人家。井水比河水干净，龙也来喝。",eco:"good",
      b:{w:.5,d:.5,h:1.2,c:"#9aa4ac",roof:"flat"}},
    {id:"veg",name:"菜园",cat:"infra",cost:110,years:1,boost:.28,boostY:4,habY:.12,waterY:.05,pol:0,happy:1,desc:"城边的菜地，绿得踏实。龙偶尔来偷两颗。",eco:"good",
      b:{w:.92,d:.86,h:.9,c:"#7f9a6a",roof:"flat"}},
    {id:"aqueduct",name:"引水渠",cat:"infra",cost:480,years:3,boost:.6,boostY:8,habY:0,waterY:1.4,pol:0,happy:1,desc:"把上游的清水引进城，龙喝的水也靠它。",eco:"good",
      b:{w:.92,d:.48,h:3.4,c:"#9fb0b8",roof:"flat"}},

    /* ========== 工坊与开采 ========== */
    {id:"tannery",name:"皮革坊",cat:"industrial",cost:260,years:2,boost:1.35,boostY:8,habY:-.8,waterY:-1.4,pol:1.0,happy:0,desc:"皮子值钱，泡皮的水不值钱。沟就在门口，很近。",eco:"severe",warn:true,
      b:{w:.8,d:.7,h:4.6,c:"#8a7a5e",roof:"chimney"}},
    {id:"kiln",name:"砖窑",cat:"industrial",cost:320,years:2,boost:1.7,boostY:8,habY:-1.4,waterY:-1,pol:1.7,happy:0,desc:"烧砖烧瓦，城里最脏的基础活。黑烟直上。",eco:"severe",warn:true,
      b:{w:.86,d:.8,h:5.5,c:"#8a6a4a",roof:"chimney"}},
    {id:"lumber",name:"伐木场",cat:"industrial",cost:380,years:2,boost:1.5,boostY:8,habY:-2.2,waterY:-.6,pol:.6,happy:0,desc:"树砍了才有梁。可树砍多了，龙就没地方落。",eco:"severe",warn:true,
      b:{w:.92,d:.86,h:3,c:"#7a6242",roof:"flat"}},
    {id:"quarry",name:"采石场",cat:"industrial",cost:700,years:3,boost:2.4,boostY:9,habY:-2.6,waterY:-1.5,pol:1.2,happy:-1,desc:"挖空山体换石料，粉尘随风飘进林子。",eco:"severe",warn:true,
      b:{w:.95,d:.92,h:4,c:"#6e6a62",roof:"flat"}},
    {id:"forge",name:"铁匠炉",cat:"industrial",cost:620,years:2,boost:2.2,boostY:9,habY:-1.8,waterY:-1.8,pol:2.2,happy:-1,req:["kiln"],desc:"日夜不熄的炉火，废水直接进沟。",eco:"severe",warn:true,
      b:{w:.84,d:.78,h:7,c:"#5c4a3c",roof:"chimney"}},
    {id:"dye",name:"染料坊",cat:"industrial",cost:1150,years:4,boost:4.2,boostY:10,habY:-2.8,waterY:-3.5,pol:2.6,happy:-2,req:["forge","quarry"],desc:"利润极高，河水会变成它的颜色。",eco:"severe",warn:true,
      b:{w:.9,d:.84,h:9,c:"#7a5f52",roof:"chimney"}},
    {id:"bridge",name:"石拱桥",cat:"industrial",cost:1400,years:4,boost:1.9,boostY:10,habY:-1.2,waterY:-.8,pol:.3,happy:1,minGDP:350,desc:"五孔石桥，气势很足。桥墩一立，河道就走样了。",eco:"high",warn:true,
      b:{w:.98,d:.44,h:12,c:"#93a0a8",roof:"bridge"}},

    /* ========== 龙栖之地 ========== */
    {id:"watch",name:"生态哨塔",cat:"eco",cost:420,years:1,boost:.1,boostY:6,habY:0,waterY:.6,pol:-1.2,happy:0,desc:"盯着烟囱和排污口。有它才敢划禁猎区。",eco:"good",
      b:{w:.58,d:.58,h:9,c:"#a8bcc6",roof:"antenna"}},
    {id:"reed",name:"芦苇荡",cat:"eco",cost:140,years:2,boost:.06,boostY:5,habY:.45,waterY:.7,pol:-.5,happy:1,desc:"一片浅水芦荡，自己会净水。最便宜的一块「好生态」。",eco:"restore",
      b:{w:.92,d:.86,h:.55,c:"#6f8a68",roof:"pool"}},
    {id:"grove",name:"龙栖林",cat:"eco",cost:620,years:3,boost:0,boostY:0,habY:1.6,waterY:.4,pol:-.9,happy:1,desc:"种回一片林子。龙会真的飞过去歇脚。",eco:"restore",
      b:{w:.96,d:.94,h:0,c:"#2f7d4e",roof:"grove"}},
    {id:"lake",name:"饮水湖",cat:"eco",cost:900,years:3,boost:.1,boostY:6,habY:.6,waterY:2.4,pol:-1.0,happy:1,desc:"挖湖蓄清水，龙群喝水、洗澡都在这儿。",eco:"restore",
      b:{w:.96,d:.92,h:.6,c:"#2a7f96",roof:"pool"}},
    {id:"shrine",name:"龙祠",cat:"eco",cost:480,years:2,boost:0,boostY:0,habY:.3,waterY:0,pol:0,happy:3,desc:"城里人给龙立的祠。不改水质，改人心。",eco:"good",
      b:{w:.8,d:.72,h:8,c:"#c8b98a",roof:"pitch"}},
    {id:"nest",name:"龙卵孵化地",cat:"eco",cost:2200,years:5,boost:0,boostY:0,habY:3.2,waterY:1.2,pol:-1.4,happy:1,req:["lake","grove"],desc:"有龙在这里下蛋，就说明它们把这儿当家了。",eco:"restore",
      b:{w:.94,d:.9,h:2,c:"#3a8a62",roof:"pool"}},
    {id:"reserve",name:"禁猎区",cat:"eco",cost:0,years:.05,boost:-.5,boostY:10,habY:2,waterY:1,pol:-1.2,happy:-1,req:["watch"],desc:"划一圈不准进。放弃部分收益，换林子安静。",eco:"restore",
      b:{w:.94,d:.94,h:1.2,c:"#356b4a",roof:"none"}}
  ],
  cats:{economic:"市集产业",infra:"城坊民居",industrial:"工坊开采",eco:"龙栖之地"},
  ecolog:{severe:"伤龙",high:"较重",mid:"一般",good:"正面",restore:"修复"},
  suggestions:[
    {id:"market",from:"商会",facility:"market",minYear:1926,text:"城里连个正经集市都没有，货全堆在路边。建个集市广场吧，回本最快，也不怎么脏。"},
    {id:"lumber",from:"林务官",facility:"lumber",minYear:1926,text:"城外的林子闲着也是闲着。砍下来就是梁和钱——只是龙可能不太高兴。"},
    {id:"kiln",from:"工房司",facility:"kiln",minYear:1927,text:"烧砖烧瓦是城建的第一步。黑烟肯定有，建议别往龙栖林那边搁。"},
    {id:"house",from:"民政官",facility:"house",minYear:1930,text:"人越来越多，快住不下了。民居街坊该起几栋。"},
    {id:"tower",from:"商会",facility:"tower",minYear:1932,text:"商路越走越远，得有个像样的塔楼撑场面。建材够的话现在就能动工。"},
    {id:"inn",from:"驿丞",facility:"inn",minYear:1934,text:"来看龙的外乡人越来越多，城里连个住的地方都没有。开间旅栈如何？"},
    {id:"shrine",from:"礼官",facility:"shrine",minYear:1935,text:"城因龙得名。总该有个祠，让来的人知道这地方敬什么。"},
    {id:"quarry",from:"工部",facility:"quarry",minYear:1936,text:"石头不够用了，砖窑也撑不住量。开个采石场吧，粉尘难免，选址请留意。"},
    {id:"forge",from:"工房司",facility:"forge",minYear:1939,text:"有砖窑就能上铁匠炉。炉子一开，钱来得快，水也脏得快。"},
    {id:"garden",from:"园林官",facility:"garden",minYear:1940,text:"城里总得有几块草地。花不了几个钱，龙也愿意落一落。"},
    {id:"dye",from:"招商使",facility:"dye",minYear:1943,text:"染料坊一年顶三座砖窑。代价嘛……河水会变成它的颜色，你自己掂量。"},
    {id:"academy",from:"学政",facility:"academy",minYear:1945,text:"光靠卖力气不是长久之计。办学宫，十年后才见效，但那是根基。"},
    {id:"aqueduct",from:"水部",facility:"aqueduct",minYear:1947,text:"上游的水引不进来，井快打干了。引水渠要修了。"},
    {id:"observ",from:"天官",facility:"observ",minYear:1949,text:"学宫有了人才，可以起观星台。历法一准，农时和商船都受益。"},
    {id:"bridge",from:"交通司",facility:"bridge",minYear:1951,text:"两岸来往全靠渡船，太慢。修座石拱桥吧——只是桥墩一立，河道就走样了。"},
    {id:"vault",from:"银号",facility:"vault",minYear:1952,text:"塔楼和集市都齐了，该立龙纹金库。全城的银子得有个去处。"},
    {id:"watch",from:"环保司",facility:"watch",minYear:1955,text:"要管排放，先得有双眼睛。建座哨塔，之后才谈得上禁猎区。"},
    {id:"grove",from:"林务官",facility:"grove",minYear:1956,text:"林子退得太快，龙快没地方落了。种回去吧，一年一点，慢但有用。",trigger:()=>S.habitat<62},
    {id:"lake",from:"水部",facility:"lake",minYear:1958,text:"水渠只能引水，存不住。挖个湖吧，龙喝的水也在这里。",trigger:()=>S.water<75},
    {id:"reserve",from:"环保司",facility:"reserve",minYear:1961,text:"哨塔建好了，可以划禁猎区。放弃一部分收入，换林子安静。",trigger:()=>S.pop<70},
    {id:"nest",from:"龙祠祭司",facility:"nest",minYear:1966,text:"龙群越来越少。老话说，得给它们一个能安心下蛋的地方——不然留不住。",trigger:()=>S.pop<45}
  ]
};

/* =========================================================
   压力参数 —— 这游戏到底有多难，全在这几个数上
   ========================================================= */
const BAL = {
  taxBase: 12,       // 固定税收（亿/年）
  taxRate: .33,      // 按 GDP 抽税
  popTax:  .22,      // 每条龙带来的观光/名声收入
  upv:     .020,     // 每栋年维护 = cost × upv
  stack:   .12,      // 同类第 n 栋维护再 +12%×(n-1)：堆同类越来越亏
  eraUp:   .55,      // 2026 年维护 ≈ 1926 × 1.55
  habBase: .50,      // 林地自然退化
  habGdp:  .0018,    // 城市越大越占林地
  habPop:  .0105,    // 龙群自己吃林地（120 条 → 1.26/年）
  watBase: .24,
  watPop:  .0048,    // 龙群喝水（120 条 → .58/年）
  harmMul: 2.5,      // 破坏类设施（habY/waterY 负值）倍率
  healMul: 1.0,      // 修复类设施倍率
  polMul:  1.4,      // 重度工业污染倍率
  tier2:   200,      // GDP ≥ tier2 → 二线城市
  tier1:   500,      // GDP ≥ tier1 → 一线城市
  stallY:  10,       // 三线连续滞留年限（且 GDP < stallGdp → 直接调离）
  stallGdp:150
};
/* 部门建议的扶持条款：从简报点「选址建造」采纳才有 */
const SUG_DISCOUNT = .15;   // 部门补贴：造价 −15%
const SUG_TIME = .65;       // 部门协调：工期 ×0.65
const SUG_ADV = 1.2;        // 部门扶持：建成后正向效果 +20%（负面不变）
function sugDeal(d){
  return {
    cost: Math.max(0, Math.round(d.cost*(1 - SUG_DISCOUNT))),
    years: Math.max(.2, Math.round(d.years*SUG_TIME*10)/10),
    adv: SUG_ADV
  };
}
const UPV = BAL.upv;
DATA.facilities.forEach(f => { f.up = Math.round(f.cost*UPV); });

/* =========================================================
   破坏与修复的比例 —— 按参考项目的量级重设
   参考项目里「填海 -6 林地」对「湿地 +1.5」，即一次错误选址
   要四份修复才拉得回来。这里同比例放大：破坏 ×2.2，修复 ×0.8
   ========================================================= */
DATA.facilities.forEach(f => { f._hab = f.habY||0; f._wat = f.waterY||0; f._pol = f.pol||0; });
function rescaleFacilities(){
  for(const f of DATA.facilities){
    const h = f._hab, w = f._wat, po = f._pol;
    f.habY   = h * (h < 0 ? BAL.harmMul : h > 0 ? BAL.healMul : 1);
    f.waterY = w * (w < 0 ? BAL.harmMul : w > 0 ? BAL.healMul : 1);
    f.pol    = po * (po > 0 && (f.eco === "severe" || f.eco === "high") ? BAL.polMul : 1);
  }
}
rescaleFacilities();

const fd = id => DATA.facilities.find(f => f.id === id);
const reqOk = d => !(d.req||[]).some(r => !cnt(r));
const cnt = id => S.facilities.filter(f => f.type === id).length;
/* 每种建筑全城限建一座：已建成或在建的都算 */
const builtOne = id => cnt(id) > 0 || S.building.some(b => b.type === id);

/* ---------------- 距离因子 ----------------
   df = 0 紧邻公园, 1 最远角
   污染/破坏：近 100%，远 28%
   经济收益：远打七折
   修复效果：近 100%，远 55%                          */
const MAXD = Math.hypot(N-1-PARK_CX, N-1-PARK_CY);
function distF(gx,gy){
  const d = Math.hypot(gx-PARK_CX, gy-PARK_CY);
  const inner = 1.6;                       // 公园自身的半径
  return cl((d-inner)/(MAXD-inner), 0, 1);
}
const harmK = df => 0.28 + 0.72*(1-df);
const econK = df => 1 - 0.30*df;
const ecoK  = df => 0.55 + 0.45*(1-df);

/* =========================================================
   状态
   ========================================================= */
function fresh(){ return {
  v:9, started:false, paused:false, speed:4, year:DATA.startYear,
  layoutSeed: 1 + Math.floor(Math.random()*1000000000),
  ...DATA.init,
  facilities:[], building:[], boosts:[], history:[], histAcc:0, cleared:[],
  level:3, title:null, reviewIdx:0, best:0,
  decisions:[], suggested:{}, adopted:{}, news:{},
  zeroYears:0, lowYears:0, lowStreak:0, fired:false, ecoOver:false, over:false, watch:false,
  dc:{}, netY:0, incomeY:0, upkeepY:0, press:0, lastPress:0,
  msgYear:0, lastReport:DATA.startYear, msgs:[]
}; }
let S = null;
let skipNextCoach = false;  // 谢幕「重新开始」后回主页，下一次开局不弹引导（其余每次都弹）
let sel = null;          // 选中地块 {gx,gy}
let pendingFac = null;   // 等待选址的设施 id
let pendingSug = null;   // 部门建议 id：走「选址建造」进来时挂上，享受补贴与扶持
let panelTab = "economic";

/* =========================================================
   音效系统（Web Audio 现场合成，不塞音频文件）
   ========================================================= */
const SFX = (function(){
  let ctx = null, muted = true;   // 每次打开强制静音：必须用户亲手点声音按钮才出声（这一下也顺便解锁音频，片头才有声）
  function ensure(){
    if(ctx) return ctx;
    try{
      const AC = window.AudioContext || window.webkitAudioContext;
      if(!AC) return null;
      ctx = new AC();
    }catch(e){ ctx = null; }
    return ctx;
  }
  function unlock(){ const c = ensure(); if(c && c.state === "suspended") c.resume().catch(()=>{}); }
  /* 单个音：频率 f、时长 dur、波形 type、音量 vol、起始延迟 at、频率滑动 to */
  function tone(f, dur, type, vol, at, to){
    const c = ensure(); if(!c || muted) return;
    if(c.state === "suspended"){ c.resume().catch(()=>{}); }
    const t0 = c.currentTime + (at || 0);
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(f, t0);
    if(to) o.frequency.exponentialRampToValueAtTime(Math.max(1, to), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || .12, t0 + Math.min(.02, dur*.25));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t0); o.stop(t0 + dur + .02);
  }
  const sounds = {
    ui:     () => { tone(520, .07, "triangle", .10); },
    build:  () => { tone(330, .10, "square", .07); tone(495, .13, "square", .07, .09); },
    done:   () => { tone(523, .13, "sine", .11); tone(659, .14, "sine", .11, .11); tone(784, .22, "sine", .12, .22); },
    review: () => { tone(392, .18, "triangle", .10); tone(523, .20, "triangle", .10, .14); tone(659, .30, "triangle", .11, .28); },
    warn:   () => { tone(300, .16, "sawtooth", .08); tone(220, .26, "sawtooth", .08, .14); },
    end:    () => { tone(523, .5, "sine", .10); tone(392, .6, "sine", .09, .18); tone(262, .9, "sine", .09, .36); },
    dragon: () => { tone(700, .18, "sine", .06, 0, 980); tone(880, .20, "sine", .05, .12, 660); }
  };
  function play(name){
    try{ const s = sounds[name]; if(s) s(); }catch(e){}
  }
  function toggle(){
    muted = !muted;
    syncSfxBtn();
    if(!muted) play("ui");   // 重播由按钮处理器按阶段决定，不在这里触发
  }
  function syncSfxBtn(){
    const bs = document.querySelectorAll(".sfxToggle");
    bs.forEach(b=>{
      const ico = b.querySelector("use");
      if(ico) ico.setAttribute("href", muted ? "#i-sfx-off" : "#i-sfx-on");
      b.title = muted ? tr("开启音效","Turn sound on") : tr("关闭音效","Turn sound off");
      b.classList.toggle("dim", muted);
      b.setAttribute("aria-pressed", muted ? "false" : "true");
    });
  }
  return {play, unlock, toggle, syncSfxBtn, get muted(){ return muted; }};
})();
/* 全局首次交互：解锁音频上下文（浏览器自动播放策略要求手势） */
window.addEventListener("pointerdown", () => SFX.unlock(), {once:true, capture:true});
window.addEventListener("keydown", () => SFX.unlock(), {once:true, capture:true});

/* =========================================================
   3D 场景
   ========================================================= */
const canvas = $("cv");
const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:false, powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio||1));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputEncoding = THREE.sRGBEncoding;
if(THREE.ColorManagement) THREE.ColorManagement.legacyMode = false;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x123544, 0.0032);

const camera = new THREE.PerspectiveCamera(44, 1, 0.5, 900);

/* ---- 天空球 ---- */
const skyUni = {
  top:{value:new THREE.Color(0x0a2b42)},
  mid:{value:new THREE.Color(0x1b6c88)},
  bot:{value:new THREE.Color(0x4896ac)}
};
skyUni.sun = {value:new THREE.Vector3(52,40,34).normalize()};
const skyMat = new THREE.ShaderMaterial({
  side:THREE.BackSide, depthWrite:false, uniforms:skyUni,
  vertexShader:`varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader:`
    uniform vec3 top,mid,bot,sun; varying vec3 vP;
    void main(){
      vec3 d = normalize(vP);
      vec3 c = mix(bot, mid, smoothstep(-0.08, 0.24, d.y));
      c = mix(c, top, smoothstep(0.14, 0.8, d.y));
      float s = max(dot(d, normalize(sun)), 0.0);
      c += vec3(1.0,0.86,0.66) * pow(s, 18.0) * 0.55;
      c += vec3(0.55,0.78,0.92) * pow(s, 3.0) * 0.10;
      gl_FragColor = vec4(c, 1.0);
    }`
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 20), skyMat);
scene.add(sky);

/* ---- 环境反射 ---- */
const pmrem = new THREE.PMREMGenerator(renderer);
pmrem.compileEquirectangularShader();
(function(){
  const es = new THREE.Scene();
  es.add(new THREE.Mesh(new THREE.SphereGeometry(12, 20, 12), new THREE.ShaderMaterial({
    side:THREE.BackSide,
    uniforms:{a:{value:new THREE.Color(0x6ea8c2)}, b:{value:new THREE.Color(0x0a1a22)}},
    vertexShader:`varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
    fragmentShader:`uniform vec3 a,b; varying vec3 p; void main(){ float h=normalize(p).y*.5+.5; gl_FragColor=vec4(mix(b,a,pow(h,1.4)),1.0);} `
  })));
  scene.environment = pmrem.fromScene(es, 0.02).texture;
})();

/* ---- 光照 ---- */
const hemi = new THREE.HemisphereLight(0xbcd8e6, 0x14232a, 0.34);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff4e2, 0.92);
sun.position.set(52, 40, 34);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -46; sun.shadow.camera.right = 46;
sun.shadow.camera.top = 46; sun.shadow.camera.bottom = -46;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 200;
sun.shadow.bias = -0.0009;
sun.shadow.normalBias = 0.035;
scene.add(sun);
const fill = new THREE.DirectionalLight(0x4fc8f0, 0.22);
fill.position.set(-40, 26, -34);
scene.add(fill);

/* ---- 海面 ---- */
const seaGeo = new THREE.PlaneGeometry(600, 600, 48, 48);
const seaMat = new THREE.MeshPhongMaterial({
  color:0x12586f, shininess:80, specular:0x6fc0d6,
  transparent:true, opacity:0.96, flatShading:false
});
const sea = new THREE.Mesh(seaGeo, seaMat);
sea.rotation.x = -Math.PI/2;
sea.position.y = -1.5;
scene.add(sea);
const seaBase = Float32Array.from(seaGeo.attributes.position.array);

/* ---- 远景山峦：两圈低多边形山脊，压在海平线上 ---- */
function hill(color, x, z, rad, h, seg, seed){
  const m = new THREE.Mesh(new THREE.ConeGeometry(rad, h, seg), new THREE.MeshStandardMaterial({
    color, roughness:1, metalness:0, flatShading:true
  }));
  m.position.set(x, h/2 - 16, z);
  m.rotation.y = hash2(seed,7)*3;
  m.scale.x = .78 + hash2(seed,8)*.6;
  m.castShadow = false; m.receiveShadow = false;
  scene.add(m);
}
/* 远圈：大而淡，融进雾里 */
for(let i=0;i<20;i++){
  const a = i/20*Math.PI*2 + .18;
  const r = 205 + hash2(i,1)*90;
  hill(0x14323e, Math.cos(a)*r, Math.sin(a)*r,
       72 + hash2(i,2)*54, 40 + hash2(i,3)*46, 6, i+40);
}
/* 近圈：小一点、深一点，形成层次 */
for(let i=0;i<14;i++){
  const a = (i+.5)/14*Math.PI*2 + .18;
  const r = 128 + hash2(i,11)*52;
  hill(0x0e2733, Math.cos(a)*r, Math.sin(a)*r,
       40 + hash2(i,12)*34, 18 + hash2(i,13)*26, 5, i+80);
}

/* ---- 岛 ---- */
function roundRect(w,h,r){
  const s = new THREE.Shape();
  s.moveTo(-w/2+r, -h/2);
  s.lineTo(w/2-r, -h/2); s.quadraticCurveTo(w/2,-h/2, w/2,-h/2+r);
  s.lineTo(w/2, h/2-r);  s.quadraticCurveTo(w/2,h/2, w/2-r,h/2);
  s.lineTo(-w/2+r, h/2); s.quadraticCurveTo(-w/2,h/2, -w/2,h/2-r);
  s.lineTo(-w/2, -h/2+r);s.quadraticCurveTo(-w/2,-h/2, -w/2+r,-h/2);
  return s;
}
const ISLE = N*T + 2.2;
const ISLE_EDGE = (N-1)/2*T - (T*.5 + .14) - .6;   // 龙心可到的最外沿（离最外圈楼还有余量）
const isleGeo = new THREE.ExtrudeGeometry(roundRect(ISLE, ISLE, 3.4), {depth:5, bevelEnabled:false, curveSegments:8});
isleGeo.rotateX(-Math.PI/2);
isleGeo.translate(0,-5,0);
const isleSideMat = new THREE.MeshStandardMaterial({color:0x0b2230, roughness:0.92, metalness:0.05});
const isleCapMat = new THREE.MeshStandardMaterial({color:0x12303e, roughness:0.95});
const isle = new THREE.Mesh(isleGeo, [isleCapMat, isleSideMat]);
isle.receiveShadow = true;
scene.add(isle);

/* 岛顶：单独一块贴地块纹理（ExtrudeGeometry 的 cap UV 是按世界坐标的，不能用） */
const capGeo = new THREE.ShapeGeometry(roundRect(ISLE-.12, ISLE-.12, 3.3), 8);
capGeo.rotateX(-Math.PI/2);
(function(){
  const pos = capGeo.attributes.position;
  const uv = new Float32Array(pos.count*2);
  for(let i=0;i<pos.count;i++){
    uv[i*2]   = (pos.getX(i) + ISLE/2)/ISLE;
    uv[i*2+1] = (pos.getZ(i) + ISLE/2)/ISLE;
  }
  capGeo.setAttribute('uv', new THREE.BufferAttribute(uv,2));
})();

/* ---- 地块贴图（画在岛顶）---- */
const LT = 1024;
/* 贴图铺满整块岛（ISLE 见方），格子只有 N*T 见方：按真实格距换算贴图像素，四周留出 MX 边距，
   这样画出来的格子边界与 3D 格网、悬停高亮严格对齐 */
const TEXPX = LT/ISLE, CELL = T*TEXPX, MX = (ISLE - N*T)*.5*TEXPX;
const landCv = document.createElement("canvas"); landCv.width = landCv.height = LT;
const landCtx = landCv.getContext("2d");
const landTex = new THREE.CanvasTexture(landCv);
landTex.encoding = THREE.sRGBEncoding;
landTex.flipY = false;
landTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
const capMat = new THREE.MeshStandardMaterial({map:landTex, roughness:.95, metalness:.02, envMapIntensity:.1});
const capMesh = new THREE.Mesh(capGeo, capMat);
capMesh.position.y = 0.03;
capMesh.receiveShadow = true;
scene.add(capMesh);

function cellType(gx,gy){
  if(gx>=PARK.gx && gx<PARK.gx+PARK.w && gy>=PARK.gy && gy<PARK.gy+PARK.d) return "park";
  if(gx%3===0 || gy%3===0) return "road";
  return "plot";
}
/* 临路朝向：门脸/招牌在本地 +Z 面。每个地块恰好两边临路（gx%3===0 / gy%3===0），
   随机挑一条转过去，门口不会正对邻楼/高塔。保留一点小抖动当自然感。 */
function facingRotation(gx, gy){
  let base;
  if(hash2(gx, gy, 27) < .5){
    /* 朝 Z 向的路：gy%3===1 → 路在 -Z(gy-1)；gy%3===2 → 路在 +Z(gy+1) */
    base = (gy % 3 === 1) ? Math.PI : 0;
  }else{
    /* 朝 X 向的路：gx%3===1 → 路在 -X(gx-1)；gx%3===2 → 路在 +X(gx+1) */
    base = (gx % 3 === 1) ? -Math.PI/2 : Math.PI/2;
  }
  return base + (hash2(gx, gy, 5) - .5) * .12;
}
let landDirty = true;
function paintLand(){
  const hab = S ? S.habitat/100 : 1;
  const pol = S ? S.pollution/100 : 0;
  landCtx.clearRect(0,0,LT,LT);

  /* 底：浅滩沙 */
  landCtx.fillStyle = "#253a42";
  landCtx.fillRect(0,0,LT,LT);

  for(let gy=0;gy<N;gy++) for(let gx=0;gx<N;gx++){
    const t = cellType(gx,gy);
    const x = MX + gx*CELL, y = MX + gy*CELL;
    let c;
    if(t==="road"){
      c = "#3c4a52";
    }else if(t==="park"){
      c = hab>.5 ? (hab>.8?"#2f7d50":"#3a7a54") : (hab>.25?"#5c6b42":"#6b5f3c");
    }else{
      /* 地块随生态变色：绿 → 灰褐 */
      const g = .35 + hab*.55;
      c = mixHex("#6b6252", "#4f7159", g*.62);
      if(pol>.35) c = mixHex(c, "#7a6b4e", (pol-.35)*1.1);
    }
    landCtx.fillStyle = c;
    landCtx.fillRect(x,y,CELL,CELL);

    /* 地块质感：铺装块 + 碎石噪点 */
    if(t==="plot"){
      for(let k=0;k<5;k++){
        const bx2 = x + hash2(gx,gy,k+20)*(CELL*.7);
        const by2 = y + hash2(gx,gy,k+30)*(CELL*.7);
        const bs = CELL*(.10 + hash2(gx,gy,k+40)*.16);
        landCtx.fillStyle = k%2 ? "rgba(255,255,255,.035)" : "rgba(0,0,0,.05)";
        landCtx.fillRect(bx2, by2, bs, bs);
      }
      for(let k=0;k<22;k++){
        landCtx.fillStyle = "rgba(255,255,255," + (.02 + hash2(gx,gy,k+50)*.05) + ")";
        landCtx.fillRect(x + hash2(gx,gy,k+60)*CELL, y + hash2(gx,gy,k+70)*CELL, 1.8, 1.8);
      }
    }
    /* 格线 */
    landCtx.strokeStyle = t==="road" ? "rgba(120,215,240,.10)" : "rgba(150,235,255,.055)";
    landCtx.lineWidth = 1;
    landCtx.strokeRect(x+.5,y+.5,CELL-1,CELL-1);
  }

  /* 道路中线 */
  landCtx.strokeStyle = "rgba(180,240,255,.22)";
  landCtx.lineWidth = 2;
  landCtx.setLineDash([9,11]);
  for(let i=0;i<N;i+=3){
    /* 道路中线画在道路格正中（格子 i 的中心），而不是格子边界 */
    const c = MX + (i+.5)*CELL, g0 = MX, g1 = MX + N*CELL;
    landCtx.beginPath(); landCtx.moveTo(c, g0); landCtx.lineTo(c, g1); landCtx.stroke();
    landCtx.beginPath(); landCtx.moveTo(g0, c); landCtx.lineTo(g1, c); landCtx.stroke();
  }
  landCtx.setLineDash([]);

  /* 公园：草地 + 水塘 + 小径 */
  const px0 = MX + PARK.gx*CELL, py0 = MX + PARK.gy*CELL, pw = PARK.w*CELL, ph = PARK.d*CELL;
  const gg = landCtx.createRadialGradient(px0+pw/2, py0+ph/2, 8, px0+pw/2, py0+ph/2, pw*0.78);
  if(hab>.55){ gg.addColorStop(0,"#59b47a"); gg.addColorStop(1,"#3b8f5c"); }
  else if(hab>.28){ gg.addColorStop(0,"#8b9450"); gg.addColorStop(1,"#6b7340"); }
  else { gg.addColorStop(0,"#a08f58"); gg.addColorStop(1,"#7d6f47"); }
  landCtx.fillStyle = gg;
  landCtx.fillRect(px0,py0,pw,ph);

  /* 草地质感：深浅斑块，别像一块塑料板 */
  for(let k=0;k<90;k++){
    const rx = px0 + hash2(k,3,11)*pw, ry = py0 + hash2(k,5,13)*ph;
    const rr2 = 3 + hash2(k,7,17)*16;
    const lite = hash2(k,9,19) > .5;
    landCtx.fillStyle = lite ? "rgba(200,255,190,.055)" : "rgba(10,60,40,.085)";
    landCtx.beginPath(); landCtx.ellipse(rx, ry, rr2, rr2*.72, hash2(k,11,23)*3, 0, 6.2832); landCtx.fill();
  }
  /* 林下阴影：树多的地方更暗 */
  const sg = landCtx.createRadialGradient(px0+pw*.5, py0+ph*.5, pw*.05, px0+pw*.5, py0+ph*.5, pw*.52);
  sg.addColorStop(0,"rgba(8,40,30,.22)"); sg.addColorStop(1,"rgba(8,40,30,0)");
  landCtx.fillStyle = sg; landCtx.fillRect(px0,py0,pw,ph);

  /* 公园边框：一圈浅色路缘，不要发光的霓虹 */
  landCtx.strokeStyle = "rgba(226,214,180,.20)";
  landCtx.lineWidth = 4;
  landCtx.strokeRect(px0+2, py0+2, pw-4, ph-4);

  landTex.needsUpdate = true;
}
function mixHex(a,b,t){
  const na = parseInt(a.slice(1),16), nb = parseInt(b.slice(1),16);
  const r = Math.round(((na>>16)&255)*(1-t) + ((nb>>16)&255)*t);
  const g = Math.round(((na>>8)&255)*(1-t) + ((nb>>8)&255)*t);
  const bl = Math.round((na&255)*(1-t) + (nb&255)*t);
  return "#" + ((1<<24)+(r<<16)+(g<<8)+bl).toString(16).slice(1);
}

/* =========================================================
   建筑工厂
   ========================================================= */
const facadeCache = new Map();
function facadeTex(base, key){
  if(facadeCache.has(key)) return facadeCache.get(key);
  const S2 = 128, c = document.createElement("canvas"); c.width = c.height = S2;
  const g = c.getContext("2d");
  g.fillStyle = base; g.fillRect(0,0,S2,S2);
  const cols = 4, rows = 4, pw = S2/cols, ph = S2/rows;
  for(let y=0;y<rows;y++) for(let x=0;x<cols;x++){
    const r = hash2(x,y,key.length);
    if(r > .58) g.fillStyle = "rgba(150,240,255,.62)";
    else if(r > .34) g.fillStyle = "rgba(8,30,44,.42)";
    else g.fillStyle = "rgba(255,255,255,.10)";
    g.fillRect(x*pw+pw*.18, y*ph+ph*.16, pw*.56, ph*.55);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.encoding = THREE.sRGBEncoding;
  facadeCache.set(key, t);
  return t;
}
function bodyMat(hex, w, h, key){
  const tex = facadeTex(hex, key);
  const t = tex.clone(); t.needsUpdate = true;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(Math.max(1, Math.round(w/5)), Math.max(1, Math.round(h/6)));
  const m = new THREE.MeshStandardMaterial({
    map:t, color:0xffffff, roughness:.66, metalness:.12,
    envMapIntensity:.3
  });
  return m;
}
const MAT = {
  roof: new THREE.MeshStandardMaterial({color:0x2c3f4d, roughness:.8, metalness:.15}),
  metal: new THREE.MeshStandardMaterial({color:0x8fa8b6, roughness:.42, metalness:.6}),
  dark: new THREE.MeshStandardMaterial({color:0x1b2c38, roughness:.85, metalness:.1}),
  red: new THREE.MeshStandardMaterial({color:0xd85563, roughness:.6}),
  gold: new THREE.MeshStandardMaterial({color:0xffcf5c, roughness:.5, metalness:.3}),
  leafA: new THREE.MeshStandardMaterial({color:0x2f7d4e, roughness:.9, flatShading:true}),
  leafB: new THREE.MeshStandardMaterial({color:0x3f9c5f, roughness:.9, flatShading:true}),
  trunk: new THREE.MeshStandardMaterial({color:0x53412e, roughness:.95}),
  water: new THREE.MeshStandardMaterial({color:0x2a7f96, roughness:.15, metalness:.5, transparent:true, opacity:.85}),
  dirt: new THREE.MeshStandardMaterial({color:0x6b5f45, roughness:.95}),
  white: new THREE.MeshStandardMaterial({color:0xdde9f0, roughness:.6}),
  pond: new THREE.MeshStandardMaterial({color:0x0e4459, roughness:.46, metalness:.06,
        emissive:0x03161f, emissiveIntensity:.35}),
  stone: new THREE.MeshStandardMaterial({color:0x5f6f74, roughness:.92, flatShading:true}),
  reed: new THREE.MeshStandardMaterial({color:0x3f7a52, roughness:.9, flatShading:true})
};
const GEO = {
  box: new THREE.BoxGeometry(1,1,1),
  cyl: new THREE.CylinderGeometry(.5,.5,1,12),
  cone: new THREE.ConeGeometry(.5,1,10),
  sph: new THREE.SphereGeometry(.5,12,8)
};
/* 建筑落地阴影：一张软边贴花，比纯色方块有落地的重量 */
const aoTex = (function(){
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g2 = c.getContext("2d");
  const rg = g2.createRadialGradient(64,64,4,64,64,63);
  rg.addColorStop(0,"rgba(0,0,0,.62)");
  rg.addColorStop(.5,"rgba(0,0,0,.26)");
  rg.addColorStop(1,"rgba(0,0,0,0)");
  g2.fillStyle = rg; g2.fillRect(0,0,128,128);
  const t = new THREE.CanvasTexture(c);
  t.needsUpdate = true;
  return t;
})();
const aoMat = new THREE.MeshBasicMaterial({map:aoTex, transparent:true, depthWrite:false, opacity:.9});
function aoDecal(w,d){
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w,d), aoMat);
  m.rotation.x = -Math.PI/2;
  m.position.y = .055;
  m.renderOrder = 1;
  return m;
}

function boxMesh(mat, w,h,d, x,y,z){
  const m = new THREE.Mesh(GEO.box, mat);
  m.scale.set(w,h,d); m.position.set(x,y,z);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

/* 身份标识：给每种设施在屋顶/门前加一两件低模小配件，沿用现有材质与几何体，
   保持旧版低模风格不变，只是让同色同屋顶的楼也能一眼分清是谁 */
function addIdentity(grp, fac, W, D, H){
  const id = fac.id;
  const bx = (mat,w,h,d,x,y,z)=>grp.add(boxMesh(mat,w,h,d,x,y,z));
  const cy = (mat,r,h,x,y,z,rz)=>{ const m=new THREE.Mesh(GEO.cyl,mat); m.scale.set(r,h,r); m.position.set(x,y,z); if(rz)m.rotation.z=rz; m.castShadow=true; grp.add(m); };
  const cn = (mat,r,h,x,y,z)=>{ const m=new THREE.Mesh(GEO.cone,mat); m.scale.set(r,h,r); m.position.set(x,y,z); m.castShadow=true; grp.add(m); };
  const sp = (mat,s,x,y,z)=>{ const m=new THREE.Mesh(GEO.sph,mat); m.scale.setScalar(s); m.position.set(x,y,z); grp.add(m); };
  const fz = D*.52;
  switch(id){
    case "market": {                       // 集市：三色遮阳棚
      const cols=[MAT.red,MAT.white,MAT.gold];
      for(let i=0;i<3;i++) bx(cols[i], W*.24,.12,D*.26, (i-1)*W*.28, H*.55, fz);
      break;
    }
    case "weaver": {                       // 织造：屋顶线轴
      for(let i=0;i<3;i++) cy(i===1?MAT.gold:MAT.white, W*.07, H*.16, (i-1)*W*.24, H+H*.12, 0);
      break;
    }
    case "tower":                          // 塔楼：金色腰线
      bx(MAT.gold, W*.92,.22,D*.92, 0, H*.62, 0); break;
    case "academy": {                      // 学宫：牌坊门
      bx(MAT.dark,.14,H*.36,.14,-W*.24,H*.18,fz); bx(MAT.dark,.14,H*.36,.14,W*.24,H*.18,fz);
      bx(MAT.gold,W*.66,.16,.16,0,H*.36,fz); break;
    }
    case "vault":                          // 金库：金色圆牌
      cy(MAT.gold, W*.18,.12, 0,H*.55,fz, Math.PI/2); break;
    case "inn": {                          // 旅栈：挑灯笼
      bx(MAT.dark,.08,H*.3,.08, W*.28,H+H*.05,fz); bx(MAT.red,.34,.42,.34, W*.28,H-H*.06,fz); break;
    }
    case "snack": {                        // 小吃：遮阳伞
      cy(MAT.dark,.05,H*.5, -W*.24,H*.25,fz); cn(MAT.red, W*.22,H*.28, -W*.24,H*.58,fz); break;
    }
    case "mill":                           // 磨坊：侧边水车
      cy(MAT.trunk, W*.26,.14, W*.5,H*.42,0, Math.PI/2); break;
    case "ferry": {                        // 渡口：桅杆+帆
      cy(MAT.trunk,.05,H*.9, 0,H+H*.4,0); cn(MAT.white, W*.2,H*.5, W*.1,H+H*.5,0); break;
    }
    case "lane": {                         // 大道：路灯
      cy(MAT.metal,.05,H*.9, -W*.3,H+H*.4,0); sp(MAT.gold,.16,-W*.3,H+H*.9,0); break;
    }
    case "house":                          // 民居：屋顶烟囱
      bx(MAT.dark, W*.16,H*.28,D*.16, -W*.24,H+H*.3,-D*.2); break;
    case "school": {                       // 学堂：旗杆+小旗
      cy(MAT.metal,.04,H*.7, -W*.28,H+H*.3,0); bx(MAT.red,.28,.18,.04, -W*.28+.16,H+H*.58,0); break;
    }
    case "well": {                         // 水井：井亭
      bx(MAT.trunk,.1,H*.5,.1,-W*.28,H+H*.2,fz); bx(MAT.trunk,.1,H*.5,.1,W*.28,H+H*.2,fz);
      bx(MAT.roof, W*.8,.12,D*.3, 0,H+H*.46,fz); break;
    }
    case "veg":                            // 菜园：菜畦
      for(let i=-1;i<=1;i++) bx(MAT.leafB, W*.2,.16,D*.7, i*W*.26,H+.08,0); break;
    case "aqueduct":                       // 引水渠：拱柱
      for(let i=-1;i<=1;i++) cy(MAT.stone, W*.1,H*.5, i*W*.3,H*.1,fz); break;
    case "tannery": {                      // 皮革坊：晾晒架
      bx(MAT.trunk,.1,H*.5,.1,-W*.26,H*.25,fz); bx(MAT.trunk,.1,H*.5,.1,W*.26,H*.25,fz);
      bx(MAT.dirt, W*.6,.34,.08,0,H*.42,fz); break;
    }
    case "lumber":                         // 伐木场：原木堆
      for(let i=0;i<3;i++) cy(MAT.trunk, W*.1,W*.6, (i-1)*W*.22,H+.1,-D*.15, Math.PI/2); break;
    case "quarry":                         // 采石场：石堆
      sp(MAT.stone, W*.2,-W*.2,H+.14,0); sp(MAT.stone, W*.16,W*.16,H+.12,D*.1); break;
    case "forge": {                        // 铁匠炉：火光+铁砧
      bx(MAT.red, W*.28,H*.22,.1, 0,H*.4,fz); bx(MAT.dark, W*.3,.18,D*.22, W*.2,H+.09,0); break;
    }
    case "dye": {                          // 染料坊：彩色染缸
      cy(MAT.pond, W*.14,.5,-W*.2,H+.26,-D*.18); cy(MAT.red, W*.14,.5,W*.2,H+.26,-D*.18); break;
    }
    case "watch":                          // 哨塔：瞭望台
      bx(MAT.dark, W*.9,.14,D*.9, 0,H*.55,0); break;
    case "shrine": {                       // 龙祠：红色鸟居
      bx(MAT.red,.13,H*.4,.13,-W*.26,H*.2,fz); bx(MAT.red,.13,H*.4,.13,W*.26,H*.2,fz);
      bx(MAT.red,W*.72,.14,.14,0,H*.42,fz); bx(MAT.dark,W*.82,.08,.18,0,H*.5,fz); break;
    }
    case "reserve": {                      // 禁猎区：小木牌
      bx(MAT.trunk,.08,H*.6,.08,0,H*.3,fz); bx(MAT.white,.32,.22,.06,0,H*.6,fz); break;
    }
    default: break;   // kiln 双烟囱、observ 圆顶、bridge 拱桥、pool 类水面本身够独特
  }
}

/* 生成一栋建筑（progress=1 完工，<1 施工） */
function makeBuilding(fac, gx, gy, progress){
  const b = fac.b;
  const grp = new THREE.Group();
  grp.userData.cell = [gx, gy];
  const BMAX = .84;   /* 本体占地封顶：连坡屋顶/旋转一起算，整栋都待在自己那一格里 */
  const W = Math.min(b.w, BMAX)*T, D = Math.min(b.d, BMAX)*T, H = b.h;
  const seed = gx*13+gy;

  if(H <= 0.05){
    /* 无实体楼面的绿地：花园和龙栖林要一眼分得开，别都是三棵树 */
    if(fac.id === "grove"){
      /* 龙栖林：密林 + 灌木丛 + 落叶，树多而杂 */
      const spots = [[-.28,-.26,1.0],[.26,-.22,.86],[-.22,.24,.92],[.28,.26,.78],[.02,-.02,.70],[-.04,.04,.62]];
      spots.forEach(([sx,sz,sc],i)=>grp.add(makeTree(sx*W, sz*D, sc, seed+i*3)));
      for(let i=0;i<5;i++){
        const a = hash2(seed,i+31)*Math.PI*2, rr = .18 + hash2(seed,i+34)*.20;
        const bu = new THREE.Mesh(GEO.sph, i%2 ? MAT.leafB : MAT.leafA);
        bu.scale.set(.55,.36,.55);
        bu.position.set(Math.cos(a)*W*rr, .30, Math.sin(a)*D*rr);
        bu.castShadow = true; grp.add(bu);
      }
      /* 林间石径 */
      for(let i=0;i<3;i++){
        const p = new THREE.Mesh(GEO.box, MAT.stone);
        p.scale.set(W*.34, .05, D*.12); p.position.set(0, .06, (i-1)*D*.22);
        grp.add(p);
      }
    } else {
      /* 城中花园：两棵修剪树 + 中央喷泉 + 四色花坛 + 环形小径 */
      grp.add(makeTree(-W*.30, -D*.28, .82, seed));
      grp.add(makeTree(W*.30, D*.28, .74, seed+3));
      const rim = new THREE.Mesh(GEO.cyl, MAT.stone);
      rim.scale.set(W*.30, .22, D*.30); rim.position.y = .16; grp.add(rim);
      const water = new THREE.Mesh(GEO.cyl, MAT.water);
      water.scale.set(W*.24, .24, D*.24); water.position.y = .28; grp.add(water);
      const jet = new THREE.Mesh(GEO.cyl, MAT.white);
      jet.scale.set(.10, 1.1, .10); jet.position.y = .84; grp.add(jet);
      const fcols = [MAT.red, MAT.gold, MAT.white, MAT.leafB];
      for(let i=0;i<8;i++){
        const a = i*Math.PI/4, rr = .40;
        const f = new THREE.Mesh(GEO.sph, fcols[i%4]);
        f.scale.set(.22,.18,.22);
        f.position.set(Math.cos(a)*W*rr, .16, Math.sin(a)*D*rr);
        grp.add(f);
      }
    }
    grp.updateMatrixWorld(true);
    const bbG = new THREE.Box3().setFromObject(grp);
    grp.userData.topH = isFinite(bbG.max.y) ? bbG.max.y : 3.2;
    grp.userData.ao = null;
    if(progress < 1) grp.scale.y = Math.max(.02, progress);
    return grp;
  }

  const mat = bodyMat(b.c, W, H, fac.id);
  const main = boxMesh(mat, W, H, D, 0, H/2, 0);
  grp.add(main);

  /* 基座 */
  /* 基座：宽度封顶在一格内（含旋转余量），避免邻格基座顶面共面闪烁 */
  grp.add(boxMesh(MAT.dark, Math.min(W*1.08, T*.92), .5, Math.min(D*1.08, T*.92), 0, .25, 0));
  const aoD = aoDecal(Math.min(W*1.5, T*.98), Math.min(D*1.5, T*.98));
  grp.add(aoD);

  /* 屋顶 */
  switch(b.roof){
    case "antenna": {
      const top = boxMesh(MAT.metal, W*.5, H*.08, D*.5, 0, H+H*.04, 0);
      grp.add(top);
      const ant = new THREE.Mesh(GEO.cyl, MAT.metal);
      ant.scale.set(.16, H*.34, .16); ant.position.set(0, H+H*.16, 0);
      ant.castShadow = true; grp.add(ant);
      const tip = new THREE.Mesh(GEO.sph, MAT.red);
      tip.scale.setScalar(.42); tip.position.set(0, H+H*.33, 0);
      grp.add(tip);
      break;
    }
    case "pitch": {
      const r = new THREE.Mesh(new THREE.ConeGeometry(W*.78, H*.28, 4), MAT.roof);
      r.rotation.y = Math.PI/4; r.position.y = H + H*.14;
      r.castShadow = true; grp.add(r);
      break;
    }
    case "chimney": {
      grp.add(boxMesh(MAT.roof, W*.86, .5, D*.86, 0, H+.25, 0));
      const n = fac.id === "dye" ? 3 : 2;
      for(let i=0;i<n;i++){
        const cx = (i - (n-1)/2) * W*.34;
        const ch = H*.72 + i*1.6;
        const c = new THREE.Mesh(GEO.cyl, MAT.dark);
        c.scale.set(W*.13, ch, W*.13);
        c.position.set(cx, H + ch/2, -D*.24);
        c.castShadow = true; grp.add(c);
        /* 红白条纹 */
        const band = new THREE.Mesh(GEO.cyl, MAT.white);
        band.scale.set(W*.135, ch*.14, W*.135);
        band.position.set(cx, H + ch*.82, -D*.24);
        grp.add(band);
        grp.userData.chimneys = grp.userData.chimneys || [];
        grp.userData.chimneys.push(new THREE.Vector3(cx, H + ch, -D*.24));
      }
      break;
    }
    case "crane": {
      grp.add(boxMesh(MAT.roof, W*.92, .4, D*.92, 0, H+.2, 0));
      for(let i=0;i<3;i++){
        const s = 1 - i*.14;
        grp.add(boxMesh(MAT.metal, W*.7*s, .9, D*.55*s, -W*.1, H+.9+i*1.0, 0));
      }
      const arm = new THREE.Mesh(GEO.box, MAT.gold);
      arm.scale.set(W*1.1, .3, .3); arm.position.set(W*.2, H+3.6, 0);
      arm.castShadow = true; grp.add(arm);
      break;
    }
    case "pool": {
      if(fac.id === "lake"){
        /* 饮水湖：石岸 + 水面 + 芦苇 + 荷叶 */
        const rim = new THREE.Mesh(GEO.cyl, MAT.stone);
        rim.scale.set(W*1.04, .22, D*1.00);
        rim.position.y = .60;
        rim.receiveShadow = true; grp.add(rim);
        const wat2 = new THREE.Mesh(GEO.cyl, MAT.pond);
        wat2.scale.set(W*.99, .26, D*.95);
        wat2.position.y = .70;
        grp.add(wat2);
        for(let i=0;i<9;i++){
          const a = hash2(seed,i)*Math.PI*2, rr = .40 + hash2(seed,i+3)*.11;
          const h = .7 + hash2(seed,i+7)*1.1;
          const reed = new THREE.Mesh(GEO.cone, MAT.reed);
          reed.scale.set(.10, h, .10);
          reed.position.set(Math.cos(a)*W*rr, .80 + h*.5, Math.sin(a)*D*rr);
          reed.rotation.z = (hash2(seed,i+9)-.5)*.35;
          reed.castShadow = true; grp.add(reed);
        }
        /* 三片荷叶固定 120° 分开，随机也不让两片叠在同一个高度共面闪烁 */
        for(let i=0;i<3;i++){
          const a = hash2(seed,30)*Math.PI*2 + i*Math.PI*2/3 + (hash2(seed,i+20)-.5)*.5;
          const rr = .24 + hash2(seed,i+21)*.08;
          const pad = new THREE.Mesh(GEO.cyl, MAT.leafB);
          pad.scale.set(.55, .04, .55);
          pad.position.set(Math.cos(a)*W*rr, .88, Math.sin(a)*D*rr);
          grp.add(pad);
        }
        break;
      }
      const n = 1;
      for(let i=0;i<n;i++){
        const ox = n>1 ? (i%2-.5)*W*.46 : 0;
        const oz = n>1 ? (Math.floor(i/2)-.5)*D*.46 : 0;
        const p = new THREE.Mesh(GEO.box, fac.id==="lake" ? MAT.dirt : MAT.water);
        p.scale.set(n>1?W*.42:W*.5, .5, n>1?D*.42:D*.46);
        /* 水面坐在主体顶面上（底面略嵌 1cm 防共面），不再和楼顶同一平面打架 */
        p.position.set(ox, H + .24, oz);
        p.receiveShadow = true; grp.add(p);
      }
      if(fac.id === "nest"){
        /* 树栽在顶面四角，避开中间水面，也不从楼体里穿出来 */
        const spots = [[-.31,-.28],[.31,-.28],[-.31,.28],[.31,.28],[0,-.37]];
        spots.forEach(([sx,sz],i)=>{
          const tr = makeTree(sx*W + (hash2(seed,i+1)-.5)*.16, 0, sz*D, .42, seed+i*11);
          tr.position.y = H - .06;
          grp.add(tr);
        });
      }
      break;
    }
    case "tank": {
      for(let i=0;i<2;i++){
        const t2 = new THREE.Mesh(GEO.cyl, MAT.metal);
        t2.scale.set(W*.36, 2.2, W*.36);
        t2.position.set((i-.5)*W*.42, H+1.1, 0);
        t2.castShadow = true; grp.add(t2);
      }
      break;
    }
    case "dome": {
      const dm = new THREE.Mesh(
        new THREE.SphereGeometry(W*.44, 16, 10, 0, Math.PI*2, 0, Math.PI/2),
        MAT.metal
      );
      dm.position.y = H; dm.castShadow = true; grp.add(dm);
      const ring = new THREE.Mesh(GEO.cyl, MAT.roof);
      ring.scale.set(W*1.0, .5, W*1.0); ring.position.y = H - .1;
      grp.add(ring);
      const ant = new THREE.Mesh(GEO.cyl, MAT.gold);
      ant.scale.set(.14, 3.2, .14); ant.position.y = H + W*.44 + 1.4;
      ant.castShadow = true; grp.add(ant);
      const orb = new THREE.Mesh(GEO.sph, MAT.gold);
      orb.scale.setScalar(.46); orb.position.y = H + W*.44 + 3.1;
      grp.add(orb);
      break;
    }
    case "bridge": {
      const span = W*1.0;
      const deck = boxMesh(MAT.metal, span, .9, D, 0, H, 0);
      grp.add(deck);
      for(let i=0;i<3;i++){
        const p = new THREE.Mesh(GEO.cyl, MAT.dark);
        p.scale.set(1.3, H, 1.3);
        p.position.set((i-1)*span*.34, H/2, 0);
        p.castShadow = true; grp.add(p);
      }
      break;
    }
    default: {
      grp.add(boxMesh(MAT.roof, W*.88, .55, D*.88, 0, H+.27, 0));
      if(H > 8){
        grp.add(boxMesh(MAT.dark, W*.34, 1.4, D*.34, 0, H+1.2, 0));
      }
      if(fac.id === "clinic"){
        /* 红十字：竖条 + 左右两臂，三段各占各的地，中间不再重叠共面 */
        const cz = H + .72;
        const v = new THREE.Mesh(GEO.box, MAT.red); v.scale.set(.42,.42,1.6); v.position.set(0,cz,0);
        const c1 = new THREE.Mesh(GEO.box, MAT.red); c1.scale.set(.59,.42,.42); c1.position.set(-.505,cz,0);
        const c2 = new THREE.Mesh(GEO.box, MAT.red); c2.scale.set(.59,.42,.42); c2.position.set(.505,cz,0);
        grp.add(v); grp.add(c1); grp.add(c2);
      }
      break;
    }
  }

  /* 每种设施的低模身份小配件（ roofs 已够独特的会跳过），保持旧版风格 */
  addIdentity(grp, fac, W, D, H);

  /* 实用高度：取真实包围盒（供生长动画/龙群飞行避开最高点） */
  grp.updateMatrixWorld(true);
  const bbTop = new THREE.Box3().setFromObject(grp);
  grp.userData.topH = isFinite(bbTop.max.y) ? bbTop.max.y : ((b.h || 4) + 1.5);
  grp.userData.ao = aoD;
  /* 施工中：从地面开始长，由 applyGrow/updateGrowth 驱动；半透明表示「还没盖好」 */
  if(progress < 1){
    const sy0 = Math.max(.02, progress);
    grp.scale.y = sy0;
    aoD.position.y = .055 / sy0;
    grp.traverse(o => {
      if(o.isMesh && o.material && o.material.transparent === false){
        o.material = o.material.clone();
        o.material.opacity = .56;
        o.material.transparent = true;
        o.userData.tmpMat = true;
      }
    });
  }
  return grp;
}

function makeTree(x,z,scale,seed){
  const g = new THREE.Group();
  const h = (3.4 + hash2(seed,1)*2.0) * scale;
  const tr = new THREE.Mesh(GEO.cyl, MAT.trunk);
  tr.scale.set(.38*scale, h*.68, .38*scale);
  tr.position.y = h*.34;
  tr.castShadow = true; g.add(tr);
  const leafM = hash2(seed,2) > .5 ? MAT.leafA : MAT.leafB;
  if(hash2(seed,4) > .58){
    /* 针叶：三层圆锥，顶上再收一个尖 */
    for(let i=0;i<3;i++){
      const c = new THREE.Mesh(GEO.cone, i===1 ? MAT.leafB : leafM);
      const s = (1.62 - i*.40)*scale;
      c.scale.set(s, (1.55 - i*.28)*scale, s);
      c.position.y = h*.50 + i*.74*scale;
      c.rotation.y = hash2(seed,i+3)*3;
      c.castShadow = true; g.add(c);
    }
    const tip = new THREE.Mesh(GEO.cone, MAT.leafB);
    tip.scale.set(.62*scale, .78*scale, .62*scale);
    tip.position.y = h*.50 + 2.22*scale;
    g.add(tip);
  } else {
    /* 阔叶：三团压扁的树冠，错开长 */
    const cl = [[1.66,.18],[1.16,.86],[.76,1.45]];
    cl.forEach(([r,y],i)=>{
      const m = new THREE.Mesh(GEO.sph, i===1 ? MAT.leafB : leafM);
      m.scale.set(r*scale, r*.68*scale, r*scale);
      m.position.set((hash2(seed,i+7)-.5)*.55*scale, h*.60 + y*scale, (hash2(seed,i+9)-.5)*.55*scale);
      m.castShadow = true; m.receiveShadow = true; g.add(m);
    });
  }
  g.position.set(x, 0, z);
  return g;
}

/* 塔吊（施工中） */
function makeCrane(seed){
  const g = new THREE.Group();
  /* 塔吊整机收在自己那一格里（最大回转半径 ≈1.95 < 2.1），每台高度错开避免横臂共面 */
  const mastH = 12.4 + hash2(seed||0, 3, 7)*1.8;
  const mast = new THREE.Mesh(GEO.box, MAT.gold);
  mast.scale.set(.34, mastH, .34); mast.position.y = mastH/2;
  mast.castShadow = true; g.add(mast);
  const jib = new THREE.Mesh(GEO.box, MAT.gold);
  jib.scale.set(6.2, .3, .3); jib.position.set(1.55, mastH, 0);
  jib.castShadow = true; g.add(jib);
  const cw = new THREE.Mesh(GEO.box, MAT.dark);
  cw.scale.set(1.8, .7, .7); cw.position.set(-2.1, mastH-.4, 0);
  g.add(cw);
  const cab = new THREE.Mesh(GEO.box, MAT.white);
  cab.scale.set(1.1, .9, 1.1); cab.position.set(0, mastH-1.1, 0);
  g.add(cab);
  const hook = new THREE.Mesh(GEO.box, MAT.dark);
  hook.scale.set(.3, .9, .3); hook.position.set(4.0, mastH-2.4, 0);
  g.add(hook);
  g.userData.jib = jib; g.userData.hook = hook; g.userData.mast = mast;
  g.userData.cw = cw; g.userData.cab = cab;
  g.userData.hookY = hook.position.y;
  g.userData.mastH = mastH;
  g.userData.seed = seed || 0;
  g.scale.setScalar(.5);
  /* 底座固定在地面：横臂高度由 setCraneHeight 拉长桅杆来顶上去 */
  g.position.y = 0;
  return g;
}
/* 只拉长桅杆、让横臂跟到楼顶附近；底座永远贴在地面 y=0，
   这样像树林这种没有实体楼面的设施，吊机也不会整台悬空 */
function setCraneHeight(c, topY){
  const u = c.userData; if(!u || !u.mast) return;
  const GS = c.scale.x || .5;                 // 整机缩放（.5）
  /* 目标横臂世界高度：楼顶再高一点，别被楼顶吞掉；至少保留原始桅杆高度 */
  const mastH0 = u.mastH || 13;
  const wantWorld = Math.max(mastH0*GS + 1.2, (topY || 0) + 2.2);
  const wantLocal = Math.max(mastH0, wantWorld / GS);
  const mast = u.mast, jib = u.jib;
  mast.scale.y = wantLocal; mast.position.y = wantLocal/2;
  if(jib) jib.position.y = wantLocal;
  if(u.cw) u.cw.position.y = wantLocal - .4;
  if(u.cab) u.cab.position.y = wantLocal - 1.1;
  if(u.hook){
    u.hookY = wantLocal - 2.4;
    u.hook.userData.baseY = u.hookY;
  }
  u.curTop = wantWorld;
}

/* =========================================================
   场景内容管理
   ========================================================= */
const cityGroup = new THREE.Group();
scene.add(cityGroup);
/* 拆除特效层：独立于 cityGroup，rebuildCity/clearCity 不会误删正在倒塌的楼 */
const fxGroup = new THREE.Group();
scene.add(fxGroup);
const demoFx = [];
const demolishing = new Set();
const structs = new Map();     // "gx,gy" -> Group
const townCells = new Map();   // "gx,gy" -> Group（旧城老楼，也算占用）
const townLock = new Set();    // 受保护的历史街区格（不能拆、不能建）
const craneObjs = new Map();
const treeInst = [];
const smokePuffs = [];

function clearCity(){
  while(cityGroup.children.length){
    const c = cityGroup.children.pop();
    c.traverse(o => {
      if(o.isMesh && o.geometry && !(o.geometry.userData && o.geometry.userData.shared) &&
         o.geometry !== GEO.box && o.geometry !== GEO.cyl &&
         o.geometry !== GEO.cone && o.geometry !== GEO.sph) o.geometry.dispose();
      if(o.isMesh && o.userData.tmpMat && o.material) o.material.dispose();
    });
  }
  /* 烟团挂在 scene 上，不跟着 cityGroup 走：清城时必须逐个摘掉，否则上一局的烟会冻在半空 */
  for(const p of smokePuffs){
    scene.remove(p.obj);
    if(p.obj.material) p.obj.material.dispose();
  }
  structs.clear(); townCells.clear(); townLock.clear(); craneObjs.clear(); treeInst.length = 0; smokePuffs.length = 0;
  if(typeof bldTop !== "undefined") bldTop.clear();
  if(typeof maxTopH === "number") maxTopH = 0;
}

function rebuildCity(){
  clearCity();
  if(!S) return;
  PLOT_KIND = makeLayout(S.layoutSeed || 0);
  for(const f of S.facilities){
    const d = fd(f.type); if(!d) continue;
    const g = makeBuilding(d, f.gx, f.gy, 1);
    g.position.set(wx(f.gx), 0, wz(f.gy));
    g.rotation.y = facingRotation(f.gx, f.gy);
    cityGroup.add(g);
    structs.set(f.gx+","+f.gy, g);
    markTop(f.gx, f.gy, g.userData.topH || ((d.b.h||0) + 1.2));
    if(g.userData.chimneys) for(const c of g.userData.chimneys){
      smokePuffs.push({src:c, g, t:Math.random()*3, obj:makePuff(g)});
    }
  }
  for(const b of S.building){
    const d = fd(b.type); if(!d) continue;
    const total = (b.dur || d.years || 1);
    const p = cl(1 - b.p/total, .02, 1);
    const g = makeBuilding(d, b.gx, b.gy, p);
    g.position.set(wx(b.gx), 0, wz(b.gy));
    g.rotation.y = facingRotation(b.gx, b.gy);
    g.userData.grow = p;
    cityGroup.add(g);
    structs.set(b.gx+","+b.gy, g);
    const sy = Math.max(.02, growEase(p));
    applyGrow(g, sy, b.gx, b.gy, g.userData.topH || ((d.b.h||0) + 2));
    /* 施工中的烟囱类设施：盖到一定高度就开始冒烟 */
    if(g.userData.chimneys && p > .3){
      for(const c of g.userData.chimneys) smokePuffs.push({src:c, g, t:Math.random()*3, obj:makePuff(g)});
    }
    const c = makeCrane(b.gx*17+b.gy);
    c.userData.cell = [b.gx, b.gy];
    c.position.set(wx(b.gx), 0, wz(b.gy));
    c.rotation.y = hash2(b.gx, b.gy, 9)*Math.PI*2;
    c.userData.baseRot = c.rotation.y;
    c.position.y = 0;                       // 底座永远落地
    setCraneHeight(c, topAt(b.gx, b.gy));
    cityGroup.add(c);
    craneObjs.set(b.gx+","+b.gy, c);
  }
  addOldTown();
  landDirty = true;
  if(typeof refreshPlotParticles === 'function') refreshPlotParticles();
}

/* =========================================================
   在建生长：楼体随工期从地面一点点长起来（不是一开始就整栋立着）
   grow ∈ [0,1] 随时间追工期进度，ease 后驱动整栋沿 Y 轴从底部生长
   ========================================================= */
function growEase(p){ p = cl(p, 0, 1); return p*p*(3 - 2*p); }
function applyGrow(g, sy, gx, gy, topH){
  sy = Math.max(.02, sy);
  g.scale.y = sy;
  const ao = g.userData && g.userData.ao;
  if(ao) ao.position.y = .055 / sy;       // 落影贴地，不跟着被拉长
  if(topH != null) markTop(gx, gy, Math.max(.8, topH * sy));
}
function updateGrowth(dt){
  if(!S || !S.building.length) return;
  for(const b of S.building){
    const d = fd(b.type); if(!d) continue;
    const g = structs.get(b.gx+","+b.gy); if(!g) continue;
    const total = (b.dur || d.years || 1);
    const target = cl(1 - b.p/total, .02, 1);
    let gr = g.userData.grow;
    if(gr == null) gr = target;
    gr += (target - gr) * Math.min(1, dt*1.8);
    if(target >= 1 && gr > .992) gr = 1;
    gr = cl(gr, 0, 1);
    g.userData.grow = gr;
    applyGrow(g, growEase(gr), b.gx, b.gy, g.userData.topH || ((d.b.h||0) + 2));
  }
}
/* 塔吊：横臂缓慢回转、吊钩沿臂滑动升降（都收在自己那一格里） */
function updateCranes(t){
  for(const c of craneObjs.values()){
    const u = c.userData;
    if(!u || u.baseRot == null) continue;
    const sd = u.seed || 0;
    const sw = Math.sin(t*.7 + sd*.7);
    c.rotation.y = u.baseRot + sw*1.3;
    /* 底座留在地面不动，只把桅杆拉长让横臂跟着楼顶升；楼没实体也不会悬空 */
    if(u.cell) setCraneHeight(c, topAt(u.cell[0], u.cell[1]));
    if(u.hook){
      u.hook.position.y = (u.hookY || 10) + Math.sin(t*1.6 + sd)*1.9;
      u.hook.position.x = 3.5 + sw*.9;
    }
  }
}


/* 旧城：开局就存在的老楼，纯背景，不参与任何数值 */
const TOWN_COLS = [0x4a5a64, 0x57503f, 0x6a6152, 0x3d5560, 0x5b4b46, 0x49585f];
const TOWN_ROOFS = [0x2c3f4d, 0x3a3a44, 0x494039, 0x2f4149, 0x453a37];
/* 旧城立面：一张小画布，窗格 + 腰线，别让楼像纯色纸盒 */
const townTexCache = new Map();
function townTex(hex, seed){
  const key = hex+"_"+seed;
  if(townTexCache.has(key)) return townTexCache.get(key);
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g2 = c.getContext("2d");
  const base = "#" + hex.toString(16).padStart(6,"0");
  g2.fillStyle = base; g2.fillRect(0,0,128,128);
  /* 竖向明暗，模拟受光 */
  const vg = g2.createLinearGradient(0,0,128,0);
  vg.addColorStop(0,"rgba(255,255,255,.07)");
  vg.addColorStop(1,"rgba(0,0,0,.14)");
  g2.fillStyle = vg; g2.fillRect(0,0,128,128);
  /* 腰线 */
  g2.fillStyle = "rgba(0,0,0,.20)";
  g2.fillRect(0, 62, 128, 3);
  /* 窗格 */
  const cols = 3 + (seed % 2), rows = 3 + (seed % 3);
  const cellW = 128/cols, cellH = 128/(rows+0.6);
  for(let r2=0;r2<rows;r2++){
    for(let c2=0;c2<cols;c2++){
      const wx0 = c2*cellW + cellW*0.22, wy0 = 8 + r2*cellH + cellH*0.22;
      const ww = cellW*0.56, wh = cellH*0.46;
      g2.fillStyle = "rgba(12,20,26,.72)";
      g2.fillRect(wx0, wy0, ww, wh);
      g2.fillStyle = "rgba(180,230,255,.10)";
      g2.fillRect(wx0, wy0, ww, wh*0.32);
    }
  }
  /* 底部积灰 */
  g2.fillStyle = "rgba(0,0,0,.18)"; g2.fillRect(0,116,128,12);
  const t = new THREE.CanvasTexture(c);
  t.encoding = THREE.sRGBEncoding;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  townTexCache.set(key, t);
  return t;
}
function addOldTown(){
  for(let gy=0; gy<N; gy++){
    for(let gx=0; gx<N; gx++){
      if(cellType(gx,gy) !== "plot") continue;
      const k = gx+","+gy;
      if(structs.has(k)) continue;
      if(S.cleared && S.cleared.indexOf(k) >= 0) continue;
      /* 只有规划为 old（可拆旧屋）或 locked（受保护历史街区）的格子会出楼；free 是空地 */
      const kind = PLOT_KIND.get(k);
      if(kind === "free") continue;
      if(Math.abs(gx-PARK_CX) <= 1.2 && Math.abs(gy-PARK_CY) <= 1.2) continue;
      const g = new THREE.Group();
      g.userData.cell = [gx, gy];
      const wv = T*(.40 + hash2(gx,gy,18)*.24);
      const dv = T*(.40 + hash2(gx,gy,19)*.24);
      const far = Math.hypot(gx-PARK_CX, gy-PARK_CY) > 5.5;
      /* 老城多是低矮旧屋：让位给新楼的天际线，也别把整张图糊成一排高楼 */
      const hv = 1.15 + hash2(gx,gy,20)*(far?2.7:1.9);
      const col = TOWN_COLS[Math.floor(hash2(gx,gy,21)*TOWN_COLS.length)];
      const tt = townTex(col, Math.floor(hash2(gx,gy,24)*6)).clone();
      tt.needsUpdate = true;
      tt.repeat.set(Math.max(1.2, wv/2.4), Math.max(1.4, hv/2.6));
      tt.offset.set(hash2(gx,gy,25)*.4, 0);
      const mat = new THREE.MeshStandardMaterial({map:tt, color:0xffffff, roughness:.9, metalness:.06});
      const body = new THREE.Mesh(GEO.box, mat);
      body.scale.set(wv, hv, dv);
      body.position.y = hv/2 + .18;
      body.castShadow = true; body.receiveShadow = true;
      g.add(body);
      const ao = aoDecal(Math.min(wv*1.5, T*.95), Math.min(dv*1.5, T*.95));
      ao.position.y = .04;
      g.add(ao);
      if(hv < 3.4){
        /* 旧城矮房：坡屋顶 */
        const roofMat = new THREE.MeshStandardMaterial({color:TOWN_ROOFS[Math.floor(hash2(gx,gy,26)*TOWN_ROOFS.length)], roughness:.82, metalness:.12});
        const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(wv,dv)*.74, hv*.52, 4), roofMat);
        roof.rotation.y = Math.PI/4;
        roof.position.y = hv + hv*.26 + .18;
        roof.castShadow = true;
        g.add(roof);
      } else {
        const cap = new THREE.Mesh(GEO.box, MAT.roof);
        cap.scale.set(wv*1.06, .22, dv*1.06);
        cap.position.y = hv + .26;
        g.add(cap);
      }
      /* 高楼退台，别都像集装箱 */
      if(hv >= 4.4){
        const up = new THREE.Mesh(GEO.box, mat);
        up.scale.set(wv*.62, hv*.34, dv*.62);
        up.position.y = hv + hv*.17 + .18;
        up.castShadow = true;
        g.add(up);
      }
      g.position.set(wx(gx), 0, wz(gy));
      g.rotation.y = (hash2(gx,gy,22)-.5)*.18;
      cityGroup.add(g);
      townCells.set(k, g);
      if(kind === "locked") townLock.add(k);
      markTop(gx, gy, hv + .8);
    }
  }
}

function makePuff(parent){
  const m = new THREE.MeshBasicMaterial({color:0xb8c8cc, transparent:true, opacity:.28, depthWrite:false});
  const s = new THREE.Mesh(GEO.sph, m);
  s.scale.setScalar(.55);
  s.position.copy(parent.position);
  s.position.y += 1;
  scene.add(s);
  return s;
}
function updateSmoke(dt){
  for(let i=smokePuffs.length-1;i>=0;i--){
    const p = smokePuffs[i];
    p.t += dt;
    const life = 3.4, k = (p.t % life)/life;
    const src = p.src.clone(); p.g.localToWorld(src);
    p.obj.position.set(src.x + k*2.2, src.y + k*6.0, src.z + k*1.0);
    p.obj.scale.setScalar(.42 + k*1.5);
    p.obj.material.opacity = .22*(1-k);
  }
}

/* =========================================================
   拆除动画：楼体下沉压扁 + 扬尘 + 碎块
   ========================================================= */
function queueDemolish(g, gx, gy){
  if(!g) return;
  if(g.parent) g.parent.remove(g);
  fxGroup.add(g);
  const cell = gx+","+gy;
  demolishing.add(cell);
  const cx = wx(gx), cz = wz(gy);
  const f = {
    g, gx, gy, cell, t:0, collapseDur:.86, total:1.7,
    baseY:g.position.y, baseS:g.scale.clone(), baseRotZ:g.rotation.z || 0,
    puffs:[], chunks:[]
  };
  /* 扬尘：从楼脚向四周扩散变淡 */
  const dustCols = [0xd8ccb8, 0xc5b7a2, 0xe2d8c7];
  for(let i=0;i<11;i++){
    const a = Math.random()*Math.PI*2, r = .55 + Math.random()*1.15;
    const mat = new THREE.MeshBasicMaterial({ color:dustCols[i%3], transparent:true, opacity:0, depthWrite:false });
    const m = new THREE.Mesh(GEO.sph, mat);
    const sz = .34 + Math.random()*.52;
    const ox = cx + Math.cos(a)*r*.42, oy = .25 + Math.random()*.85, oz = cz + Math.sin(a)*r*.42;
    m.position.set(ox, oy, oz);
    m.scale.setScalar(sz);
    fxGroup.add(m);
    f.puffs.push({m, mat, ox, oy, oz, dx:Math.cos(a)*r, dz:Math.sin(a)*r,
      rise:.8 + Math.random()*1.25, delay:Math.random()*.16, life:1.0 + Math.random()*.45,
      s0:sz, s1:sz*(2.2 + Math.random()*1.4)});
  }
  /* 碎块：被炸起来再落地淡出 */
  const chunkCols = [0x8a7a63, 0x59544c, 0xa98452, 0x6e6a62];
  for(let i=0;i<8;i++){
    const mat = new THREE.MeshStandardMaterial({ color:chunkCols[i%4], roughness:.92, metalness:.05, transparent:true, opacity:1 });
    const m = new THREE.Mesh(GEO.box, mat);
    const sx = .2 + Math.random()*.32;
    m.scale.set(sx, sx*(.5 + Math.random()*.55), sx*(.6 + Math.random()*.55));
    const x0 = cx + (Math.random()-.5)*1.45, y0 = .7 + Math.random()*1.35, z0 = cz + (Math.random()-.5)*1.45;
    m.position.set(x0, y0, z0);
    m.castShadow = true;
    fxGroup.add(m);
    const a = Math.random()*Math.PI*2;
    f.chunks.push({m, mat, x0, y0, z0,
      vx:Math.cos(a)*(.55 + Math.random()*1.15), vz:Math.sin(a)*(.55 + Math.random()*1.15),
      vy:1.3 + Math.random()*1.55, rx:(Math.random()-.5)*8, rz:(Math.random()-.5)*8,
      delay:Math.random()*.1});
  }
  demoFx.push(f);
}

function disposeDemoGroup(g){
  g.traverse(o=>{
    if(o.isMesh && o.geometry && !(o.geometry.userData && o.geometry.userData.shared) &&
       o.geometry !== GEO.box && o.geometry !== GEO.cyl &&
       o.geometry !== GEO.cone && o.geometry !== GEO.sph) o.geometry.dispose();
  });
}

function updateDemolition(dt){
  for(let i=demoFx.length-1; i>=0; i--){
    const f = demoFx[i];
    f.t += dt;
    const cp = cl(f.t/f.collapseDur, 0, 1);
    const ce = cp*cp;                       // 先慢后快，像撑不住往下坐
    if(cp < 1){
      f.g.scale.set(f.baseS.x*(1 + ce*.16), Math.max(.02, f.baseS.y*(1 - ce)), f.baseS.z*(1 + ce*.16));
      f.g.position.y = f.baseY - ce*.24;
      f.g.rotation.z = f.baseRotZ + Math.sin(f.t*46)*.045*(1-cp)*(1-cp);
    } else if(f.g.visible){
      f.g.visible = false;
    }
    for(const p of f.puffs){
      const q = (f.t - p.delay)/p.life;
      if(q <= 0){ p.mat.opacity = 0; continue; }
      if(q >= 1){ p.m.visible = false; continue; }
      const e = 1 - Math.pow(1-q, 2);
      p.m.position.set(p.ox + p.dx*e*.95, p.oy + p.rise*e, p.oz + p.dz*e*.95);
      p.m.scale.setScalar(p.s0 + (p.s1 - p.s0)*e);
      p.mat.opacity = .55*Math.min(1, q*5)*(1-q)*(1-q);
    }
    for(const c of f.chunks){
      const t = f.t - c.delay;
      if(t < 0){ c.m.visible = false; continue; }
      if(t > 1.25){ c.m.visible = false; continue; }
      c.m.visible = true;
      c.m.position.set(c.x0 + c.vx*t, Math.max(.08, c.y0 + c.vy*t - 4.6*t*t), c.z0 + c.vz*t);
      c.m.rotation.set(c.rx*t, 0, c.rz*t);
      c.mat.opacity = t > .95 ? Math.max(0, 1 - (t-.95)/.3) : 1;
    }
    if(f.t >= f.total){
      if(f.g.parent) f.g.parent.remove(f.g);
      disposeDemoGroup(f.g);
      for(const p of f.puffs){ if(p.m.parent) p.m.parent.remove(p.m); p.mat.dispose(); }
      for(const c of f.chunks){ if(c.m.parent) c.m.parent.remove(c.m); c.mat.dispose(); }
      demoFx.splice(i,1);
      if(!demoFx.some(o=>o.cell === f.cell)) demolishing.delete(f.cell);
    }
  }
}
function clearDemoFx(){
  for(const f of demoFx){
    if(f.g.parent) f.g.parent.remove(f.g);
    disposeDemoGroup(f.g);
    for(const p of f.puffs){ if(p.m.parent) p.m.parent.remove(p.m); p.mat.dispose(); }
    for(const c of f.chunks){ if(c.m.parent) c.m.parent.remove(c.m); c.mat.dispose(); }
  }
  demoFx.length = 0;
  demolishing.clear();
  while(fxGroup.children.length) fxGroup.remove(fxGroup.children[0]);
}

/* =========================================================
   龙栖林：常驻的树
   ========================================================= */
const parkGroup = new THREE.Group();
scene.add(parkGroup);
const parkObs = [];        // 公园里的实体（树/石/灯/水面），龙要绕开
let motesPts = null;       // 林间光点
function fillPark(){
  while(parkGroup.children.length){
    const c = parkGroup.children.pop();
    c.traverse(o => { if(o.isMesh && o.geometry && !(o.geometry.userData && o.geometry.userData.shared) && o.geometry !== GEO.cyl && o.geometry !== GEO.sph && o.geometry !== GEO.box) o.geometry.dispose(); });
  }
  const rnd = Math.random;
  parkObs.length = 0;
  const obs = (x,z,r) => parkObs.push({x,z,r});
  const HALF = PARK.w*T/2;            // 10.5

  /* ---- 中央神木：整片林子的锚点 ---- */
  const bigTrunk = new THREE.Mesh(GEO.cyl, MAT.trunk);
  bigTrunk.scale.set(.95, 7.4, .95); bigTrunk.position.set(0, 3.7, -.6);
  bigTrunk.castShadow = true; parkGroup.add(bigTrunk);
  for(let i=0;i<6;i++){
    const a2 = i/6*Math.PI*2 + .4;
    const root = new THREE.Mesh(GEO.cyl, MAT.trunk);
    root.scale.set(.26, 1.6, .26);
    root.position.set(Math.cos(a2)*1.05, .38, -.6 + Math.sin(a2)*1.05);
    root.rotation.z = Math.cos(a2)*.95; root.rotation.x = -Math.sin(a2)*.95;
    root.castShadow = true; parkGroup.add(root);
  }
  const cano = [[2.95,6.0],[2.5,6.7],[1.85,7.35],[1.05,7.9]];
  cano.forEach(([r,y],i)=>{
    const m = new THREE.Mesh(GEO.sph, i%2 ? MAT.leafB : MAT.leafA);
    m.scale.set(r, r*.56, r);
    m.position.set((i%2 ? .4 : -.35), y, -.6 + (i%2 ? -.35 : .3));
    m.castShadow = true; m.receiveShadow = true; parkGroup.add(m);
  });
  [[-1.5,6.95,.95],[1.7,6.6,.85],[.4,5.5,1.15]].forEach(([ox,y,r],i)=>{
    const m = new THREE.Mesh(GEO.sph, i===1 ? MAT.leafB : MAT.leafA);
    m.scale.set(r, r*.5, r);
    m.position.set(ox, y, -.6 + (i-1)*.9);
    m.castShadow = true; parkGroup.add(m);
  });
  obs(0, -.6, 1.15);

  /* ---- 石圈：6 颗留出宽口（~4.2m），龙身斜着也能进出 ---- */
  for(let i=0;i<6;i++){
    const a2 = i/6*Math.PI*2 + .12;
    const st = new THREE.Mesh(GEO.box, MAT.stone);
    const hh = 1.9 + rnd()*.9;
    st.scale.set(.46, hh, .36);
    st.position.set(Math.cos(a2)*5.0, hh/2 + .1, Math.sin(a2)*5.0 - .6);
    st.rotation.y = -a2; st.rotation.z = (rnd()-.5)*.12;
    st.castShadow = true; st.receiveShadow = true; parkGroup.add(st);
    obs(Math.cos(a2)*5.0, Math.sin(a2)*5.0 - .6, .50);
  }

  /* ---- 池塘 ---- */
  const pond = new THREE.Mesh(GEO.cyl, MAT.pond);
  pond.scale.set(4.4, .5, 3.6); pond.position.set(5.6, .26, -5.0);
  pond.receiveShadow = true; parkGroup.add(pond);
  const pondRim = new THREE.Mesh(GEO.cyl, MAT.stone);
  pondRim.scale.set(4.8, .3, 4.0); pondRim.position.set(5.6, .12, -5.0);
  pondRim.receiveShadow = true; parkGroup.add(pondRim);
  obs(5.6, -5.0, 2.45);
  for(let i=0;i<14;i++){
    const a2 = rnd()*Math.PI*2, rr = .80 + rnd()*.14;
    const rh = .8 + rnd()*1.2;
    const reed = new THREE.Mesh(GEO.cone, MAT.reed);
    reed.scale.set(.09, rh, .09);
    reed.position.set(5.6 + Math.cos(a2)*4.4*rr*.5, .34 + rh*.5, -5.0 + Math.sin(a2)*3.6*rr*.5);
    reed.rotation.z = (rnd()-.5)*.3;
    parkGroup.add(reed);
  }

  /* ---- 石径：从西南口通到神木 ---- */
  for(let i=0;i<14;i++){
    const t = i/13;
    const x = -9.0 + t*7.9, z = 8.4 - t*7.3 + Math.sin(t*3.4)*.42;
    const sl = new THREE.Mesh(GEO.cyl, MAT.stone);
    const w = .60 - t*.16;
    sl.scale.set(w, .12, w*.9);
    sl.position.set(x, .07, z);
    sl.receiveShadow = true;
    parkGroup.add(sl);
  }

  /* ---- 树：外圈高、内圈矮，中间给龙留出空地 ---- */
  for(let i=0;i<8;i++){
    const a2 = i/8*Math.PI*2 + .28 + (rnd()-.5)*.12;
    const r = 7.5 + rnd()*1.9;
    const t = makeTree(0, 0, .84 + rnd()*.42, 60+i*13);
    t.position.set(Math.cos(a2)*r, 0, Math.sin(a2)*r - .6);
    t.rotation.y = rnd()*3;
    parkGroup.add(t);
    obs(Math.cos(a2)*r, Math.sin(a2)*r - .6, .60);
  }
  for(let i=0;i<6;i++){
    const a2 = i/6*Math.PI*2 + .9;
    const r = 6.2 + rnd()*.7;
    const t = makeTree(0, 0, .56 + rnd()*.22, 140+i*9);
    t.position.set(Math.cos(a2)*r, 0, Math.sin(a2)*r - .6);
    t.rotation.y = rnd()*3;
    parkGroup.add(t);
    obs(Math.cos(a2)*r, Math.sin(a2)*r - .6, .52);
  }

  /* ---- 灌木与花（实例化，不加 draw call） ---- */
  const dum = new THREE.Object3D(), col = new THREE.Color();
  const bushes = 60;
  const inst = new THREE.InstancedMesh(
    new THREE.SphereGeometry(.5, 8, 6),
    new THREE.MeshStandardMaterial({roughness:.92, flatShading:true, color:0xffffff}), bushes);
  inst.castShadow = true; inst.receiveShadow = true;
  for(let i=0;i<bushes;i++){
    const a2 = rnd()*Math.PI*2, r = 1.6 + Math.sqrt(rnd())*(HALF-1.6);
    const x = Math.cos(a2)*r, z = Math.sin(a2)*r;
    if(Math.hypot(x-5.6, z+5.0) < 3.2 || Math.hypot(x, z+.6) < 1.8){ i--; continue; }
    const sc2 = .45 + rnd()*.46;
    dum.position.set(x, sc2*.36, z);
    dum.scale.set(sc2*1.25, sc2*.72, sc2*1.25);
    dum.rotation.y = rnd()*3;
    dum.updateMatrix(); inst.setMatrixAt(i, dum.matrix);
    col.setHSL(.30 + rnd()*.07, .40 + rnd()*.22, .22 + rnd()*.13);
    inst.setColorAt(i, col);
  }
  inst.instanceMatrix.needsUpdate = true;
  if(inst.instanceColor) inst.instanceColor.needsUpdate = true;
  parkGroup.add(inst);

  const flowers = 90;
  const finst = new THREE.InstancedMesh(
    new THREE.ConeGeometry(.13, .34, 5),
    new THREE.MeshStandardMaterial({roughness:.75, flatShading:true, color:0xffffff}), flowers);
  for(let i=0;i<flowers;i++){
    const a2 = rnd()*Math.PI*2, r = .8 + Math.sqrt(rnd())*(HALF-.8);
    const x = Math.cos(a2)*r, z = Math.sin(a2)*r;
    if(Math.hypot(x-5.6, z+5.0) < 3.0){ i--; continue; }
    const sc2 = .55 + rnd()*.6;
    dum.position.set(x, .09 + sc2*.15, z);
    dum.scale.set(sc2, sc2, sc2);
    dum.rotation.set((rnd()-.5)*.3, rnd()*3, (rnd()-.5)*.3);
    dum.updateMatrix(); finst.setMatrixAt(i, dum.matrix);
    col.setHSL(rnd()<.5 ? .12 + rnd()*.05 : .93, .55, .58);
    finst.setColorAt(i, col);
  }
  finst.instanceMatrix.needsUpdate = true;
  if(finst.instanceColor) finst.instanceColor.needsUpdate = true;
  parkGroup.add(finst);

  /* ---- 倒木与碎石 ---- */
  for(let i=0;i<4;i++){
    const a2 = 1.2 + i*1.6, r = 3.4 + rnd()*3.4;
    const log = new THREE.Mesh(GEO.cyl, MAT.trunk);
    log.scale.set(.32, 2.2 + rnd()*1.4, .32);
    log.rotation.z = Math.PI/2;
    log.rotation.y = rnd()*3;
    log.position.set(Math.cos(a2)*r, .32, Math.sin(a2)*r);
    log.castShadow = true; log.receiveShadow = true;
    parkGroup.add(log);
  }
  for(let i=0;i<7;i++){
    const a2 = rnd()*Math.PI*2, r = 1.7 + rnd()*(HALF-2.8);
    const rk = new THREE.Mesh(GEO.sph, MAT.stone);
    const s2 = .30 + rnd()*.36;
    rk.scale.set(s2*1.3, s2*.8, s2*1.2);
    rk.position.set(Math.cos(a2)*r, s2*.5, Math.sin(a2)*r);
    rk.rotation.set(rnd(), rnd(), rnd());
    rk.castShadow = true; rk.receiveShadow = true;
    parkGroup.add(rk);
    obs(Math.cos(a2)*r, Math.sin(a2)*r, s2*1.2);
  }

  /* ---- 林间光点 ---- */
  {
    const n2 = 80, pos = new Float32Array(n2*3);
    for(let i=0;i<n2;i++){
      const a2 = rnd()*Math.PI*2, r = .8 + Math.sqrt(rnd())*(HALF-1.0);
      pos[i*3] = Math.cos(a2)*r;
      pos[i*3+1] = .6 + rnd()*4.2;
      pos[i*3+2] = Math.sin(a2)*r;
    }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pts2 = new THREE.Points(pg, new THREE.PointsMaterial({
      color:0xbff4ff, size:.20, transparent:true, opacity:.6,
      depthWrite:false, blending:THREE.AdditiveBlending, sizeAttenuation:true
    }));
    pts2.name = "motes";
    parkGroup.add(pts2);
    motesPts = pts2;
  }

  /* ---- 石灯 ---- */
  [[-6.4,6.2],[6.2,5.4],[-6.6,-6.0],[8.0,.6]].forEach(([x,z])=>{
    const post = new THREE.Mesh(GEO.cyl, MAT.stone);
    post.scale.set(.22, 2.2, .22); post.position.set(x, 1.1, z);
    post.castShadow = true; parkGroup.add(post);
    const lamp = new THREE.Mesh(GEO.sph, new THREE.MeshStandardMaterial({
      color:0xffd98a, emissive:0xffb347, emissiveIntensity:1.1, roughness:.4
    }));
    lamp.scale.setScalar(.36); lamp.position.set(x, 2.35, z);
    parkGroup.add(lamp);
    obs(x, z, .42);
  });
}

/* =========================================================
   龙：低多边形立体模型（LD 青蓝，取自 LD Side 素材的轮廓）
   ========================================================= */
const DM = {
  body: new THREE.MeshStandardMaterial({color:0x0fa2dd, roughness:.46, metalness:.14, flatShading:true,
        emissive:0x05405c, emissiveIntensity:.30}),
  fin:  new THREE.MeshStandardMaterial({color:0x63dcfb, roughness:.42, metalness:.12, flatShading:true,
        emissive:0x0d5d78, emissiveIntensity:.40}),
  eye:  new THREE.MeshBasicMaterial({color:0x04212c}),
  glint:new THREE.MeshBasicMaterial({color:0xe6fdff}),
  belly:new THREE.MeshStandardMaterial({color:0x8ce6ff, roughness:.55, metalness:.06, flatShading:true,
        emissive:0x0a4d63, emissiveIntensity:.3})
};
const G_SPH  = new THREE.SphereGeometry(1, 8, 6);
const G_CONE6 = new THREE.ConeGeometry(1, 1, 6);
const G_BOXG = new THREE.BoxGeometry(1, 1, 1);

/* =========================================================
   龙：LD-3D 烘焙模型（GLB → 量化二进制，44 个分件）
   模型空间是 Z-up、+X 朝头；内层绕 X 转 -90° 立到 Y-up
   ========================================================= */
const D_LEN = 3.6;              // 目标体长（世界单位）
let D_RIG = null;
function dragonRig(){
  if(D_RIG) return D_RIG;
  const M = DRAGON_PACK.meta, s = atob(DRAGON_PACK.b64), n = s.length;
  const u = new Uint8Array(n);
  for(let i=0;i<n;i++) u[i] = s.charCodeAt(i);
  const b = u.buffer;
  const Q  = new Int16Array(b, 0, M.nv*3);
  const NR = new Int8Array(b, M.nv*6, M.nv*3);
  const CL = new Uint8Array(b, M.nv*9, M.nv*3);
  const IX = new Uint32Array(b, M.nv*12, M.ni);
  const P = new Float32Array(M.nv*3), NN = new Float32Array(M.nv*3), CC = new Float32Array(M.nv*3);
  for(let i=0;i<M.nv;i++){
    P[i*3]   = (Q[i*3]  +32767)*M.sc[0] + M.mn[0];
    P[i*3+1] = (Q[i*3+1]+32767)*M.sc[1] + M.mn[1];
    P[i*3+2] = (Q[i*3+2]+32767)*M.sc[2] + M.mn[2];
    NN[i*3] = NR[i*3]/127; NN[i*3+1] = NR[i*3+1]/127; NN[i*3+2] = NR[i*3+2]/127;
    CC[i*3] = CL[i*3]/255; CC[i*3+1] = CL[i*3+1]/255; CC[i*3+2] = CL[i*3+2]/255;
  }
  const ap = new THREE.BufferAttribute(P, 3);
  const an = new THREE.BufferAttribute(NN, 3);
  const ac = new THREE.BufferAttribute(CC, 3);
  D_RIG = {meta:M, ap, an, ac, IX, scale:D_LEN/102.82};
  return D_RIG;
}
/* 材质：顶点色（GLB 自带线性色）+ 一点自发光，夜里也认得出是 LD 的青 */
const D_MAT = new THREE.MeshStandardMaterial({
  vertexColors:true, roughness:.42, metalness:.12,
  emissive:0x0a5a7a, emissiveIntensity:.10
});
function partMesh(rig, pt){
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", rig.ap);
  g.setAttribute("normal", rig.an);
  g.setAttribute("color", rig.ac);
  g.setIndex(new THREE.BufferAttribute(rig.IX.subarray(pt.i, pt.i+pt.ic), 1));
  g.computeBoundingSphere();
  const m = new THREE.Mesh(g, D_MAT);
  m.castShadow = true; m.receiveShadow = false;
  return m;
}
function makeDragonModel(seed){
  const rig = dragonRig(), M = rig.meta;
  const root = new THREE.Group();
  const inner = new THREE.Group();
  inner.rotation.x = -Math.PI/2;                 // Z-up → Y-up
  inner.scale.setScalar(rig.scale);
  inner.position.y = 7.15 * rig.scale;           // 脚踩到 y=0
  root.add(inner);

  const pv = p => new THREE.Vector3(p[0], p[1], p[2]);
  /* 先定两个大关节的轴心：头（颈部）、尾（尾根） */
  let headP = null, tailP = null;
  for(const pt of M.parts){
    if(pt.n === "head" && !headP) headP = pv(pt.p);
    if(pt.n.startsWith("tail") && !tailP) tailP = pv(pt.p);
  }
  headP = headP || new THREE.Vector3(70.4, 0, 6.93);
  tailP = tailP || new THREE.Vector3(-1.6, 0, 5.1);

  const head = new THREE.Group(), tail = new THREE.Group();
  head.position.copy(headP); tail.position.copy(tailP);
  inner.add(head, tail);

  const legs = [], fins = [];
  for(const pt of M.parts){
    const nm = pt.n;
    const isHead = nm === "head" || nm.startsWith("eye") || nm.startsWith("horn") ||
                   nm === "snout" || nm === "snout_cap";
    const isTail = nm.startsWith("tail");
    const isLeg  = nm.startsWith("leg");
    const isFin  = nm.startsWith("fin");
    const mesh = partMesh(rig, pt);
    if(isHead){                             // 头组的所有分件都相对头轴心摆
      mesh.position.copy(headP).negate();
      head.add(mesh);
    } else if(isTail){                      // 同理，尾分件相对尾根
      mesh.position.copy(tailP).negate();
      tail.add(mesh);
    } else if(isLeg || isFin){              // 腿/鳍各自一个轴心
      const P0 = pv(pt.p);
      const holder = new THREE.Group();
      holder.position.copy(P0);
      mesh.position.copy(P0).negate();
      holder.add(mesh);
      inner.add(holder);
      (isLeg ? legs : fins).push(holder);
    } else {                                // 躯干：模型原坐标
      inner.add(mesh);
    }
  }
  root.userData = {inner, head, tail, legs, fins, seed, baseY:7.15*rig.scale, scaleFactor:rig.scale};
  return root;
}

/* =========================================================
   龙群：不穿楼、不瞬移、影子交给真实光源（去掉了假圆盘）
   ========================================================= */
const bldTop = new Map();      // "gx,gy" → 该格建筑顶面高度（世界单位）
var maxTopH = 0;
function markTop(gx,gy,h){ const k = gx+","+gy; if(!bldTop.has(k) || bldTop.get(k) < h){ bldTop.set(k,h); if(h > maxTopH) maxTopH = h; } }
const topAt = (gx,gy) => bldTop.get(gx+","+gy) || 0;
const cellOf = (x,z) => [Math.round(x/T + CX), Math.round(z/T + CY)];
const dragons = [];

/* =========================================================
   动物互动粒子：喝水/洗澡溅起的水珠、啃菜叶的碎叶、翻找碎屑
   池化的小球，靠缩小消失，不动态建材质
   ========================================================= */
const splashGroup = new THREE.Group();
scene.add(splashGroup);
const splashPool = [], splashLive = [];
const SPLASH_MAT = {
  water: new THREE.MeshBasicMaterial({color:0xa8ecff, transparent:true, opacity:.85, depthWrite:false}),
  leaf:  new THREE.MeshBasicMaterial({color:0x8fe06a, transparent:true, opacity:.9, depthWrite:false}),
  crumb: new THREE.MeshBasicMaterial({color:0xf0d28e, transparent:true, opacity:.9, depthWrite:false})
};
for(let i=0;i<80;i++){
  const m = new THREE.Mesh(GEO.sph, SPLASH_MAT.water);
  m.visible = false;
  splashGroup.add(m);
  splashPool.push(m);
}
function spawnDrop(x, y, z, kind, spd){
  const m = splashPool.pop(); if(!m) return;
  m.material = SPLASH_MAT[kind] || SPLASH_MAT.water;
  m.visible = true;
  m.position.set(x, y, z);
  const a = Math.random()*Math.PI*2, v = (spd || 1)*(.24 + Math.random()*.5);
  const sz = .07 + Math.random()*.07;
  const it = {m, x, y, z, vx:Math.cos(a)*v, vz:Math.sin(a)*v, vy:.7 + Math.random()*1.05,
    life:.5 + Math.random()*.35, max:1, sz};
  it.max = it.life;
  m.scale.setScalar(sz);
  splashLive.push(it);
}
function spawnSplashBurst(x, y, z, kind, n, spd){
  n = n || 4;
  for(let i=0;i<n;i++) spawnDrop(x + (Math.random()-.5)*.45, y + Math.random()*.14, z + (Math.random()-.5)*.45, kind, spd);
}
function updateSplash(dt){
  for(let i=splashLive.length-1; i>=0; i--){
    const p = splashLive[i];
    p.life -= dt;
    if(p.life <= 0){ p.m.visible = false; splashPool.push(p.m); splashLive.splice(i,1); continue; }
    p.vy -= 3.6*dt;
    p.x += p.vx*dt; p.y += p.vy*dt; p.z += p.vz*dt;
    if(p.y < .04){ p.y = .04; p.vy *= -.25; p.vx *= .5; p.vz *= .5; }
    const k = p.life/p.max;
    p.m.position.set(p.x, p.y, p.z);
    p.m.scale.setScalar(p.sz * (.35 + .65*k));
  }
}

function syncDragons(){
  const want = S ? Math.min(7, Math.round(S.pop/17)) : 0;
  const alive = dragons.reduce((n,d)=> n + (d.dying?0:1), 0);
  for(let i=alive; i<want; i++){
    const used = new Set(dragons.filter(x=>!x.dying).map(x=>x.slot));
    let slot = 0; while(used.has(slot)) slot++;
    const sc = 1.05 + Math.random()*.22;
    const avoid = (x, z, face) => dragons.some(o => !o.dying &&
      (face == null ? Math.hypot(o.x - x, o.z - z) < 2.9 : bodyVsDragon(x, z, face, sc, o, 1.3)));
    let at = freeSpotNear(wx(PARK_CX), wz(PARK_CY) - .6, 1.95, 3.05, sc, avoid, 30, 0, 0);
    if(!at) at = freeSpotNear(0, 0, 3.2, ISLE_EDGE, sc, avoid, 80, 0, 0);
    if(!at){
      const a0 = slot*(Math.PI*2/8) + .2;
      at = {x: wx(PARK_CX) + Math.cos(a0)*2.5, z: wz(PARK_CY) - .6 + Math.sin(a0)*2.5, face: a0 + Math.PI/2};
    }
    const model = makeDragonModel(Math.random()*100);
    model.scale.setScalar(.001);
    scene.add(model);
    const d = {
      x: at.x, z: at.z,
      tx: 0, tz: 0, mode:"walk",
      t: Math.random()*6, sc, slot,
      face: at.face, faceT: at.face,
      spd: 1.25 + Math.random()*.85, wait: .5 + Math.random()*1.4,
      alt: 0, altT: 0, appear: 0, dying: false, repick: 0, arrived: false,
      model, seed: Math.random()*100
    };
    d.faceT = d.face;
    newTarget(d);
    dragons.push(d);
  }
  /* 数量超了：标成 dying，慢慢淡出再删，不凭空消失 */
  let extra = dragons.reduce((n,d)=> n + (d.dying?0:1), 0) - want;
  for(let i=dragons.length-1; i>=0 && extra>0; i--){
    if(!dragons[i].dying){ dragons[i].dying = true; extra--; }
  }
}

function dragonSpots(){
  const pts = [{x:wx(PARK_CX), z:wz(PARK_CY), park:true}];
  if(!S) return pts;
  for(const f of S.facilities){
    const d = fd(f.type);
    if(!d) continue;
    if(d.cat === "eco" || d.habY > 0) pts.push({x:wx(f.gx), z:wz(f.gy), park:false});
  }
  return pts;
}
/* 这个点能不能站：楼里、树里、水里都不行 */
function blockedAt(x,z,pad){
  for(const o of parkObs){ if(Math.hypot(x-o.x, z-o.z) < o.r + pad) return true; }
  const [gx,gy] = cellOf(x,z);
  return topAt(gx,gy) > 1.1;
}
/* 一个点（半径 br 的圆）是否离树/石/水面/楼都有空隙 */
function pointFree(x, z, br){
  for(const o of parkObs){ if(Math.hypot(x-o.x, z-o.z) < o.r + br) return false; }
  const [gx, gy] = cellOf(x, z);
  for(let oy=-1; oy<=1; oy++) for(let ox=-1; ox<=1; ox++){
    const h = topAt(gx+ox, gy+oy);
    if(h < .7) continue;
    const cx2 = wx(gx+ox), cz2 = wz(gy+oy), hw = T*.5 + .14;
    const dx = Math.max(Math.abs(x-cx2)-hw, 0), dz = Math.max(Math.abs(z-cz2)-hw, 0);
    if(Math.hypot(dx, dz) < br) return false;
  }
  return true;
}
/* 整条身子（5 个采样点）摆在这个位置、这个朝向，能不能站下 */
function bodyFree(x, z, face, sc, pad){
  const br = .44*sc + (pad || 0), half = 2.0*sc;
  const fx = Math.cos(face), fz = -Math.sin(face);
  for(const k of [1, .5, 0, -.5, -1]){
    if(!pointFree(x + fx*k*half, z + fz*k*half, br)) return false;
  }
  return true;
}
/* 从最接近来向的朝向开始试，找一个整条身子站得下的朝向；都不行返回 null */
function fitsSomewhere(x, z, sc, face0){
  for(let k=0; k<12; k++){
    const a = (face0 || 0) + (k%2 ? -1 : 1)*Math.ceil(k/2)*(Math.PI/6);
    if(bodyFree(x, z, a, sc, .14)) return a;
  }
  return null;
}
/* 这条身子摆在这里会不会和另一条龙叠在一起（按两边身体的采样点比距离） */
function bodyVsDragon(x, z, face, sc, o, minD){
  const fx = Math.cos(face), fz = -Math.sin(face);
  const ofx = Math.cos(o.face), ofz = -Math.sin(o.face);
  const lim = minD || 1.25, h = 2.0*sc, oh = 2.0*o.sc;
  for(const k of [1, .5, 0, -.5, -1]){
    const bx = x + fx*k*h, bz = z + fz*k*h;
    for(const k2 of [1, .5, 0, -.5, -1]){
      if(Math.hypot(bx - (o.x + ofx*k2*oh), bz - (o.z + ofz*k2*oh)) < lim) return true;
    }
  }
  return false;
}
/* 从 (x0,z0) 直线走到 (x1,z1)，整条身子（按行进方向）每一步都站得下吗 */
function pathClear(x0, z0, x1, z1, sc, pad){
  const dx = x1-x0, dz = z1-z0, L = Math.hypot(dx, dz);
  if(L < .01) return true;
  const face = Math.atan2(-dz, dx);
  const n = Math.max(1, Math.ceil(L/0.7));
  for(let i=1; i<=n; i++){
    const t = i/n;
    if(!bodyFree(x0 + dx*t, z0 + dz*t, face, sc, pad || .12)) return false;
  }
  return true;
}
/* 在 (cx,cz) 周围半径 rMin~rMax 的环带里随机挑一个整条身子站得下的空位 */
function freeSpotNear(cx, cz, rMin, rMax, sc, avoid, tries, fromX, fromZ){
  const edge = ISLE_EDGE;
  for(let i=0;i<tries;i++){
    const a = Math.random()*Math.PI*2, r = rMin + Math.random()*(rMax-rMin);
    const x = cx + Math.cos(a)*r, z = cz + Math.sin(a)*r;
    if(Math.abs(x) > edge || Math.abs(z) > edge) continue;
    if(fromX || fromZ){
      const f0 = Math.atan2(-(z - fromZ), x - fromX);
      if(avoid && avoid(x, z, f0)) continue;
      if(bodyFree(x, z, f0, sc, .16)) return {x, z, face: f0};
    } else {
      const fa = fitsSomewhere(x, z, sc, null);
      if(fa === null) continue;
      if(avoid && avoid(x, z, fa)) continue;
      return {x, z, face: fa};
    }
  }
  return null;
}
/* 从当前位置向外一圈圈找最近的、整条身子站得下的空位（新楼盖在身上时用来脱困） */
function nearestFreeSpot(x, z, sc, avoid, maxR){
  const edge = ISLE_EDGE;
  for(let r=.6; r<=(maxR||18); r+=.45){
    const n = Math.max(10, Math.round(r*5));
    const a0 = Math.random()*Math.PI*2;
    for(let k=0;k<n;k++){
      const a = a0 + k/n*Math.PI*2;
      const px2 = x + Math.cos(a)*r, pz2 = z + Math.sin(a)*r;
      if(Math.abs(px2) > edge || Math.abs(pz2) > edge) continue;
      const fa = fitsSomewhere(px2, pz2, sc, null);
      if(fa === null) continue;
      if(avoid && avoid(px2, pz2, fa)) continue;
      return {x:px2, z:pz2, face:fa};
    }
  }
  return null;
}
/* ---- 龙与城市设施互动：每种设施对应的动作 ---- */
const FAC_ACT = {
  well:    {kinds:["drink"], dur:[5, 9]},
  aqueduct:{kinds:["drink"], dur:[5, 9]},
  lake:    {kinds:["drink","bathe"], dur:[7, 12]},
  reed:    {kinds:["bathe"], dur:[6, 10]},
  garden:  {kinds:["rest"], dur:[6, 11]},
  grove:   {kinds:["rest"], dur:[7, 13]},
  nest:    {kinds:["rest"], dur:[7, 13]},
  shrine:  {kinds:["rest"], dur:[5, 9]},
  inn:     {kinds:["rest"], dur:[5, 8]},
  veg:     {kinds:["eat"], dur:[5, 9]},
  snack:   {kinds:["eat"], dur:[4, 7]},
  market:  {kinds:["eat"], dur:[4, 7]}
};
/* 在设施 (cx,cz) 周围的环带里找一个整条身子朝它站得下的落点 */
function actSpotNear(cx, cz, sc, avoid, r0, r1){
  for(let i=0;i<18;i++){
    const ang = Math.random()*Math.PI*2, r = r0 + Math.random()*(r1 - r0);
    const x = cx + Math.cos(ang)*r, z = cz + Math.sin(ang)*r;
    if(Math.abs(x) > ISLE_EDGE - .3 || Math.abs(z) > ISLE_EDGE - .3) continue;
    const face = Math.atan2(-(cz - z), cx - x);
    if(!bodyFree(x, z, face, sc, .12)) continue;
    if(avoid && avoid(x, z)) continue;
    return {x, z, face};
  }
  return null;
}
/* 挑一个设施去互动（喝水/洗澡/歇脚/偷吃）；挑不到返回 null 走原来的漫游 */
function actTargetFor(d, avoid){
  if(!S) return null;
  const cands = [];
  for(const f of S.facilities){ if(FAC_ACT[f.type]) cands.push(f); }
  if(!cands.length) return null;
  for(let k=0;k<10;k++){
    const f = cands[Math.floor(Math.random()*cands.length)];
    const a = FAC_ACT[f.type];
    const sp = actSpotNear(wx(f.gx), wz(f.gy), d.sc, avoid, T*1.10, T*1.60);
    if(!sp) continue;
    return {x:sp.x, z:sp.z, face:sp.face, act:{
      kind: a.kinds[Math.floor(Math.random()*a.kinds.length)],
      gx:f.gx, gy:f.gy, type:f.type,
      dur: a.dur[0] + Math.random()*(a.dur[1] - a.dur[0])
    }};
  }
  return null;
}
/* 龙会挑地方：有时被城里的设施吸引去喝水/洗澡/歇脚/偷吃，多数时间待在龙栖林里 */
function newTarget(d){
  d.arrived = false;
  d.landing = false;
  d.act = null; d.actT = 0; d.actPending = null;
  const sc = d.sc, fx0 = d.x, fz0 = d.z;
  const others = dragons.filter(o => o !== d && !o.dying);
  const avoid = (x, z) => {
    for(const o of others){
      if(Math.hypot(o.x - x, o.z - z) < 3.2) return true;
      if(Math.hypot(o.tx - x, o.tz - z) < 5.6) return true;
    }
    return false;
  };
  let pick = null, act = null;
  /* 设施互动：略少于一半的概率优先挑一个想去的地方 */
  if(Math.random() < .46){
    const t = actTargetFor(d, avoid);
    if(t){ pick = t; act = t.act; }
  }
  if(!pick){
    const spots = dragonSpots();
    for(let k=0; k<14 && !pick; k++){
      const sp = (Math.random() < .45) ? spots[0] : spots[Math.floor(Math.random()*spots.length)];
      if(sp.park) pick = freeSpotNear(sp.x, sp.z - .6, 1.95, 3.05, sc, avoid, 14, fx0, fz0);
      else        pick = freeSpotNear(sp.x, sp.z, 3.8, 5.4, sc, avoid, 14, fx0, fz0);
    }
  }
  if(!pick) pick = freeSpotNear(0, 0, 3.0, ISLE_EDGE, sc, avoid, 60, fx0, fz0);
  if(!pick) pick = freeSpotNear(0, 0, 1.5, ISLE_EDGE, sc, null, 80, fx0, fz0);
  const airborne = d.alt > 1.5 || (d.mode === "fly" && d.alt > .15);
  if(!pick){
    d.tx = d.x; d.tz = d.z; d.tface = d.face;
    if(!airborne) d.mode = "walk";
    return;
  }
  d.tx = pick.x; d.tz = pick.z; d.tface = pick.face;
  d.actPending = act;
  const dist = Math.hypot(pick.x - d.x, pick.z - d.z);
  /* 走之前先看当前位置能否朝目标方向摆下整条身子——贴墙时转不过身就只能飞 */
  const faceTo = Math.atan2(-(pick.z - d.z), pick.x - d.x);
  const canTurn = bodyFree(d.x, d.z, faceTo, sc, .14);
  const canWalk = !airborne && canTurn && dist <= 8.5 && pathClear(d.x, d.z, pick.x, pick.z, sc, .14);
  if(!canWalk || airborne || (d.mode === "fly" && dist > 7)){
    d.mode = "fly";
    d.flyH = Math.min(13.5, Math.max(6.2, 4.2 + dist*.32));
    d.stuckT = 0;
  } else if(d.mode === "fly"){
    d.mode = Math.random() < .5 ? "jump" : "walk";
  }
}

/* 沿身体取 5 个采样点逐点解算：每次推开都立即生效（串行），
   避免头尾被同一栋楼往相反方向推时互相抵消 */
function collideDragon(d){
  const rad = .44*d.sc, half = 2.0*d.sc;
  const fx = Math.cos(d.face), fz = -Math.sin(d.face);
  let x = d.x, z = d.z, bumped = false;
  for(let it=0; it<3; it++){
    let hit = false;
    for(const k of [1, .5, 0, -.5, -1]){
      const bx = x + fx*k*half, bz = z + fz*k*half;
      const [gx, gy] = cellOf(bx, bz);
      for(let oy=-1; oy<=1; oy++) for(let ox=-1; ox<=1; ox++){
        const h = topAt(gx+ox, gy+oy);
        if(h < .7) continue;
        if(d.alt > h + .9) continue;               // 飞过楼顶就不挡
        const cx2 = wx(gx+ox), cz2 = wz(gy+oy), hw = T*.5 + .14;
        const qx = Math.max(cx2-hw, Math.min(bx, cx2+hw));
        const qz = Math.max(cz2-hw, Math.min(bz, cz2+hw));
        let px2 = bx-qx, pz2 = bz-qz, pd = Math.hypot(px2,pz2);
        if(pd >= rad) continue;
        let push;
        if(pd < 1e-4){
          /* 采样点在楼体里面：把连成片的楼块当一个整体，从最近的一边整段推出去
             （只按当前这格推会被隔壁一格顶回来，在两栋楼之间来回弹） */
          const cell0x = gx+ox, cell0y = gy+oy;
          const solid = (qx2, qy2) => { const h2 = topAt(qx2, qy2); return h2 >= .7 && d.alt <= h2 + .9; };
          let bestD = 1e9, bpx = 0, bpz = 0, tx2, distOut;
          tx2 = cell0x; while(solid(tx2+1, cell0y)) tx2++;
          distOut = wx(tx2) + hw + rad - bx;
          if(distOut > 0 && distOut < bestD){ bestD = distOut; bpx = 1; bpz = 0; }
          tx2 = cell0x; while(solid(tx2-1, cell0y)) tx2--;
          distOut = bx - (wx(tx2) - hw - rad);
          if(distOut > 0 && distOut < bestD){ bestD = distOut; bpx = -1; bpz = 0; }
          tx2 = cell0y; while(solid(cell0x, tx2+1)) tx2++;
          distOut = wz(tx2) + hw + rad - bz;
          if(distOut > 0 && distOut < bestD){ bestD = distOut; bpx = 0; bpz = 1; }
          tx2 = cell0y; while(solid(cell0x, tx2-1)) tx2--;
          distOut = bz - (wz(tx2) - hw - rad);
          if(distOut > 0 && distOut < bestD){ bestD = distOut; bpx = 0; bpz = -1; }
          if(bestD > 1e8) continue;
          px2 = bpx; pz2 = bpz; push = bestD;
        } else {
          push = rad - pd; px2 /= pd; pz2 /= pd;
        }
        x += px2*push; z += pz2*push;
        bumped = true; hit = true;
      }
    }
    if(!hit) break;
  }
  if(bumped){
    d._px = (d._px||0) + (x - d.x);
    d._pz = (d._pz||0) + (z - d.z);
  }
  return bumped;
}

/* 身体五个采样点是否落在某栋楼的水平投影里（不管飞多高，到站检查用） */
function bodyHitsBuilding(d){
  const fx = Math.cos(d.face), fz = -Math.sin(d.face);
  for(const k of [1, .5, 0, -.5, -1]){
    const bx = d.x + fx*k*2.0*d.sc, bz = d.z + fz*k*2.0*d.sc;
    const [gx, gy] = cellOf(bx, bz);
    for(let oy=-1; oy<=1; oy++) for(let ox=-1; ox<=1; ox++){
      const h = topAt(gx+ox, gy+oy);
      if(h < .7) continue;
      const cx2 = wx(gx+ox), cz2 = wz(gy+oy), hw = T*.5 + .10;
      if(bx > cx2-hw && bx < cx2+hw && bz > cz2-hw && bz < cz2+hw) return true;
    }
  }
  return false;
}

/* 兜底检查：身体有没有任何一点还在楼里 */
function bodyInBuilding(d){
  const fx = Math.cos(d.face), fz = -Math.sin(d.face);
  for(const off of [2.0*d.sc, 1.0*d.sc, 0, -1.0*d.sc, -2.0*d.sc]){
    const bx = d.x + fx*off, bz = d.z + fz*off;
    const [gx, gy] = cellOf(bx, bz);
    for(let oy=-1; oy<=1; oy++) for(let ox=-1; ox<=1; ox++){
      const h = topAt(gx+ox, gy+oy);
      if(h < .7 || d.alt > h + .9) continue;
      const cx2 = wx(gx+ox), cz2 = wz(gy+oy), hw = T*.5 + .10;
      if(bx > cx2-hw && bx < cx2+hw && bz > cz2-hw && bz < cz2+hw) return true;
    }
  }
  return false;
}

/* 身体有没有压在树/石/水面上（降落前判断用） */
function bodyOverObs(d){
  const br = .44*d.sc + .03;
  const fx = Math.cos(d.face), fz = -Math.sin(d.face);
  for(let a2=-2; a2<=2; a2++){
    const bx = d.x + fx*a2*d.sc, bz = d.z + fz*a2*d.sc;
    for(const o of parkObs){
      if(Math.hypot(bx-o.x, bz-o.z) < o.r + br) return true;
    }
  }
  return false;
}

/* 公园里的树干、立石、水面：整条身子当胶囊体，逐颗解算（不互相抵消） */
function pushFromObs(d){
  const half = 2.0*d.sc, br = .44*d.sc;
  const cf = Math.cos(d.face), sf = -Math.sin(d.face);
  let x = d.x, z = d.z, bumped = false;
  for(let it=0; it<3; it++){
    let hit = false;
    for(const o of parkObs){
      const ax = x + cf*half, az = z + sf*half;
      const bx = x - cf*half, bz = z - sf*half;
      const sx = bx-ax, sz = bz-az, l2 = sx*sx + sz*sz || 1;
      let t2 = ((o.x-ax)*sx + (o.z-az)*sz)/l2;
      t2 = t2 < 0 ? 0 : t2 > 1 ? 1 : t2;
      const qx = ax + sx*t2, qz = az + sz*t2;
      let nx = qx-o.x, nz = qz-o.z, nd = Math.hypot(nx,nz);
      const lim = o.r + br;
      if(nd < lim){
        if(nd < 1e-4){ nx = x-o.x; nz = z-o.z; nd = Math.hypot(nx,nz) || 1; }
        const push = lim - nd;
        x += nx/nd*push; z += nz/nd*push;
        hit = true; bumped = true;
      }
    }
    if(!hit) break;
  }
  if(bumped){
    d._px = (d._px||0) + (x - d.x);
    d._pz = (d._pz||0) + (z - d.z);
  }
  return bumped;
}

function updateDragons(dt, t){
  for(let i=dragons.length-1; i>=0; i--){
    const d = dragons[i];
    d.t += dt;
    if(d.repick > 0) d.repick -= dt;

    /* ---- 落点被别的龙占了：重挑一个，别在同伴身边来回磨 ---- */
    if(!d.dying && d.repick <= 0 && d.mode !== "fly" && d.alt < 1.0 && !(d.actT > 0)){
      for(const o of dragons){
        if(o === d || o.dying) continue;
        if(Math.abs(o.alt - d.alt) > 1.5) continue;
        if(Math.hypot(o.x - d.tx, o.z - d.tz) < 2.6){
          d.repick = 1.2 + Math.random(); newTarget(d); break;
        }
      }
    }

    /* ---- 淡出：不「啪」一下消失 ---- */
    if(d.dying){
      d.appear -= dt*2.0;
      d.alt += (2.6 - d.alt)*Math.min(1, dt*2.0);
      d.model.scale.setScalar(Math.max(.001, d.sc*Math.max(0, d.appear)));
      d.model.position.set(d.x, d.alt, d.z);
      d.model.rotation.set(0, d.face, .18);
      if(d.appear <= 0){ scene.remove(d.model); dragons.splice(i,1); }
      continue;
    }
    d.appear = Math.min(1, d.appear + dt*1.5);
    const px = d.x, pz = d.z, pface = d.face;   // 这一帧的起点（位置+朝向），最后锁住姿态

    /* ---- 走位 / 设施互动 ---- */
    if(d.actT > 0){
      /* 正在设施边上互动：站定把动作做完，别急着走 */
      d.actT -= dt;
      if(d.actT <= 0){ d.act = null; d.actT = 0; d.wait = .5 + Math.random()*1.2; }
    } else if(d.wait > 0) d.wait -= dt;
    else if(d.arrived){
      /* 已经到落脚点：原地歇着，偶尔换个地方；被别的龙/障碍挤开也不再往回硬挤 */
      if(Math.random() < .02){
        d.mode = Math.random()<.28 ? "fly" : Math.random()<.55 ? "jump" : "walk";
        newTarget(d);
      } else if(Math.random() < .04){ d.wait = .8 + Math.random()*2.6; }
    } else {
      const dx = d.tx - d.x, dz = d.tz - d.z;
      const dist = Math.hypot(dx,dz);
      if(dist < .7 && !(d.mode === "fly" && d.alt > .3)){
        if(bodyHitsBuilding(d)){
          /* 到了是到了，可身子压着楼/树——绕路绕出来的朝向站不下，换个地方 */
          d.repick = .7 + Math.random()*.6;
          newTarget(d);
        } else {
          d.arrived = true;
          if(d.actPending){
            /* 到设施边上了：开演（喝水/洗澡/歇脚/偷吃），先转向设施 */
            d.act = d.actPending; d.actPending = null;
            d.actT = d.act.dur || 6; d.actTick = 0; d.wait = 0;
            d.faceT = Math.atan2(-(wz(d.act.gy) - d.z), wx(d.act.gx) - d.x);
          } else if(Math.random() < .02){
            d.mode = Math.random()<.28 ? "fly" : Math.random()<.55 ? "jump" : "walk";
            newTarget(d);
          }
        }
      } else {
        let ux = dx/dist, uz = dz/dist;
        /* 同伴在前面就让一下，别一头撞进去 */
        for(const o of dragons){
          if(o === d || o.dying) continue;
          const sx = d.x-o.x, sz = d.z-o.z, sd = Math.hypot(sx,sz);
          if(sd > 1e-3 && sd < 4.0){
            const w = (4.0-sd)/4.0;
            ux += sx/sd*w*1.9; uz += sz/sd*w*1.9;
          }
        }
        /* 前方的树、立石、水面：提前侧向让开，别等撞上去 */
        if(d.alt < 2.4){
          for(const o of parkObs){
            const ox2 = o.x - d.x, oz2 = o.z - d.z;
            const od = Math.hypot(ox2,oz2), reach = o.r + 2.4;
            if(od > reach || od < .01) continue;
            if((ox2*ux + oz2*uz)/od < .2) continue;
            const w = (reach-od)/reach;
            let sx2 = -oz2/od, sz2 = ox2/od;
            if(sx2*ux + sz2*uz < 0){ sx2 = -sx2; sz2 = -sz2; }
            ux += sx2*w*2.4; uz += sz2*w*2.4;
          }
        }
        /* 前方有楼：提前绕开，别等撞墙再回头啃 */
        for(const la of [2.2, 3.4]){
          const [agx, agy] = cellOf(d.x + ux*la, d.z + uz*la);
          const ah = topAt(agx, agy);
          if(ah > .7 && d.alt < ah + .6){
            const side = d.avoidSide || (d.avoidSide = Math.random() < .5 ? 1 : -1);
            const ox2 = -uz*side, oz2 = ux*side;
            ux += ox2*1.7; uz += oz2*1.7;
          }
        }
        const un = Math.hypot(ux,uz) || 1; ux /= un; uz /= un;
        /* 绕过去了就把绕行方向清掉，下次重新随机 */
        if(d.avoidSide && !blockedAt(d.x + ux*2.4, d.z + uz*2.4, .1)) d.avoidSide = 0;
        const spd = d.spd * (d.mode === "fly" ? 3.0 : 1);
        let v = Math.min(dist, spd*dt);          // 一步跨不过目标，不会跳位
        if(d.mode === "fly"){
          /* 起飞/飞越：先竖直抬过脚下和前方的楼顶再横移，别贴着楼身斜穿过去 */
          const lowGround = d.alt < 2.3;
          const [cgx, cgy] = cellOf(d.x, d.z);
          const [ngx, ngy] = cellOf(d.x + ux*1.1, d.z + uz*1.1);
          const rh = Math.max(topAt(cgx, cgy), topAt(ngx, ngy));
          if(d.landing){
            /* 降落时继续水平滑到目标正上方（低空也允许），但前方楼顶比身子高就停 */
            if(rh > .7 && d.alt < rh + .9) v = 0;
          } else if(lowGround || (rh > .7 && rh + .9 < (d.flyH || 0) && d.alt < rh + 1.15)) v = 0;
        }
        d.x += ux*v; d.z += uz*v;
        d.faceT = Math.atan2(-uz, ux);
      }
    }

    /* ---- 主动走位的位移上限：不许一帧瞬移 ---- */
    const mvx = d.x-px, mvz = d.z-pz, mv = Math.hypot(mvx,mvz);
    const cap = Math.max(.06, (d.mode === "fly" ? 3.0 : 1)*d.spd*dt*1.8);
    if(mv > cap){ d.x = px + mvx/mv*cap; d.z = pz + mvz/mv*cap; }

    /* ---- 朝向平滑（转头不是瞬切） ---- */
    if(!isFinite(d.face)) d.face = 0;
    if(!isFinite(d.faceT)) d.faceT = d.face;
    if((d.wait > 0 || d.arrived) && !(d.actT > 0)) d.faceT = d.face;   // 原地待着就保持朝向，不乱扭头（互动时例外，得转向设施）
    let diff = ((d.faceT - d.face + Math.PI) % (Math.PI*2) + Math.PI*2) % (Math.PI*2) - Math.PI;
    if(!isFinite(diff)) diff = 0;
    d.face += diff*Math.min(1, dt*3.8);
    if(!isFinite(d.x) || !isFinite(d.z)){ d.x = px; d.z = pz; }

    /* ---- 碰撞：龙间软推挤，树石水面逐颗硬推开，楼最后单独硬约束 ---- */
    let bumped = false;
    const wasInB = bodyInBuilding(d);
    const f1x = Math.cos(d.face), f1z = -Math.sin(d.face);
    const moveCap = Math.max(.10, (d.mode === "fly" ? 11 : 6.5)*dt);   // 每帧最大修正量
    for(let pass=0; pass<3; pass++){
      /* 龙和龙：两条身子各取 5 个点，两两不许靠太近 */
      let cx = 0, cz = 0;
      for(const o of dragons){
        if(o === d || o.dying) continue;
        if(Math.abs(d.alt - o.alt) > 2.2 && Math.min(d.alt, o.alt) > 2.2) continue;   // 都在高空才允许上下交错
        const f2x = Math.cos(o.face), f2z = -Math.sin(o.face);
        for(let a2=-2; a2<=2; a2++) for(let b2=-2; b2<=2; b2++){
          const ax = d.x + f1x*a2*1.0, az = d.z + f1z*a2*1.0;
          const bx = o.x + f2x*b2*1.0, bz = o.z + f2z*b2*1.0;
          const sx = ax-bx, sz = az-bz, sd = Math.hypot(sx,sz);
          const minD = 1.15;
          if(sd > 1e-4 && sd < minD){
            const w = (minD-sd)*.5;
            cx += sx/sd*w; cz += sz/sd*w;
          }
        }
      }
      const cm = Math.hypot(cx, cz);
      if(cm > .0001){
        const k2 = Math.min(1, moveCap/cm);
        d.x += cx*k2; d.z += cz*k2;
      }
      /* 树、石、水面：单独硬推开，不和龙间推挤搅在一起 */
      if(d.alt < 2.4){
        d._px = 0; d._pz = 0;
        if(pushFromObs(d)){
          bumped = true;
          const pm = Math.hypot(d._px, d._pz);
          if(pm > 1e-4){ const kp = Math.min(1, moveCap*2.0/pm); d.x += d._px*kp; d.z += d._pz*kp; }
        }
        d._px = 0; d._pz = 0;
      }
      /* 楼是硬约束，最后处理：不和别的推力互相抵消，也不许留在墙里 */
      d._px = 0; d._pz = 0;
      if(collideDragon(d)){
        bumped = true;
        const bm = Math.hypot(d._px, d._pz);
        if(bm > 1e-4){
          const kb = Math.min(1, moveCap*(wasInB ? 5.0 : 2.0)/bm);
          d.x += d._px*kb; d.z += d._pz*kb;
        }
      }
      d._px = 0; d._pz = 0;
    }
    /* 兜底：绝不留进楼里/压进树石里。
       转身把头顶进去的：把朝向退回去；位置也站不下的：整帧姿态退回上一帧 */
    const badPose = () => bodyInBuilding(d) || (d.alt < 2.4 && bodyOverObs(d));
    if(badPose()){
      d.face = pface;                         // 先收回朝向（多半是转身把头顶/尾扫进去的）
      if(badPose()){ d.x = px; d.z = pz; }    // 位置也不合法才整帧退回上一帧姿态
      bumped = true;
    }
    if(bumped && d.repick <= 0 && d.alt < 2.4 && d.mode !== "fly" && !(d.actT > 0)){ d.repick = 1.5 + Math.random(); newTarget(d); }

    /* ---- 飞行卡在楼缝里：先拔高越过楼顶，久卡就换目标 ---- */
    if(d.mode === "fly" && d.alt > 2.3 && d.wait <= 0){
      const md = Math.hypot(d.x - px, d.z - pz);
      if(md < d.spd*3*dt*0.4) d.stuckT = (d.stuckT || 0) + dt; else d.stuckT = 0;
      if(d.stuckT > 1.3 && (d.flyH || 0) < maxTopH + 3.0) d.flyH = maxTopH + 3.2;
      if(d.stuckT > 3.2){ d.stuckT = 0; d.repick = 1.2 + Math.random()*.6; newTarget(d); }
    }

    /* ---- 走位卡死 / 原地打转（贴在楼边拧不过身、来回蹭）：看 0.7 秒净进度，没靠近就起飞越过 ---- */
    {
      const tdNow = Math.hypot(d.tx - d.x, d.tz - d.z);
      const going = !d.arrived && d.wait <= 0 && tdNow > .7;
      if(going){
        if(!d.progT){ d.progT = 0; d.progX = d.x; d.progZ = d.z; d.progD = tdNow; }
        d.progT += dt;
        if(d.progT >= .7){
          const movedNet = Math.hypot(d.x - d.progX, d.z - d.progZ);
          const gained = d.progD - tdNow;
          d.progT = 0;
          if(movedNet < .22 && gained < .35){
            if(d.mode === "fly" || d.alt >= 2.4){
              d.stuckT = 0; d.repick = 1.2 + Math.random()*.6;
              newTarget(d);
              d.mode = "fly"; d.landing = false;
              d.flyH = Math.max(d.flyH || 6, maxTopH + 3.2);
            } else {
              d.mode = "fly"; d.landing = false; d.stuckT = 0; d.avoidSide = 0; d.wait = 0;
              d.repick = 1.2 + Math.random()*.6;   // 起飞期间别被“碰楼换目标”打回走路
              d.flyH = Math.max(4.2 + tdNow*.32, maxTopH + 3.2);
            }
          } else {
            d.progX = d.x; d.progZ = d.z; d.progD = tdNow;
          }
        }
      } else {
        d.progT = 0;
      }
    }

    /* ---- 不跑出岛：留在最外圈楼的里侧 ---- */
    const edge = ISLE_EDGE;
    if(d.x >  edge) d.x =  edge; else if(d.x < -edge) d.x = -edge;
    if(d.z >  edge) d.z =  edge; else if(d.z < -edge) d.z = -edge;


    /* ---- 高度渐变：起飞慢慢爬、降落慢慢沉 ---- */
    d.altT = (d.mode === "fly" && !d.landing) ? (d.flyH || 5) : 0;
    const rate = (d.altT > d.alt ? (d.mode === "fly" ? 11.0 : 3.2) : (d.alt > 3.0 ? 6.5 : 2.2))*dt;
    d.alt += cl(d.altT - d.alt, -rate, rate);
    /* 正飞在楼顶上就别往下沉，等横着飘出去了再落（整条身子都要高过楼顶） */
    {
      const rfx = Math.cos(d.face), rfz = -Math.sin(d.face);
      let roofH = 0;
      for(const k of [1, .5, 0, -.5, -1]){
        const rx2 = d.x + rfx*k*2.0*d.sc, rz2 = d.z + rfz*k*2.0*d.sc;
        const [cgx, cgy] = cellOf(rx2, rz2);
        for(let oy=-1; oy<=1; oy++) for(let ox=-1; ox<=1; ox++){
          const h = topAt(cgx+ox, cgy+oy);
          if(h < .7) continue;
          const cx2 = wx(cgx+ox), cz2 = wz(cgy+oy), hw = T*.5 + .10;
          if(rx2 > cx2-hw && rx2 < cx2+hw && rz2 > cz2-hw && rz2 < cz2+hw) roofH = Math.max(roofH, h);
        }
      }
      if(roofH > .7 && d.alt < roofH + 1.0) d.alt = roofH + 1.0;
    }
    /* 脚下是树/石/水面就先悬住，别一头沉进树冠里 */
    if(d.altT < d.alt && d.alt < 2.5 && bodyOverObs(d)) d.alt = Math.min(d.alt + rate, 2.55);

    let jumpY = 0, pitch = 0;
    if(d.mode === "jump" && d.alt < .05){
      const p = (d.t % 1.7)/1.7;
      jumpY = Math.sin(p*Math.PI)*1.9*d.sc;
      pitch = Math.cos(p*Math.PI)*.20;            // 起跳抬头、落下低头
      if(p > .96){ d.mode = "walk"; d.t = 0; }
    } else if(d.mode === "fly"){
      pitch = cl((d.altT - d.alt)*.05, -.12, .16);
      if(d.landing){
        /* 悬在目标上空垂直下降，落地了才切回走路 */
        if(d.alt < .22){ d.mode = "walk"; d.landing = false; d.t = 0; }
        else if(Math.hypot(d.tx-d.x, d.tz-d.z) > 1.6){ d.landing = false; }   // 被挤偏太远先重新飞过去
      } else if(Math.hypot(d.tx-d.x, d.tz-d.z) < .9 && d.t > .8){
        let taken = false;
        for(const o of dragons){
          if(o === d || o.dying) continue;
          if(o.alt > 2.2 && Math.abs(o.alt - d.alt) > 2.2) continue;
          if(Math.hypot(o.x - d.tx, o.z - d.tz) < 2.5){ taken = true; break; }
        }
        if(taken){
          if(d.repick <= 0){ d.repick = .7 + Math.random()*.5; newTarget(d); }
        } else {
          d.landing = true;
        }
      }
    }
    const air = d.alt + jumpY;
    /* 抬头低头时头尾会戳地：贴着地面时补一点间隙 */
    const y = air + Math.sin(Math.abs(pitch))*1.05*d.sc*cl(1-air, 0, 1);


    const model = d.model, parts = model.userData;
    const flying = d.mode === "fly" || d.alt > .5;
    const moving = d.wait <= 0 && !(d.actT > 0) && Math.hypot(d.tx-d.x, d.tz-d.z) > .6;
    /* ---- 互动动作：喝水 / 洗澡 / 偷吃 / 歇脚 ---- */
    const acting = (d.act && d.actT > 0 && d.alt < .7) ? d.act : null;
    let actPitch = 0, actRoll = 0, innerAdj = 0, headAdjZ = 0, tailAmp = 1, legFold = 0;
    if(acting){
      const k = acting.kind;
      const fx2 = Math.cos(d.face), fz2 = -Math.sin(d.face);
      if(k === "drink"){
        /* 仰头点水，一滴一滴向上抬，嘴边溅小水珠（不再往地板下钻） */
        const bob = Math.max(0, Math.sin(t*1.9 + d.seed));
        actPitch = 0.10 + 0.17*bob;
        innerAdj = parts.baseY*.028*(.6 + .4*bob);
        headAdjZ = 0.10 + 0.12*bob;
        d.actTick = (d.actTick || 0) + dt;
        if(d.actTick > .38){
          d.actTick = 0;
          spawnSplashBurst(d.x + fx2*1.15*d.sc, .14 + Math.random()*.12, d.z + fz2*1.15*d.sc, "water", 3, 1.1);
        }
        tailAmp = .7;
      } else if(k === "bathe"){
        /* 晃身子甩水，身侧溅起更多水珠；整体往上晃，别沉进地板 */
        actRoll = Math.sin(t*2.7 + d.seed)*.11;
        actPitch = 0.04 + Math.sin(t*1.6 + d.seed)*.05;
        innerAdj = Math.sin(t*2.4 + d.seed)*parts.baseY*.018 + parts.baseY*.015;
        d.actTick = (d.actTick || 0) + dt;
        if(d.actTick > .22){
          d.actTick = 0;
          const side = Math.random() < .5 ? 1 : -1;
          spawnSplashBurst(d.x + fx2*(.2 + Math.random()*.6)*d.sc - fz2*side*.7*d.sc,
            .16 + Math.random()*.2, d.z + fz2*(.2 + Math.random()*.6)*d.sc + fx2*side*.7*d.sc, "water", 2, 1.4);
        }
        tailAmp = 1.4;
      } else if(k === "eat"){
        /* 凑近菜地/摊子啄食，碎叶往外蹦；抬头往上够，不往地板里钻 */
        const peck = Math.max(0, Math.sin(t*4.6 + d.seed));
        actPitch = 0.08 + 0.19*peck;
        innerAdj = parts.baseY*.022*peck;
        headAdjZ = 0.08 + 0.10*peck;
        d.actTick = (d.actTick || 0) + dt;
        if(d.actTick > .5){
          d.actTick = 0;
          const ck = (acting.type === "market" || acting.type === "snack") ? "crumb" : "leaf";
          spawnSplashBurst(d.x + fx2*1.2*d.sc, .12, d.z + fz2*1.2*d.sc, ck, 2, 1.2);
        }
        tailAmp = .8;
      } else {
        /* 歇脚：身子微微抬起、腿收起来，慢慢呼吸（不再伏低钻进地板） */
        const br = Math.sin(t*1.15 + d.seed);
        innerAdj = parts.baseY*.05 + br*parts.baseY*.012;
        actPitch = 0.05;
        headAdjZ = 0.10 + br*.025;
        legFold = 1;
        tailAmp = .45;
      }
    }
    model.position.set(d.x, y, d.z);
    model.rotation.set(actRoll, d.face, pitch + actPitch);   // 侧倾角改到 Z 轴：这才是抬头/低头
    model.scale.setScalar(d.sc*d.appear);

    const sp = flying ? 6.2 : 3.2;
    parts.inner.position.y = parts.baseY + innerAdj +
      (flying ? Math.sin(t*2.4+d.seed)*.03 : (moving ? Math.abs(Math.sin(t*sp))*.016 : Math.sin(t*1.3+d.seed)*.007));

    /* 原模型的头是平的：不再固定仰 11°，只跟步频轻轻点 */
    parts.head.rotation.y = Math.sin(t*(flying ? 1.9 : sp))* (flying ? .03 : .045);
    parts.head.rotation.z = Math.sin(t*1.6+d.seed)*.04 + headAdjZ;
    parts.tail.rotation.z = Math.sin(t*sp*.85+d.seed)*.26*tailAmp + (flying ? .12 : 0);
    parts.tail.rotation.y = Math.sin(t*sp*1.3)*.14;
    parts.fins.forEach((g,k)=>{ g.rotation.y = Math.sin(t*sp + k*.9)*.04; });
    const legPh = [0, Math.PI, Math.PI, 0];
    parts.legs.forEach((g,k)=>{
      const amp = flying ? .30 : (moving ? .30 : .06);
      const rest = legFold ? -0.85 : 0;
      g.rotation.y = flying ? -.62 : Math.sin(t*(moving ? sp*2.1 : 2.0) + legPh[k])*amp + rest;
    });

    /* ---- 兜底：真卡死了（卡在楼里/障碍里、或 3 秒挪不动 1 格且没在歇脚）
       就不再跟碰撞较劲：原地播正常的淡出动画，名额空出来后 syncDragons 会在公园按正常出场动画重生 ---- */
    {
      const badNow = bodyInBuilding(d) || (d.alt < 2.4 && bodyOverObs(d));
      d.badT = badNow ? (d.badT || 0) + dt : 0;
      const resting = (d.arrived && !badNow) || d.wait > 0;
      /* 降落中只要还在往下沉就不算卡；悬在半空不降了才计时 */
      const descending = d.landing && (d.anAlt == null || d.alt < d.anAlt - .2);
      if(d.anX == null || resting || d.anZ == null){
        d.anT = 0; d.anX = d.x; d.anZ = d.z; d.anAlt = d.alt;
      } else {
        d.anT = (d.anT || 0) + dt;
        if(descending || Math.hypot(d.x - d.anX, d.z - d.anZ) > 1.15){
          d.anT = 0; d.anX = d.x; d.anZ = d.z; d.anAlt = d.alt;
        }
      }
      if(d.badT > .6 || d.anT > 3.2){
        d.dying = true; d.respawned = true;
        d.badT = 0; d.anT = 0; d.anX = null;
      }
    }
  }
}


/* =========================================================
   新增：毛毛虫 / 地块粒子 / 海洋视觉
   ========================================================= */
/* =========================================================
   毛毛虫（Caterpillar）：Caterpillar-3D 烘焙模型（GLB → 量化二进制，5 分件）
   模型空间 Z-up、+X 朝头、体长 25.3；整体缩到 ~2.15 世界单位
   数量与龙群成反比；只在地面爬，不飞
   ========================================================= */
const C_LEN = 2.15;
const C_HALF = 1.075;                   // 半身长 = C_LEN/2
const C_MAX = 10;                       // 龙最少时毛毛虫的上限
const C_MIN = 3;                        // 龙最多时毛毛虫的下限
/* 把毛毛虫真实半长折成 bodyFree/bodyVsDragon 的 sc 参数（那两个函数按 half=2.0*sc 算） */
function catBodySc(sc){ return sc * C_HALF / 2; }
let C_RIG = null;
function catRig(){
  if(C_RIG) return C_RIG;
  const M = CAT_PACK.meta, s = atob(CAT_PACK.b64), n = s.length;
  const u = new Uint8Array(n);
  for(let i=0;i<n;i++) u[i] = s.charCodeAt(i);
  const b = u.buffer;
  const Q  = new Int16Array(b, 0, M.nv*3);
  const NR = new Int8Array(b, M.nv*6, M.nv*3);
  const CL = new Uint8Array(b, M.nv*9, M.nv*3);
  const IX = new Uint32Array(b, M.nv*12, M.ni);
  const P = new Float32Array(M.nv*3), NN = new Float32Array(M.nv*3), CC = new Float32Array(M.nv*3);
  for(let i=0;i<M.nv;i++){
    P[i*3]   = (Q[i*3]  +32767)*M.sc[0] + M.mn[0];
    P[i*3+1] = (Q[i*3+1]+32767)*M.sc[1] + M.mn[1];
    P[i*3+2] = (Q[i*3+2]+32767)*M.sc[2] + M.mn[2];
    NN[i*3] = NR[i*3]/127; NN[i*3+1] = NR[i*3+1]/127; NN[i*3+2] = NR[i*3+2]/127;
    CC[i*3] = CL[i*3]/255; CC[i*3+1] = CL[i*3+1]/255; CC[i*3+2] = CL[i*3+2]/255;
  }
  const ap = new THREE.BufferAttribute(P, 3), an = new THREE.BufferAttribute(NN, 3), ac = new THREE.BufferAttribute(CC, 3);
  C_RIG = {meta:M, ap, an, ac, IX, P, scale:C_LEN/25.3};
  return C_RIG;
}
const C_MAT = new THREE.MeshStandardMaterial({
  vertexColors:true, roughness:.55, metalness:.04, side:THREE.DoubleSide,
  emissive:0x0e2f16, emissiveIntensity:.16
});
function catPart(rig, pt){
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", rig.ap);
  g.setAttribute("normal", rig.an);
  g.setAttribute("color", rig.ac);
  g.setIndex(new THREE.BufferAttribute(rig.IX.subarray(pt.i, pt.i+pt.ic), 1));
  g.computeBoundingSphere();
  const m = new THREE.Mesh(g, C_MAT);
  m.castShadow = true; m.receiveShadow = false;
  m.frustumCulled = false;   // position 属性是多段共用的整份顶点，包围球不对，关掉剔除
  return m;
}
function partCenter(P, pt){
  let mnx=1e9,mny=1e9,mnz=1e9,mxx=-1e9,mxy=-1e9,mxz=-1e9;
  for(let k=0;k<pt.c;k++){
    const i=(pt.v+k)*3, x=P[i], y=P[i+1], z=P[i+2];
    if(x<mnx)mnx=x; if(x>mxx)mxx=x;
    if(y<mny)mny=y; if(y>mxy)mxy=y;
    if(z<mnz)mnz=z; if(z>mxz)mxz=z;
  }
  return [(mnx+mxx)/2,(mny+mxy)/2,(mnz+mxz)/2];
}
function makeCatModel(seed){
  const rig = catRig(), M = rig.meta, P = rig.P;
  const root = new THREE.Group();
  const inner = new THREE.Group();
  inner.rotation.x = -Math.PI/2;            // Z-up → Y-up（模型 +X 仍是前进方向）
  inner.scale.setScalar(rig.scale);
  inner.position.x = -12.65 * rig.scale;    // 模型尾部在 x=0，整体前移让身中心落在 root 原点
  root.add(inner);

  const segs = {}, segBase = {};
  let headHolder = null, headC = null;
  for(const pt of M.parts){
    const nm = pt.n, mesh = catPart(rig, pt), c = partCenter(P, pt);
    if(nm.indexOf("body_") === 0){
      const holder = new THREE.Group();
      holder.position.set(c[0], c[1], c[2]);
      mesh.position.set(-c[0], -c[1], -c[2]);
      holder.add(mesh); inner.add(holder);
      segs[nm] = holder; segBase[nm] = {x:c[0], y:c[1], z:c[2]};
      if(nm === "body_head"){ headHolder = holder; headC = c; }
    } else {
      // 眼睛挂到头段：眼睛顶点是模型绝对坐标（eyeC），父级 headHolder 已经在 headC，
      // 所以只抵消 headC，否则会飞出去两倍远
      mesh.position.set(-headC[0], -headC[1], -headC[2]);
      if(headHolder) headHolder.add(mesh); else inner.add(mesh);
    }
  }
  root.userData = {inner, segs, segBase, seed, order:["body_front","body_mid","body_head"]};
  return root;
}

/* ---- 毛毛虫群：数量与龙成反比，地面爬行 ---- */
const cats = [];
function catWant(){
  if(!S) return 0;
  const dragonsAlive = dragons.reduce((n,d)=> n + (d.dying?0:1), 0);
  // 龙 7 → 虫 3；龙 0 → 虫 10
  return Math.max(C_MIN, C_MAX - Math.round(dragonsAlive*(C_MAX-C_MIN)/7));
}
function syncCats(){
  const want = catWant();
  const alive = cats.reduce((n,c)=> n + (c.dying?0:1), 0);
  for(let i=alive; i<want; i++){
    const sc = .85 + Math.random()*.35;
    const bSc = catBodySc(sc);
    // 整条身子都不能和别的虫叠，也不能离障碍太近
    const avoid = (x,z,f) => cats.some(o => !o.dying &&
      bodyVsDragon(x, z, f, bSc, {x:o.x, z:o.z, face:o.face, sc:catBodySc(o.sc)}, .75));
    let at = freeSpotNear(0, 0, 2.2, ISLE_EDGE-1.2, bSc, avoid, 80, 0, 0)
          || freeSpotNear(0, 0, 1.0, ISLE_EDGE*.6, bSc, avoid, 80, 0, 0);
    if(!at) break;
    const model = makeCatModel(Math.random()*100);
    model.scale.setScalar(.001);
    scene.add(model);
    const c = {
      x:at.x, z:at.z, tx:0, tz:0, face:at.face, faceT:at.face,
      sc, spd:.75 + Math.random()*.5,
      t:Math.random()*10, seed:Math.random()*100,
      wait:.3 + Math.random()*1.8, arrive:false, appear:0, dying:false, repick:0,
      model, avoidSide:0
    };
    catNewTarget(c);
    cats.push(c);
  }
  let extra = cats.reduce((n,c)=> n + (c.dying?0:1), 0) - want;
  for(let i=cats.length-1; i>=0 && extra>0; i--){
    if(!cats[i].dying){ cats[i].dying = true; extra--; }
  }
}
/* 毛毛虫与设施互动：菜地/花园/林子啃叶子，集市/小吃摊翻碎屑 */
const CAT_ACT = {
  veg:   {kinds:["nibble"], dur:[4, 8]},
  garden:{kinds:["nibble"], dur:[4, 8]},
  grove: {kinds:["nibble"], dur:[4, 8]},
  market:{kinds:["scavenge"], dur:[3, 6]},
  snack: {kinds:["scavenge"], dur:[3, 6]}
};
function catActSpot(c, bSc){
  if(!S) return null;
  const cands = [];
  for(const f of S.facilities){ if(CAT_ACT[f.type]) cands.push(f); }
  for(let k=0;k<8 && cands.length;k++){
    const f = cands[Math.floor(Math.random()*cands.length)];
    const a = CAT_ACT[f.type];
    const cx = wx(f.gx), cz = wz(f.gy);
    for(let i=0;i<8;i++){
      const ang = Math.random()*Math.PI*2, r = T*.84 + Math.random()*T*.32;
      const x = cx + Math.cos(ang)*r, z = cz + Math.sin(ang)*r;
      if(Math.abs(x) > ISLE_EDGE - .2 || Math.abs(z) > ISLE_EDGE - .2) continue;
      const face = Math.atan2(-(cz - z), cx - x);
      if(!bodyFree(x, z, face, bSc, .10)) continue;
      const fT = Math.atan2(-(z - c.z), x - c.x);
      if(!bodyFree(c.x, c.z, fT, bSc, .08)) continue;
      if(!pathClear(c.x, c.z, x, z, bSc, .12)) continue;
      return {x, z, face, act:{
        kind: a.kinds[Math.floor(Math.random()*a.kinds.length)],
        gx:f.gx, gy:f.gy, type:f.type,
        dur: a.dur[0] + Math.random()*(a.dur[1] - a.dur[0])
      }};
    }
  }
  return null;
}
function catNewTarget(c){
  const bSc = catBodySc(c.sc);
  c.actPending = null;
  if(Math.random() < .42){
    const t = catActSpot(c, bSc);
    if(t){
      c.tx = t.x; c.tz = t.z; c.actPending = t.act;
      c.arrive = false; c.avoidSide = 0;
      c.wait = .2 + Math.random()*.8;
      return;
    }
  }
  for(let k=0;k<16;k++){
    const ang = rnd(0, Math.PI*2), rad = rnd(2.0, 6.5);
    const tx = cl(c.x + Math.cos(ang)*rad, -ISLE_EDGE+1, ISLE_EDGE-1);
    const tz = cl(c.z + Math.sin(ang)*rad, -ISLE_EDGE+1, ISLE_EDGE-1);
    // 直线路径上整条身子（含头尾）都得站得下；当前位置也得先能朝目标方向转过去
    const f0 = Math.atan2(-(tz-c.z), tx-c.x);
    if(bodyFree(c.x, c.z, f0, bSc, .08) && pathClear(c.x, c.z, tx, tz, bSc, .12)){
      c.tx=tx; c.tz=tz; c.arrive=false; c.avoidSide=0;
      c.wait = .3 + Math.random()*1.5;
      return;
    }
  }
  /* 四周都找不到直线可达的目标：先挪到附近能站下的空位再重挑（别原地等死） */
  const esc = nearestFreeSpot(c.x, c.z, bSc, null, 2.6);
  if(esc && Math.hypot(esc.x-c.x, esc.z-c.z) > .35){
    c.tx=esc.x; c.tz=esc.z; c.arrive=false; c.avoidSide=0; c.wait=0;
    return;
  }
  c.tx=c.x; c.tz=c.z; c.arrive=true; c.wait=1+Math.random()*2;
}
function updateCats(dt, t){
  for(let i=cats.length-1; i>=0; i--){
    const c = cats[i];
    c.t += dt;
    if(c.dying){
      c.appear -= dt*1.8;
      c.model.scale.setScalar(Math.max(.001, c.sc*Math.max(0,c.appear)));
      c.model.position.set(c.x, .05, c.z);
      if(c.appear <= 0){ scene.remove(c.model); cats.splice(i,1); }
      continue;
    }
    c.appear = Math.min(1, c.appear + dt*1.6);
    if(c.repick > 0) c.repick -= dt;
    const bSc = catBodySc(c.sc);

    /* 楼盖到了它身上 / 当前位置已经站不下：不硬挪，直接淡出，换个空位按出场动画重新现身 */
    if(!bodyFree(c.x, c.z, c.face, bSc, .06)){
      c.dying = true; c.respawned = true;
      c.badT = 0; c.anT = 0; c.anX = null;
      continue;
    }
    const px=c.x, pz=c.z, pf=c.face;

    if(c.actT > 0){
      c.actT -= dt;
      if(c.actT <= 0){ c.act = null; c.actT = 0; c.wait = .4 + Math.random()*.9; }
    } else if(c.wait > 0) c.wait -= dt;
    else if(c.arrive){
      if(Math.random() < .025) catNewTarget(c);
      else if(Math.random() < .05) c.wait = .6 + Math.random()*2;
    } else {
      const dx=c.tx-c.x, dz=c.tz-c.z, dist=Math.hypot(dx,dz);
      if(dist < .6){
        c.arrive = true;
        if(c.actPending){
          c.act = c.actPending; c.actPending = null;
          c.actT = c.act.dur || 5; c.actTick = 0;
          c.faceT = Math.atan2(-(wz(c.act.gy) - c.z), wx(c.act.gx) - c.x);
        }
      } else {
        let ux=dx/dist, uz=dz/dist;
        // 整条身子探前一步能不能站下，站不下就侧向绕
        for(const la of [1.1, 2.0]){
          const fT = Math.atan2(-uz, ux);
          if(!bodyFree(c.x+ux*la, c.z+uz*la, fT, bSc, .08)){
            const side = c.avoidSide || (c.avoidSide = Math.random()<.5?1:-1);
            const sx=-uz*side, sz=ux*side; ux+=sx*1.6; uz+=sz*1.6;
          }
        }
        // 别和别的虫子叠在一起（按整条身子判）
        for(const o of cats){
          if(o===c || o.dying) continue;
          const fT = Math.atan2(-uz, ux);
          if(bodyVsDragon(c.x, c.z, fT, bSc, {x:o.x, z:o.z, face:o.face, sc:catBodySc(o.sc)}, .6)){
            const sx=c.x-o.x, sz=c.z-o.z, sd=Math.hypot(sx,sz)||1;
            const w=Math.min(1, 2.2/sd);
            ux+=sx/sd*w; uz+=sz/sd*w;
          }
        }
        const un=Math.hypot(ux,uz)||1; ux/=un; uz/=un;
        const v=Math.min(dist, c.spd*dt);
        c.x += ux*v; c.z += uz*v;
        c.faceT = Math.atan2(-uz, ux);
      }
    }
    const mv=Math.hypot(c.x-px, c.z-pz), cap=Math.max(.05, c.spd*dt*1.7);
    if(mv>cap){ c.x=px+(c.x-px)/mv*cap; c.z=pz+(c.z-pz)/mv*cap; }
    let diff=((c.faceT-c.face+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;
    c.face += diff*Math.min(1, dt*4);
    c.x = cl(c.x, -ISLE_EDGE, ISLE_EDGE);
    c.z = cl(c.z, -ISLE_EDGE, ISLE_EDGE);
    // 整条身子（头尾 + 转身）必须站得下，否则回退原位并重新找路
    if(!bodyFree(c.x, c.z, c.face, bSc, .06)){
      c.x=px; c.z=pz; c.face=pf;
      if(c.repick<=0){ c.repick=.8+Math.random(); catNewTarget(c); }
    }

    /* 贴着楼来回蹭（0.9 秒内没靠近目标也没离开锚点）：别费劲绕了，直接淡出、换个空位重生 */
    {
      const tdNow = Math.hypot(c.tx - c.x, c.tz - c.z);
      const wantGo = !c.arrive && c.wait <= 0 && tdNow > .6;
      if(wantGo){
        if(!c.progT){ c.progT = 0; c.progX = c.x; c.progZ = c.z; c.progD = tdNow; }
        c.progT += dt;
        if(c.progT >= .9){
          const movedNet = Math.hypot(c.x - c.progX, c.z - c.progZ);
          const gained = c.progD - tdNow;
          c.progT = 0;
          if(movedNet < .2 && gained < .3){
            c.dying = true; c.respawned = true;
            c.badT = 0; c.anT = 0; c.anX = null;
          } else {
            c.progX = c.x; c.progZ = c.z; c.progD = tdNow;
          }
        }
      } else {
        c.progT = 0;
      }
    }

    const model=c.model, u=model.userData;
    const acting = (c.act && c.actT > 0) ? c.act : null;
    const moving=c.wait<=0 && !c.arrive && !acting;
    const nib = acting ? Math.max(0, Math.sin(t*(acting.kind === "nibble" ? 6.2 : 8.0) + c.seed)) : 0;
    model.position.set(c.x, .04 + Math.sin(t*3+c.seed)*.012 + (acting ? nib*.03 : 0), c.z);
    model.rotation.set(0, c.face, nib*(acting ? (acting.kind === "nibble" ? .15 : .09) : 0));
    model.scale.setScalar(c.sc*c.appear);
    if(acting){
      /* 啃食/翻找时头一抬一落，脚边蹦出碎叶或碎屑（整体往上够，不钻地板） */
      c.actTick = (c.actTick || 0) + dt;
      if(c.actTick > .45){
        c.actTick = 0;
        const fx2 = Math.cos(c.face), fz2 = -Math.sin(c.face);
        spawnSplashBurst(c.x + fx2*.9*c.sc, .10, c.z + fz2*.9*c.sc,
          acting.kind === "nibble" ? "leaf" : "crumb", 2, .75);
      }
    }
    /* 蠕动：inner 局部 X=前进、Y=模型宽度(→世界横向)、Z=模型高度(→世界上方)。
       段绕 Z 摆 = 左右扭头尾；段沿 Z 起伏 = 身体上下波动。错相形成爬行波。 */
    const wavSpd = acting ? (acting.kind === "nibble" ? 6.6 : 8.2) : (moving ? 5.4 : 1.9);
    u.order.forEach((nm,k)=>{
      const seg=u.segs[nm], base=u.segBase[nm]; if(!seg || !base) return;
      const ph=t*wavSpd - k*1.05 + c.seed;
      const ampR = moving ? .06 : (acting ? .075 : .022);
      const ampZ = moving ? .045 : (acting ? .035 : .016);
      seg.rotation.z = Math.sin(ph)*ampR*(acting && nm === "body_head" ? 1.35 : 1);
      seg.position.z = base.z + Math.sin(ph)*ampZ + (acting && nm === "body_head" ? nib*.05 : 0);
    });

    /* ---- 兜底：真卡死（站位不合法、或 2.8 秒挪不动且没在歇脚）就淡出，
       syncCats 会在别处按正常出场动画补一只 ---- */
    {
      const badNow = !bodyFree(c.x, c.z, c.face, bSc, .06);
      c.badT = badNow ? (c.badT || 0) + dt : 0;
      const resting = (c.arrive && !badNow) || c.wait > 0;
      if(c.anX == null || c.anZ == null || resting){
        c.anT = 0; c.anX = c.x; c.anZ = c.z;
      } else {
        c.anT = (c.anT || 0) + dt;
        if(Math.hypot(c.x - c.anX, c.z - c.anZ) > .8){
          c.anT = 0; c.anX = c.x; c.anZ = c.z;
        }
      }
      if(c.badT > .5 || c.anT > 2.8){
        c.dying = true; c.respawned = true;
        c.badT = 0; c.anT = 0; c.anX = null;
      }
    }
  }
}

/* =========================================================
   地块粒子：空地灰尘（灰、低空、慢飘） / 建成后公园式发光（青绿、上浮、additive）
   rebuildCity() 时重建；每帧轻微飘动
   ========================================================= */
const plotGroup = new THREE.Group();
scene.add(plotGroup);
let dustPts = null, glowPts = null;
const DUST_PER = 5, GLOW_PER = 7, DUST_H = 1.5, GLOW_H = 3.4;

function isBuilt(gx,gy){
  if(structs.has(gx+","+gy) || townCells.has(gx+","+gy)) return true;
  if(S && S.facilities.some(f=>f.gx===gx && f.gy===gy)) return true;
  return false;
}
function refreshPlotParticles(){
  while(plotGroup.children.length){
    const c = plotGroup.children.pop();
    if(c.geometry) c.geometry.dispose();
    if(c.material) c.material.dispose();
  }
  dustPts = null; glowPts = null;
  if(!S) return;
  const dustPos=[], glowPos=[], glowPhase=[];
  for(let gx=0; gx<N; gx++) for(let gy=0; gy<N; gy++){
    if(cellType(gx,gy) !== "plot") continue;
    const cx=wx(gx), cz=wz(gy), built=isBuilt(gx,gy);
    if(built){
      for(let k=0;k<GLOW_PER;k++){
        glowPos.push(cx + rnd(-1.5,1.5), rnd(.2,GLOW_H), cz + rnd(-1.5,1.5));
        glowPhase.push(rnd(0,Math.PI*2));
      }
    } else {
      for(let k=0;k<DUST_PER;k++){
        dustPos.push(cx + rnd(-1.7,1.7), rnd(.06,DUST_H), cz + rnd(-1.7,1.7));
      }
    }
  }
  if(dustPos.length){
    const g=new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(dustPos,3));
    dustPts=new THREE.Points(g, new THREE.PointsMaterial({
      color:0x9aa7a0, size:.11, transparent:true, opacity:.42,
      depthWrite:false, sizeAttenuation:true
    }));
    dustPts.name="dust"; plotGroup.add(dustPts);
  }
  if(glowPos.length){
    const g=new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(glowPos,3));
    g.setAttribute("phase", new THREE.Float32BufferAttribute(glowPhase,1));
    glowPts=new THREE.Points(g, new THREE.PointsMaterial({
      color:0x8ef5c0, size:.17, transparent:true, opacity:.75,
      depthWrite:false, blending:THREE.AdditiveBlending, sizeAttenuation:true
    }));
    glowPts.name="glow"; plotGroup.add(glowPts);
  }
}
function updatePlotParticles(dt, t){
  if(dustPts){
    const pa=dustPts.geometry.attributes.position;
    for(let i=0;i<pa.count;i++){
      let y=pa.getY(i)+dt*.16;
      if(y>DUST_H) y=.06;
      pa.setY(i,y);
      pa.setX(i, pa.getX(i)+Math.sin(t*.7+i*1.9)*dt*.06);
      pa.setZ(i, pa.getZ(i)+Math.cos(t*.6+i*2.3)*dt*.06);
    }
    pa.needsUpdate=true;
  }
  if(glowPts){
    const pa=glowPts.geometry.attributes.position;
    for(let i=0;i<pa.count;i++){
      let y=pa.getY(i)+dt*.42;
      if(y>GLOW_H) y=.2;
      pa.setY(i,y);
      pa.setX(i, pa.getX(i)+Math.sin(t*1.2+i*2.1)*dt*.10);
      pa.setZ(i, pa.getZ(i)+Math.cos(t*1.0+i*1.7)*dt*.10);
    }
    pa.needsUpdate=true;
    glowPts.material.opacity = .62 + Math.sin(t*2.2)*.14;
  }
}

/* =========================================================
   海洋视觉增强：low-poly 海面（无数大小不一的不规则三角形）
   + 整片海海草床（纯装饰）
   三角网：随机撒点（近岛密/远海疏）→ Delaunay 剖分 → 每三角独立配色
   起伏：波高由顶点坐标函数统一计算，相邻三角共享边高度一致 → 不断裂
   ========================================================= */
const oceanFx = new THREE.Group();
scene.add(oceanFx);
const ISLE_R = ISLE/2;

/* ---- 撒点：极坐标，半径幂律分布让近岛密集、远海稀疏 ---- */
const SEA_PTS=[], R_MAX=470;
for(let i=0;i<900;i++){
  const ang=Math.random()*Math.PI*2;
  const r=8+(R_MAX-8)*Math.pow(Math.random(),1.7);
  SEA_PTS.push({x:Math.cos(ang)*r, y:Math.sin(ang)*r});
}
/* ---- Bowyer-Watson Delaunay 三角剖分 ---- */
function circum(a,b,c){
  const ax=a.x,ay=a.y,bx=b.x,by=b.y,cx=c.x,cy=c.y;
  const d=2*(ax*(by-cy)+bx*(cy-ay)+cx*(ay-by));
  if(Math.abs(d)<1e-9) return null;
  const a2=ax*ax+ay*ay,b2=bx*bx+by*by,c2=cx*cx+cy*cy;
  const ux=(a2*(by-cy)+b2*(cy-ay)+c2*(ay-by))/d;
  const uy=(a2*(cx-bx)+b2*(ax-cx)+c2*(bx-ax))/d;
  const dx=ux-ax,dy=uy-ay;
  return {x:ux,y:uy,r2:dx*dx+dy*dy};
}
const SEA_TRI=(function(){
  let mnx=Infinity,mxx=-Infinity,mny=Infinity,mxy=-Infinity;
  for(const p of SEA_PTS){mnx=Math.min(mnx,p.x);mxx=Math.max(mxx,p.x);mny=Math.min(mny,p.y);mxy=Math.max(mxy,p.y);}
  const dm=Math.max(mxx-mnx,mxy-mny), mx=(mnx+mxx)/2, my=(mny+mxy)/2;
  const pts=SEA_PTS.concat([{x:mx-20*dm,y:my-dm},{x:mx,y:my+20*dm},{x:mx+20*dm,y:my-dm}]);
  const real=SEA_PTS.length, s0=real,s1=real+1,s2=real+2;
  let tris=[{v:[s0,s1,s2],cc:circum(pts[s0],pts[s1],pts[s2])}];
  for(let i=0;i<real;i++){
    const bad=[];
    for(let t=0;t<tris.length;t++){
      const cc=tris[t].cc;
      if(cc && (pts[i].x-cc.x)**2+(pts[i].y-cc.y)**2 <= cc.r2) bad.push(t);
    }
    const edges=new Map();
    for(const ti of bad){
      const [a,b,c]=tris[ti].v;
      for(const [u,v] of [[a,b],[b,c],[c,a]]){
        const key=u<v?u+'_'+v:v+'_'+u;
        if(edges.has(key)) edges.delete(key); else edges.set(key,[u,v]);
      }
    }
    bad.sort((a,b)=>b-a);
    for(const ti of bad) tris.splice(ti,1);
    for(const [u,v] of edges.values()) tris.push({v:[u,v,i],cc:circum(pts[u],pts[v],pts[i])});
  }
  return tris.filter(t=>t.v.every(k=>k<real)).map(t=>t.v);
})();

/* ---- 构建 non-indexed 几何：每三角 3 顶点独立色块，波高按坐标函数算 ---- */
const lowN=SEA_TRI.length*3;
const lp=new Float32Array(lowN*3), lowCol=new Float32Array(lowN*3);
const lowX=new Float32Array(lowN), lowY=new Float32Array(lowN);
/* 水质变色用：每三角存「干净底色 / 脏水色 / 扰动 / 离岛距离 / 斑块噪声」，
   脏污程度变化时只改 color 属性，不动几何 */
const lowBase=new Float32Array(lowN*3), lowDirty=new Float32Array(lowN*3);
const lowTriPert=new Float32Array(SEA_TRI.length);
const lowTriFar=new Float32Array(SEA_TRI.length);
const lowTriDist=new Float32Array(SEA_TRI.length);
const lowTriNoise=new Float32Array(SEA_TRI.length);
const C_NEAR=new THREE.Color(0x5ad4ee), C_FAR=new THREE.Color(0x156a86);
const C_DIRTY_NEAR=new THREE.Color(0x76764a), C_DIRTY_FAR=new THREE.Color(0x464f36);
for(let t=0;t<SEA_TRI.length;t++){
  const [ia,ib,ic]=SEA_TRI[t];
  const pa=SEA_PTS[ia],pb=SEA_PTS[ib],pc=SEA_PTS[ic];
  const cx=(pa.x+pb.x+pc.x)/3, cy=(pa.y+pb.y+pc.y)/3;
  const d=Math.hypot(cx,cy);
  const tt=Math.max(0,Math.min(1,(d-ISLE_R)/150));
  // 每块三角形独立亮度扰动 → 经典 low-poly 色块
  const pert=.74+Math.random()*.52;
  const c=C_NEAR.clone().lerp(C_FAR,tt).multiplyScalar(pert);
  const cd=C_DIRTY_NEAR.clone().lerp(C_DIRTY_FAR,tt).multiplyScalar(pert);
  lowTriPert[t]=pert; lowTriFar[t]=tt; lowTriDist[t]=d; lowTriNoise[t]=Math.random();
  // Delaunay 输出绕向不定：统一成逆时针（local XY 平面叉积 +Z），
  // 旋转 -π/2 后法线朝世界 +Y（上），太阳才照得到 → 否则整片海全黑
  const cross=(pb.x-pa.x)*(pc.y-pa.y)-(pc.x-pa.x)*(pb.y-pa.y);
  const tri=cross>0?[pa,pb,pc]:[pa,pc,pb];
  for(let k=0;k<3;k++){
    const i=t*3+k, p=tri[k];
    lowX[i]=p.x; lowY[i]=p.y;
    lp[i*3]=p.x; lp[i*3+1]=p.y; lp[i*3+2]=0;
    lowCol[i*3]=c.r; lowCol[i*3+1]=c.g; lowCol[i*3+2]=c.b;
    lowBase[i*3]=c.r; lowBase[i*3+1]=c.g; lowBase[i*3+2]=c.b;
    lowDirty[i*3]=cd.r; lowDirty[i*3+1]=cd.g; lowDirty[i*3+2]=cd.b;
  }
}
const lowGeo=new THREE.BufferGeometry();
lowGeo.setAttribute('position',new THREE.BufferAttribute(lp,3));
lowGeo.setAttribute('color',new THREE.BufferAttribute(lowCol,3));
lowGeo.computeVertexNormals();   // 关键：Phong 光照需要 normal attribute，否则整片海被算成全黑
sea.geometry=lowGeo;
// 关键：材质色设白，让顶点色直接显示（原来深蓝 material × 深色顶点 = 压黑看不见三角）
seaMat.color.setHex(0xffffff);
seaMat.emissive && seaMat.emissive.setHex(0x000000);
seaMat.shininess=18; seaMat.specular.setHex(0x224455);   // 弱高光，别盖住色块
seaMat.flatShading=true; seaMat.vertexColors=true; seaMat.needsUpdate=true;
seaMat.opacity=.64; seaMat.depthWrite=false;   // 半透到能看见水下的海草，又不至于像玻璃

/* 覆盖原 updateSea：波高只依赖 (x,y)，相邻三角共享顶点坐标 → 高度一致、不断裂 */
function waveH(x,y,t){
  return Math.sin(x*.045+t*.9)*.55 + Math.sin(y*.062-t*.75)*.42
       + Math.sin((x+y)*.028+t*.5)*.30 + Math.sin((x-y)*.037-t*.6)*.22;
}
updateSea=function(t){
  const a=lowGeo.attributes.position.array;
  for(let i=0;i<lowN;i++) a[i*3+2]=waveH(lowX[i],lowY[i],t);
  lowGeo.attributes.position.needsUpdate=true;
  lowGeo.computeVertexNormals();   // 法线跟着波面走，棱面明暗才正确
};

/* ---- 海草床：整片海铺开，40 片草床高斯聚簇，合成 1 个 Mesh（1 draw call） ---- */
const SEAWEED_N=860, BED_N=40, WEED_SEG=4;
const V_PER=(WEED_SEG+1)*2;
const weedPos=new Float32Array(SEAWEED_N*V_PER*3);
const weedCol=new Float32Array(SEAWEED_N*V_PER*3);
const weedIdx=[];
const weedBaseX=new Float32Array(SEAWEED_N*V_PER);
const weedBaseY=new Float32Array(SEAWEED_N*V_PER);
const weedBaseZ=new Float32Array(SEAWEED_N*V_PER);
const weedH=new Float32Array(V_PER);
const weedCos=new Float32Array(SEAWEED_N), weedSin=new Float32Array(SEAWEED_N);
const weedPh=new Float32Array(SEAWEED_N), weedAmp=new Float32Array(SEAWEED_N);
const C_LOW=new THREE.Color(0x0d3a26), C_HIGH=new THREE.Color(0x6fe8ad);
for(let j=0;j<=WEED_SEG;j++) weedH[j*2]=weedH[j*2+1]=j/WEED_SEG;
const beds=[];
for(let b=0;b<BED_N;b++){
  const a=(b+rnd(-.42,.42))/BED_N*Math.PI*2;
  const r=ISLE_R+5+Math.pow(Math.random(),.72)*145;
  beds.push([Math.cos(a)*r,Math.sin(a)*r,rnd(3.2,6.4)]);
}
for(let i=0;i<SEAWEED_N;i++){
  const bed=beds[i%BED_N];
  const u1=Math.random()||.001,u2=Math.random();
  const g1=Math.sqrt(-2*Math.log(u1))*Math.cos(2*Math.PI*u2);
  const g2=Math.sqrt(-2*Math.log(u1))*Math.sin(2*Math.PI*u2);
  const bx=bed[0]+g1*bed[2]*.6, bz=bed[1]+g2*bed[2]*.6;
  const ry=rnd(0,Math.PI*2),cs=Math.cos(ry),sn=Math.sin(ry);
  weedCos[i]=cs; weedSin[i]=sn;
  weedPh[i]=rnd(0,Math.PI*2); weedAmp[i]=rnd(.14,.32);
  const scale=rnd(1.4,1.65), hw=.18*scale;
  for(let j=0;j<=WEED_SEG;j++){
    const ly=j/WEED_SEG*1.7*scale;
    const c=C_LOW.clone().lerp(C_HIGH,j/WEED_SEG);
    for(let s=0;s<2;s++){
      const k=i*V_PER+j*2+s, vi=k*3, lx=(s?hw:-hw);
      const wx=bx+lx*cs, wz=bz-lx*sn, wy=-6.6+ly;
      weedBaseX[k]=wx; weedBaseY[k]=wy; weedBaseZ[k]=wz;
      weedPos[vi]=wx; weedPos[vi+1]=wy; weedPos[vi+2]=wz;
      weedCol[vi]=c.r; weedCol[vi+1]=c.g; weedCol[vi+2]=c.b;
    }
  }
  const base=i*V_PER;
  for(let j=0;j<WEED_SEG;j++){
    const a=base+j*2,b=a+1,c=a+2,d=a+3;
    weedIdx.push(a,c,b, b,c,d);
  }
}
const weedGeo=new THREE.BufferGeometry();
weedGeo.setAttribute('position',new THREE.BufferAttribute(weedPos,3));
weedGeo.setAttribute('color',new THREE.BufferAttribute(weedCol,3));
weedGeo.setIndex(weedIdx);
weedGeo.computeVertexNormals();
const weedMat=new THREE.MeshStandardMaterial({
  vertexColors:true,roughness:.9,side:THREE.DoubleSide,
  emissive:0x1a6b46,emissiveIntensity:.62,transparent:true,opacity:.93
});
const weedMesh=new THREE.Mesh(weedGeo,weedMat);
weedMesh.frustumCulled=false;
oceanFx.add(weedMesh);
function updateSeaweed(t){
  const a=weedGeo.attributes.position.array;
  for(let i=0;i<SEAWEED_N;i++){
    const cs=weedCos[i],sn=weedSin[i],ph=weedPh[i],amp=weedAmp[i],base=i*V_PER;
    for(let k=0;k<V_PER;k++){
      const idx=base+k, h=weedH[k];
      const sway=Math.sin(t*1.4+ph+h*1.6)*amp*h;
      const vi=idx*3;
      a[vi]=weedBaseX[idx]+sway*cs;
      a[vi+2]=weedBaseZ[idx]-sway*sn;
    }
  }
  weedGeo.attributes.position.needsUpdate=true;
}
/* ---- 海水随水质/污染变脏：干净=青蓝低多边形；脏=近岸泥黄绿藻斑、远海暗绿浊水 ---- */
let seaDirtyCur=0, seaDirtyApplied=-1;
const _seaWeedTint=new THREE.Color();
function applySeaDirty(d){
  const col=lowGeo.attributes.color.array;
  for(let t=0;t<SEA_TRI.length;t++){
    /* 整片海同步变浑，不按三角随机留蓝块；只在近岸稍微更浊一点点（0.86~1），
       色块明暗差异仍由 low-poly 的亮度扰动保留 → 同一色系、不会蓝绿花 */
    const nearK=Math.max(0,Math.min(1,1-(lowTriDist[t]-ISLE_R)/260));
    const k=Math.min(.96,d*(.86+.14*nearK));
    for(let kk=0;kk<3;kk++){
      const i=(t*3+kk)*3;
      col[i]  =lowBase[i]  +(lowDirty[i]  -lowBase[i])  *k;
      col[i+1]=lowBase[i+1]+(lowDirty[i+1]-lowBase[i+1])*k;
      col[i+2]=lowBase[i+2]+(lowDirty[i+2]-lowBase[i+2])*k;
    }
  }
  lowGeo.attributes.color.needsUpdate=true;
  /* 海草跟着发黄、发暗 */
  _seaWeedTint.setHex(0xffffff).lerp(new THREE.Color(0x6f6844), d*.8);
  weedMat.color.copy(_seaWeedTint);
}
function updateSeaDirty(dt){
  const w=S&&typeof S.water==="number"?S.water:100;
  const p=S&&typeof S.pollution==="number"?S.pollution:0;
  /* 水质下滑 与 工业污染累积 任一发生都会把海弄脏 */
  let d=Math.max((100-w)/80,p/85);
  d=Math.max(0,Math.min(1,d));
  seaDirtyCur+=(d-seaDirtyCur)*Math.min(1,dt*.7);
  if(Math.abs(seaDirtyCur-seaDirtyApplied)>.003){
    seaDirtyApplied=seaDirtyCur;
    applySeaDirty(seaDirtyCur);
  }
}
function updateOceanFx(dt,t){ updateSeaweed(t); updateSeaDirty(dt); }


/* =========================================================
   相机控制
   ========================================================= */
const cam = {az:-0.90, pol:0.94, dist:68, tx:2.2, ty:1.8, tz:0};
const camCur = {...cam};
const PRESS = {
  iso:{az:-0.90, pol:0.94, dist:68, tx:2.2, ty:1.8, tz:0},
  top:{az:-0.86, pol:0.14, dist:86, tx:2.5, ty:0, tz:0},
  park:{az:-1.02, pol:1.22, dist:32, tx:0, ty:1.0, tz:0},
  low:{az:-1.62, pol:1.28, dist:56, tx:0, ty:3, tz:6}
};
function setCam(name, instant){
  const p = PRESS[name]; if(!p) return;
  Object.assign(cam, p);
  document.querySelectorAll("#cams button").forEach(b => b.classList.toggle("on", b.dataset.cam === name));
  if(instant){ Object.assign(camCur, cam); }
}
function applyCam(){
  const sp = Math.sin(camCur.pol), cp = Math.cos(camCur.pol);
  camera.position.set(
    camCur.tx + camCur.dist*sp*Math.sin(camCur.az),
    camCur.ty + camCur.dist*cp,
    camCur.tz + camCur.dist*sp*Math.cos(camCur.az)
  );
  camera.lookAt(camCur.tx, camCur.ty, camCur.tz);
}
function updateCam(dt){
  const k = Math.min(1, dt*9);
  camCur.az += (cam.az - camCur.az)*k;
  camCur.pol += (cam.pol - camCur.pol)*k;
  camCur.dist += (cam.dist - camCur.dist)*k;
  camCur.tx += (cam.tx - camCur.tx)*k;
  camCur.ty += (cam.ty - camCur.ty)*k;
  camCur.tz += (cam.tz - camCur.tz)*k;
  applyCam();
}

/* ---- 交互 ---- */
let drag = null, moved = 0;
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const groundPlane = new THREE.Plane(new THREE.Vector3(0,1,0), 0);
const hitPt = new THREE.Vector3();

canvas.addEventListener("pointerdown", e => {
  if(!S || !S.started) return;
  canvas.setPointerCapture(e.pointerId);
  drag = {x:e.clientX, y:e.clientY, b:e.button, az:cam.az, pol:cam.pol, tx:cam.tx, tz:cam.tz};
  moved = 0;
});
canvas.addEventListener("pointermove", e => {
  if(!S || !S.started) return;
  if(!drag){ canvas.style.cursor = weedBedUnder(e.clientX, e.clientY) ? "pointer" : ""; hoverAt(e.clientX, e.clientY); return; }
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  moved = Math.max(moved, Math.hypot(dx,dy));
  if(drag.b === 0 && !e.shiftKey){
    cam.az = drag.az - dx*0.0062;
    cam.pol = cl(drag.pol - dy*0.0052, 0.10, 1.36);
  } else {
    const k = camCur.dist*0.0016;
    const rx = Math.cos(cam.az), rz = -Math.sin(cam.az);
    const fx = Math.sin(cam.az), fz = Math.cos(cam.az);
    cam.tx = cl(drag.tx - (dx*rx - dy*fx)*k, -40, 40);
    cam.tz = cl(drag.tz - (dx*rz - dy*fz)*k, -40, 40);
  }
});
canvas.addEventListener("pointerup", e => {
  if(drag && moved < 6 && drag.b === 0){
    if(weedBedUnder(e.clientX, e.clientY)) openWeedCredit();
    else pickAt(e.clientX, e.clientY);
  }
  drag = null;
});
canvas.addEventListener("pointerleave", () => { drag = null; hideHover(); });
canvas.addEventListener("contextmenu", e => e.preventDefault());
canvas.addEventListener("wheel", e => {
  e.preventDefault();
  cam.dist = cl(cam.dist * (1 + Math.sign(e.deltaY)*0.085), 18, 200);
  cam.pol = cl(cam.pol, 0.10, 1.36);
}, {passive:false});

/* 双指缩放 */
let pinch = null;
canvas.addEventListener("touchstart", e => {
  if(e.touches.length === 2){
    pinch = Math.hypot(e.touches[0].clientX-e.touches[1].clientX, e.touches[0].clientY-e.touches[1].clientY);
  }
}, {passive:true});
canvas.addEventListener("touchmove", e => {
  if(e.touches.length === 2 && pinch){
    const d = Math.hypot(e.touches[0].clientX-e.touches[1].clientX, e.touches[0].clientY-e.touches[1].clientY);
    cam.dist = cl(cam.dist * (pinch/d), 18, 200);
    pinch = d;
    e.preventDefault();
  }
}, {passive:false});

/* 悬停高亮 */
const hoverMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(T*0.94, T*0.94),
  new THREE.MeshBasicMaterial({color:0x2be0ff, transparent:true, opacity:0.22, depthWrite:false})
);
hoverMesh.rotation.x = -Math.PI/2;
hoverMesh.position.y = 0.07;
hoverMesh.visible = false;
scene.add(hoverMesh);
const hoverEdge = new THREE.LineSegments(
  new THREE.EdgesGeometry(new THREE.PlaneGeometry(T*0.94, T*0.94)),
  new THREE.LineBasicMaterial({color:0x7bebff, transparent:true, opacity:.85})
);
hoverEdge.rotation.x = -Math.PI/2;
hoverEdge.position.y = 0.085;
hoverEdge.visible = false;
scene.add(hoverEdge);

/* 跟做引导的世界标记：目标地块 / 龙栖林上的呼吸光环 + 光柱 */
const coachMarker = new THREE.Group();
const coachRing = new THREE.Mesh(
  new THREE.RingGeometry(T*.34, T*.44, 40),
  new THREE.MeshBasicMaterial({color:0x2be0ff, transparent:true, opacity:.85, side:THREE.DoubleSide, depthWrite:false})
);
coachRing.rotation.x = -Math.PI/2;
coachRing.position.y = .12;
coachMarker.add(coachRing);
const coachBeam = new THREE.Mesh(
  new THREE.CylinderGeometry(T*.30, T*.30, 2.8, 24, 1, true),
  new THREE.MeshBasicMaterial({color:0x2be0ff, transparent:true, opacity:.10, side:THREE.DoubleSide, depthWrite:false})
);
coachBeam.position.y = 1.4;
coachMarker.add(coachBeam);
coachMarker.visible = false;
scene.add(coachMarker);
function updateCoachMarker(t){
  if(!coachMarker.visible) return;
  const s = 1 + Math.sin(t*2.6)*.06;
  coachRing.scale.setScalar(s);
  coachRing.material.opacity = .55 + Math.sin(t*2.6)*.25;
  coachBeam.material.opacity = .07 + Math.sin(t*2.6)*.04;
}

function pickGrid(cx, cy){
  const r = canvas.getBoundingClientRect();
  ndc.x = ((cx-r.left)/r.width)*2 - 1;
  ndc.y = -((cy-r.top)/r.height)*2 + 1;
  raycaster.setFromCamera(ndc, camera);
  /* 先打建筑实体：鼠标指着屋顶/墙面时取那栋楼所在的格子。
     直接打到 y=0 地面的话，斜视角下射线会穿过楼体、选中楼后面的格子 */
  const hits = raycaster.intersectObjects([cityGroup], true);
  for(const h of hits){
    let o = h.object, cell = null;
    while(o){
      if(o.userData && o.userData.cell){ cell = o.userData.cell; break; }
      o = o.parent;
    }
    if(cell){
      if(cell[0] >= 0 && cell[1] >= 0 && cell[0] < N && cell[1] < N) return {gx:cell[0], gy:cell[1]};
      return null;
    }
  }
  if(!raycaster.ray.intersectPlane(groundPlane, hitPt)) return null;
  const gx = Math.round(hitPt.x/T + CX);
  const gy = Math.round(hitPt.z/T + CY);
  if(gx < 0 || gy < 0 || gx >= N || gy >= N) return null;
  return {gx, gy};
}
/* 这格上有没有动物（趴着的龙 / 爬着的毛毛虫）：有就先别盖，别把它们封进楼里 */
function animalOnCell(gx, gy){
  for(const dr of dragons){
    if(dr.dying || dr.alt > 2.2) continue;
    const fx = Math.cos(dr.face), fz = -Math.sin(dr.face);
    for(const k of [1, .5, 0, -.5, -1]){
      const [dgx, dgy] = cellOf(dr.x + fx*k*2*dr.sc, dr.z + fz*k*2*dr.sc);
      if(dgx === gx && dgy === gy) return true;
    }
  }
  for(const c of cats){
    if(c.dying) continue;
    const bSc = catBodySc(c.sc), fx = Math.cos(c.face), fz = -Math.sin(c.face);
    for(const k of [1, .5, 0, -.5, -1]){
      const [cgx, cgy] = cellOf(c.x + fx*k*2*bSc, c.z + fz*k*2*bSc);
      if(cgx === gx && cgy === gy) return true;
    }
  }
  return false;
}
function canBuildAt(gx,gy){
  if(cellType(gx,gy) !== "plot") return false;
  if(demolishing.has(gx+","+gy)) return false;
  if(structs.has(gx+","+gy)) return false;
  if(townCells.has(gx+","+gy)) return false;
  if(S.facilities.some(f=>f.gx===gx&&f.gy===gy)) return false;
  if(S.building.some(f=>f.gx===gx&&f.gy===gy)) return false;
  /* 龙或毛毛虫正好在这格上：等它走开再盖，别把它们压在楼里 */
  if(animalOnCell(gx,gy)) return false;
  return true;
}
function hoverAt(cx, cy){
  if(S && S.watch){ hideHover(); return; }
  const cell = pickGrid(cx, cy);
  if(!cell){ hideHover(); return; }
  hoverMesh.position.set(wx(cell.gx), 0.07, wz(cell.gy));
  hoverEdge.position.set(wx(cell.gx), 0.085, wz(cell.gy));
  const free = canBuildAt(cell.gx, cell.gy);
  const ck = cell.gx+","+cell.gy;
  const clearableOld = townCells.has(ck) && !townLock.has(ck);
  const col = pendingFac ? (free ? 0x39e6a8 : 0xff6b7a)
            : free ? 0x2be0ff
            : townLock.has(ck) ? 0x9fb2bd
            : 0xffb35c;
  hoverMesh.material.color.setHex(col);
  hoverEdge.material.color.setHex(col);
  hoverMesh.visible = true; hoverEdge.visible = true;
}
function hideHover(){ hoverMesh.visible = false; hoverEdge.visible = false; }

function pickAt(cx, cy){
  if(S && S.watch){ hideHover(); return; }   // 纯观景：不建、不拆、不开面板
  const cell = pickGrid(cx, cy);
  if(!cell){ closePanel(); return; }
  if(pendingFac){
    if(canBuildAt(cell.gx, cell.gy)){ doBuild(pendingFac, cell.gx, cell.gy, pendingSug); pendingFac = null; pendingSug = null; hideHover(); }
    else toast(tr("这里不能建","Can't build here"), demolishing.has(cell.gx+","+cell.gy) ? tr("正在拆除，等瓦砾清完再建","Demolition in progress — wait until the rubble clears") : townLock.has(cell.gx+","+cell.gy) ? tr("老城历史街区受保护，不能拆也不能建","Protected historic quarter — can't demolish or build here") : townCells.has(cell.gx+","+cell.gy) ? tr("地上有旧楼，先在面板里拆掉","An old building stands here — demolish it from the panel first")
              : cellType(cell.gx,cell.gy) !== "plot" ? tr("道路和龙栖林都不能占","Roads and the Long Dragon Grove can't be built on") : animalOnCell(cell.gx,cell.gy) ? tr("有动物正好在这儿，等它走开再建","An animal is right here — wait for it to move") : tr("这块地已经有东西了","Something is already on this plot"), "bad");
    return;
  }
  sel = cell;
  openPanel();
  /* 引导步骤1：必须点到那块高亮空地才算过关 */
  if(coachStep === 0 && coachCell && cell.gx === coachCell.gx && cell.gy === coachCell.gy){
    coachAdvance(1);
  }
}

/* =========================================================
   UI —— 指标
   ========================================================= */
function popText(n){ if(n>=100)return tr("兴旺","Thriving"); if(n>=70)return tr("稳定","Stable"); if(n>=40)return tr("稀少","Scarce"); if(n>=15)return tr("濒危","Endangered"); if(n>0)return tr("寥寥","Fading"); return tr("已离去","Gone"); }
function waterText(w){ if(w>=85)return tr("清澈","Clear"); if(w>=65)return tr("良好","Good"); if(w>=45)return tr("轻度污染","Lightly polluted"); if(w>=25)return tr("浑浊","Murky"); return tr("恶化","Deteriorating"); }
function habText(h){ if(h>=80)return tr("生机盎然","Lush"); if(h>=55)return tr("尚可","Fair"); if(h>=30)return tr("退化","Degraded"); return tr("崩溃","Collapsed"); }

let lastPaint = 0;
function paintHUD(force){
  if(!S) return;
  const now = performance.now();
  if(!force && now - lastPaint < 90) return;
  lastPaint = now;
  $("yearTxt").textContent = Math.floor(S.year);

  /* 1) 龙群 —— 唯一真正的结果 */
  const p = Math.round(S.pop);
  $("popV").textContent = p;
  $("popS").textContent = popText(p);
  $("popF").style.width = cl(p/120*100, 0, 100) + "%";
  $("popF").style.background = p>=70?"var(--c2)":p>=35?"var(--warn)":"var(--down)";
  $("gPOP").classList.toggle("alert", p < 35);

  /* 2) 龙栖林 —— 原因，把林与水合成一个数，细项缩在角上 */
  const eco = Math.round(S.habitat*.6 + S.water*.4);
  $("ecoV").textContent = eco;
  $("ecoS").textContent = eco>=80?tr("生机盎然","Lush"):eco>=55?tr("尚可","Fair"):eco>=30?tr("退化","Degraded"):tr("崩溃","Collapsed");
  $("ecoSub").textContent = LANG === "en"
    ? "Forest " + Math.round(S.habitat) + " · Water " + Math.round(S.water)
    : "林" + Math.round(S.habitat) + " · 水" + Math.round(S.water);
  $("ecoF").style.width = eco + "%";
  $("ecoF").style.background = eco>=60?"var(--up)":eco>=30?"var(--warn)":"var(--down)";
  /* 林子或水任一项跌破死线，指标卡立刻报警 */
  $("gECO").classList.toggle("alert", S.habitat < 25 || S.water < 25);

  /* 3) 经济 —— 代价 */
  $("gdpV").textContent = Math.round(S.gdp);
  $("gdpS").textContent = (S.gRate>=0?"+":"") + S.gRate.toFixed(1) + "%";
  $("gdpS").style.color = S.gRate >= 0 ? "var(--up)" : "var(--down)";
  $("gdpF").style.width = cl(S.gdp/700*100, 3, 100) + "%";

  const bud = Math.round(S.budget);
  $("budV").textContent = bud;
  const budEl = document.querySelector(".bud");
  if(budEl){
    budEl.classList.toggle("low", bud < 150);
    budEl.classList.toggle("neg", bud < 0);
    budEl.title = tr("财政预算 · 年收支 ","Fiscal budget · Annual balance ") + (S.netY >= 0 ? "+" : "") + Math.round(S.netY||0) + tr(" 亿/年"," ×100M/yr");
  }
  /* 建造面板开着时预算还在涨：可买状态变了就立刻刷新设施列表 */
  if(typeof syncFacList === "function") syncFacList();

  const lv = cityLv();
  const streak = Math.floor(S.lowStreak||0);
  $("rankName").textContent = [tr("一线城市","Tier-1 City"),tr("二线城市","Tier-2 City"),tr("三线城市","Tier-3 City")][lv-1];
  $("rankTitle").textContent = (S.title ? S.title.name : tr("尚无称号","No title yet")) + tr(" · 下次评级 "," · Next review ") + (DATA.reviewYears[S.reviewIdx] || "—")
    + (lv===3 && streak>=3 ? tr(" · 三线滞留 "+Math.min(BAL.stallY,streak)+"/"+BAL.stallY+" 年", " · Stuck in Tier 3 "+Math.min(BAL.stallY,streak)+"/"+BAL.stallY+" yrs") : "");
  $("rankTitle").style.color = (lv===3 && streak>=6) ? "var(--warn)" : "";

  const t = cl((S.year-DATA.startYear)/(DATA.endYear-DATA.startYear), 0, 1);
  $("tlFill").style.width = t*100 + "%";
  $("tlDot").style.left = t*100 + "%";
}
function cityLv(){ return S.gdp >= 500 ? 1 : S.gdp >= 200 ? 2 : 3; }

/* =========================================================
   UI —— 简报
   ========================================================= */
function pushMsg(o){
  if(!S) return;
  const m = Object.assign({id:Date.now()+Math.random(), year:Math.floor(S.year), unread:true, open:false, kind:"", body:"", title:"", from:""}, o);
  S.msgs.unshift(m);
  if(S.msgs.length > 40) S.msgs.length = 40;
  renderFeed();
}
let feedManual = false;
function renderFeed(){
  const list = $("feedList");
  const f = $("feed");
  if(!S || !S.msgs.length){
    list.innerHTML = `<div id="feedEmpty">${tr("还没有消息。<br>时间推进后，部门公文与城市动态会出现在这里。","No messages yet.<br>Official notices and city updates will appear here as time passes.")}</div>`;
    $("feedN").style.display = "none";
    f.classList.add("min");
    $("feedFold").textContent = tr("展开","Expand");
    return;
  }
  if(!feedManual){ f.classList.remove("min"); $("feedFold").textContent = tr("收起","Collapse"); }
  const un = S.msgs.filter(m=>m.unread).length;
  $("feedN").textContent = un;
  $("feedN").style.display = un ? "block" : "none";

  list.innerHTML = S.msgs.map(m => {
    const kv = m.kv ? m.kv.map(([k,v]) => `<div class="kv"><span>${k}</span><b>${v}</b></div>`).join("") : "";
    const acts = m.fac ? `<div class="acts"><button data-act="no" data-id="${m.id}">${tr("搁置","Set aside")}</button><button class="go" data-act="yes" data-id="${m.id}">${tr("选址建造","Pick a plot")}</button></div>` : "";
    return `<div class="mi ${m.kind} ${m.unread?"unread":""} ${m.open?"open":""}" data-id="${m.id}">
      <div class="mh"><i class="dot"></i><em>${m.year}${tr(" 年","")}</em>${m.from?` · ${m.from}`:""}</div>
      <div class="mt">${m.title}</div>
      <div class="mb">${m.body}</div>
      <div class="mx">${m.detail || (!kv && !acts ? `<div style="color:var(--mut)">${tr("（旧简报没有更多说明，数值与地图即为全部信息。）","(This older brief has no further notes — the figures and the map are all there is.)")}</div>` : "")}${kv?`<div style="margin-top:5px">${kv}</div>`:""}${acts}</div>
    </div>`;
  }).join("");

  list.querySelectorAll(".mi").forEach(el => {
    el.onclick = ev => {
      if(ev.target.dataset.act) return;
      const m = S.msgs.find(x => x.id == el.dataset.id);
      if(!m) return;
      m.open = !m.open; m.unread = false;
      renderFeed();
    };
  });
  list.querySelectorAll("button[data-act]").forEach(b => {
    b.onclick = ev => {
      ev.stopPropagation();
      const m = S.msgs.find(x => x.id == b.dataset.id);
      if(!m) return;
      m.unread = false;
      if(b.dataset.act === "yes"){
        const i0 = S.msgs.indexOf(m);
        if(builtOne(m.fac)){
          if(i0>=0) S.msgs.splice(i0,1);
          if(m.sug) delete S.suggested[m.sug];
          renderFeed();
          toast(tr("无法建造","Can't build"), tr(`每种建筑只能建一座 · 已有「${fName(fd(m.fac))}」`,`Only one of each building — you already have ${fName(fd(m.fac))}`), "bad");
          return;
        }
        /* 钱不够就留着这条建议：攒够了再点一次，别让玩家白白错过 */
        const d0 = fd(m.fac), deal0 = m.sug ? sugDeal(d0) : null;
        const price0 = deal0 ? deal0.cost : d0.cost;
        if(S.budget < price0){
          toast(tr("财政不足 · 建议已保留","Funds short · proposal kept"),
            tr(`还差 ¥${Math.ceil(price0-S.budget)} 亿，攒够了再点这条建议`,`Short by ¥${Math.ceil(price0-S.budget)} ×100M — save up and tap this proposal again`), "bad");
          renderFeed();
          return;
        }
        closePanel();                        // 先关面板（它会清掉待选址状态），再挂上新的
        pendingFac = m.fac;
        pendingSug = m.sug || null;
        const deal = pendingSug ? sugDeal(fd(m.fac)) : null;
        toast(tr("请选择位置","Choose a location"),
          tr(`在地图上点一块空地放置「${fName(fd(m.fac))}」`, `Click an empty plot on the map to place ${fName(fd(m.fac))}`)
          + (deal ? tr(` · 部门补贴：¥${deal.cost} 亿 / ${deal.years} 年`, ` · Dept. deal: ¥${deal.cost} ×100M / ${deal.years} yr`) : ""), "good");
        /* 消息留到真正开工（doBuild 成功）再删；中途取消选址也还能再点 */
      } else {
        const i = S.msgs.indexOf(m); if(i>=0) S.msgs.splice(i,1);
        if(m.sug) delete S.suggested[m.sug];   // 搁置＝退回建议，以后还能再提
      }
      renderFeed();
    };
  });
}
$("feedAll").onclick = () => { if(S){ S.msgs.forEach(m=>m.unread=false); renderFeed(); } };
$("feedFold").onclick = () => {
  feedManual = true;
  const f = $("feed");
  f.classList.toggle("min");
  $("feedFold").textContent = f.classList.contains("min") ? tr("展开","Expand") : tr("收起","Collapse");
};

/* =========================================================
   UI —— 地块面板
   ========================================================= */
function closePanel(){ $("panel").classList.add("hide"); $("panel").innerHTML = ""; sel = null; pendingFac = null; pendingSug = null; hideHover(); }
function openPanel(){
  if(!sel) return;
  if(S && S.watch) return;   // 纯观景：不打开建造/拆除面板
  const {gx, gy} = sel;
  const p = $("panel");
  p.classList.remove("hide");
  const t = cellType(gx,gy);
  const df = distF(gx,gy);
  const fac = S.facilities.find(f=>f.gx===gx&&f.gy===gy);
  const bld = S.building.find(f=>f.gx===gx&&f.gy===gy);
  const oldHouse = townCells.get(gx+","+gy) || null;

  let info = `<div class="pinfo"><span>${tr("坐标","Grid")} <b>${String.fromCharCode(65+gx)}${gy+1}</b></span>`;
  if(t === "plot"){
    const cells = Math.round(Math.hypot(gx-PARK_CX, gy-PARK_CY));
    info += cells <= 2
      ? `<span class="hot">${tr("贴着龙栖林 · 伤龙","Next to the Long Dragon Grove · Harm")} <b>${Math.round(harmK(df)*100)}%</b></span>`
      : `<span class="cool">${tr(`距龙栖林 ${cells} 格 · 伤龙`,`${cells} tiles from the Long Dragon Grove · Harm`)} <b>${Math.round(harmK(df)*100)}%</b></span>`;
    info += `<span>${tr("收益","Income")} <b>${Math.round(econK(df)*100)}%</b></span>`;
  }else{
    info += `<span>${tr("距龙栖林","Distance to the Long Dragon Grove")} <b>${Math.round(Math.hypot(gx-PARK_CX, gy-PARK_CY))}</b>${tr(" 格"," tiles")}</span>
             <span>${t==="park"?tr("龙栖林","Long Dragon Grove"):t==="road"?tr("城中道路","City Road"):"—"}</span>`;
  }
  info += `</div>`;

  let body = "";
  if(fac){
    const d = fd(fac.type);
    body = `<div class="fc" style="cursor:default">
      <div class="fic"><svg><use href="#i-${d.cat==="eco"?"leaf":d.cat==="industrial"?"factory":"build"}"/></svg></div>
      <div style="flex:1">
        <div class="fx">${fName(d)}</div>
        <div class="fd">${fDesc(d)}</div>
        <div class="fg"><em>${tr(`${fac.year} 年建成`,`Built ${fac.year}`)}</em><em class="${d.eco==="severe"?"eb":d.eco==="restore"?"eq":"ew"}">${ecoName(d.eco)}</em>${fac.adv ? `<em class="eq">${tr("部门扶持 · 正向效果 +20%","Dept. support · +20% positive")}</em>` : ""}</div>
      </div></div>`;
    p.innerHTML = `<div class="ph"><svg><use href="#i-info"/></svg><b>${tr("地块详情","Plot Details")}</b><span class="tag">${fName(d)}</span><button class="x" id="pc">×</button></div>
      <div class="pb">${info}${body}</div>
      <div class="pfoot"><button class="del" id="pdel">${tr(`拆除 · 仅回收 ¥${Math.round(d.cost*DEMO_REFUND)} 亿`, `Demolish · salvage only ¥${Math.round(d.cost*DEMO_REFUND)} ×100M`)}</button></div>`;
    $("pdel").onclick = () => demolish(gx,gy);
  } else if(bld){
    const d = fd(bld.type);
    const prog = Math.round(cl(1-bld.p/(bld.dur||d.years||1),0,1)*100);
    body = `<div class="fc" style="cursor:default">
      <div class="fic"><svg><use href="#i-build"/></svg></div>
      <div style="flex:1"><div class="fx">${fName(d)} · ${tr("施工中","Under construction")}</div>
      <div class="fd">${tr(`剩余约 ${bld.p.toFixed(1)} 年`, `About ${bld.p.toFixed(1)} years left`)}</div>
      <div class="gm" style="margin-top:5px"><u style="width:${prog}%;background:var(--gold)"></u></div></div></div>`;
    p.innerHTML = `<div class="ph"><svg><use href="#i-build"/></svg><b>${tr("施工工地","Construction Site")}</b><span class="tag">${prog}%</span><button class="x" id="pc">×</button></div>
      <div class="pb">${info}${body}</div>`;
  } else if(oldHouse){
    const locked = townLock.has(gx+","+gy);
    body = `<div class="fc" style="cursor:default">
      <div class="fic"><svg><use href="#i-build"/></svg></div>
      <div style="flex:1">
        <div class="fx">${locked ? tr("老城历史街区","Old Town Historic Quarter") : tr("待拆旧屋","Old House — Clearable")}</div>
        <div class="fd">${locked
          ? tr("祖宗留下的老宅，受保护不能拆，这块地动不了。想建新楼，去找空地或者少数几栋能拆迁的旧屋。","An ancestral house in the protected historic quarter — it can't be demolished and this plot is off-limits. Look for an empty plot or one of the few old houses you can buy out.")
          : tr("老城留下来的破旧屋子，不产生任何数值，但可以花钱拆迁腾地。","A dilapidated old house that produces nothing, but can be bought out and cleared for building.")}</div>
      </div></div>`;
    p.innerHTML = `<div class="ph"><svg><use href="#i-info"/></svg><b>${locked ? tr("受保护建筑","Protected Building") : tr("旧屋占位","Old House Occupies Plot")}</b><span class="tag">${locked ? tr("不可拆","Protected") : tr("可拆","Clearable")}</span><button class="x" id="pc">×</button></div>
      <div class="pb">${info}${body}</div>` + (locked ? "" : `<div class="pfoot"><button class="del" id="ptown">${tr(`拆掉旧屋 · ¥${townDemoCost()} 亿`, `Clear old house · ¥${townDemoCost()} ×100M`)}</button></div>`);
    if(!locked) $("ptown").onclick = () => demolishTown(gx,gy);
  } else if(t !== "plot"){
    const isPark = t === "park";
    p.innerHTML = `<div class="ph"><svg><use href="#i-${isPark?"leaf":"info"}"/></svg><b>${isPark?tr("龙栖林","Long Dragon Grove"):tr("城中道路","City Road")}</b><button class="x" id="pc">×</button></div>
      <div class="pb">${info}
      <div class="fd" style="color:var(--mut);line-height:1.7">${isPark
        ? tr("龙的老巢在这里。附近建什么，直接决定它们会不会留下。","The Long Dragons' home ground is here. What you build nearby decides whether they stay.")
        : tr("道路与市政用地，不能建造。地块沿道路成街区排列。","Roads and municipal land can't be built on. Plots are laid out in blocks along the roads.")}</div></div>`;
  } else {
    body = `<div class="tabs">${Object.keys(DATA.cats).map(c=>
      `<button data-tab="${c}" class="${c===panelTab?"on":""}">${catName(c)}</button>`).join("")}</div>
      <div id="flist"></div>`;
    p.innerHTML = `<div class="ph"><svg><use href="#i-build"/></svg><b>${tr("在此建造","Build Here")}</b><span class="tag">${tr("空地","Empty Plot")}</span><button class="x" id="pc">×</button></div>
      <div class="pb">${info}${body}</div>`;
    renderFacList();
  }
  $("pc").onclick = closePanel;
}
let facListSig = "";
/* 影响「能不能买」的状态签名：前置、GDP 门槛、预算 */
function facListState(f){
  return (builtOne(f.id) ? "1" : "0") + (!reqOk(f) ? "1" : "0") + (f.minGDP && S.gdp < f.minGDP ? "1" : "0") + (S.budget < f.cost ? "1" : "0");
}
function facListSignature(){
  return LANG + "|" + panelTab + "|" + DATA.facilities.filter(f=>f.cat===panelTab).map(facListState).join("");
}
/* 面板开着时财政还在变：可买状态一变就就地刷新，不用关掉重进 */
function syncFacList(){
  const el = $("flist"); if(!el || !sel || !S) return;
  const sig = facListSignature();
  if(sig === facListSig) return;
  const pb = el.closest(".pb"), top = pb ? pb.scrollTop : 0;
  renderFacList();
  if(pb) pb.scrollTop = top;
}
function renderFacList(){
  const el = $("flist"); if(!el) return;
  facListSig = facListSignature();
  el.innerHTML = DATA.facilities.filter(f=>f.cat===panelTab).map(f=>{
    const one = builtOne(f.id);
    const lock = one || !reqOk(f) || (f.minGDP && S.gdp < f.minGDP) || S.budget < f.cost;
    const why = [];
    if(one) why.push(tr("每种限建一座 · 已建/在建","One per city · already built"));
    if(!reqOk(f)) why.push(tr("需 ","Requires ") + f.req.map(r=>fName(fd(r))).join(tr("、",", ")));
    if(f.minGDP && S.gdp < f.minGDP) why.push("GDP≥"+f.minGDP);
    if(S.budget < f.cost) why.push(tr("财政不足","Insufficient funds"));
    const df = distF(sel.gx, sel.gy);
    const bad  = !!f.warn || f.habY <= -1;
    const heal = !bad && (f.eco === "restore" || f.habY > .5 || f.waterY > .8 || f.pol < -.3);
    const water = heal && (f.waterY||0) > (f.habY||0);
    const tag = bad ? tr("伤龙","Harms Long Dragons") : heal ? (water?tr("净水","Cleans water"):tr("护林","Grove-friendly")) : (f.boost||0) <= 0 ? tr("不赚钱","No profit") : tr("赚钱","Profitable");
    const tone = bad ? "harm" : heal ? "heal" : (f.boost||0) <= 0 ? "idle" : "money";
    return `<div class="fc ${tone} ${lock?"lk":""}${one?" built":""}" data-fac="${f.id}">
      <div class="fic"><svg><use href="#i-${f.cat==="eco"?"leaf":f.cat==="industrial"?"factory":"build"}"/></svg></div>
      <div style="flex:1">
        <div class="fx">${fName(f)}</div>
        <div class="fd">${fDesc(f)}${why.length?`<br><span class="eb">${why.join(" · ")}</span>`:""}</div>
        <div class="fg"><em class="c">${tr(`¥${f.cost}亿`,`¥${f.cost}×100M`)}</em><em>${tr(`${f.years}年`,`${f.years} yr`)}</em><em class="dr">${tr(`维护 ${f.up}/年`,`Upkeep ${f.up}/yr`)}</em><em class="${bad?"eb":heal?"eq":(f.boost||0)<=0?"":"ew"}">${tag}</em></div>
      </div></div>`;
  }).join("");
  el.querySelectorAll(".fc").forEach(c => {
    c.onclick = () => {
      if(c.classList.contains("lk")){ toast(tr("无法建造","Can't build"), tr("条件未满足","Requirements not met"), "bad"); return; }
      doBuild(c.dataset.fac, sel.gx, sel.gy);
    };
  });
  document.querySelectorAll("#panel .tabs button").forEach(b => {
    b.onclick = () => { panelTab = b.dataset.tab; document.querySelectorAll("#panel .tabs button").forEach(x=>x.classList.toggle("on",x===b)); renderFacList(); };
  });
}

/* =========================================================
   建造 / 拆除
   ========================================================= */
function doBuild(id, gx, gy, sugId){
  const d = fd(id);
  if(!d) return;
  if(builtOne(id)){ toast(tr("无法建造","Can't build"), tr(`每种建筑只能建一座 · 已有「${fName(d)}」`,`Only one of each building — you already have ${fName(d)}`), "bad"); return; }
  if(!reqOk(d)){ toast(tr("无法建造","Can't build"), tr("前置条件未满足","Prerequisites not met"), "bad"); return; }
  if(d.minGDP && S.gdp < d.minGDP){ toast(tr("无法建造","Can't build"), tr("需要 GDP ≥ ","Requires GDP ≥ ") + d.minGDP, "bad"); return; }
  const deal = sugId ? sugDeal(d) : null;
  const cost = deal ? deal.cost : d.cost;
  const years = deal ? deal.years : d.years;
  if(S.budget < cost){ toast(tr("财政不足","Insufficient funds"), tr("还差 ¥" + Math.ceil(cost-S.budget) + " 亿", "Short by ¥" + Math.ceil(cost-S.budget) + " ×100M"), "bad"); return; }
  if(!canBuildAt(gx,gy)){
    toast(tr("这里不能建","Can't build here"), animalOnCell(gx,gy) ? tr("有动物正好在这儿，等它走开再建","An animal is right here — wait for it to move") : tr("地块已被占用","This plot is occupied"), "bad");
    return;
  }
  S.budget -= cost;
  S.building.push({type:id, gx, gy, p:years, dur:years, adv:deal ? 1 : 0, sug:deal ? sugId : null});
  if(sugId){
    const mi = S.msgs.findIndex(x=>x.sug===sugId);
    if(mi>=0) S.msgs.splice(mi,1);
  }
  rebuildCity();
  closePanel();
  /* 立刻告诉玩家这东西到底动了什么 */
  const df0 = distF(gx, gy);
  let eff;
  if(d.warn || (d.habY||0) <= -1)
    eff = tr(`林地 ${((d.habY||0)*harmK(df0)).toFixed(1)}/年 · 水质 ${((d.waterY||0)*harmK(df0)).toFixed(1)}/年`,
             `Forest ${((d.habY||0)*harmK(df0)).toFixed(1)}/yr · Water ${((d.waterY||0)*harmK(df0)).toFixed(1)}/yr`);
  else if(d.eco === "restore" || (d.habY||0) > .5 || (d.waterY||0) > .8)
    eff = tr(`林地 +${Math.abs((d.habY||0)*ecoK(df0)).toFixed(1)} · 水质 +${Math.abs((d.waterY||0)*ecoK(df0)).toFixed(1)}`,
             `Forest +${Math.abs((d.habY||0)*ecoK(df0)).toFixed(1)} · Water +${Math.abs((d.waterY||0)*ecoK(df0)).toFixed(1)}`);
  else eff = tr(`经济 +${Math.round((d.boost||0)*econK(df0)*100)/100}% · 工期 ${Math.max(.1,years/3).toFixed(1)} 年`,
                `Economy +${Math.round((d.boost||0)*econK(df0)*100)/100}% · Build time ${Math.max(.1,years/3).toFixed(1)} yr`);
  if(deal) eff += tr(` · 补贴后 ¥${cost} 亿 · ${years} 年完工`, ` · ¥${cost} ×100M after subsidy · ${years} yr`);
  SFX.play("build");
  toast(tr("已开工 · ","Started · ") + fName(d) + (deal ? tr("（部门扶持）"," (dept. backed)") : ""), `${String.fromCharCode(65+gx)}${gy+1} ${tr("地块","plot")} · ${eff}`);
  /* 引导步骤2：成功开工任意建筑就过关 */
  if(coachStep === 1) coachAdvance(2);
}
/* 因果链：拆掉某个设施时，所有（直接或间接）以前置条件依赖它的建筑也一并失效 */
function demolishCascade(type){
  const gone = new Set([type]);
  let grew = true;
  while(grew){
    grew = false;
    for(const d of DATA.facilities){
      if(gone.has(d.id)) continue;
      if((d.req||[]).some(r=>gone.has(r))){ gone.add(d.id); grew = true; }
    }
  }
  return gone;
}
function demolish(gx,gy){
  const i = S.facilities.findIndex(f=>f.gx===gx&&f.gy===gy);
  if(i < 0) return;
  const f = S.facilities[i], d = fd(f.type);
  const gone = demolishCascade(f.type);
  const depFacs = S.facilities.filter((x, idx)=>idx !== i && gone.has(x.type));
  const depSites = S.building.filter(b=>gone.has(b.type));
  const depDefs = [...depFacs.map(x=>fd(x.type)), ...depSites.map(b=>fd(b.type))];
  const depNames = depDefs.map(x=>fName(x));
  let refund = d.cost*DEMO_REFUND;
  for(const x of depFacs) refund += fd(x.type).cost*DEMO_REFUND;
  for(const b of depSites) refund += fd(b.type).cost*DEMO_REFUND;
  refund = Math.round(refund);
  const cascZh = depNames.length ? `\n前置已失效，将连带拆除：${depNames.join("、")}` : "";
  const cascEn = depNames.length ? `\nAlso demolished (prerequisite gone): ${depNames.join(", ")}` : "";
  if(!confirm(tr(`拆除「${d.name}」？\n只回收 ¥${refund} 亿（造价的 ${Math.round(DEMO_REFUND*100)}%），已产生的生态损伤也不会恢复。`, `Demolish "${fName(d)}"?\nOnly ¥${refund} ×100M is salvaged (${Math.round(DEMO_REFUND*100)}% of cost), and ecological damage already done will not recover.`) + tr(cascZh, cascEn))) return;
  S.budget += refund;
  /* 先给每栋要拆的楼排队播放倒塌动画，再更新数据重建场景 */
  const targetFacs = [f, ...depFacs];
  for(const x of targetFacs){
    queueDemolish(structs.get(x.gx+","+x.gy), x.gx, x.gy);
  }
  for(const b of depSites){
    queueDemolish(structs.get(b.gx+","+b.gy), b.gx, b.gy);
    queueDemolish(craneObjs.get(b.gx+","+b.gy), b.gx, b.gy);
  }
  for(const x of targetFacs){
    const idx = S.facilities.indexOf(x);
    if(idx >= 0) S.facilities.splice(idx,1);
  }
  for(const b of depSites){
    const idx = S.building.indexOf(b);
    if(idx >= 0) S.building.splice(idx,1);
  }
  rebuildCity();
  closePanel();
  paintHUD(true);
  toast(tr("已拆除","Demolished"),
        fName(d) + (depNames.length ? tr(` · 连带拆除 ${depNames.join("、")}`, ` · also demolished ${depNames.join(", ")}`) : tr(" 已从地图上移除"," has been removed from the map")),
        "warn");
}
/* 拆除设施：只回收 15% 造价，推倒重来要真疼 */
const DEMO_REFUND = .15;
/* 旧楼拆除：腾出地块，不返还任何收益；基价 120 亿，随年份通胀上浮 */
const TOWN_DEMO_COST = 120;
function eraF(){
  return 1 + cl((S ? S.year : DATA.startYear) - DATA.startYear, 0, DATA.endYear - DATA.startYear) / (DATA.endYear - DATA.startYear) * BAL.eraUp;
}
function townDemoCost(){ return Math.round(TOWN_DEMO_COST * eraF()); }
function demolishTown(gx,gy){
  const k = gx+","+gy;
  const g = townCells.get(k);
  if(!g) return;
  if(townLock.has(k)){ toast(tr("不能拆","Can't demolish"), tr("老城历史街区受保护","The old town's historic quarter is protected"), "bad"); return; }
  const fee = townDemoCost();
  if(S.budget < fee){ toast(tr("财政不足","Insufficient funds"), tr("拆楼要 ¥"+fee+" 亿","Demolition costs ¥"+fee+" ×100M"), "bad"); return; }
  S.budget -= fee;
  (S.cleared = S.cleared || []).push(k);
  queueDemolish(g, gx, gy);
  townCells.delete(k); townLock.delete(k);
  if(typeof bldTop !== "undefined") bldTop.delete(k);
  toast(tr("旧楼已拆","Old building demolished"), tr("地块腾空 · -¥"+fee+" 亿","Plot cleared · -¥"+fee+" ×100M"), "good");
  sel = {gx, gy}; openPanel(); paintHUD(true);
}

/* =========================================================
   模拟
   ========================================================= */
function popTarget(){ const suit = (S.habitat*.55 + S.water*.45)/100; return cl(120*Math.pow(suit,2.6), 0, 120); }

function simulate(dy){
  if(S.over && !S.watch) return;
  let g = .15 + Math.random()*.45;
  let boost = 0;
  for(const b of S.boosts) boost += (b.rate||0);
  g += Math.min(boost, 12);
  /* 龙群本身是这座城的名片：越兴旺，商旅与名声越旺（龙养城） */
  g += cl(S.pop/120, 0, 1) * 1.2;
  /* 城越大，维护越重：不建新产业，增长会慢慢泄气 */
  /* 产业本身带来持续增长：建得越多、离龙栖林越近越赚，也越伤 */
  let perm = 0; const tcP = {};
  for(const f of S.facilities){
    const d = fd(f.type); if(!d || !(d.boost > 0)) continue;
    tcP[f.type] = (tcP[f.type]||0)+1;
    const effP = Math.min(tcP[f.type],3)/tcP[f.type];
    perm += d.boost * econK(distF(f.gx,f.gy)) * effP * .50 * (f.adv ? SUG_ADV : 1);   // 部门扶持：正向收益 +20%
  }
  g += Math.min(perm, 9);
  g -= cl((S.pollution-40)*.022, 0, 1.8) + cl((40-S.habitat)*.018, 0, 1.2);
  g = Math.max(-6, g);
  S.gRate += (g - S.gRate) * Math.min(1, dy*3);
  S.gdp = Math.max(30, S.gdp*(1 + S.gRate/100*dy));
  if(S.habitat < 20) S.gdp *= 1 - .05*dy;
  if(S.habitat < 10) S.gdp *= 1 - .07*dy;
  for(let i=S.boosts.length-1;i>=0;i--){ S.boosts[i].r -= dy; if(S.boosts[i].r <= 0) S.boosts.splice(i,1); }
  /* ---- 财政：收入跟着城走，开销跟着「有几栋楼 + 年份通胀」走 ---- */
  const era = eraF();
  let upkeep = 0; const upN = {};
  for(const f of S.facilities){
    const d = fd(f.type); if(!d) continue;
    const n = (upN[f.type] = (upN[f.type]||0) + 1);
    upkeep += d.cost * BAL.upv * (1 + BAL.stack*(n-1));   // 同类堆得越多越贵
  }
  upkeep *= era;
  S.upkeepY = upkeep;
  S.incomeY = BAL.taxBase + S.gdp*BAL.taxRate + S.pop*BAL.popTax;
  S.netY = S.incomeY - upkeep;
  S.budget = Math.max(-9999, S.budget + S.netY*dy);

  const tc = {};
  let habGain = 0, habLoss = 0, waterC = 0, polIn = 0, purif = 0;

  for(const f of S.facilities){
    const d = fd(f.type); if(!d) continue;
    const df = distF(f.gx, f.gy);
    const hk = harmK(df), ek = ecoK(df);
    tc[f.type] = (tc[f.type]||0) + 1;
    const eff = Math.min(tc[f.type], 3)/tc[f.type];

    const advP = f.adv ? SUG_ADV : 1;        // 部门扶持只放大正向效果，破坏/污染照旧
    const hab = d.habY * (d.habY < 0 ? hk : ek*advP) * eff;
    if(hab >= 0) habGain += hab; else habLoss += hab;

    const wat = d.waterY * (d.waterY < 0 ? hk : ek*advP) * eff;
    waterC += wat;

    if(d.pol > 0) polIn += d.pol * hk * eff;
    else purif += -d.pol * ek * eff * advP;
  }

  /* 污水处理厂：直接削减工业污染总量 */
  const sewN = Math.min(2, cnt("watch"));
  if(sewN && polIn > 0) polIn *= (1 - .45*sewN);

  /* 污染会自己扩散稀释一点，否则工业只进不出，任何工业都通向死水 */
  S.pollution = cl(S.pollution*(1 - .035*dy) + (polIn - purif)*dy, 0, 100);

  /* ---- 生态压力：城越大、龙越多，林子和水就退得越快 ----
     这就是「龙群越兴旺越难养」的正反馈：光种一次林不够，得持续投 */
  const press = BAL.habBase + Math.min(S.gdp, 600)*BAL.habGdp + S.pop*BAL.habPop;
  S.press = press;
  /* 破坏容易、恢复慢：林地跌破 40 之后，补种只出一半力（生态是有阈值的） */
  S.hard = S.habitat < 40 ? .55 : 1;
  S.habitat = cl(S.habitat - press*dy + (habLoss + habGain*S.hard)*dy, 0, 100);

  const wt = cl(100 - S.pollution*.9, 0, 100);
  const wPress = BAL.watBase + S.pop*BAL.watPop;
  const hardW = S.water < 32 ? .6 : 1;
  S.water = cl(S.water + (wt - S.water)*Math.min(1, dy*.25) + (waterC*hardW - wPress)*dy, 0, 100);
  const restoreN = cnt("wetland") + cnt("nest") + cnt("reserve") + cnt("watch");
  if(restoreN) S.water = cl(S.water + restoreN*.3*dy, 0, 100);

  const tgt = popTarget();
  /* 龙走得快、回来得慢：生态一塌，龙群是「掉下来」的，不是慢慢减 */
  const leaving = S.pop > tgt + .5;
  /* 掉得干脆、回来得慢：生态一退，龙群一两年就降到新水位，别拖泥带水 */
  const spd = leaving ? 1.8 : .10;
  S.pop = cl(S.pop + (tgt - S.pop)*Math.min(1, dy*spd), 0, 120);

  /* 惊走：林子/水面撑不住的那一年，龙成批飞走 */
  if(S.news.flight && S.habitat > 62 && S.water > 62) S.news.flight = 0;
  if(!S.news.flight && (S.habitat < 42 || S.water < 32) && S.pop > tgt*1.25){
    S.news.flight = 1;
    const gone = Math.round(S.pop - tgt*1.05);
    S.pop = cl(tgt*1.05, 0, 120);
    pushMsg({kind:"bad", from:tr("守林人","Warden"), title:tr("龙群连夜迁走","Long Dragons Leave Overnight"),
      body:tr(`林子撑不住了，一夜之间飞走了 ${gone} 条龙。`, `The grove can't hold them anymore — ${gone} Long Dragons flew off in a single night.`),
      detail:tr("龙是生态指示灯。林地跌破 42 或水质跌破 32，它们会成批离开，不是一条一条地少——走掉的名声和观光收入，也跟着一起没了。补种、挖湖、引水，把它们请回来。",
                "Long Dragons are the indicator light of the ecosystem. If forest land falls below 42 or water quality below 32, they leave in flocks rather than dwindling one by one — and the reputation and sightseeing income vanish with them. Plant groves, dig lakes and bring in water to invite them back.")});
  }

  const heq = 62 + (cnt("house")+cnt("garden"))*1.2 + (cnt("school")+cnt("clinic"))*1.5 - cl(S.pollution*.50,0,50);
  S.happiness = cl(S.happiness + (heq-S.happiness)*Math.min(1, dy*.3), 5, 100);

  for(let i=S.building.length-1;i>=0;i--){
    S.building[i].p -= dy*3;
    if(S.building[i].p <= 0) finishBuild(i);
  }

  S.histAcc += dy;
  if(S.histAcc >= 1){
    S.histAcc -= 1;
    S.history.push({y:Math.floor(S.year), gdp:Math.round(S.gdp), pop:Math.round(S.pop), hab:Math.round(S.habitat)});
    if(S.history.length > 220) S.history.shift();
  }
  S.year += dy;
  if(!S.watch){
    events(); reviewCheck(); ending(dy);

    if(Math.floor(S.year) > S.lastReport && Math.floor(S.year) % 5 === 0){
      S.lastReport = Math.floor(S.year);
      annualReport();
    }
  }
  paintHUD();
}

function finishBuild(i){
  const b = S.building[i], d = fd(b.type);
  S.building.splice(i,1);
  const adv = b.adv ? 1 : 0;
  S.facilities.push({type:b.type, gx:b.gx, gy:b.gy, year:Math.floor(S.year), adv, sug:b.sug || null});
  const df = distF(b.gx, b.gy);
  if(d.gdpInstant) S.gdp += d.gdpInstant * econK(df);
  if(d.boost) S.boosts.push({r:d.boostY, rate:d.boost*econK(df)*(adv ? SUG_ADV : 1)});
  if(!S.decisions.some(x=>x.type===b.type)) S.decisions.push({type:b.type});
  if(adv && b.sug){
    (S.adopted = S.adopted || {})[b.sug] = {year: Math.floor(S.year), type: b.type};
    pushMsg({kind:"good", from:tr("市政厅","City Hall"), title:tr("部门扶持落地","Department Support Delivered"),
      body:tr(`「${fName(d)}」在部门共同出资下建成：正向效果 +${Math.round((SUG_ADV-1)*100)}%。`,
              `"${fName(d)}" is complete with the department's co-funding: positive effects +${Math.round((SUG_ADV-1)*100)}%.`),
      detail:tr(`采纳建议省下了 ${Math.round(SUG_DISCOUNT*100)}% 造价、${Math.round((1-SUG_TIME)*100)}% 工期；扶持会一直跟着这栋楼——收益、净水或护林等正向数值 +${Math.round((SUG_ADV-1)*100)}%，地块面板里带「部门扶持」标记。伤龙、污染这类负面效果不会因为扶持而改变。`,
                `Accepting the proposal saved ${Math.round(SUG_DISCOUNT*100)}% of the cost and ${Math.round((1-SUG_TIME)*100)}% of the build time; the support stays with this building for good — positive income, water cleanup and grove restoration are +${Math.round((SUG_ADV-1)*100)}%, and its plot panel carries a “Dept. support” badge. Negative effects such as harm to Long Dragons or pollution are not changed by the support.`),
      kv:[[tr("设施","Facility"), fName(d)], [tr("扶持","Support"), tr(`正向效果 +${Math.round((SUG_ADV-1)*100)}%`, `+${Math.round((SUG_ADV-1)*100)}% positive`)]]});
  }
  rebuildCity();
  paintHUD(true);
  SFX.play("done");
  toast(tr("建成 · ","Completed · ") + fName(d) + (adv ? tr("（部门扶持）"," (dept. backed)") : ""), `${String.fromCharCode(65+b.gx)}${b.gy+1} ${tr("地块","plot")}`, "good");
}

/* ---- 事件 ---- */
function events(){
  if(S.year < DATA.startYear+2) return;
  if(S.msgYear === 0) S.msgYear = Math.floor(S.year) + 3 + Math.floor(Math.random()*3);
  if(Math.floor(S.year) >= S.msgYear && Object.keys(S.suggested).length < DATA.suggestions.length){
    S.msgYear = Math.floor(S.year) + 5 + Math.floor(Math.random()*3);
    suggestion();
  }
  if(!S.news.boom && S.gdp > 260){
    S.news.boom = 1;
    pushMsg({kind:"good", from:tr("发展简报","Development Brief"), title:tr("城市捷报","City Milestone"),
      body:tr("GDP 增速创下新高，城市面貌日新月异。","GDP growth hits a new high, and the city changes with every passing day."),
      detail:tr("GDP 越过 260 亿，城市升入二线梯队。接下来的五年评级看的是综合分：经济指数、生态指数、以及两者是否平衡各占一份——冲经济的同时，别忘了林子那边还挂着账。",
                "GDP has crossed 260 ×100M and the city moves up to Tier 2. From here the five-year review looks at the overall score: economic index, ecological index, and whether the two are balanced — as you push the economy, remember the grove keeps its own ledger."),
      kv:[[tr("GDP","GDP"), Math.round(S.gdp)+tr(" 亿"," ×100M")], [tr("当前等级","Current tier"), tr("二线城市","Tier-2 City")]]});
  }
  if(!S.news.water && S.water < 45){
    S.news.water = 1;
    pushMsg({kind:"bad", from:tr("环保司","Environmental Office"), title:tr("水质警报","Water Quality Alert"),
      body:tr("近岸水质发浑，异味开始被居民投诉。","Near-shore water is turning murky, and residents are complaining about the smell."),
      detail:tr("工业与养殖的排放正在累积。把污染源挪远只能减少对公园的影响，总量并不会消失——污水处理厂才是根治手段。",
                "Discharge from industry and livestock is piling up. Moving polluters farther away only reduces the impact on the park — the total doesn't disappear. The real cure is treatment facilities.")});
  }
  if(!S.news.hab && S.habitat < 55){
    S.news.hab = 1;
    pushMsg({kind:"warn", from:tr("林务官","Forestry Officer"), title:tr("林子顶不住了","The Grove Can't Hold"),
      body:tr("林地一年比一年薄，靠开局那片林已经不够。","Forest land thins out year after year; the grove you started with is no longer enough."),
      detail:tr("城越大、龙越多，林水自己退得越快（年度简报里有「生态压力」）。得持续补种——龙栖林、芦苇荡、饮水湖都是长线的，别指望一次搞定。",
                "The bigger the city and the more Long Dragons, the faster the grove and water recede on their own (see “Ecological pressure” in the annual brief). You must keep replanting — Long Dragon Groves, Reed Marshes and Drinking Lakes are long-term plays; don't expect one fix to last.")});
  }
  if(!S.news.money && S.netY < 0 && S.year > DATA.startYear + 6){
    S.news.money = 1;
    pushMsg({kind:"warn", from:tr("度支司","Treasury Office"), title:tr("收支倒挂","Budget in the Red"),
      body:tr("这一年的维护费已经超过税收，账上在流血。","This year's upkeep already exceeds tax revenue. The books are bleeding."),
      detail:tr("收入只跟 GDP 与龙群走，维护费还会随年份上涨。要么把产业做上去，要么拆掉不赚钱的楼——空着也是在烧钱。",
                "Income only follows GDP and Long Dragons, while upkeep rises with the years. Either grow your industry or demolish unprofitable buildings — leaving them idle still burns money.")});
  }
  if(!S.news.gone && S.pop < 12){
    S.news.gone = 1;
    pushMsg({kind:"bad", from:tr("守林人","Warden"), title:tr("林中消息","News from the Grove"),
      body:tr("林子里已经很久看不到龙的踪影了。","No sign of Long Dragons in the grove for a long time now."),
      detail:tr(`龙群只剩 ${Math.round(S.pop)} 条。再往下走，龙栖林就真的空了——龙群跌破 22 条满 3 年、或林地跌破 25 满 3 年，任期都会提前结束。先停手别再伤林：补种龙栖林、挖饮水湖、清掉污染，把它们请回来。`,
                `Only ${Math.round(S.pop)} Long Dragons are left. Any lower and the grove really will be empty — stay under 22 Long Dragons for 3 full years, or under 25 forest land for 3 full years, and your term ends early. Stop harming the grove first: plant Long Dragon Groves, dig Drinking Lakes, clean up pollution, and invite them back.`),
      kv:[[tr("龙群","Long Dragons"), Math.round(S.pop)+tr(" 条","")], [tr("林地","Forest land"), Math.round(S.habitat)+"%"], [tr("水质","Water quality"), Math.round(S.water)]]});
  }
  if(!S.news.back && S.pop >= 60 && S.habitat >= 70 && S.year > DATA.startYear+12){
    S.news.back = 1;
    pushMsg({kind:"good", from:tr("环保司","Environmental Office"), title:tr("林中喜讯","Good News from the Grove"),
      body:tr("有人拍到龙群重新回到了林子里！","Someone photographed the Long Dragons returning to the grove!"),
      detail:tr("龙群回到 60 条以上、林地回到 70% 以上，它们是真的把这儿当家了。但城市越大、龙越多，林水每年自动退得也越快；想让这群龙一直留下来，护林和水质治理就不能停。",
                "With 60+ Long Dragons and 70%+ forest land, they truly treat this place as home again. But the bigger the city and the more Long Dragons, the faster the grove and water recede on their own each year; keep up conservation and water treatment if you want them to stay."),
      kv:[[tr("龙群","Long Dragons"), Math.round(S.pop)+tr(" 条","")], [tr("林地","Forest land"), Math.round(S.habitat)+"%"], [tr("水质","Water quality"), Math.round(S.water)]]});
  }
  /* GDP 停滞简报：三线滞留满 3 年进简报预警（对应左下角“三线滞留”），满 6 年升级为警告，回到二线后清零；曾报警又回二线的报一声“重返二线” */
  const streakY = S.lowStreak || 0;
  if(S.gdp >= BAL.tier2){
    if(S.news.gdpWarn && S.news.gdpStall){
      S.news.gdpStall = 0;
      pushMsg({kind:"good", from:tr("发展简报","Development Brief"), title:tr("重返二线","Back to Tier 2"),
        body:tr(`GDP 回到 ${Math.round(S.gdp)}，城市重返二线城市，三线滞留倒计时清零。`,
                `GDP is back at ${Math.round(S.gdp)} — the city returns to Tier 2 and the Tier-3 countdown resets.`),
        detail:tr(`三线滞留的年限已经清零。二线门槛是 GDP ≥ ${BAL.tier2} 亿、一线要 ≥ ${BAL.tier1} 亿；但别为了冲线把工坊全堆在林子边上——掉回三线时，倒计时会重新从零走满 ${BAL.stallY} 年。`,
                  `The years stuck in Tier 3 are wiped clean. Tier 2 needs GDP ≥ ${BAL.tier2} ×100M and Tier 1 needs ≥ ${BAL.tier1} ×100M; but don't stack workshops beside the grove just to cross the line — if you slip back to Tier 3, the ${BAL.stallY}-year countdown starts over from zero.`),
        kv:[[tr("GDP","GDP"), Math.round(S.gdp)+tr(" 亿"," ×100M")], [tr("二线门槛","Tier-2 threshold"), BAL.tier2+tr(" 亿"," ×100M")], [tr("一线门槛","Tier-1 threshold"), BAL.tier1+tr(" 亿"," ×100M")]]});
    }
    S.news.gdpWarn = 0; S.news.gdpStall = 0;
  } else if(streakY >= 3 && (S.news.gdpWarn||0) < 1){
    S.news.gdpWarn = 1; S.news.gdpStall = 1;
    pushMsg({kind:"warn", from:tr("上级通报","Notice from Above"), title:tr("GDP 停滞 · 三线滞留 3 年","GDP Stalled · 3 Years in Tier 3"),
      body:tr(`城市连续 ${Math.floor(streakY)} 年停在三线城市，GDP 只有 ${Math.round(S.gdp)}，距二线门槛 ${BAL.tier2} 还差 ${Math.max(0, Math.ceil(BAL.tier2 - S.gdp))}。`,
              `The city has stayed in Tier 3 for ${Math.floor(streakY)} straight years, with GDP at only ${Math.round(S.gdp)} — ${Math.max(0, Math.ceil(BAL.tier2 - S.gdp))} short of the Tier-2 threshold of ${BAL.tier2}.`),
      detail:tr(`城市等级只看 GDP：二线 ≥ ${BAL.tier2} 亿、一线 ≥ ${BAL.tier1} 亿。连续 ${BAL.stallY} 年停在三线且 GDP 不足 ${BAL.stallGdp} 亿，上级会直接调整领导班子——多建集市、工坊、塔楼这类产业把增速做上去。`,
                `City tier depends only on GDP: Tier 2 ≥ ${BAL.tier2} ×100M, Tier 1 ≥ ${BAL.tier1} ×100M. Stay in Tier 3 for ${BAL.stallY} straight years with GDP under ${BAL.stallGdp} ×100M, and your superiors will replace the leadership outright — build more markets, workshops and towers to push growth up.`)});
  } else if(streakY >= 6 && (S.news.gdpWarn||0) < 2){
    S.news.gdpWarn = 2; S.news.gdpStall = 1;
    const left = Math.max(0, BAL.stallY - Math.floor(streakY));
    pushMsg({kind:"bad", from:tr("上级通报","Notice from Above"), title:tr("三线停滞警告","Tier-3 Stagnation Warning"),
      body:tr(`城市连续 ${Math.floor(streakY)} 年停在三线城市，GDP 仍只有 ${Math.round(S.gdp)}，距调离线只剩 ${left} 年。`,
              `The city has been stuck in Tier 3 for ${Math.floor(streakY)} straight years, with GDP still at only ${Math.round(S.gdp)} — ${left} years left before removal.`),
      detail:tr(`连续 ${BAL.stallY} 年停在三线且 GDP 不足 ${BAL.stallGdp} 亿，上级会直接调整领导班子。多建集市、工坊、塔楼这类产业把增速做上去——但工坊会伤龙，选址与拆楼的账也得算清。`,
                `Stay in Tier 3 for ${BAL.stallY} straight years with GDP under ${BAL.stallGdp} ×100M, and your superiors will replace the leadership outright. Build markets, workshops and towers to push growth up — but workshops harm Long Dragons, so mind the siting and demolition costs too.`)});
  }
  pressureEvent();
}

/* =========================================================
   压力事件：城越大、楼越多，出事越频繁
   —— 不管它，光靠开局那几片林子是撑不到 2026 的
   ========================================================= */
const PRESS_EV = [
  {id:"drought", kind:"bad",  from:"水部",   title:"大旱",
   body:"整个夏天没下一滴雨，水面缩了一圈。",
   detail:"自然补水少了，水质和水量一起往下掉。湖、渠、湿地这类「蓄水」手段才是缓冲。",
   en:{from:"Water Bureau", title:"Drought", body:"Not a drop of rain all summer, and the waterline has shrunk a ring.",
       detail:"Less natural replenishment means water quality and volume fall together. Storage measures like lakes, aqueducts and marshes are your buffer."},
   fx:()=>{ S.water = cl(S.water-5.5,0,100); }},
  {id:"pest",    kind:"bad",  from:"林务官", title:"虫害",
   body:"林子里染了虫，叶子一片片往下落。",
   detail:"虫害直接啃林地。这时候补种（龙栖林/芦苇荡）比什么都管用。",
   en:{from:"Forestry Officer", title:"Caterpillar Infestation", body:"Caterpillars have infested the grove; leaves are dropping one by one.",
       detail:"Caterpillars gnaw straight at forest land. Replanting (Long Dragon Grove / Reed Marsh) helps more than anything at this point."},
   fx:()=>{ S.habitat = cl(S.habitat-4.5,0,100); }},
  {id:"strike",  kind:"warn", from:"市政厅", title:"工潮",
   body:"工匠们要求涨工钱，街上停了三天。",
   detail:"掏钱平事，市民满意了，预算少了。这就是「只顾收钱」的账单。",
   en:{from:"City Hall", title:"Labor Strike", body:"Artisans demand higher pay; the streets have stopped for three days.",
       detail:"Pay them off and citizens are satisfied, but the budget shrinks. That's the bill for caring only about revenue."},
   fx:()=>{ S.budget -= 30 + S.facilities.length*4; S.happiness = cl(S.happiness+4,5,100); }},
  {id:"smog",    kind:"bad",  from:"环保司", title:"逆温",
   body:"烟气压在城市上空，三天散不掉。",
   detail:"污染在这几年会额外累积。工业扎堆的地方，这种事只会越来越常。",
   en:{from:"Environmental Office", title:"Temperature Inversion", body:"Smoke presses down over the city and won't clear for three days.",
       detail:"Pollution piles up extra during these years. Where industry clusters, this only gets more common."},
   fx:()=>{ S.pollution = cl(S.pollution+7,0,100); }},
  {id:"bloom",   kind:"good", from:"守林人", title:"好年景",
   body:"雨水调匀，林子一口气长起来了。",
   detail:"难得白送的一点生态。别指望每年都有。",
   en:{from:"Warden", title:"A Good Year", body:"Rainfall has been kind, and the grove grew back in one breath.",
       detail:"A rare free gift of ecology. Don't count on it every year."},
   fx:()=>{ S.habitat = cl(S.habitat+3.5,0,100); }}
];
function pressureEvent(){
  if(S.year < DATA.startYear + 4) return;
  if(Math.floor(S.year) - S.lastPress < 2) return;
  const p = .10 + Math.min(.14, S.facilities.length*.010);
  if(Math.random() > p) return;
  S.lastPress = Math.floor(S.year);
  const e = PRESS_EV[Math.floor(Math.random()*PRESS_EV.length)];
  const L = (LANG === "en" && e.en) ? e.en : e;
  e.fx();
  pushMsg({kind:e.kind, from:L.from, title:L.title, body:L.body, detail:L.detail});
}
function suggestion(){
  const pool = DATA.suggestions.filter(s=>{
    if(s.minYear > S.year || (s.minGDP && S.gdp < s.minGDP)) return false;
    if(S.suggested[s.id] && !S.msgs.some(m=>m.sug===s.id)) delete S.suggested[s.id];
    if(S.suggested[s.id] || builtOne(s.facility)) return false;
    if(s.trigger && !s.trigger()) return false;
    return reqOk(fd(s.facility));
  });
  if(!pool.length) return;
  const pick = pool[Math.floor(Math.random()*pool.length)];
  S.suggested[pick.id] = 1;
  const d = fd(pick.facility);
  const deal = sugDeal(d);
  const savedCost = d.cost - deal.cost;
  const fromName = sugFrom(pick);
  pushMsg({
    kind: d.eco === "severe" ? "bad" : d.eco === "restore" ? "good" : "",
    from: LANG === "en" ? fromName + " · Official Notice" : pick.from + " · 部门公文",
    title: LANG === "en" ? fromName + " proposes: " + fName(d) : pick.from.replace(/(局|会|协会|办)$/,"") + "建议：" + fName(d),
    body: sugText(pick),
    detail: LANG === "en"
      ? `${fDesc(d)}<br><b>Accept with “Pick a plot”</b>: the department chips in — cost drops from ¥${d.cost} to <b>¥${deal.cost} ×100M</b> (saves ¥${savedCost}), build time shrinks from ${d.years} to <b>${deal.years} yr</b>, and once finished the facility gets <b>department support: +${Math.round((SUG_ADV-1)*100)}% to its positive effects</b> (income, water cleanup, grove restoration). Build it on your own and you pay full price with no support.`
      : `${fDesc(d)}<br><b>点「选址建造」采纳</b>：部门共同出资——造价从 ¥${d.cost} 亿降到 <b>¥${deal.cost} 亿</b>（省 ¥${savedCost} 亿），工期从 ${d.years} 年缩到 <b>${deal.years} 年</b>，建成后享受<b>部门扶持：正向效果 +${Math.round((SUG_ADV-1)*100)}%</b>（收益、净水、护林都加强）。自己直接建要付全价，也没有扶持。`,
    kv: [
      [tr("造价","Cost"), `¥${d.cost} → <b style="color:var(--gold)">¥${deal.cost}</b>${tr(" 亿","×100M")}`],
      [tr("工期","Build time"), `${d.years} → <b style="color:var(--c2)">${deal.years}</b>${tr(" 年"," yr")}`],
      [tr("部门扶持","Dept. support"), tr(`正向效果 +${Math.round((SUG_ADV-1)*100)}%`, `+${Math.round((SUG_ADV-1)*100)}% positive effects`)],
      [tr("维护","Upkeep"), `¥${d.up}${tr("/年","/yr")}`]
    ],
    fac: pick.facility,
    sug: pick.id
  });
}

/* ---- 评级 ---- */
function score(){
  const g = lerp(S.gdp, [[150,40],[250,60],[400,80],[600,100]]);
  const ecoRaw = cl(S.habitat*.5 + S.water*.25 + (S.pop/120*100)*.25, 0, 100);
  let e = lerp(ecoRaw, [[20,20],[40,40],[60,60],[80,80],[100,100]]);
  if(cnt("watch")) e = Math.min(100, e+4);
  if(cnt("nest")) e = Math.min(100, e+8);
  if(cnt("reserve")) e = Math.min(100, e+4);
  const bal = (g>=70&&e>=70)?100 : (g>=50&&e>=50)?80
            : ((g>=70&&e<45)||(e>=70&&g<45))?25 : ((g>=85&&e<30)||(e>=85&&g<25))?10 : 40;
  return {gdp:g, eco:e, balance:bal, total:g*.4 + e*.4 + bal*.2};
}
function titleFor(lv){
  const g = S.gdp, h = S.habitat, p = S.pop, T2 = (zhN,enN,zhD,enD)=>({name:tr(zhN,enN),desc:tr(zhD,enD)});
  if(lv === 1){
    if(h>=80 && p>=90 && g>=400) return T2("龙城","Dragon City","城与龙双双繁荣，龙群安居。","City and Long Dragons thrive together; the flock lives in peace.");
    if(p>=80 && g>=350) return T2("聚龙湾","Long Dragon Bay","龙群兴旺，经济发达。","Long Dragons flourish and the economy booms.");
    if(g>=600) return T2("经济强市","Economic Powerhouse","实力雄厚，林子维持在可接受水平。","Formidable strength; the grove is kept at an acceptable level.");
    return T2("繁荣之城","City of Prosperity","经济与生态都达到较高水准。","Both economy and ecology reach a high standard.");
  }
  if(lv === 2){
    if(h < 35) return T2("透支之城","Overdrawn City","钱是赚到了，林子快撑不住。","The money came in, but the grove is about to give out.");
    if(cnt("dye") || cnt("forge")) return T2("工坊之城","City of Workshops","炉火通明，钱来得快，林子退得快。","Furnaces blaze; money comes fast and the grove recedes fast.");
    if(cnt("quarry")) return T2("采石之城","City of Quarries","依托港口，需警惕航道惊扰龙群。","Built on the port — beware shipping lanes disturbing the Long Dragons.");
    if(p < 40) return T2("龙影渐稀","Fading Long Dragons","龙群正在减少。","The Long Dragons are dwindling.");
    return T2("稳健发展城","Steady Progress City","经济与生态保持基本平衡。","Economy and ecology remain roughly balanced.");
  }
  if(h < 25 && p < 25) return T2("空林之城","City of Empty Groves","林子生态几近崩溃，龙群已离去。","The grove's ecology is nearly collapsed and the Long Dragons are gone.");
  if(g >= 300 && h < 35) return T2("生态警示城","Ecological Warning City","经济先行、生态告急。","Economy first — and ecology in emergency.");
  if(g < 150) return T2("发展困境城","City in Stagnation","经济长期滞后，面临考核压力。","The economy lags for years, and the review pressure builds.");
  return T2("基础建设城","Foundation City","发展初期，还需加快建设。","Early days — keep building.");
}
function reviewCheck(){
  const y = Math.floor(S.year);
  if(S.reviewIdx < DATA.reviewYears.length && y >= DATA.reviewYears[S.reviewIdx]){
    S.reviewIdx++;
    doReview();
  }
}
function doReview(){
  const sc = score();
  const lv = (sc.total>=80 && S.gdp>=400 && S.habitat>=60) ? 1
           : ((sc.total>=60 && S.habitat>=30) || (S.gdp>=200 && S.habitat>=40)) ? 2 : 3;
  const prev = S.level;
  S.level = lv;
  S.title = titleFor(lv);
  if(sc.total > S.best) S.best = sc.total;
  S.history.push({y:Math.floor(S.year), gdp:Math.round(S.gdp), pop:Math.round(S.pop), hab:Math.round(S.habitat), sc:Math.round(sc.total), lv});
  S.lowYears = sc.total < 50 ? S.lowYears+1 : 0;
  /* 考评不及格要掏钱整改：及格线 60，差多少罚多少 */
  let fine = 0;
  if(sc.total < 60){ fine = Math.round((60-sc.total)*9); S.budget -= fine; }
  SFX.play(fine ? "warn" : "review");
  paintHUD(true);
  pushMsg({
    kind: fine ? "bad" : "rep",
    from: tr("五年评级","Five-Year Review"),
    title: tr(`综合评分 ${Math.round(sc.total)} · ${S.title.name}`, `Overall score ${Math.round(sc.total)} · ${S.title.name}`),
    body: tr(`${lv<prev?"等级下降":lv>prev?"等级提升":"等级持平"} · 经济 ${Math.round(sc.gdp)} / 生态 ${Math.round(sc.eco)} / 平衡 ${Math.round(sc.balance)}`,
             `${lv<prev?"Tier down":lv>prev?"Tier up":"Tier unchanged"} · Economy ${Math.round(sc.gdp)} / Ecology ${Math.round(sc.eco)} / Balance ${Math.round(sc.balance)}`)
        + (fine ? tr(` · 整改拨款 ¥${fine} 亿`, ` · Rectification levy ¥${fine} ×100M`) : "")
        + (S.lowYears === 1 ? tr(" · 已经不及格一次（低于 50 分），下次仍不及格将被调离。", " · One failing rating so far (below 50). Fail again next time and you'll be removed.") : ""),
    detail:(S.lowYears===1 ? tr("考核警告：下一次评级再低于 50 分，任期提前结束。<br>", "Review warning: another rating below 50 ends your term early.<br>") : "") + S.title.desc,
    kv:[[tr("GDP 指数","GDP Index"), Math.round(S.gdp)], [tr("龙群","Long Dragons"), Math.round(S.pop)+tr(" 条","")],
        [tr("栖息地","Habitat"), Math.round(S.habitat)+"%"], [tr("水质","Water quality"), Math.round(S.water)]]
  });
}
function annualReport(){
  const lv = cityLv();
  const streakY = Math.floor(S.lowStreak || 0);
  const stalled = lv === 3 && streakY > 0;
  const stallTxt = stalled ? `${Math.min(BAL.stallY, streakY)}/${BAL.stallY}` : "";
  pushMsg({
    kind: stalled ? "warn" : "",
    from: tr("年度简报","Annual Brief"),
    title: tr(`第 ${Math.floor(S.year)} 年 · 城与龙的变化`, `Year ${Math.floor(S.year)} · The City and the Long Dragons`),
    body: tr(`GDP ${Math.round(S.gdp)} · 龙群 ${Math.round(S.pop)} 条 · 栖息地 ${Math.round(S.habitat)}%`,
             `GDP ${Math.round(S.gdp)} · Long Dragons ${Math.round(S.pop)} · Habitat ${Math.round(S.habitat)}%`)
        + (stalled ? tr(` · <b style="color:var(--warn)">三线滞留 ${stallTxt} 年</b>`, ` · <b style="color:var(--warn)">Stuck in Tier 3 ${stallTxt} yrs</b>`) : ""),
    kv:[[tr("GDP 增速","GDP growth"), S.gRate.toFixed(1)+"%"],
        ...(stalled ? [[tr("三线滞留","Stuck in Tier 3"), `${stallTxt}${tr(" 年"," yrs")}${S.gdp < BAL.stallGdp ? tr("（GDP 低于调离线 "+BAL.stallGdp+"）"," (GDP below removal line "+BAL.stallGdp+")") : ""}`]] : []),
        [tr("财政预算","Budget"), "¥"+Math.round(S.budget)+tr(" 亿"," ×100M")],
        [tr("年收入","Annual income"), "¥"+Math.round(S.incomeY||0)+tr(" 亿"," ×100M")], [tr("年维护","Annual upkeep"), "¥"+Math.round(S.upkeepY||0)+tr(" 亿"," ×100M")],
        [tr("年收支","Net balance"), (S.netY>=0?"+":"")+Math.round(S.netY||0)+tr(" 亿"," ×100M")],
        [tr("龙群","Long Dragons"), Math.round(S.pop)+tr(" 条","")], [tr("栖息地","Habitat"), Math.round(S.habitat)+"%"],
        [tr("水质","Water quality"), Math.round(S.water)], [tr("生态压力","Ecological pressure"), "−"+(S.press||0).toFixed(2)+tr("/年","/yr")],
        [tr("在建工地","Sites under construction"), S.building.length+tr(" 处","")]]
  });
}
/* 四条死路：进入即开始倒计时，回到安全区清零 */
const DANGER = {
  debt:  {lim:3, kind:"bad", warnAt:2.4,
          zh:{title:"财政接管", head:"财政告急",
              body:"预算已经见底。赤字再撑 3 年，上面会直接派人接管。",
              text:"钱袋比林子先空。市府被接管，你的任期到此为止。"},
          en:{title:"Fiscal Takeover", head:"Budget Emergency",
              body:"The budget has bottomed out. Three more years of deficit and the higher-ups will send someone to take over.",
              text:"The purse emptied before the grove did. The city government is taken over, and your term ends here."}},
  water: {lim:3, kind:"bad",
          zh:{title:"死水之城", head:"水质告急",
              body:"水质跌破 25，河里的水已经不能喝了。3 年内救不回来，龙会先走，城也会跟着烂。",
              text:"河水黑成了墨，鱼没了，最后一条龙也没再来过。这座城，是靠水活着的。"},
          en:{title:"City of Dead Water", head:"Water Emergency",
              body:"Water quality has dropped below 25; the river is no longer drinkable. If it isn't saved within 3 years, the Long Dragons leave first and the city rots after.",
              text:"The river turned black as ink, the fish vanished, and the last Long Dragon never came back. This city lived by its water."}},
  hab:   {lim:3, kind:"bad",
          zh:{title:"荒山", head:"林子告急",
              body:"林地跌破 25，龙栖林只剩光秃的地皮。3 年内不补回来，这片林就再也留不住龙。",
              text:"最后一棵树倒下的时候没有人听见。龙没有回来过。"},
          en:{title:"Barren Hills", head:"Grove Emergency",
              body:"Forest land has dropped below 25; the Long Dragon Grove is bare ground. If it isn't restored within 3 years, this grove will never hold Long Dragons again.",
              text:"No one heard the last tree fall. The Long Dragons never came back."}},
  unrest:{lim:3, kind:"warn",
          zh:{title:"民变", head:"民怨沸腾",
              body:"城里人快过不下去了。3 年内不改善，街上会比林子更先出事。",
              text:"民怨压得太久，一夜间全城停工。管理团队被撤换，任期提前结束。"},
          en:{title:"Civil Unrest", head:"Public Anger Boils Over",
              body:"Townsfolk can barely get by. If things don't improve within 3 years, the streets will break before the grove does.",
              text:"Resentment built up too long, and the whole city walked out overnight. The management team is replaced and your term ends early."}}
};
const dangL = g => (LANG === "en" ? g.en : g.zh);
function ending(dy){
  if(S.over) return;
  S.dc = S.dc || {};
  /* 每条死路都是一个倒计时：进危险区开始走，回到安全区就清零 */
  const chk = (k, bad) => {
    const g = DANGER[k], L = dangL(g);
    if(!bad){ S.dc[k] = 0; S.dc["w_"+k] = 0; return false; }
    S.dc[k] = (S.dc[k]||0) + dy;
    if(!S.dc["w_"+k] && g.lim - S.dc[k] <= (g.warnAt || 1.6)){
      S.dc["w_"+k] = 1;
      pushMsg({kind:g.kind, from:tr("问责","Accountability Office"), title:L.head, body:L.body,
        detail:tr(`「${L.head}」已触发倒计时：${L.body} 只要把指标拉回安全线，倒计时立刻清零；拖满 ${g.lim} 年，任期提前结束。`,
                  `The "${L.head}" countdown has started: ${L.body} Bring the metric back above the safe line and the countdown resets at once; let it run ${g.lim} full years and your term ends early.`),
        kv:[[tr("倒计时","Countdown"), Math.max(.5, g.lim - S.dc[k]).toFixed(1)+tr(" 年"," yr")], [tr("危险线","Danger line"), k==="debt"?tr("财政预算 < 0","Budget < 0"):k==="water"?tr("水质 < 25","Water quality < 25"):k==="hab"?tr("林地 < 25","Forest land < 25"):tr("幸福度 < 30","Happiness < 30")]]});
    }
    return S.dc[k] >= g.lim;
  };
  if(chk("debt",   S.budget < 0))        return end([DANGER.debt.zh.title,   DANGER.debt.en.title],   [DANGER.debt.zh.text,   DANGER.debt.en.text],   "bad");
  if(chk("water",  S.water < 25))        return end([DANGER.water.zh.title,  DANGER.water.en.title],  [DANGER.water.zh.text,  DANGER.water.en.text],  "bad");
  if(chk("hab",    S.habitat < 25))      return end([DANGER.hab.zh.title,    DANGER.hab.en.title],    [DANGER.hab.zh.text,    DANGER.hab.en.text],    "bad");
  if(chk("unrest", S.happiness < 30))    return end([DANGER.unrest.zh.title, DANGER.unrest.en.title], [DANGER.unrest.zh.text, DANGER.unrest.en.text], "bad");

  /* GDP 压力：连续 stallY 年停留在三线城市（GDP < tier2）且 GDP 还没到 stallGdp → 直接调离 */
  if(S.gdp >= BAL.tier2) S.lowStreak = 0;
  else S.lowStreak = (S.lowStreak||0) + dy;
  if(S.lowStreak >= BAL.stallY && S.gdp < BAL.stallGdp && !S.fired){
    S.fired = true;
    return end(["调离岗位","Transferred Out"],
      [`城市连续 ${BAL.stallY} 年停在三线，GDP 始终没有起色（${Math.round(S.gdp)}，二线门槛 ${BAL.tier2}）。上级决定调整领导班子。`,
       `The city stayed in Tier 3 for ${BAL.stallY} straight years and GDP never picked up (${Math.round(S.gdp)}, Tier-2 threshold ${BAL.tier2}). Your superiors decided to replace the leadership.`],
      "bad");
  }

  const repairing = (cnt("grove")+cnt("lake")+cnt("nest")+cnt("reserve")+cnt("reed")) > 0;
  S.zeroYears = (S.pop < 22 && !repairing) ? (S.zeroYears||0) + dy : 0;
  if(S.zeroYears >= 3 && !S.ecoOver){ S.ecoOver = true; end(["龙群离去","The Long Dragons Are Gone"],["林子里再也留不住一条龙。它们飞走了，只留下空荡荡的树桩。","Not a single Long Dragon can stay in the grove anymore. They flew away, leaving only empty stumps."],"bad"); return; }
  /* 连续两次评级不及格 → 直接换人 */
  if(S.lowYears >= 2 && !S.fired){ S.fired = true; end(["调离岗位","Transferred Out"],["连着两次评级不及格，上级决定换一套班子。你的任期提前结束。","Two failing ratings in a row. Your superiors decided on a new team. Your term ends early."],"bad"); return; }
  if(S.year >= DATA.endYear && !S.over) end(["任期结束","End of Term"],["一百年的选择，已写进这座城的记忆。","A hundred years of choices are now written into this city's memory."], S.level===1?"good":"");
}
let lastEnd = null;
let rollAnim = null;
/* 谢幕字幕滚动：匀速从头滚到尾太快，关键段落（片头 / 战绩 / 折线图）滚到视口中部时停一下 */
function startCreditRoll(roll, over, seq){
  const vh = innerHeight, H = roll.scrollHeight;
  const startY = vh, endY = .54 * vh - H;
  const durTravel = cl((startY - endY) / 78, 22, 75) * 1000;   // 纯滚动时间（ms）
  const speed = (startY - endY) / durTravel;                   // px/ms
  const rr = roll.getBoundingClientRect();
  const stops = [
    [".cr-name", 1600],   // 片头：主演「你」
    [".cr-bars", 3000],   // 本片战绩：三根评分条
    [".cr-chart", 4800]   // 三条线：留够时间看折线
  ];
  /* 每段滑行都从静止缓起、缓停，停在字幕前不再急刹 */
  const easeTravel = "cubic-bezier(.4,0,.22,1)";
  const holds = [];
  for(const [sel, ms] of stops){
    const el = roll.querySelector(sel);
    if(!el) continue;
    const r = el.getBoundingClientRect();
    const topInRoll = r.top - rr.top;
    let y = .44 * vh - (topInRoll + r.height / 2);   // 让该段落中心落在视口 44% 高度
    y = cl(y, endY + 1, startY - 1);
    if(holds.length && y >= holds[holds.length - 1].y - 8) continue;
    holds.push({ y, ms });
  }
  const total = durTravel + holds.reduce((s, h) => s + h.ms, 0);
  const tf = y => "translate(-50%, " + y.toFixed(2) + "px)";
  const kf = [{ offset: 0, transform: tf(startY), easing: easeTravel }];
  let t = 0, y = startY;
  for(const h of holds){
    t += (y - h.y) / speed;
    kf.push({ offset: Math.min(.999, t / total), transform: tf(h.y), easing: "linear" });
    t += h.ms;
    kf.push({ offset: Math.min(.9999, t / total), transform: tf(h.y), easing: easeTravel });
    y = h.y;
  }
  kf.push({ offset: 1, transform: tf(endY) });
  rollAnim = roll.animate(kf, { duration: total, easing: "linear", fill: "forwards" });
  rollAnim.onfinish = () => { if(seq === creditSeq) finishCredits(seq); };
}
/* 终局折线图：经济 / 龙群 / 林地各自按满分折算成 0–100，三条线画在同一张图上，
   一眼能看出哪一年把哪一头逼到了墙角 */
function historyChart(hist, endY){
  const byY = new Map();
  for(const h of hist) if(h && h.y != null) byY.set(h.y, h);
  const pts = [...byY.values()].sort((a,b) => a.y - b.y);
  if(pts.length < 2){
    return `<div class="cr-chart-empty">${tr("任期太短，还没留下足够的曲线。","Term too short to draw a curve.")}</div>`;
  }
  const y0 = DATA.startYear, y1 = Math.max(endY, pts[pts.length - 1].y, y0 + 1);
  const W = 520, H = 186, ML = 30, MR = 10, MT = 10, MB = 22;
  const VW = ML + W + MR, VH = MT + H + MB;
  const px = y => ML + (y - y0) / (y1 - y0) * W;
  const py = v => MT + (1 - cl(v, 0, 100) / 100) * H;
  /* 三条线各自满分：GDP 700 / 龙群 120 条 / 林地 100% */
  const SER = [
    { cls:"gdp", max:700, v:h => h.gdp / 700 * 100 },
    { cls:"pop", max:120, v:h => h.pop / 120 * 100 },
    { cls:"hab", max:100, v:h => h.hab }
  ];
  let g = "";
  for(const v of [0, 25, 50, 75, 100]){
    g += `<line class="grid${v===0?" zero":""}" x1="${ML}" y1="${py(v).toFixed(1)}" x2="${ML+W}" y2="${py(v).toFixed(1)}"/>`
       + `<text x="${ML-6}" y="${(py(v)+3).toFixed(1)}" text-anchor="end">${v}</text>`;
  }
  /* 横轴刻度：每 20 年一格，最后一年挤太近就不标 */
  const span = y1 - y0, step = span > 60 ? 20 : span > 30 ? 10 : 5;
  const ticks = [];
  for(let y = y0; y <= y1 + 1e-6; y += step) ticks.push(Math.round(y));
  if(ticks[ticks.length - 1] !== y1 && y1 - ticks[ticks.length - 1] < step * .55) ticks.pop();
  for(const y of ticks){
    const x = px(y).toFixed(1);
    g += `<line class="tick" x1="${x}" y1="${MT+H}" x2="${x}" y2="${MT+H+4}"/>`
       + `<text x="${x}" y="${MT+H+16}" text-anchor="${y===y0?"start":(y1-y<step*.6?"end":"middle")}">${y}</text>`;
  }
  let lines = "";
  for(const s of SER){
    const seq = pts.map(h => `${px(h.y).toFixed(1)},${py(s.v(h)).toFixed(1)}`);
    const last = pts[pts.length - 1];
    lines += `<polyline class="ln ${s.cls}" points="${seq.join(" ")}"/>`
           + `<circle class="dot ${s.cls}" cx="${px(last.y).toFixed(1)}" cy="${py(s.v(last)).toFixed(1)}" r="2.6"/>`;
  }
  const svg = `<svg class="cr-svg" viewBox="0 0 ${VW} ${VH}" role="img" aria-label="${tr("经济、龙群、林地一百年走势折线图","Line chart of economy, Long Dragons and forest over a century")}">${g}${lines}</svg>`;
  const lastHab = Math.round(S.habitat), lastGdp = Math.round(S.gdp), lastPop = Math.round(S.pop);
  const legend = `
    <div class="cr-legend">
      <span><i class="gdp"></i>${tr("经济","Economy")} <b>${lastGdp}</b><em>/700</em></span>
      <span><i class="pop"></i>${tr("龙群","Long Dragons")} <b>${lastPop}</b><em>/120</em></span>
      <span><i class="hab"></i>${tr("林地","Forest")} <b>${lastHab}%</b></span>
    </div>
    <div class="cr-note">${tr("三条线都按各自满分折算成 0–100，同高即同等“满”；看哪条先塌、哪条在补偿，就知道这一百年平衡找得怎么样。","All three lines are scaled to 0–100 of their own full marks; equal height means equally full. Watch which line breaks first and which one props the others up.")}</div>`;
  return `<div class="cr-chart">${svg}${legend}</div>`;
}
/* 市长成绩单：评级轨迹 + 峰值/谷值 + 总评等级 + 结语 */
function finalGrade(sc, hist, endY){
  /* 总评：看峰值分数、龙群峰值、是否提前结束、终局等级 */
  const reviews = hist.filter(h => h && h.sc != null);
  const peak = reviews.length ? Math.max(...reviews.map(h=>h.sc)) : Math.round(sc.total);
  const popPeak = hist.length ? Math.max(...hist.map(h=>h.pop||0)) : Math.round(S.pop);
  const early = !!(S.fired || S.over && endY < DATA.endYear);
  let g;
  if(peak >= 85 && popPeak >= 80 && !early) g = "S";
  else if(peak >= 72 && popPeak >= 55 && !early) g = "A";
  else if(peak >= 58 && !early) g = "B";
  else g = "C";
  const info = {
    S:{n:tr("龙城传奇","Dragon Legend"), d:tr("经济与龙群双双登顶，这一百年会被人记住。","Economy and Long Dragons both peaked — this century will be remembered.")},
    A:{n:tr("人和龙兴","Prosperous Harmony"), d:tr("城与龙都过得不错，几处遗憾无碍大局。","Both city and dragons fared well; a few regrets never overshadowed it.")},
    B:{n:tr("守成之城","Steady Stewardship"), d:tr("撑住了场面，只是龙群没能真正回来。","You held the line, though the dragons never truly returned.")},
    C:{n:tr("任重道远","A Long Road Ahead"), d:tr("账本合上了，这座城还有得忙。","The books are closed; this city still has work ahead.")}
  }[g];
  return {g, peak, popPeak, early, ...info};
}
/* 历次五年评级折线 */
function gradeChart(reviews, endY){
  const pts = [...new Map(reviews.map(h=>[h.y,h])).values()].sort((a,b)=>a.y-b.y);
  if(pts.length < 2) return "";
  const y0 = DATA.startYear, y1 = Math.max(endY, pts[pts.length-1].y);
  const W=520,H=126,ML=30,MR=10,MT=10,MB=22, VW=ML+W+MR, VH=MT+H+MB;
  const px = y => ML + (y-y0)/(y1-y0)*W;
  const py = v => MT + (1-cl(v,0,100)/100)*H;
  let g="";
  for(const v of [0,50,100]){
    g += `<line class="grid${v===0?" zero":""}" x1="${ML}" y1="${py(v).toFixed(1)}" x2="${ML+W}" y2="${py(v).toFixed(1)}"/>`
       + `<text x="${ML-6}" y="${(py(v)+3).toFixed(1)}" text-anchor="end">${v}</text>`;
  }
  const span=y1-y0, step=span>60?20:span>30?10:5, ticks=[];
  for(let y=y0;y<=y1+1e-6;y+=step) ticks.push(Math.round(y));
  if(ticks[ticks.length-1]!==y1 && y1-ticks[ticks.length-1]<step*.55) ticks.pop();
  for(const y of ticks){
    const x=px(y).toFixed(1);
    g += `<line class="tick" x1="${x}" y1="${MT+H}" x2="${x}" y2="${MT+H+4}"/>`
       + `<text x="${x}" y="${MT+H+16}" text-anchor="${y===y0?"start":(y1-y<step*.6?"end":"middle")}">${y}</text>`;
  }
  const seq=pts.map(h=>`${px(h.y).toFixed(1)},${py(h.sc).toFixed(1)}`);
  let dots="";
  for(const h of pts) dots += `<circle class="dot gdp" cx="${px(h.y).toFixed(1)}" cy="${py(h.sc).toFixed(1)}" r="2.4"/>`;
  return `<div class="cr-chart"><svg class="cr-svg" viewBox="0 0 ${VW} ${VH}" role="img" aria-label="${tr("历次五年评级分数走势","Line chart of five-year review scores")}">${g}<polyline class="ln gdp" points="${seq.join(" ")}"/>${dots}</svg></div>`;
}
/* 终局片尾：滚动字幕 + 剪影。silent=true 只静默重铺（done 屏），不显示也不播动画（观景中切语言用） */
function renderOver(silent){
  if(!lastEnd || !S) return;
  const L = v => Array.isArray(v) ? (LANG === "en" ? v[1] : v[0]) : v;
  const sc = score();
  const title = L(lastEnd.title), text = L(lastEnd.text);
  const endY = Math.floor(S.year);
  const span = Math.max(1, endY - DATA.startYear);
  const hist = S.history || [];
  const facs = S.facilities || [];
  const maxGdp = hist.length ? Math.max(Math.round(S.gdp), ...hist.map(h => h.gdp)) : Math.round(S.gdp);
  const popNow = Math.round(S.pop), pop0 = DATA.init.pop;
  const dPop = popNow - pop0;
  const dTxt = (dPop >= 0 ? "+" : "−") + Math.abs(dPop);
  const ABOUT = [
    ["一座城，一群龙，一百年。", "One city. A flock of Long Dragons. A hundred years."],
    ["龙不会说话。林子够大、水够清，它们就留下；不够，它们连夜就走。", "Long Dragons don't argue. If the grove is big enough and the water clear enough, they stay; if not, they leave overnight."],
    ["城也不会说话。它只是把每一块地、每一根烟囱、每一片新种的林子，都记在账上。", "The city doesn't argue either. It simply keeps the books: every plot, every chimney, every newly planted grove."],
    ["经济是税，是摊贩，是夜里还亮着的窗。", "Economy is taxes, street stalls, windows still lit at night."],
    ["生态是树影，是水色，是龙落下来时翅膀带起的风。", "Ecology is tree shade, the colour of water, the wind a Long Dragon's wings raise as it lands."],
    ["你没法让两头同时舒服。你只能每年选一次：先顾哪头。", "You can't keep both comfortable at once. Every year you get one choice: which one comes first."],
    ["这里没有标准答案，只有代价。", "There are no right answers here. Only costs."],
    ["一百年过去，账本合上。城还在。龙还在——或者不在。", "A hundred years pass and the books close. The city is still here. The Long Dragons are still here — or they aren't."],
    ["这就是你写下的故事。", "This is the story you wrote."]
  ];
  const bar = (label, v) => `<div class="cr-bar"><span>${label}</span><i><u style="width:${cl(v,0,100).toFixed(0)}%"></u></i><b>${Math.round(v)}</b></div>`;
  const credit = (k, v) => `<div class="cr-credit"><span>${k}</span><b>${v}</b></div>`;
  const chartHtml = historyChart(hist, endY);
  const reviews = hist.filter(h => h && h.sc != null);
  const grade = finalGrade(sc, hist, endY);
  const gradeChartHtml = gradeChart(reviews, endY);
  const habMin = hist.length ? Math.min(...hist.map(h=>h.hab!=null?h.hab:100)) : Math.round(S.habitat);
  const popPeak = grade.popPeak;

  const html = `
    <div class="cr-logo"><svg class="banner" viewBox="0 0 103.0466 26.80559" preserveAspectRatio="xMidYMid meet"><use href="#ldLogo"/></svg></div>
    <div class="cr-kicker">${tr("一座城与一群龙","One city and a flock of Long Dragons")} · ${DATA.startYear} — ${endY}</div>
    <div class="cr-role">${tr("主演","Starring")}</div>
    <div class="cr-name">${tr("你","You")}</div>
    <div class="cr-role sm">${tr("市长","Mayor")} · ${DATA.startYear} — ${endY}</div>

    <div class="cr-rule"></div>
    <div class="cr-h">${title}</div>
    <div class="cr-sub">${tr("任期终局","End of Term")} · ${DATA.startYear} — ${endY}</div>
    <p class="cr-p lead">${text}</p>

    <div class="cr-rule"></div>
    <div class="cr-h sm">${tr("关于这座城","About This City")}</div>
    <div style="height:14px"></div>
    ${ABOUT.map((q, i) => `<p class="cr-p${i === 0 || i === ABOUT.length - 1 ? " lead" : ""}">${q[LANG === "en" ? 1 : 0]}</p>`).join("")}

    <div class="cr-rule"></div>
    <div class="cr-h sm">${tr("本片战绩","The Record")}</div>
    <div style="height:10px"></div>
    <div class="cr-score"><b>${Math.round(sc.total)}</b><span>/ 100</span></div>
    <div class="cr-bars">
      ${bar(tr("经济","Economy"), sc.gdp)}
      ${bar(tr("生态","Ecology"), sc.eco)}
      ${bar(tr("平衡","Balance"), sc.balance)}
    </div>
    <div class="cr-list">
      <div class="cr-row"><span>${tr("称号","Title")}</span><b>${S.title ? S.title.name : "—"}</b></div>
      <div class="cr-row"><span>${tr("龙群","Long Dragons")}</span><b>${popNow}${tr(" 条","")} <em>${dTxt} ${tr("较开局","vs start")}</em></b></div>
      <div class="cr-row"><span>${tr("栖息地 / 水质","Habitat / Water")}</span><b>${Math.round(S.habitat)}% / ${Math.round(S.water)}</b></div>
      <div class="cr-row"><span>${tr("巅峰 GDP","Peak GDP")}</span><b>${maxGdp}</b></div>
      <div class="cr-row"><span>${tr("任期","Time in office")}</span><b>${span}${tr(" 年"," yrs")}</b></div>
      <div class="cr-row"><span>${tr("建成建筑","Buildings built")}</span><b>${facs.length}${tr(" 座","")}</b></div>
      <div class="cr-row"><span>${tr("拆除旧楼","Old buildings cleared")}</span><b>${(S.cleared || []).length}${tr(" 栋","")}</b></div>
    </div>

    <div class="cr-rule"></div>
    <div class="cr-h sm">${tr("市长成绩单","Mayor's Report Card")}</div>
    <div style="height:12px"></div>
    <div class="cr-report">
      <div class="cr-grade g-${grade.g}"><span class="gl">${grade.g}</span>
        <div class="gi"><b>${grade.n}</b><p>${grade.d}</p></div></div>
      <div class="cr-peaks">
        <div><em>${tr("最高评级","Best Review")}</em><b>${grade.peak}</b><span>/ 100</span></div>
        <div><em>${tr("龙群峰值","Peak Dragons")}</em><b>${popPeak}</b><span>${tr(" 条","")}</span></div>
        <div><em>${tr("林地最低","Lowest Forest")}</em><b>${habMin}</b><span>%</span></div>
      </div>
      ${gradeChartHtml ? `<div class="cr-hist sm"><div class="cr-lb">${tr("历次评级 · 五年一次","Reviews · Every Five Years")}</div>${gradeChartHtml}</div>` : ""}
    </div>

    <div class="cr-rule"></div>
    <div class="cr-h sm">${tr("一百年，三条线","A Century in Three Lines")}</div>
    <div style="height:10px"></div>
    <div class="cr-hist">${chartHtml}</div>

    <div class="cr-rule"></div>
    <div class="cr-h sm">${tr("演职员表","Credits")}</div>
    <div style="height:14px"></div>
    ${credit(tr("主演","Starring"), tr("你","You"))}
    ${credit(tr("特别出演","Guest Star"), tr("龙群","Long Dragons") + " " + popNow + tr(" 条",""))}
    ${credit(tr("外景","Locations"), tr("龙栖林 · 龙栖湖 · 芦荡 · 旧城","Long Dragon Grove · Long Dragon Lake · Reed Marsh · Old Town"))}
    ${credit(tr("联合主演","Co-Starring"), tr("工部 · 林务官 · 水部 · 环保司 · 商会 · 守林人","Works Bureau · Wardens · Water Bureau · Environment Office · Chamber · Forest Rangers"))}
    ${credit(tr("龙形素材","Long Dragon Design"), "Dragon Studio")}
    ${credit(tr("制作","Production"), tr("单文件 HTML · Three.js · 一个浏览器标签页","A single HTML file · Three.js · One browser tab"))}
    ${credit(tr("鸣谢","Special Thanks"), tr("每一位读完简报才点“下一步”的市长","Every mayor who actually read the briefing before clicking Next"))}
    ${credit(tr("灵感来源","Inspiration"), tr("Richard · 《海草床退化模拟：一座城市的选择》","Richard · Seagrass Decline Simulation: A City's Choice"))}

    <div class="cr-rule"></div>
    <div class="cr-end">
      <div class="cr-endline">— ${tr("完","THE END")} —</div>
      <div class="cr-endtitle">${title}</div>
      <div class="cr-quote">${tr("本片纯属虚构，如有雷同，说明你也连任了一百年。","Any resemblance to real cities is purely coincidental — unless you also served a hundred years.")}</div>
    </div>
    <div style="height:6px"></div>`;

  const over = $("over"), roll = $("overBox");
  clearTimeout(creditTimer);
  const seq = ++creditSeq;
  over.classList.remove("on", "rolling", "done", "reduced", "bad", "good");
  if(rollAnim){ rollAnim.cancel(); rollAnim = null; }
  roll.onanimationend = null;
  roll.style.transform = "";
  over.classList.toggle("bad", lastEnd.kind === "bad");
  over.classList.toggle("good", lastEnd.kind === "good");
  roll.innerHTML = html;
  roll.scrollTop = 0;
  $("ovSkip").textContent = tr("跳过字幕","Skip credits");
  $("crRestart").textContent = tr("重新开始","Start Over");
  $("crStay").textContent = tr("继续看看","Keep Looking");
  $("crShare").textContent = tr("分享战绩","Share Record");
  /* 重新开始：渐变回主页，不再重播开场动画 */
  $("crRestart").onclick = () => { skipNextCoach = true; resetGame(); };  // 谢幕重开：下一次开局不弹引导
  $("crStay").onclick = () => closeCredits();
  $("crShare").onclick = () => openShareModal();
  $("ovSkip").onclick = () => finishCredits(creditSeq);
  bindShareModal();
  creditsLang = LANG;
  if(silent){ over.classList.add("done"); return; }
  const reduce = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  /* 终局不硬切：先让谢幕幕布渐变浮出（强制回流后再加 on 触发过渡），字幕随后从底边缓缓滚上来 */
  void over.offsetWidth;
  over.classList.add("on");
  if(reduce){
    over.classList.add("reduced");
  } else if(roll.animate){
    over.classList.add("rolling");
    void roll.offsetWidth;
    startCreditRoll(roll, over, seq);
  } else {
    const dur = cl((roll.scrollHeight + innerHeight) / 78, 22, 75);
    roll.style.setProperty("--roll-dur", dur.toFixed(1) + "s");
    roll.onanimationend = () => { if(seq === creditSeq) finishCredits(seq); };
    void roll.offsetWidth;
    over.classList.add("rolling");
  }
}
let creditsLang = "";
let creditTimer = 0, creditSeq = 0, homeTimer = 0;
/* 字幕滚完（或点了跳过）：停在“完”这一屏，不再自动切回主页，等玩家选按钮 */
function finishCredits(seq){
  const over = $("over");
  if(seq !== creditSeq || !over.classList.contains("on")) return;
  if(rollAnim){ rollAnim.cancel(); rollAnim = null; }
  over.classList.remove("rolling");
  over.classList.add("done");
  clearTimeout(creditTimer);
}
/* 继续看看：合上谢幕，进入「纯观景」——时间继续流动，数据原样保留，只能转视角/看城市/点海草床 */
function closeCredits(){
  creditSeq++; clearTimeout(creditTimer);
  if(rollAnim){ rollAnim.cancel(); rollAnim = null; }
  const over = $("over");
  over.classList.remove("on", "rolling");
  over.classList.add("done");
  enterWatch();
}
function enterWatch(){
  if(!S || !lastEnd) return;
  S.watch = true;
  S.paused = false;          // 别暂停：让城市继续演化，直到垮台或一直兴盛
  closePanel(); pendingFac = null; pendingSug = null; hideHover();
  syncPlayBtn();
  syncWatchUI();
}
/* 返回谢幕：停回结局屏，城市数据（含观景期间的变化）原样保留 */
function backToCredits(){
  if(!S || !S.watch) return;
  S.watch = false; S.paused = true;
  syncPlayBtn();
  syncWatchUI();
  const over = $("over");
  if(lastEnd){
    if(creditsLang !== LANG) renderOver(true);
    over.classList.add("on");
  }
}
function syncWatchUI(){
  const on = !!(S && S.watch);
  document.body.classList.toggle("watching", on);
  const bar = $("watchBar");
  if(bar) bar.classList.toggle("on", on);
  if(!bar) return;
  $("watchTxt").textContent = tr("观景中 · 时间仍在流动","Viewing · time keeps flowing");
  $("watchBack").textContent = tr("返回谢幕","Back to Credits");
  $("watchHome").textContent = tr("回主页","Home");
}
/* 回主页：主页渐显（不播开场 ident），幕布在背后淡出 */
function fadeHome(){
  const intro = $("intro");
  intro.style.display = "flex";
  const tools = $("introTools"); if(tools) tools.classList.remove("hide");   // 回主页恢复三个按钮
  intro.classList.add("fading");
  void intro.offsetWidth;
  intro.classList.remove("fading");
  clearTimeout(homeTimer);
  homeTimer = setTimeout(() => {
    const over = $("over");
    over.classList.remove("on", "rolling", "done", "bad", "good");
  }, 960);
}
/* ---------- 分享战绩图：确认弹窗 + 预览 + 下载 ---------- */
let shareDataUrl = null;
function bindShareModal(){
  const modal = $("shareModal");
  if(!modal) return;
  $("shareCancel").onclick = closeShareModal;
  $("shareSave").onclick = saveShareCard;
  $("shareLangZh").onclick = () => setShareLang("zh");
  $("shareLangEn").onclick = () => setShareLang("en");
  $("shareToneDark").onclick = () => setShareTone("dark");
  $("shareToneLight").onclick = () => setShareTone("light");
  modal.onclick = e => { if(e.target === modal) closeShareModal(); };
}
/* 分享弹窗里直接切语言/色调：立即重绘预览卡，不打断背后的谢幕屏 */
function setShareLang(lang){
  if(lang !== "zh" && lang !== "en") return;
  if(LANG !== lang){
    LANG = lang;
    applyLangUI(true);
  }
  refreshShareModal();
}
function setShareTone(tone){
  if(tone !== "dark" && tone !== "light") return;
  if(THEME !== tone){
    THEME = tone;
    applyTheme();
  }
  refreshShareModal();
}
function refreshShareModal(){
  if(!S || !lastEnd) return;
  let url = "";
  try{ url = drawShareCard().toDataURL("image/png"); }catch(e){ url = ""; }
  if(url){ shareDataUrl = url; $("shareImg").src = url; }
  $("shareTitle").textContent = tr("分享战绩","Share Record");
  $("shareSub").textContent = tr("保存这张一百年战绩图？","Save this hundred-year record card?");
  $("shareSave").textContent = tr("保存图片","Save Image");
  $("shareCancel").textContent = tr("取消","Cancel");
  $("shareLangZh").textContent = "中文";
  $("shareLangEn").textContent = "EN";
  $("shareToneDark").textContent = tr("深色","Dark");
  $("shareToneLight").textContent = tr("浅色","Light");
  for(const [id, on] of [
    ["shareLangZh", LANG === "zh"], ["shareLangEn", LANG === "en"],
    ["shareToneDark", THEME === "dark"], ["shareToneLight", THEME === "light"]
  ]){
    const b = $(id);
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", on ? "true" : "false");
  }
}
/* 弹窗里切过语言：关闭后把谢幕屏（done 屏或观景中的隐藏幕布）静默换成新语言 */
function syncCreditsAfterShare(){
  if(!S || !lastEnd || !S.over || creditsLang === LANG) return;
  const over = $("over");
  if(S.watch){ renderOver(true); return; }
  if(over && over.classList.contains("done")){
    renderOver(true);
    over.classList.add("on");
  }
}
if(typeof window !== "undefined"){
  window.addEventListener("keydown", e => {
    if(e.key === "Escape"){
      const m = $("shareModal");
      if(m && m.classList.contains("on")) closeShareModal();
    }
  });
}
function openShareModal(){
  if(!S || !lastEnd) return;
  let url = "";
  try{ url = drawShareCard().toDataURL("image/png"); }catch(e){ url = ""; }
  if(!url){ toast(tr("生成失败","Couldn't build the card"), "", "bad"); return; }
  shareDataUrl = url;
  $("shareModal").classList.add("on");
  refreshShareModal();
}
function closeShareModal(){
  const m = $("shareModal");
  if(m) m.classList.remove("on");
  shareDataUrl = null;
  const img = $("shareImg");
  if(img) img.removeAttribute("src");
  syncCreditsAfterShare();
}
function saveShareCard(){
  if(!shareDataUrl) return;
  const d = new Date(), pad = n => String(n).padStart(2, "0");
  const stamp = `${d.getFullYear()}${pad(d.getMonth()+1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`;
  const a = document.createElement("a");
  a.href = shareDataUrl;
  a.download = (LANG === "en" ? "Dragon-City-Record-" : "龙栖城-战绩-") + stamp + ".png";
  document.body.appendChild(a);
  a.click();
  a.remove();
  closeShareModal();
  toast(tr("战绩图已保存","Record image saved"), tr("已下载到本地","Downloaded to your device"), "good");
}
/* ---------- 海草床：点击弹出灵感来源（credit 弹窗） ---------- */
const WEED_CREDIT_URL = "https://r1827-beep.github.io/seagrass-city/";
let wcPrevPaused = null;
/* 射线到每根草叶中段的最近距离够近就算「瞄到」；直接 raycast 细长又晃动的叶片太难点了。
   但海草在岛外水下：只要相机到草的连线先穿过了建筑/旧城/岛体/树石，就说明玩家点的是城里，不能算点海草 */
function weedBedUnder(cx, cy){
  const r = canvas.getBoundingClientRect();
  ndc.x = ((cx - r.left) / r.width) * 2 - 1;
  ndc.y = -((cy - r.top) / r.height) * 2 + 1;
  raycaster.setFromCamera(ndc, camera);
  const o = raycaster.ray.origin, d = raycaster.ray.direction;
  const R2 = 1.9 * 1.9;
  let best = Infinity;
  for(let i = 0; i < SEAWEED_N; i++){
    const k0 = i * V_PER + (WEED_SEG >> 1) * 2;
    /* 取叶片中点（左右两侧顶点平均），比单侧顶点更居中 */
    const bx = (weedBaseX[k0] + weedBaseX[k0+1]) * .5;
    const by = (weedBaseY[k0] + weedBaseY[k0+1]) * .5;
    const bz = (weedBaseZ[k0] + weedBaseZ[k0+1]) * .5;
    const vx = bx - o.x, vy = by - o.y, vz = bz - o.z;
    const t = vx * d.x + vy * d.y + vz * d.z;
    if(t < 0) continue;
    const d2 = vx * vx + vy * vy + vz * vz - t * t;
    if(d2 >= R2) continue;
    const tHit = t - Math.sqrt(R2 - d2);      // 进入这根草可点范围的最近距离
    if(tHit < best) best = tHit;
  }
  if(best === Infinity) return false;
  /* 遮挡：只测到海草之前的这段射线，命中任何实体就不算 */
  const blockers = [];
  if(typeof cityGroup !== "undefined") blockers.push(cityGroup);
  if(typeof parkGroup !== "undefined") blockers.push(parkGroup);
  if(typeof isle !== "undefined") blockers.push(isle);
  if(typeof capMesh !== "undefined") blockers.push(capMesh);
  if(!blockers.length) return true;
  const prevFar = raycaster.far;
  raycaster.far = Math.max(.05, best - .04);
  const hits = raycaster.intersectObjects(blockers, true);
  raycaster.far = prevFar;
  for(const h of hits){
    if(h.object === sea) continue;             // 半透明海面不算遮挡
    if(h.distance < best - .04) return false;
  }
  return true;
}
function renderWeedCredit(){
  const zh = LANG !== "en";
  $("wcTag").textContent = tr("灵感来源", "Credits");
  $("wcTitle").textContent = tr("龙栖城，从哪来？", "Where Dragon City came from");
  $("wcOk").textContent = tr("知道了", "Got it");
  $("wcClose").setAttribute("aria-label", tr("关闭", "Close"));
  $("wcLink").href = WEED_CREDIT_URL;
  $("wcLink").innerHTML = tr("去看原作", "Visit the original work") +
    ' <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M7 17L17 7M9 7h8v8"/></svg>';
  $("wcBody").innerHTML = zh ? `
    <p class="wc-lead">整个龙栖城的灵感，都来自 Richard 的互动作品：</p>
    <div class="wc-work">
      <div class="wc-work-t">《海草床退化模拟：一座城市的选择》</div>
      <div class="wc-work-e">SEAGRASS DECLINE SIMULATION · A CITY'S CHOICE</div>
      <div class="wc-by"><b>by Richard</b></div>
    </div>` : `
    <p class="wc-lead">The whole of Dragon City was inspired by an interactive work by Richard:</p>
    <div class="wc-work">
      <div class="wc-work-t">《海草床退化模拟：一座城市的选择》</div>
      <div class="wc-work-e">SEAGRASS DECLINE SIMULATION · A CITY'S CHOICE</div>
      <div class="wc-by"><b>by Richard</b></div>
    </div>`;
}
function openWeedCredit(){
  if(!S || !S.started) return;
  renderWeedCredit();
  wcPrevPaused = !!S.paused;
  if(!wcPrevPaused){ S.paused = true; syncPlayBtn(); }
  $("weedModal").classList.add("on");
}
function closeWeedCredit(){
  const m = $("weedModal");
  if(!m || !m.classList.contains("on")) return;
  m.classList.remove("on");
  if(wcPrevPaused === false && S && S.started && (!S.over || S.watch)){ S.paused = false; syncPlayBtn(); }
  wcPrevPaused = null;
}
function bindWeedCredit(){
  const m = $("weedModal");
  if(!m) return;
  $("wcClose").onclick = closeWeedCredit;
  $("wcOk").onclick = closeWeedCredit;
  m.onclick = e => { if(e.target === m) closeWeedCredit(); };
}
function cvRR(c, x, y, w, h, r){
  c.beginPath();
  c.moveTo(x+r, y);
  c.lineTo(x+w-r, y); c.quadraticCurveTo(x+w, y, x+w, y+r);
  c.lineTo(x+w, y+h-r); c.quadraticCurveTo(x+w, y+h, x+w-r, y+h);
  c.lineTo(x+r, y+h); c.quadraticCurveTo(x, y+h, x, y+h-r);
  c.lineTo(x, y+r); c.quadraticCurveTo(x, y, x+r, y);
  c.closePath();
}
function drawShareCard(){
  const W = 900, H = 1200, SC = 1.5;
  const cv = document.createElement("canvas");
  cv.width = W*SC; cv.height = H*SC;
  const c = cv.getContext("2d");
  c.scale(SC, SC);
  const FONT = '"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans SC",-apple-system,sans-serif';
  const T = (zh, en) => tr(zh, en);
  const L = v => Array.isArray(v) ? (LANG === "en" ? v[1] : v[0]) : v;
  /* 战绩卡跟随当前主题：浅色主题给纸感浅卡，深色主题保留深夜青金色卡 */
  const P = THEME === "light" ? {
    bg:["#ffffff","#edf6fc","#dcedf7"],
    glowA:"rgba(15,143,198,.18)", glowAm:"rgba(15,143,198,.05)", glowA0:"rgba(15,143,198,0)",
    glowB:"rgba(226,158,46,.16)", glowB0:"rgba(226,158,46,0)",
    frame:"rgba(12,96,128,.24)",
    ink:"#0e2836", sub:"#45677b", mut:"#5b7a8c", accent:"#0a6f95", gold:"#a25e00",
    goldShadow:"rgba(160,100,16,.24)",
    div:["rgba(15,143,198,.6)","rgba(15,143,198,.2)","rgba(15,143,198,.04)"],
    panel:"rgba(255,255,255,.78)", panelBd:"rgba(12,96,128,.2)",
    grid:"rgba(12,96,128,.1)", grid0:"rgba(12,96,128,.32)",
    ser:["#b06a00","#0b7ea6","#0b8a5f"],
    glow:["rgba(176,106,0,.32)","rgba(11,126,166,.32)","rgba(11,138,95,.32)"],
    dotIn:"#ffffff",
    card:"rgba(255,255,255,.84)", cardBd:"rgba(12,96,128,.17)", cardLabel:"#45677b",
    quote:"#1f4a60",
    foot:["rgba(15,143,198,0)","rgba(15,143,198,.5)","rgba(15,143,198,0)"]
  } : {
    bg:["#071925","#0b2d41","#041019"],
    glowA:"rgba(43,226,255,.22)", glowAm:"rgba(43,226,255,.05)", glowA0:"rgba(43,226,255,0)",
    glowB:"rgba(255,217,138,.11)", glowB0:"rgba(255,217,138,0)",
    frame:"rgba(120,220,255,.22)",
    ink:"#eef8fe", sub:"#9fc3d6", mut:"#6f97ad", accent:"#2be0ff", gold:"#ffd98a",
    goldShadow:"rgba(255,217,138,.35)",
    div:["rgba(43,226,255,.45)","rgba(43,226,255,.12)","rgba(43,226,255,.02)"],
    panel:"rgba(4,18,28,.62)", panelBd:"rgba(43,226,255,.22)",
    grid:"rgba(120,220,255,.09)", grid0:"rgba(120,220,255,.28)",
    ser:["#ffd98a","#2be0ff","#39e6a8"],
    glow:["#ffd98a","#2be0ff","#39e6a8"],
    dotIn:"#071824",
    card:"rgba(8,28,40,.66)", cardBd:"rgba(120,220,255,.14)", cardLabel:"#8fb4c8",
    quote:"#cfe8f7",
    foot:["rgba(43,226,255,0)","rgba(43,226,255,.42)","rgba(43,226,255,0)"]
  };
  const txt = (s, x, y, size, weight, col, align) => {
    c.font = `${weight || 600} ${size}px ${FONT}`;
    c.fillStyle = col; c.textAlign = align || "left"; c.textBaseline = "alphabetic";
    c.fillText(String(s), x, y);
  };
  const wOf = (s, size, weight) => {
    c.font = `${weight || 600} ${size}px ${FONT}`;
    return c.measureText(String(s)).width;
  };
  const sc = score();
  const endY = Math.floor(S.year);
  const span = Math.max(1, endY - DATA.startYear);
  const hist = S.history || [], facs = S.facilities || [];
  const popNow = Math.round(S.pop), dPop = popNow - DATA.init.pop;
  const maxGdp = hist.length ? Math.max(Math.round(S.gdp), ...hist.map(h => h.gdp)) : Math.round(S.gdp);
  const titleTxt = L(lastEnd.title);
  const career = S.title ? S.title.name : "—";

  /* 背景：深色=深夜青+金色余温；浅色=雾蓝纸面+暖色微光 */
  let g = c.createLinearGradient(0, 0, W*.35, H);
  g.addColorStop(0, P.bg[0]); g.addColorStop(.5, P.bg[1]); g.addColorStop(1, P.bg[2]);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  let rg = c.createRadialGradient(W*.78, 70, 0, W*.78, 70, 560);
  rg.addColorStop(0, P.glowA); rg.addColorStop(.55, P.glowAm); rg.addColorStop(1, P.glowA0);
  c.fillStyle = rg; c.fillRect(0, 0, W, H);
  rg = c.createRadialGradient(100, H-30, 0, 100, H-30, 500);
  rg.addColorStop(0, P.glowB); rg.addColorStop(1, P.glowB0);
  c.fillStyle = rg; c.fillRect(0, 0, W, H);
  /* 细边框 */
  cvRR(c, 26, 26, W-52, H-52, 18);
  c.strokeStyle = P.frame; c.lineWidth = 1.5; c.stroke();

  /* 页眉 */
  txt(T("龙栖城","DRAGON CITY"), 64, 108, 46, 800, P.ink);
  txt(T("一座城，一群龙，一百年。","One city. A flock of Long Dragons. A hundred years."), 66, 140, 15.5, 500, P.sub);
  txt(`${DATA.startYear} — ${endY}`, W-64, 104, 21, 700, P.accent, "right");
  txt(T(`市长任期 ${span} 年`, `Mayor for ${span} years`), W-64, 132, 13.5, 500, P.mut, "right");
  g = c.createLinearGradient(64, 0, W-64, 0);
  g.addColorStop(0, P.div[0]); g.addColorStop(.5, P.div[1]); g.addColorStop(1, P.div[2]);
  c.fillStyle = g; c.fillRect(64, 168, W-128, 1.2);

  /* 总分 + 称号 */
  const scoreStr = String(Math.round(sc.total));
  c.font = `800 108px ${FONT}`;
  const sw = c.measureText(scoreStr).width;
  c.save();
  c.shadowColor = P.goldShadow; c.shadowBlur = 26;
  txt(scoreStr, 62, 296, 108, 800, P.gold);
  c.restore();
  txt("/ 100", 62 + sw + 14, 294, 24, 600, P.mut);
  txt(T("综合评分","Overall score"), 66, 328, 13.5, 500, P.mut);
  txt(career, W-64, 252, 27, 800, P.ink, "right");
  txt(titleTxt, W-64, 284, 17, 600, P.gold, "right");
  txt(T("一百年的选择，已写进这座城的记忆。","A hundred years of choices, written into the city's memory."), W-64, 312, 12.5, 500, P.sub, "right");

  /* 折线图面板 */
  cvRR(c, 48, 366, 804, 392, 18);
  c.fillStyle = P.panel; c.fill();
  c.strokeStyle = P.panelBd; c.lineWidth = 1; c.stroke();
  txt(T("一百年，三条线","A Century, Three Lines"), 76, 408, 19, 700, P.ink);
  txt(T("各自按满分折算成 0–100","Each scaled to 0–100 of its own full marks"), W-76, 406, 11.5, 500, P.mut, "right");
  const cL = 98, cR = 822, cT = 438, cB = 658;
  for(const v of [0, 25, 50, 75, 100]){
    const y = cB - v/100*(cB - cT);
    c.strokeStyle = v === 0 ? P.grid0 : P.grid;
    c.lineWidth = 1;
    c.beginPath(); c.moveTo(cL, y); c.lineTo(cR, y); c.stroke();
    txt(v, cL-10, y+3.5, 10.5, 500, P.mut, "right");
  }
  const byY = new Map();
  for(const h of hist) if(h && h.y != null) byY.set(h.y, h);
  const pts = [...byY.values()].sort((a,b) => a.y - b.y);
  const y0 = DATA.startYear, y1 = Math.max(endY, pts.length ? pts[pts.length-1].y : endY, y0+1);
  const X = y => cL + (y - y0)/(y1 - y0)*(cR - cL);
  const Y = v => cB - cl(v, 0, 100)/100*(cB - cT);
  const ser = [
    { col:P.ser[0], glow:P.glow[0], label:T("经济","Economy"), now:`${Math.round(S.gdp)} / 700`, val:h => h.gdp/700*100 },
    { col:P.ser[1], glow:P.glow[1], label:T("龙群","Long Dragons"), now:`${popNow} / 120`, val:h => h.pop/120*100 },
    { col:P.ser[2], glow:P.glow[2], label:T("林地","Forest"), now:`${Math.round(S.habitat)}%`, val:h => h.hab }
  ];
  /* 横轴刻度 */
  const spanY = y1 - y0, step = spanY > 60 ? 20 : spanY > 30 ? 10 : 5;
  for(let y = y0; y <= y1 + 1e-6; y += step){
    const x = X(y);
    txt(Math.round(y), x, cB + 22, 10.5, 500, P.mut, y === y0 ? "left" : (y1 - y <= step*.55 && y === y1 ? "right" : "middle"));
  }
  if(pts.length >= 2){
    c.save(); c.lineJoin = "round"; c.lineCap = "round";
    for(const s of ser){
      c.beginPath();
      pts.forEach((h, i) => { const x = X(h.y), y = Y(s.val(h)); i ? c.lineTo(x, y) : c.moveTo(x, y); });
      c.strokeStyle = s.col; c.lineWidth = 3; c.shadowColor = s.glow; c.shadowBlur = 10;
      c.stroke(); c.shadowBlur = 0;
      const last = pts[pts.length-1];
      c.beginPath(); c.arc(X(last.y), Y(s.val(last)), 4.6, 0, Math.PI*2); c.fillStyle = s.col; c.fill();
      c.beginPath(); c.arc(X(last.y), Y(s.val(last)), 2, 0, Math.PI*2); c.fillStyle = P.dotIn; c.fill();
    }
    c.restore();
  } else {
    txt(T("任期太短，还没留下足够的曲线。","Term too short to draw a curve."), (cL+cR)/2, (cT+cB)/2 + 4, 14, 500, P.mut, "center");
  }
  /* 图例 */
  const lgY = 726, lgX = [78, 320, 562];
  ser.forEach((s, i) => {
    const x = lgX[i];
    c.strokeStyle = s.col; c.lineWidth = 2.6; c.lineCap = "round";
    c.beginPath(); c.moveTo(x, lgY-4); c.lineTo(x+18, lgY-4); c.stroke();
    txt(s.label, x+26, lgY, 13, 700, P.ink);
    const lw = wOf(s.label, 13, 700);
    txt(s.now, x+26+lw+8, lgY, 12, 500, P.sub);
  });

  /* 六格数据 */
  const stats = [
    [T("龙群","Long Dragons"), `${popNow}${T(" 条","")}`, `${dPop >= 0 ? "+" : "−"}${Math.abs(dPop)}${T(" 较开局"," vs start")}`],
    [T("栖息地 / 水质","Forest / Water"), `${Math.round(S.habitat)}% / ${Math.round(S.water)}`, ""],
    [T("巅峰 GDP","Peak GDP"), `${maxGdp}`, ""],
    [T("建成建筑","Buildings Built"), `${facs.length}${T(" 座","")}`, ""],
    [T("拆除旧楼","Old Buildings Cleared"), `${(S.cleared || []).length}${T(" 栋","")}`, ""],
    [T("任期","Time in Office"), `${span}${T(" 年"," yrs")}`, `${DATA.startYear}—${endY}`]
  ];
  const tW = (804 - 28)/3, tH = 88, tGap = 14;
  stats.forEach((it, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 48 + col*(tW + tGap), y = 782 + row*(tH + tGap);
    cvRR(c, x, y, tW, tH, 12);
    c.fillStyle = P.card; c.fill();
    c.strokeStyle = P.cardBd; c.lineWidth = 1; c.stroke();
    txt(it[0], x+18, y+29, 12, 500, P.cardLabel);
    txt(it[1], x+18, y+64, 25, 800, P.ink);
    if(it[2]) txt(it[2], x+tW-16, y+29, 11, 500, P.mut, "right");
  });

  /* 页脚 */
  txt(T("一百年，三条线。没有标准答案，只有代价。","A century, three lines. No right answers — only costs."), W/2, 1038, 17, 500, P.quote, "center");
  g = c.createLinearGradient(W/2-60, 0, W/2+60, 0);
  g.addColorStop(0, P.foot[0]); g.addColorStop(.5, P.foot[1]); g.addColorStop(1, P.foot[2]);
  c.fillStyle = g; c.fillRect(W/2-60, 1062, 120, 1);
  txt(T("龙栖城 · Dragon Studio","Dragon City · Dragon Studio"), W/2, 1096, 12, 500, P.mut, "center");
  return cv;
}

function end(title, text, kind){
  SFX.play(kind === "bad" ? "warn" : "end");
  S.over = true; S.paused = true; S.watch = false;
  syncWatchUI();
  if(coachStep >= 0) hideCoach(false);
  lastEnd = {title, text, kind};
  renderOver();
}

/* =========================================================
   主循环
   ========================================================= */
const GAME_SPEED = 4;   // 统一四倍速，不向玩家暴露调速选项
let last = 0;
function loop(ts){
  requestAnimationFrame(loop);
  const dt = Math.min(.06, (ts - last)/1000 || .016);
  last = ts;
  const t = ts/1000;

  if(S && S.started && !S.paused && (!S.over || S.watch)){
    simulate(dt * GAME_SPEED * TS);
    updateGrowth(dt);
  }
  updateCam(dt);
  updateSea(t);
  updateSmoke(dt);
  updateDemolition(dt);
  updateCranes(t);
  updateSplash(dt);
  if(S && S.started){
    syncDragons();
    updateDragons(dt, t);
    syncCats();
    updateCats(dt, t);
  }
  updatePlotParticles(dt, t);
  updateOceanFx(dt, t);
  updateCoachMarker(t);
  if(motesPts){
    const pa = motesPts.geometry.attributes.position;
    for(let i=0;i<pa.count;i++){
      let y = pa.getY(i) + dt*.34;
      if(y > 4.6) y = .5;
      pa.setY(i, y);
      pa.setX(i, pa.getX(i) + Math.sin(t*1.1 + i*2.3)*dt*.10);
      pa.setZ(i, pa.getZ(i) + Math.cos(t*.9 + i*1.7)*dt*.10);
    }
    pa.needsUpdate = true;
  }
  if(landDirty && S){ paintLand(); landDirty = false; }
  updateAtmosphere();
  renderer.render(scene, camera);
}

let lastPol = -1, lastHab = -1;
function updateAtmosphere(){
  if(!S) return;
  const pol = S.pollution/100, hab = S.habitat/100;
  if(Math.abs(pol-lastPol) > .01 || Math.abs(hab-lastHab) > .01){
    lastPol = pol; lastHab = hab;
    landDirty = true;
    /* 天空随污染发灰 */
    skyUni.top.value.setHex(0x0a2b42).lerp(new THREE.Color(0x2a2b26), pol*.72);
    skyUni.mid.value.setHex(0x1b6c88).lerp(new THREE.Color(0x4a4a3c), pol*.65);
    skyUni.bot.value.setHex(0x4896ac).lerp(new THREE.Color(0x8b8168), pol*.55);
    scene.fog.color.setHex(0x123544).lerp(new THREE.Color(0x4a4638), pol*.6);
    scene.fog.density = 0.0032 + pol*0.005;
    hemi.intensity = 0.34 - pol*0.10;
    sun.intensity = 0.92 - pol*0.34;
    /* 海水颜色 */
    const good = S.water/100;
    seaMat.color.setHex(0xffffff).lerp(new THREE.Color(0x9a9a72), (1-good)*.28);
    seaMat.specular.setHex(0x5fb6d0).lerp(new THREE.Color(0x6b6a4a), 1-good);
  }
}
const seaPos = seaGeo.attributes.position;
function updateSea(t){
  const arr = seaPos.array;
  for(let i=0;i<arr.length;i+=3){
    const x = seaBase[i], y = seaBase[i+1];
    arr[i+2] = Math.sin(x*0.055 + t*1.1)*0.42 + Math.sin(y*0.081 - t*0.85)*0.3 + Math.sin((x+y)*0.03 + t*0.4)*0.22;
  }
  seaPos.needsUpdate = true;
  seaGeo.computeVertexNormals();
}

/* =========================================================
   尺寸
   ========================================================= */
function fit(){
  const st = $("stage").getBoundingClientRect();
  const w = Math.max(2, st.width), h = Math.max(2, st.height);
  renderer.setSize(w, h, false);
  camera.aspect = w/h;
  camera.updateProjectionMatrix();
  if(w < 820){ cam.dist = Math.max(cam.dist, 118); }
}
window.addEventListener("resize", fit);
if(window.ResizeObserver) new ResizeObserver(fit).observe($("stage"));

/* =========================================================
   绑定
   ========================================================= */
function toast(title, text, kind){
  const w = $("toast");
  const e = document.createElement("div");
  e.className = "tc " + (kind||"");
  e.innerHTML = `<b>${title}</b>${text?`<s>${text}</s>`:""}`;
  w.appendChild(e);
  setTimeout(()=>e.remove(), 3400);
}
function togglePause(){
  if(!S || !S.started || S.watch) return;   // 观景中时间一直流动，不暂停
  if(S.over && !S.watch) return;            // 停在谢幕屏时也不让空格改暂停状态
  S.paused = !S.paused;
  syncPlayBtn();
}
/* =========================================================
   玩法速查 / 三步引导
   ========================================================= */
/* 跟做式引导：每步必须做出动作才推进（跳过按钮始终保留，避免卡死） */
const COACH = [
  {tip:()=>tr("引导 1 / 3 · 点一下","Guide 1 / 3 · Click"), t:()=>tr(`点<b>发光高亮的那块空地</b>——右侧会列出能建的东西。`,
     `<b>Click the highlighted glowing empty plot</b> — the buildings you can construct will appear on the right.`)},
  {tip:()=>tr("引导 2 / 3 · 建一个","Guide 2 / 3 · Build"), t:()=>tr(`在右侧列表里<b>随便点一个能建的建筑</b>，它就原地开工。工坊砖窑伤龙，离林子越近掉得越快。`,
     `<b>Click any constructible building</b> in the list on the right and work starts. Workshops and kilns harm the Long Dragons — the closer to the grove, the faster they fall.`)},
  {tip:()=>tr("引导 3 / 3 · 记住这片林","Guide 3 / 3 · Remember the grove"), t:()=>tr(`发光的就是<b>龙栖林</b>——龙的家。污染挪远点、多种护林修湖，它们才留得住。每 5 年评级，2026 结算。点「开始玩」自由发挥。`,
     `The glowing area is the <b>Long Dragon Grove</b> — the dragons' home. Keep pollution away, plant groves and dig lakes, and they'll stay. Ratings every 5 years, settlement in 2026. Click “Start Playing” to take over.`)}
];
let coachStep = -1;
let coachCell = null;     // 步骤1高亮的空地 {gx,gy}
let coachFacId = null;    // 步骤2高亮的建筑 id
function coachPickCell(){
  /* 找一块真正能建、离林子中等距离、镜头看得见的空地 */
  let best = null, bestScore = -1e9;
  for(let gy=0;gy<N;gy++) for(let gx=0;gx<N;gx++){
    if(!canBuildAt(gx,gy)) continue;
    const d = Math.hypot(gx-PARK_CX, gy-PARK_CY);
    if(d < 2.2 || d > 6) continue;
    const score = -Math.abs(d-3.6) + hash2(gx,gy,41)*.7;
    if(score > bestScore){ bestScore = score; best = {gx,gy}; }
  }
  return best;
}
function showCoach(i){
  if(!COACH[i]) return hideCoach();
  coachStep = i;
  $("coachTip").textContent = COACH[i].tip();
  $("coachTxt").innerHTML = COACH[i].t();
  $("coachNext").textContent = i === COACH.length-1 ? tr("开始玩","Start Playing") : tr("跟着做 →","Follow the steps →");
  $("coachNext").classList.toggle("wait", i < COACH.length-1);
  $("coach").classList.add("on");
  coachMarker.visible = true;
  if(i === 0){
    coachCell = coachPickCell();
    if(coachCell){
      coachMarker.position.set(wx(coachCell.gx), 0, wz(coachCell.gy));
      coachMarker.scale.setScalar(1);
      cam.tx = wx(coachCell.gx); cam.tz = wz(coachCell.gy);
      cam.dist = 34; cam.pol = .92;
    }
  } else if(i === 1){
    coachMarker.visible = false;   // 步骤2高亮在面板卡片上，不在场景
    coachFacId = null;
    /* 面板是先渲染再推进步骤的，这里重刷一次才能把高亮卡片加上 */
    const p = $("panel");
    if(p && !p.classList.contains("hide")) renderFacList();
  } else if(i === 2){
    coachCell = null;
    coachMarker.position.set(wx(PARK_CX), 0, wz(PARK_CY));
    coachMarker.scale.setScalar(5.2);
    setCam("park");
  }
}
/* 引导步骤推进：只有完成对应动作才调用 */
function coachAdvance(to){
  if(coachStep < 0) return;
  if(to === 1 && coachStep === 0){ showCoach(1); }
  else if(to === 2 && coachStep === 1){ showCoach(2); }
}
function hideCoach(seen){
  coachStep = -1; coachCell = null; coachFacId = null;
  coachMarker.visible = false;
  $("coach").classList.remove("on");
}
function openHelp(){ $("help").classList.add("on"); }
function closeHelp(){ $("help").classList.remove("on"); }

function bind(){
  $("start").onclick = () => startGame();
  $("playBtn").onclick = togglePause;
  $("watchBack").onclick = backToCredits;
  $("watchHome").onclick = () => {
    if(confirm(tr("回主页？这一局会清空。","Back to home? This game will be cleared."))) resetGame();
  };
  $("resetBtn").onclick = () => { if(confirm(tr("重新开始？当前进度会被清空。","Restart? Current progress will be cleared."))) resetGame(); };
  /* UI 点击音：委托顶栏按钮 / 面板 tab / 建筑卡 / 开始按钮（sfxBtn 自身已发声，跳过） */
  document.addEventListener("pointerdown", e => {
    const t = e.target.closest(".tb, #panel .tabs button, .fc, #start, #coachNext, #coachSkip");
    if(t && t.id !== "sfxBtn") SFX.play("ui");
  });
  $("themeBtn").onclick = toggleTheme;
  $("langBtn").onclick = toggleLang;
  $("sfxBtn").onclick = () => SFX.toggle();
  /* 片头/开始界面 共用的三个控制按钮：主题 / 语言 / 音效
     - 片头阶段：切功能后重播片头；开始界面阶段：只切功能，不重播 */
  function introTool(onClick, playsUi){
    return e => {
      e.stopPropagation();
      if(playsUi) SFX.play("ui");
      onClick();
      const op = $("op");
      if(op && !op.classList.contains("done")) window.__replayIntro && window.__replayIntro(true);
    };
  }
  const itTheme = $("itThemeBtn"), itLang = $("itLangBtn"), itSfx = $("itSfxBtn");
  if(itTheme){
    itTheme.addEventListener("pointerdown", e => e.stopPropagation());
    itTheme.addEventListener("click", introTool(toggleTheme, true));
  }
  if(itLang){
    itLang.addEventListener("pointerdown", e => e.stopPropagation());
    itLang.addEventListener("click", introTool(toggleLang, true));
  }
  if(itSfx){
    itSfx.addEventListener("pointerdown", e => e.stopPropagation());
    itSfx.addEventListener("click", introTool(() => SFX.toggle(), false));  // toggle 内部已播 ui
  }
  /* 开始界面左下角：重播片头 */
  const replayBtn = $("replayIntroBtn");
  if(replayBtn){
    replayBtn.addEventListener("pointerdown", e => e.stopPropagation());
    replayBtn.addEventListener("click", e => {
      e.stopPropagation();
      SFX.play("ui");
      window.__replayIntro && window.__replayIntro(true);
    });
  }
  document.querySelectorAll("#cams button").forEach(b => b.onclick = () => setCam(b.dataset.cam));
  $("tipX").onclick = () => $("tipbar").style.display = "none";
  $("helpBtn").onclick = openHelp;
  $("helpClose").onclick = closeHelp;
  $("help").onclick = e => { if(e.target.id === "help") closeHelp(); };
  $("coachNext").onclick = () => {
    if(coachStep === COACH.length-1) hideCoach(true);   // 只有最后一步「开始玩」可点
  };
  $("coachSkip").onclick = () => hideCoach(true);

  document.addEventListener("keydown", e => {
    if(!S || !S.started) return;
    if(e.target.tagName === "INPUT") return;
    const wm = $("weedModal");
    if(wm && wm.classList.contains("on")){
      if(e.key === "Escape") closeWeedCredit();
      return;
    }
    if(e.key === " "){ e.preventDefault(); togglePause(); }
    if(e.key === "v" || e.key === "V") setCam("park");
    if(e.key === "Escape"){ closePanel(); pendingFac = null; pendingSug = null; }
    if(e.key === "r" || e.key === "R") setCam("iso");
  });
}
function startGame(){
  S = fresh();
  S.speed = GAME_SPEED;
  S.started = true;
  S.watch = false;
  document.body.classList.remove("watching");
  const wb0 = $("watchBar"); if(wb0) wb0.classList.remove("on");
  if(S.title) S.title = titleFor(S.level);
  $("intro").style.display = "none";
  const tools = $("introTools"); if(tools) tools.classList.add("hide");   // 进游戏后顶栏接管这三个按钮
  syncPlayBtn();
  sel = null; pendingFac = null; pendingSug = null;
  rebuildCity();
  fillPark();
  paintLand();
  syncDragons();
  syncCats();
  paintHUD(true);
  renderFeed();
  setCam("iso", true);
  fit();
  toast(tr("欢迎来到龙栖城","Welcome to Dragon City"), tr("拖动旋转视角，点击空地开始建造","Drag to rotate the view, then click an empty plot to start building"), "good");
  /* 引导：每次开局都弹，唯独谢幕「重新开始」那次跳过（skipNextCoach） */
  if(skipNextCoach) skipNextCoach = false;
  else setTimeout(() => showCoach(0), 700);
}
function resetGame(){
  creditSeq++; clearTimeout(creditTimer);
  clearCity();
  clearDemoFx();
  for(const d of dragons){ scene.remove(d.model); }
  dragons.length = 0;
  for(const c of cats){ scene.remove(c.model); }
  cats.length = 0;
  if(typeof refreshPlotParticles === 'function') refreshPlotParticles();
  S = null; lastEnd = null; pendingFac = null; pendingSug = null;
  document.body.classList.remove("watching");
  const wb = $("watchBar"); if(wb) wb.classList.remove("on");
  if(rollAnim){ rollAnim.cancel(); rollAnim = null; }
  $("over").classList.remove("rolling", "done");
  $("panel").classList.add("hide");
  $("feedList").innerHTML = "";
  fadeHome();
}

/* 开场 */
initStatic();
bind();
bindWeedCredit();
applyLangUI();
fit();
setCam("iso", true);
requestAnimationFrame(loop);


/* =========================================================
   开场动画 · Dragon Studio ident
   改编自 Dragon Studio Intro.html（Scratch 逐帧复刻）
   球弹入 → 龙（漩涡）展开 → 文字标入场 → 收拢消失
   ========================================================= */
(function(){
  "use strict";
  const host = document.getElementById("op");
  if(!host) return;
  if(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches){ host.remove(); return; }

  const FPS = 30, STEP = 1000 / FPS;
  const COS = {
    ball:{ w:76.57659,  h:81.08109,  rcx:38.28829,           rcy:38.28829 },
    ld:  { w:262.92812, h:262.92812, rcx:131.46406,         rcy:131.46406 },
    text:{ w:269.5,     h:46.5,      rcx:135,               rcy:-38 }
  };
  const SVG = {
    ball: document.getElementById("opBall").innerHTML.trim(),
    ld:   document.getElementById("opLd").innerHTML.trim()
  };
  const TXT = document.getElementById("opText").innerHTML.trim();

  /* --- 音效 --- */
const AUDIO = {
  bounce:'data:audio/mp4;base64,AAAAHGZ0eXBNNEEgAAAAAE00QSBtcDQyaXNvbQAAA2Ztb292AAAAbG12aGQAAAAA5u+CH+bvgh8AALuAAAA0AAABAAABAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAB+HRyYWsAAABcdGtoZAAAAAfm74If5u+CHwAAAAEAAAAAAAA0AAAAAAAAAAAAAAAAAAEAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAZRtZGlhAAAAIG1kaGQAAAAA5u+CH+bvgh8AALuAAAA0AAAAAAAAAAAiaGRscgAAAAAAAAAAc291bgAAAAAAAAAAAAAAAAAAAAABSm1pbmYAAAAQc21oZAAAAAAAAAAAAAAAJGRpbmYAAAAcZHJlZgAAAAAAAAABAAAADHVybCAAAAABAAABDnN0YmwAAAB2c3RzZAAAAAAAAAABAAAAZm1wNGEAAAAAAAAAAQAAAAAAAAAAAAIAEAAAAAC7gAAAAAAAM2VzZHMAAAAAA4CAgCIAAAAEgICAFEAUABgAAAAAAAABdwAFgICAAhGIBoCAgAECAAAAD3NidGQAAAAASTE2AAAAGHN0dHMAAAAAAAAAAQAAAA0AAAQAAAAAHHN0c2MAAAAAAAAAAQAAAAEAAAANAAAAAQAAAEhzdHN6AAAAAAAAAAAAAAANAAAABAAAAPoAAAEeAAABpgAAAQsAAAEIAAABCQAAAQYAAAD1AAABBgAAAQEAAAD4AAAARgAAABRzdGNvAAAAAAAAAAEAABAAAAAA+nVkdGEAAADybWV0YQAAAAAAAAAiaGRscgAAAAAAAAAAbWRpcmFwcGwAAAAAAAAAAAAAAAAAxGlsc3QAAAC8LS0tLQAAABxtZWFuAAAAAGNvbS5hcHBsZS5pVHVuZXMAAAAUbmFtZQAAAABpVHVuU01QQgAAAIRkYXRhAAAAAQAAAAAgMDAwMDAwMDAgMDAwMDA4NDAgMDAwMDAxQzkgMDAwMDAwMDAwMDAwMjlGNyAwMDAwMDAwMCAwMDAwMDAwMCAwMDAwMDAwMCAwMDAwMDAwMCAwMDAwMDAwMCAwMDAwMDAwMCAwMDAwMDAwMCAwMDAwMDAwMAAADHZmcmVlAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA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', extend:'data:audio/mp4;base64,AAAAHGZ0eXBNNEEgAAAAAE00QSBtcDQyaXNvbQAAA3ptb292AAAAbG12aGQAAAAA5u+CH+bvgh8AALuAAABIAAABAAABAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAACDHRyYWsAAABcdGtoZAAAAAfm74If5u+CHwAAAAEAAAAAAABIAAAAAAAAAAAAAAAAAAEAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAahtZGlhAAAAIG1kaGQAAAAA5u+CH+bvgh8AALuAAABIAAAAAAAAAAAiaGRscgAAAAAAAAAAc291bgAAAAAAAAAAAAAAAAAAAAABXm1pbmYAAAAQc21oZAAAAAAAAAAAAAAAJGRpbmYAAAAcZHJlZgAAAAAAAAABAAAADHVybCAAAAABAAABInN0YmwAAAB2c3RzZAAAAAAAAAABAAAAZm1wNGEAAAAAAAAAAQAAAAAAAAAAAAIAEAAAAAC7gAAAAAAAM2VzZHMAAAAAA4CAgCIAAAAEgICAFEAUABgAAAAAAAABdwAFgICAAhGIBoCAgAECAAAAD3NidGQAAAAASTE2AAAAGHN0dHMAAAAAAAAAAQAAABIAAAQAAAAAHHN0c2MAAAAAAAAAAQAAAAEAAAASAAAAAQAAAFxzdHN6AAAAAAAAAAAAAAASAAAABAAAAPYAAAGhAAABZgAAARgAAAEqAAAA+gAAASgAAAEAAAABCwAAAOwAAADnAAAA6AAAAOgAAADsAAAA7wAAAN0AAAAmAAAAFHN0Y28AAAAAAAAAAQAAEAAAAAD6dWR0YQAAAPJtZXRhAAAAAAAAACJoZGxyAAAAAAAAAABtZGlyYXBwbAAAAAAAAAAAAAAAAADEaWxzdAAAALwtLS0tAAAAHG1lYW4AAAAAY29tLmFwcGxlLmlUdW5lcwAAABRuYW1lAAAAAGlUdW5TTVBCAAAAhGRhdGEAAAABAAAAACAwMDAwMDAwMCAwMDAwMDg0MCAwMDAwMDMzRSAwMDAwMDAwMDAwMDAzQzgyIDAwMDAwMDAwIDAwMDAwMDAwIDAwMDAwMDAwIDAwMDAwMDAwIDAwMDAwMDAwIDAwMDAwMDAwIDAwMDAwMDAwIDAwMDAwMDAwAAAMYmZyZWUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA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', whip:'data:audio/mp4;base64,AAAAHGZ0eXBNNEEgAAAAAE00QSBtcDQyaXNvbQAAA2ptb292AAAAbG12aGQAAAAA5u+CH+bvgh8AALuAAAA4AAABAAABAAAAAAAAAAAAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAB/HRyYWsAAABcdGtoZAAAAAfm74If5u+CHwAAAAEAAAAAAAA4AAAAAAAAAAAAAAAAAAEAAAAAAQAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAZhtZGlhAAAAIG1kaGQAAAAA5u+CH+bvgh8AALuAAAA4AAAAAAAAAAAiaGRscgAAAAAAAAAAc291bgAAAAAAAAAAAAAAAAAAAAABTm1pbmYAAAAQc21oZAAAAAAAAAAAAAAAJGRpbmYAAAAcZHJlZgAAAAAAAAABAAAADHVybCAAAAABAAABEnN0YmwAAAB2c3RzZAAAAAAAAAABAAAAZm1wNGEAAAAAAAAAAQAAAAAAAAAAAAIAEAAAAAC7gAAAAAAAM2VzZHMAAAAAA4CAgCIAAAAEgICAFEAUABgAAAAAAAABdwAFgICAAhGIBoCAgAECAAAAD3NidGQAAAAASTE2AAAAGHN0dHMAAAAAAAAAAQAAAA4AAAQAAAAAHHN0c2MAAAAAAAAAAQAAAAEAAAAOAAAAAQAAAExzdHN6AAAAAAAAAAAAAAAOAAAABAAAAA0AAAFJAAACiwAAAWoAAAE0AAAA8AAAAPgAAAD+AAAA9gAAAOYAAADZAAAA5wAAAGsAAAAUc3RjbwAAAAAAAAABAAAQAAAAAPp1ZHRhAAAA8m1ldGEAAAAAAAAAImhkbHIAAAAAAAAAAG1kaXJhcHBsAAAAAAAAAAAAAAAAAMRpbHN0AAAAvC0tLS0AAAAcbWVhbgAAAABjb20uYXBwbGUuaVR1bmVzAAAAFG5hbWUAAAAAaVR1blNNUEIAAACEZGF0YQAAAAEAAAAAIDAwMDAwMDAwIDAwMDAwODQwIDAwMDAwMEQ3IDAwMDAwMDAwMDAwMDJFRTkgMDAwMDAwMDAgMDAwMDAwMDAgMDAwMDAwMDAgMDAwMDAwMDAgMDAwMDAwMDAgMDAwMDAwMDAgMDAwMDAwMDAgMDAwMDAwMDAAAAxyZnJlZQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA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', intro:'data:audio/mp4;base64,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AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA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'
};
  const sfx = {};
  Object.keys(AUDIO).forEach(k => { const a = new Audio(AUDIO[k]); a.preload = "auto"; sfx[k] = a; });
  function play(name){
    const s = sfx[name]; if(!s || SFX.muted) return;   // 默认静音：用户没开声就不播
    try{
      s.currentTime = 0;
      const p = s.play();
      if(p && p.catch) p.catch(()=>{});
    }catch(e){}
  }
  /* 在真实用户手势（点击）里预热全部音效：浏览器据此认定页面已被授权，后续播放放行 */
  function primeAudio(){
    Object.keys(sfx).forEach(k=>{
      const s = sfx[k];
      try{
        const p = s.play();
        if(p && p.then) p.then(()=>{ s.pause(); s.currentTime = 0; }).catch(()=>{});
      }catch(e){}
    });
  }

  /* --- 舞台缩放 --- */
  const stage = document.getElementById("opStage");
  function fitOp(){
    const s = Math.min(window.innerWidth / 480, window.innerHeight / 360);
    stage.style.transform = "scale(" + s + ")";
  }
  fitOp();
  window.addEventListener("resize", fitOp);

  /* --- 漩涡滤镜 --- */
  const WHIRL_GAIN = 0.5;
  const disp = document.getElementById("opWhirlDisp");
  const imgEl = document.getElementById("opWhirlImg");
  let WARP_OK = true;
  function setWhirl(v){ if(disp) disp.setAttribute("scale", (2 * WHIRL_GAIN * COS.ld.w * (v / 1000)).toFixed(3)); }
  (function buildWhirlMap(){
    if(!disp || !imgEl){ WARP_OK = false; return; }
    const N = 256, cv = document.createElement("canvas");
    cv.width = cv.height = N;
    const ctx = cv.getContext("2d");
    if(!ctx){ WARP_OK = false; return; }
    const img = ctx.createImageData(N, N), d = img.data;
    const dx = new Float32Array(N * N), dy = new Float32Array(N * N);
    let mx = 1e-6, i, x, y;
    for(y = 0; y < N; y++) for(x = 0; x < N; x++){
      const u = (x + 0.5) / N * 2 - 1, v = (y + 0.5) / N * 2 - 1;
      const r = Math.min(1, Math.sqrt(u * u + v * v));
      const ang = Math.PI * (1 - r) * (1 - r);
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const ax = (u * ca + v * sa) - u, ay = (-u * sa + v * ca) - v;
      i = y * N + x; dx[i] = ax; dy[i] = ay;
      if(Math.abs(ax) > mx) mx = Math.abs(ax);
      if(Math.abs(ay) > mx) mx = Math.abs(ay);
    }
    for(i = 0; i < N * N; i++){
      d[i * 4]     = 128 + dx[i] / mx * 127;
      d[i * 4 + 1] = 128 + dy[i] / mx * 127;
      d[i * 4 + 2] = 128; d[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    const url = cv.toDataURL("image/png");
    imgEl.setAttribute("href", url);
    try{ imgEl.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", url); }catch(e){}
    const probe = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="32" height="32">' +
      '<defs><filter id="f" filterUnits="userSpaceOnUse" x="0" y="0" width="32" height="32" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">' +
      '<feImage x="0" y="0" width="32" height="32" preserveAspectRatio="none" result="m" href="' + url + '" xlink:href="' + url + '"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="m" xChannelSelector="R" yChannelSelector="G" scale="4"/></filter></defs>' +
      '<rect width="32" height="32" fill="#ff0000" filter="url(#f)"/></svg>';
    const im = new Image();
    im.onload = function(){
      try{
        const c2 = document.createElement("canvas"); c2.width = c2.height = 32;
        const x2 = c2.getContext("2d"); x2.drawImage(im, 0, 0);
        const px = x2.getImageData(0, 0, 32, 32).data; let sum = 0;
        for(let j = 0; j < px.length; j += 4) sum += px[j + 3];
        if(sum === 0) WARP_OK = false;
      }catch(e){}
    };
    im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(probe);
  })();

  /* --- 渐变 id 隔离（同一套龙要放两份） --- */
  function namespaceIds(root, tag){
    const map = {}, all = root.querySelectorAll("[id]");
    for(let i = 0; i < all.length; i++){
      const old = all[i].getAttribute("id");
      map[old] = old + "_" + tag;
      all[i].setAttribute("id", map[old]);
    }
    if(!Object.keys(map).length) return;
    const attrs = ["fill", "stroke", "filter", "clip-path", "mask", "marker-start", "marker-end"];
    const nodes = root.querySelectorAll("*");
    for(let i = 0; i < nodes.length; i++) for(let j = 0; j < attrs.length; j++){
      const v = nodes[i].getAttribute(attrs[j]);
      if(v && v.indexOf("url(#") === 0){
        const id = v.slice(5, -1);
        if(map[id]) nodes[i].setAttribute(attrs[j], "url(#" + map[id] + ")");
      }
    }
  }

  function Sprite(hostId, tag){
    this.el = document.getElementById(hostId);
    this.els = {};
    for(const n in SVG){
      const box = document.createElement("div");
      box.innerHTML = SVG[n];
      namespaceIds(box, tag);
      const svg = box.firstElementChild;
      svg.style.display = "none";
      this.el.appendChild(svg);
      this.els[n] = svg;
    }
    const tbox = document.createElement("div");
    tbox.innerHTML = TXT;
    const word = tbox.firstElementChild;
    word.style.display = "none";
    this.el.appendChild(word);
    this.els.text = word;
    this.costume = "ball";
    this.x = 0; this.y = 0; this.size = 100; this.whirl = 0;
    this.visible = false;
  }
  Sprite.prototype.setCostume = function(n){
    for(const k in this.els) this.els[k].style.display = (k === n ? (k === "text" ? "flex" : "block") : "none");
    this.costume = n;
  };
  Sprite.prototype.apply = function(){
    const g = COS[this.costume];
    let k = this.size / 100; if(k < 0) k = 0;
    this.el.style.width = g.w + "px";
    this.el.style.height = g.h + "px";
    this.el.style.display = this.visible ? "block" : "none";
    this.el.style.transform = "translate(" + (240 + this.x - g.rcx * k) + "px," + (180 - this.y - g.rcy * k) + "px) scale(" + k + ")";
    const warp = WARP_OK && this.costume === "ld" && Math.abs(this.whirl) > 4;
    this.el.style.filter = warp ? "url(#opWhirl)" : "none";
    setWhirl(warp ? this.whirl : 0);
  };

  const main = new Sprite("opMain", "m"), clone = new Sprite("opClone", "c");

  /* --- 30fps 定步长时钟 --- */
  let frame = 0, waiters = [], acc = 0, lastT = 0, alive = true;
  function nextFrame(){ return new Promise(r => waiters.push({ t: frame + 1, r: r })); }
  function waitFrames(n){ if(n <= 0) return Promise.resolve(); return new Promise(r => waiters.push({ t: frame + n, r: r })); }
  function waitSec(s){ return waitFrames(Math.round(s * FPS)); }
  function tick(now){
    requestAnimationFrame(tick);          // 时钟常驻；片头隐藏时空转，等重播直接复位即可
    if(!alive){ lastT = now; return; }
    if(!lastT) lastT = now;
    let dt = now - lastT; lastT = now;
    if(dt > 200) dt = 200;
    acc += dt;
    while(acc >= STEP){
      acc -= STEP;
      frame++;
      if(waiters.length){
        const due = [], keep = [];
        for(let i = 0; i < waiters.length; i++) (waiters[i].t <= frame ? due : keep).push(waiters[i]);
        waiters = keep;
        for(let i = 0; i < due.length; i++) due[i].r();
      }
    }
  }
  requestAnimationFrame(tick);

  /* --- 跳过 --- */
  const SKIP = { skip: true };
  let skipped = false, running = false, introWatched = 0, cloneTask = null, ground = false;
  let runSeq = 0;   // 运行序号：重播作废旧链，避免旧链的 finish 把新片头又隐藏
  let activeSeq = 0;
  function chk(){ if(skipped || activeSeq !== runSeq) throw SKIP; }

  function bounceOut(sp, frameCount, start, end){
    let t = 0, left = frameCount;
    const step = 1 / frameCount;
    function iter(){
      chk();
      let n, x;
      if(t < 1 / 2.75)         n = 7.5625 * t * t;
      else if(t < 2 / 2.75)   { x = t - 1.5 / 2.75;   n = 7.5625 * x * x + 0.75; }
      else if(t < 2.5 / 2.75) { x = t - 2.25 / 2.75;  n = 7.5625 * x * x + 0.9375; }
      else                    { x = t - 2.625 / 2.75; n = 7.5625 * x * x + 0.984375; }
      sp.y = start + (end - start) * n;
      if(sp.y < 2){ if(!ground){ ground = true; play("bounce"); } } else ground = false;
      t += step;
      sp.apply();
      if(!(--left > 0)) return Promise.resolve();
      return nextFrame().then(iter);
    }
    return iter();
  }

  function elasticOut(sp, ws, we, ss, se, ys, ye){
    let t = 0;
    function iter(){
      chk();
      const e = Math.pow(10, -10 * t) * Math.sin((t * 10 - 0.75) * 120 * Math.PI / 180) + 1;
      sp.whirl = ws + (we - ws) * e;
      sp.size  = ss + (se - ss) * e;
      sp.y     = ys + (ye - ys) * e;
      sp.apply();
      t += 0.005;
      if(t > 0.25) return Promise.resolve();
      return nextFrame().then(iter);
    }
    return iter();
  }

  function collapseOut(sp, ss, se, ys, ye, frames){
    const N = frames || 15;
    let i = 0;
    function iter(){
      chk();
      const p = i / N, e = 1 - Math.pow(1 - p, 3);
      sp.size = ss + (se - ss) * e;
      sp.y    = ys + (ye - ys) * e;
      sp.apply();
      if(++i > N) return Promise.resolve();
      return nextFrame().then(iter);
    }
    return iter();
  }

  function cloneThread(){
    function waitIntro(){
      if(introWatched === 1) return Promise.resolve();
      return nextFrame().then(waitIntro);
    }
    return waitIntro()
      .then(() => { chk(); return collapseOut(clone, 100, 0, 20, 20); })
      .then(() => { clone.visible = false; clone.apply(); })
      .catch(e => { if(e !== SKIP && window.console) console.warn(e); });
  }

  function greenFlag(){
    if(running) return Promise.resolve();
    running = true; introWatched = 0; cloneTask = null; ground = false;
    main.visible = false; main.whirl = 0; main.setCostume("ball"); main.apply();
    clone.visible = false; clone.whirl = 0; clone.setCostume("ld"); clone.apply();
    return waitFrames(1)
      .then(() => {
        chk();
        if(introWatched !== 0) return null;
        main.setCostume("ball");
        main.x = 0; main.y = 0; main.size = 20; main.visible = true; main.apply();
        return bounceOut(main, 50, 100, 0);
      })
      .then(() => { chk(); main.x = 0; main.y = 0; main.apply(); return waitSec(0.5); })
      .then(() => {
        chk();
        main.setCostume("ld"); main.apply();
        play("extend");
        return elasticOut(main, 1000, 0, 20, 100, 0, 0);
      })
      .then(() => { chk(); return waitSec(0.1); })
      .then(() => { chk(); play("whip"); return elasticOut(main, 0, 0, 100, 100, 0, 20); })
      .then(() => {
        chk();
        clone.setCostume("ld");
        clone.x = main.x; clone.y = main.y; clone.size = main.size;
        clone.whirl = Math.abs(main.whirl) > 4 ? main.whirl : 0;
        clone.visible = true; clone.apply();
        cloneTask = cloneThread();
        main.setCostume("text"); main.apply();
        play("intro");
        return elasticOut(main, 0, 0, 0, 100, 20, 0);
      })
      .then(() => { chk(); return waitSec(2); })
      .then(() => {
        chk();
        introWatched = 1;
        return Promise.all([ collapseOut(main, 100, 0, 0, 0), cloneTask ]);
      })
      .then(() => { main.visible = false; main.whirl = 0; main.apply(); running = false; });
  }

  function finish(){
    alive = false; running = false;
    host.classList.add("done");          // 只隐藏，不 removeChild，保留 DOM 供重播
    host.style.pointerEvents = "none";
  }
  function skipOp(){ skipped = true; }
  function onDown(){ if(!SFX.muted) primeAudio(); skipOp(); }
  function onKey(){ if(!SFX.muted) primeAudio(); skipOp(); }
  host.addEventListener("pointerdown", onDown);
  window.addEventListener("keydown", onKey, true);

  /* 启动一次片头运行；只有最新一次运行的 finish 生效 */
  function startRun(){
    const mySeq = ++runSeq;
    activeSeq = mySeq;   // 旧链的 chk 会因序号失配抛 SKIP 而终止
    greenFlag().catch(e => { if(e !== SKIP && window.console) console.warn(e); })
      .then(() => { if(mySeq === runSeq) finish(); });
  }
  /* 从头重播片头（片头阶段 + 开始界面都能调用）。sound=true 时在手势里顺带解锁音频 */
  window.__replayIntro = function(sound){
    if(sound && !SFX.muted) primeAudio();
    skipped = false; running = false; introWatched = 0; cloneTask = null; ground = false;
    alive = true; lastT = 0; acc = 0; frame = 0; waiters = [];
    host.classList.remove("done");
    host.style.pointerEvents = "";
    startRun();
  };

  startRun();
})();
