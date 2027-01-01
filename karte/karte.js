/* Reliefkarte von Fuerteventura für die Website (src/components/MapPage.astro) und für die App (apps/mobile/map/pack.js).
   Orte und Wörter kommen aus window.KARTE. Die App gibt dort außerdem mit:
     tile(schlüssel)     Adresse einer Höhenkachel, denn sie hat alle Kacheln in der Datei
     clip(name), scene(id)  Adressen der Bewegtbilder im Meer und der Fotos in den Fenstern
     open                Ort, der gleich beim Öffnen gezeigt wird
     show(id), hide()    ein Ort ist gewählt oder abgewählt; die App zeigt dazu ihre eigene Ortskarte statt der hiesigen
     ready()             die Karte steht
   Zurück bekommt sie KARTE.select(id), KARTE.fly(padding, view), KARTE.close() und KARTE.setDates(liste). */
const K=window.KARTE, S=K.s, PLACES=K.places, HAVE=new Set(K.tiles);
const KINDS={beach:[S.kinds.beach[0],S.kinds.beach[1],'<path d="M3 9c2.200 0 2.200 2 4.500 2s2.300-2 4.500-2 2.200 2 4.500 2 2.300-2 4.500-2M3 15c2.200 0 2.200 2 4.500 2s2.300-2 4.500-2 2.200 2 4.500 2 2.300-2 4.500-2"/>'],
  view:[S.kinds.view[0],S.kinds.view[1],'<path d="M2.500 12s3.500-6 9.500-6 9.500 6 9.500 6-3.500 6-9.500 6-9.500-6-9.500-6z"/><circle cx="12" cy="12" r="2.600"/>'],
  nature:[S.kinds.nature[0],S.kinds.nature[1],'<path d="M5 19c0-9 5-14 14-14 0 9-5 14-14 14zM5 19l8-8"/>'],
  sight:[S.kinds.sight[0],S.kinds.sight[1],'<path d="M3.500 9.500L12 4.500l8.500 5M5 20h14M6.500 10.500V17M10.200 10.500V17M13.800 10.500V17M17.500 10.500V17"/>'],
  market:[S.kinds.market[0],S.kinds.market[1],'<path d="M4 10h16l-1.600 9H5.600zM8.500 10l3.500-5.500L15.500 10"/>'],
  sea:[S.kinds.sea[0],S.kinds.sea[1],'<path d="M12 14.500c-.300-2.700-.900-4.300-1.800-5.800C7.700 9.700 4.500 8.700 3 5c3.500-1.200 7 .300 9 3.800 2-3.500 5.500-5 9-3.800-1.500 3.700-4.700 4.700-7.200 3.700-.900 1.500-1.500 3.100-1.800 5.800z"/><path d="M3 19c2.200 0 2.200 1.500 4.500 1.500S9.800 19 12 19s2.200 1.500 4.500 1.500S18.800 19 21 19"/>'],
  shop:[S.kinds.shop[0],S.kinds.shop[1],'<path d="M3.500 5h2.300l2.200 10h9.500l2-7H7"/><circle cx="9.500" cy="18.500" r="1.300"/><circle cx="16.500" cy="18.500" r="1.300"/>'],
  events:[K.events.ask,K.events.tag,'<path d="M4 7.500a2 2 0 012-2h12a2 2 0 012 2V18a2 2 0 01-2 2H6a2 2 0 01-2-2zM4 10.500h16M8.500 3v4M15.500 3v4"/>'],
  travel:[S.kinds.travel[0],S.kinds.travel[1],'<path d="M10.500 21l1.500-6-5 1.500-1 2.500H4l1-4-1-4h2l1 2.500 5 1.500-1.500-6h2.500l3.500 6h3.500a1.500 1.500 0 010 3H15.500L12 21z"/>']};
/* Ein Ratgeber zeigt die Karte mit ?nur=<ids>: nur diese Orte, ohne Kopf, Filter und Leiste (siehe src/components/LiveMap.astro) */
const NUR=new Set((new URLSearchParams(location.search).get('nur')||'').split(',').filter(Boolean)), EMBED=NUR.size>0;
const hidden=p=>EMBED?!NUR.has(p.id):p.k==='shop'||p.k==='travel'||(p.k==='events'&&!p.next);
const RAY='<path d="M12 3.500l8.500 7.500-8.500 4.500L3.500 11z"/><path d="M12 15.500c0 2.500.500 4 2 5.500"/>';
const SWIM='<circle cx="17.500" cy="6.500" r="2"/><path d="M4 13.500l5-3.500 4 3.500 4.500-1.500"/><path d="M3 18.500c2.200 0 2.200 1.500 4.500 1.500s2.300-1.500 4.500-1.500 2.200 1.500 4.500 1.500 2.300-1.500 4.500-1.500"/>';
const NOSWIM=SWIM+'<path d="M4.500 3.500l15 17" stroke-width="2.400"/>';
const bathIcon=p=>p.b==='calm'?SWIM:p.b==='danger'?NOSWIM:p.ray?RAY:KINDS[p.k][2];
/* Lage der Ortsnamen: Ortspunkte aus OpenStreetMap, Abruf 10.12.2026 */
const TOWNS=[['Corralejo',28.740,-13.869,'r'],['El Cotillo',28.683,-14.012,'l'],['Puerto del Rosario',28.500,-13.858,'r'],['Caleta de Fuste',28.397,-13.855,'r'],
  ['Gran Tarajal',28.213,-14.022,'r'],['Costa Calma',28.161,-14.230,'r'],['Morro Jable',28.050,-14.350,'b'],['Isla de Lobos',28.751,-13.823,'r',1],
  ['Betancuria',28.425,-14.057,'in',1],['La Oliva',28.611,-13.927,'in',1],['Antigua',28.423,-14.012,'in',1],['Pájara',28.350,-14.107,'in',1],['Tuineje',28.324,-14.047,'in',1],['La Lajita',28.184,-14.151,'b',1],['Las Playitas',28.229,-13.984,'r',1]];
const svg=p=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const root=document.body;

/* Höhenkacheln: eigene Dateien der Seite. Was fehlt, ist offenes, tiefes Meer. */
let deepTile;
const blobBytes=c=>new Promise(r=>c.toBlob(b=>b.arrayBuffer().then(r),'image/png'));
function deep(){ if(!deepTile){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='rgb(114,84,0)';g.fillRect(0,0,256,256);deepTile=blobBytes(c);} return deepTile; }
const cache=new Map();
const tileUrl=K.tile||(key=>'/karte/t/'+key+'.webp');
const raw=key=>fetch(tileUrl(key)).then(r=>{if(!r.ok)throw new Error('tile '+key);return r.arrayBuffer()});
function tile(key){ if(!cache.has(key)) cache.set(key, HAVE.has(key)?raw(key):deep()); return cache.get(key).then(b=>b.slice(0)); }
const landCache=new Map();
async function landTile(key){ /* Meer auf Höhe 0 glätten, damit das Relief nur die Insel formt */
  if(!HAVE.has(key)){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='rgb(128,0,0)';g.fillRect(0,0,256,256);return blobBytes(c);}
  const bmp=await createImageBitmap(new Blob([await tile(key)]),{colorSpaceConversion:'none',premultiplyAlpha:'none'});
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(bmp,0,0);
  const im=g.getImageData(0,0,256,256),d=im.data;
  for(let i=0;i<d.length;i+=4){ if(d[i]<128){d[i]=128;d[i+1]=0;d[i+2]=0;} d[i+3]=255; }
  g.putImageData(im,0,0); return blobBytes(c);
}
const keyOf=u=>u.replace(/^[a-z]+:\/\/(?:[^/]*\/)?(\d+\/\d+\/\d+).*$/,'$1');
maplibregl.addProtocol('full',async p=>({data:await tile(keyOf(p.url))}));
maplibregl.addProtocol('land',async p=>{const k=keyOf(p.url); if(!landCache.has(k)) landCache.set(k,landTile(k)); return {data:(await landCache.get(k)).slice(0)};});
const realFetch=window.fetch.bind(window);
window.fetch=(u,o)=>{const s=typeof u==='string'?u:(u&&u.url)||''; if(s.startsWith('https://hoehen.invalid/')) return tile(keyOf(s)).then(b=>new Response(b)); return realFetch(u,o);};
const dem=new mlcontour.DemSource({url:'https://hoehen.invalid/{z}/{x}/{y}.png',encoding:'terrarium',maxzoom:12,worker:false,cacheSize:120});
dem.setupMaplibre(maplibregl);
/* Höhenlinien-Kacheln als Kopie abgeben, sonst sind sie beim zweiten Abruf leer */
{const lines=dem.contourProtocolV4; maplibregl.addProtocol(dem.contourProtocolId,async(r,c)=>{const x=await lines(r,c); return {...x,data:x.data.slice(0)};});}

const SEA='#0b3340';
const style={version:8,sources:{
  full:{type:'raster-dem',tiles:['full://{z}/{x}/{y}'],tileSize:256,encoding:'terrarium',minzoom:5,maxzoom:12},
  land:{type:'raster-dem',tiles:['land://{z}/{x}/{y}'],tileSize:256,encoding:'terrarium',minzoom:5,maxzoom:12},
  land3d:{type:'raster-dem',tiles:['land://{z}/{x}/{y}'],tileSize:256,encoding:'terrarium',minzoom:5,maxzoom:12},
  lines:{type:'vector',tiles:[dem.contourProtocolUrl({thresholds:{8:[200,400],10:[100,200],11.500:[50,200],12.500:[25,100]},elevationKey:'ele',levelKey:'level',contourLayer:'c',buffer:1})],minzoom:8,maxzoom:13}},
 layers:[
  {id:'bg',type:'background',paint:{'background-color':SEA}},
  {id:'tint',type:'color-relief',source:'full',paint:{'color-relief-color':['interpolate',['linear'],['elevation'],
     -3500,SEA,-1400,SEA,-500,'#0f4654',-120,'#1b6470',-25,'#2f8189',-3,'#4c9b9c',0.500,'#f4e8c8',70,'#ecd9ae',220,'#dfc08f',420,'#cc9f6f',640,'#b07d55',800,'#99663f']}},
  {id:'shade',type:'hillshade',source:'land',paint:{'hillshade-exaggeration':0.550,'hillshade-illumination-direction':315,'hillshade-illumination-anchor':'map','hillshade-shadow-color':'#3b2a22','hillshade-highlight-color':'#fff6dc','hillshade-accent-color':'#6b4a36'}},
  {id:'iso',type:'line',source:'lines','source-layer':'c',filter:['>',['get','ele'],0],paint:{'line-color':'#7d3519','line-opacity':['match',['get','level'],1,0.340,0.170],'line-width':['match',['get','level'],1,0.900,0.500]}},
  {id:'coast',type:'line',source:'lines','source-layer':'c',filter:['==',['get','ele'],0],layout:{'line-join':'round'},paint:{'line-color':'#fff8ea','line-opacity':0.850,'line-width':['interpolate',['linear'],['zoom'],8,0.800,12,1.600]}}
 ],
 sky:{'sky-color':'#a9cfd0','horizon-color':'#e7efe4','fog-color':'#9fc4c6','sky-horizon-blend':0.700,'horizon-fog-blend':0.800,'fog-ground-blend':0.550,'atmosphere-blend':0}};

const ISLAND=[[-14.510,28.045],[-13.810,28.770]];
/* Bildpunkt → Länge/Breite auf Meereshöhe, ohne das Gelände aus dem Grafikspeicher zu lesen (für Land oder Meer unter einem Namen genau genug) */
const flat=(x,y)=>map.transform.screenPointToLocation(new maplibregl.Point(x,y));
const T0=()=>$('map').getBoundingClientRect().top;
/* So breit ist die Seite. innerWidth wächst am Handy mit, sobald irgendetwas über den Rand ragt. */
const W=()=>root.clientWidth;
/* Ein quer gehaltenes Handy: breit, aber wenig Höhe. */
const flatPhone=()=>!EMBED&&innerWidth>innerHeight&&innerHeight<480;
const pad=()=>EMBED?{top:40,bottom:40,left:30,right:30}:flatPhone()?{top:8,bottom:8,left:8,right:8}:innerWidth<760?{top:64,bottom:64,left:0,right:0}:{top:70,bottom:40,left:60,right:60};
/* Was die Bibliothek selbst anzeigt oder vorlesen lässt, käme sonst auf Englisch. */
const locale=Object.fromEntries(Object.entries({'Map.Title':S.map,'CooperativeGesturesHandler.WindowsHelpText':S.scroll,
  'CooperativeGesturesHandler.MacHelpText':S.scrollMac,'CooperativeGesturesHandler.MobileHelpText':S.fingers}).filter(([,text])=>text));
const map=new maplibregl.Map({container:'map',locale,style,bounds:ISLAND,fitBoundsOptions:{padding:pad()},minZoom:7.800,maxZoom:12.800,maxPitch:68,
  maxBounds:[[-15.300,27.500],[-13.000,29.300]],attributionControl:false,cooperativeGestures:EMBED,dragRotate:true,pitchWithRotate:true,fadeDuration:200,pixelRatio:Math.min(window.devicePixelRatio||1,2)});
map.touchZoomRotate.enable(); map.keyboard.enable();
/* Die Insel ist lang und schmal. Am aufrecht gehaltenen Handy steht sie im Bild, am quer gehaltenen liegt sie, sonst zeigt Norden nach oben. */
const upright=()=>innerWidth<760&&innerHeight>innerWidth;
const pose=()=>upright()?{pitch:38,bearing:36}:flatPhone()?{pitch:54,bearing:-54}:{pitch:48,bearing:-8};
/* Handy: so nah wie möglich, aber kein Ort liegt beim ersten Blick außerhalb oder unter einem Knopf. Einmal je Fenstergröße gemessen. */
const FIT={};
function fit(c,P){const key=innerWidth+'x'+innerHeight; if(FIT[key]) return FIT[key];
  const phone=upright(), keep={center:map.getCenter(),zoom:map.getZoom(),pitch:map.getPitch(),bearing:map.getBearing()}, m=$('map').getBoundingClientRect();
  const ctl=[...document.querySelectorAll('.bar .pill,.chip,#north')].filter(e=>getComputedStyle(e).visibility!=='hidden').map(e=>e.getBoundingClientRect());
  const roof=flatPhone()?$('chips').getBoundingClientRect().bottom:m.top;
  const hid=()=>PLACES.filter(p=>!hidden(p)).filter(p=>{const q=map.project([p.lon,p.lat]), x=q.x+m.left, y=q.y+m.top;
    return !(x>m.left+14&&x<m.right-14&&y>roof+14&&y<m.bottom-14&&!ctl.some(r=>x>r.left-12&&x<r.right+12&&y>r.top-12&&y<r.bottom+12));}).length;
  let from=phone?0.560:0.350, mids=phone?[[-14.020,28.385],[-14.060,28.360],[-14.100,28.335],[-14.140,28.310]]:[[c.center.lng,c.center.lat]];
  if(flatPhone()){ const spot=fill(c,P,m,{left:16,right:m.width-16,top:roof-m.top+16,bottom:m.height-16}); from=spot.zoom-c.zoom; mids=[spot.center]; }
  let best=null, least=1e9;
  seek: for(let z=from;z>-0.650;z-=0.080) for(const mid of mids){ map.jumpTo({center:mid,zoom:c.zoom+z,...P}); const n=hid(); if(n<least){least=n;best={center:mid,zoom:c.zoom+z};} if(!n)break seek; }
  map.jumpTo(keep); return FIT[key]=best; }
/* So weit heran, dass alle Orte den freien Platz ausfüllen, und mitten hinein. Die Karte ist geneigt, darum wird mehrmals gemessen. */
function fill(c,P,m,free){let at={center:c.center,zoom:c.zoom};
  for(let i=0;i<4;i++){ map.jumpTo({...at,...P});
    const q=PLACES.filter(p=>!hidden(p)).map(p=>map.project([p.lon,p.lat])), x=q.map(p=>p.x), y=q.map(p=>p.y);
    const box={left:Math.min(...x),right:Math.max(...x),top:Math.min(...y),bottom:Math.max(...y)};
    const grow=Math.min((free.right-free.left)/(box.right-box.left),(free.bottom-free.top)/(box.bottom-box.top));
    const to=(a,b,size)=>(box[a]+box[b])/2-((free[a]+free[b])/2-size/2)/grow;
    at={center:flat(to('left','right',m.width),to('top','bottom',m.height)),zoom:map.getZoom()+Math.log2(grow)}; }
  return at; }
/* Der Platz, den eine Ortskarte freigehalten hat, zählt für die ganze Insel nicht mehr. */
const FREE={top:0,bottom:0,left:0,right:0};
function overview(ms){const P=pose(), held=map.getPadding(); map.setPadding(FREE);
  const c=map.cameraForBounds(ISLAND,{padding:pad(),bearing:P.bearing}); if(c) Object.assign(c,fit(c,P)); map.setPadding(held); if(!c)return;
  map.easeTo({...c,...P,padding:FREE,duration:calm?0:ms,easing:t=>1-Math.pow(1-t,3)}); root.classList.remove('moved');}

map.on('load',()=>{
  map.setTerrain({source:'land3d',exaggeration:1.700});
  addMarkers(); ready=true; addLife(); zoomClass(); declutter(); if(!EMBED) soon(5200);
  /* Aufruf von einer Ort-Seite (?o=<id>) öffnet gleich diesen Ort */
  const open=K.open||new URLSearchParams(location.search).get('o'), want=PLACES.find(p=>p.id===open);
  if(want) setTimeout(()=>select(want),350); else setTimeout(()=>overview(2800),350);
  if(K.ready) K.ready();
});
map.on('zoom',zoomClass);
/* Namen neu setzen, wenn sich die Karte bewegt oder Höhendaten nachgeladen sind (gedrosselt) */
let tidy=0; const later=()=>{ if(!tidy) tidy=setTimeout(()=>{tidy=0;declutter();},160); };
map.on('move',later); map.on('data',later); map.on('idle',later);
map.on('rotate',()=>{$('north').firstElementChild.style.transform='rotate('+(-map.getBearing())+'deg)';});
map.on('moveend',e=>{ if(e.originalEvent) root.classList.add('moved'); declutter(); });
const hits=(r,q,g)=>r.left<q.right+g&&r.right>q.left-g&&r.top<q.bottom+g&&r.bottom>q.top-g;
const apart=(r,q)=>Math.hypot(Math.max(0,q.left-r.right,r.left-q.right),Math.max(0,q.top-r.bottom,r.top-q.bottom));
const leaves=(r,f,g)=>r.left<f.left+g||r.right>f.right-g||r.top<f.top+g||r.bottom>f.bottom-g;
/* Der sichtbare Teil der Karte. Die App legt ihre Ortskarte selbst darüber; was die verdeckt, steht seit K.fly als Rand fest. */
const visible=()=>{ const held=K.show&&current?map.getPadding():FREE; return {left:held.left,right:W(),top:T0(),bottom:innerHeight-held.bottom}; };
/* Was über der Karte liegt: Knöpfe und Ortskarte */
const panels=()=>[...document.querySelectorAll('.chip,.pill,#north,#sheet')].filter(e=>getComputedStyle(e).visibility!=='hidden').map(e=>e.getBoundingClientRect()).filter(r=>r.width>0);
/* Der Name eines Ortes steht unter seinem Zeichen, sonst darüber, rechts, links oder schräg davon (--gap und --lean in map.css). Er steht
   dem eigenen Zeichen deutlich näher als jedem fremden, sonst läse man ihn beim Nachbarn; berühren sich zwei Zeichen, genügt der
   gleiche Abstand. Findet er keinen solchen Platz, bleibt er aus. Der gewählte Ort sucht zuerst und nimmt den besten freien Platz.
   Die anderen bleiben beim Schieben, wo sie stehen, solange dort Platz ist. */
const SPOTS=[['',0,1],['up',0,-1],['rt',1,0],['lt',-1,0],['dr',1,1],['dl',-1,1],['ur',1,-1],['ul',-1,-1]];
function declutter(){
  const frame=visible(), taken=panels(), shown=EMBED||root.classList.contains('close');
  const list=[...marks.values()].map(m=>m.el).filter(el=>!el.classList.contains('off')).map(el=>({el,on:el.classList.contains('on'),
    sign:el.querySelector('.mk-d').getBoundingClientRect(),name:el.querySelector('.mk-l').getBoundingClientRect()})).sort((a,b)=>b.on-a.on);
  const seen=list.filter(q=>hits(q.sign,frame,0)), clear=seen.filter(q=>!taken.some(t=>hits(q.sign,t,-8)));
  for(const q of list){
    const {el,on,sign,name}=q, x=(sign.left+sign.right)/2, y=(sign.top+sign.bottom)/2, gap=on?28:24, lean=14;
    const stay=!on&&shown&&SPOTS.find(([spot])=>spot&&el.classList.contains(spot));
    let best=null;
    if(clear.includes(q)&&(on||!el.matches('.events.named'))) for(const [spot,dx,dy] of stay?[stay,...SPOTS]:SPOTS){
      const left=x+dx*(dy?-lean:gap)-name.width*(1-dx)/2, top=y+dy*gap-name.height*(1-dy)/2, r={left,right:left+name.width,top,bottom:top+name.height};
      if(leaves(r,frame,4)||taken.some(t=>hits(r,t,4))||seen.some(o=>o!==q&&hits(r,o.sign,2))) continue;
      let n=0;
      for(const o of seen) if(o!==q) n+=Math.max(0,apart(r,sign)+(apart(sign,o.sign)?6:-1)-apart(r,o.sign));
      if(!best||n<best.n) best={spot,r,n};
      if(!n) break; }
    const show=!!best&&(on||!best.n); if(show) taken.push(best.r);
    el.classList.toggle('hid',!show);
    for(const [spot] of SPOTS) if(spot) el.classList.toggle(spot,show&&best.spot===spot); }
  placeTowns(frame); }
/* Ortsnamen stehen frei und dicht am Ort. Die beiden Standorte der App (Caleta de Fuste, Corralejo) fallen nie aus:
   sie wählen zuerst und dürfen dafür zweizeilig werden oder etwas abrücken. Über Land dunkle Schrift, über Meer helle. */
const towns=[];
const NEAR=['r','e','f','b','t','l','g','h'];
/* Landmaske aus den vier groben Höhenkacheln (Stufe 8): unabhängig von Zoom und Ladezustand des Geländes */
let mask=null;
Promise.all([[117,106],[117,107],[118,106],[118,107]].map(([x,y])=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok([i,x,y]);i.onerror=no;i.src=tileUrl('8/'+x+'/'+y);})))
  .then(ts=>{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d',{willReadFrequently:true});
    for(const [i,x,y] of ts) g.drawImage(i,(x-117)*256,(y-106)*256); mask=g.getImageData(0,0,512,512).data; declutter(); }).catch(()=>{});
function isLand(ll){ if(!mask) return false;
  const x=Math.floor(((ll.lng+180)/360*256-117)*256), s=Math.sin(ll.lat*Math.PI/180), y=Math.floor(((0.5-Math.log((1+s)/(1-s))/(4*Math.PI))*256-106)*256);
  if(x<0||y<0||x>511||y>511) return false; const i=(y*512+x)*4; return mask[i]*256+mask[i+1]+mask[i+2]/256-32768>1; }
function overLand(r){ try{ const c=map.getContainer().getBoundingClientRect();
    return [0.2,0.5,0.8].some(v=>[0.03,0.25,0.5,0.75,0.97].some(f=>isLand(flat(r.left-c.left+f*(r.right-r.left),r.top-c.top+v*(r.bottom-r.top))))); }catch(e){ return false; } }
function placeTowns(frame){
  const knobs=[...document.querySelectorAll('.chip,#north,.bar .pill')].filter(e=>getComputedStyle(e).visibility!=='hidden').map(e=>e.getBoundingClientRect());
  const busy=[...document.querySelectorAll('.chips,.pill,#sheet')].map(e=>({r:e.getBoundingClientRect()})).filter(q=>q.r.width>0);
  if(pane) busy.push(...pane.parts.map(r=>({r})));
  const labels=root.classList.contains('close');
  for(const {el} of marks.values()){ el.classList.remove('cov'); if(el.classList.contains('off'))continue;
    const sea=el.classList.contains('sea')&&!el.classList.contains('on');
    busy.push({r:el.querySelector('.mk-d').getBoundingClientRect(),sea:sea?el:null});
    if((labels||EMBED||el.classList.contains('on'))&&!el.classList.contains('hid')) busy.push({r:el.querySelector('.mk-l').getBoundingClientRect(),sea:sea?el:null}); }
  const named=[], dots=towns.filter(t=>t.el.offsetParent!==null).map(t=>{const a=t.el.getBoundingClientRect(); return {l:t.label,r:{left:a.left-5,right:a.left+5,top:a.top-5,bottom:a.top+5}};});
  for(const t of towns){ const l=t.label; l.classList.remove('none');
    if(t.el.offsetParent===null) continue;
    const a=t.el.getBoundingClientRect(); if(!hits(a,frame,0)){l.classList.add('none');continue;}
    const tries=[]; for(const far of t.key?[0,1,2]:[0,1]) for(const two of t.two?[0,1]:[0]) for(const s of t.sides) tries.push([s,two,far]);
    let ok=false;
    /* Die Standorte bekommen weitere Durchgänge: erst weicht ein Meer-Zeichen (es kommt beim Hineinzoomen wieder), dann ein anderer Ortsname */
    for(const pass of t.key?[0,1,2]:[0]){
      for(const [s,two,far] of tries){ l.className='town s-'+s+(two?' two':'')+(far?' far'+far:''); l.textContent=two?t.two:t.name; const r=l.getBoundingClientRect();
        if(leaves(r,frame,6)||knobs.some(q=>hits(r,q,3))) continue;
        if(busy.some(q=>!q.gone&&hits(r,q.r,2)&&!(pass&&q.sea))) continue;
        if(pass<2&&(named.some(q=>hits(r,q.r,3))||dots.some(d=>d.l!==l&&hits(r,d.r,1)))) continue;
        for(const q of busy) if(q.sea&&!q.gone&&hits(r,q.r,3)){ q.sea.classList.add('cov'); for(const o of busy) if(o.sea===q.sea) o.gone=true; }
        for(const q of named.filter(q=>hits(r,q.r,3))){ q.l.classList.add('none'); named.splice(named.indexOf(q),1); }
        named.push({r,l});ok=true;l.classList.toggle('land',overLand(r));break; }
      if(ok) break; }
    if(!ok) l.classList.add('none'); }
  /* Die Zierde im Meer nimmt die erste ihrer Lagen, die weder Namen noch Punkte noch andere Zierde berührt; sonst bleibt sie aus */
  const c0=map.getContainer().getBoundingClientRect(), set=pane?[pane.rect]:[];
  for(const w of life){ if(w.film&&!w.on) continue; let free=null, fr=null;
    for(const [lat,lon] of w.at){ const p=map.project([lon,lat]), rs=w.box.map(b=>({left:c0.left+p.x+b[0],right:c0.left+p.x+b[2],top:c0.top+p.y+b[1],bottom:c0.top+p.y+b[3]}));
      if(rs.some(r=>leaves(r,frame,4)||named.some(q=>hits(r,q.r,2))||busy.some(q=>!q.gone&&hits(r,q.r,1))||set.some(q=>hits(r,q,2))||(w.film&&(knobs.some(q=>hits(r,q,3))||overLand(r))))) continue; free=[lon,lat]; fr=rs; break; }
    w.el.classList.toggle('cov',!free); if(free){ set.push(...fr); if(w.film) w.at.unshift(...w.at.splice(w.at.findIndex(p=>p[0]===free[1]&&p[1]===free[0]),1)); const n=w.m.getLngLat(); if(n.lng!==free[0]||n.lat!==free[1]) w.m.setLngLat(free); } } }
function zoomClass(){const z=map.getZoom(); root.classList.toggle('wide',z>9.900); root.classList.toggle('near',z>10.300); root.classList.toggle('close',z>11.700);}

/* Markierungen und Ortsnamen */
const marks=new Map(); let current=null, filter=null, ready=false;
const off=p=>p!==current&&(filter?p.k!==filter:hidden(p));
/* Die Bibliothek prüft sonst für jede Marke zehnmal je Sekunde, ob ein Berg sie verdeckt, und liest dafür jedes Mal das Bild
   aus dem Grafikspeicher zurück. Das bremst Laden und Ziehen am stärksten (gemessen 13.12.2026). Die Insel ist flach genug:
   Marken bleiben immer sichtbar. */
maplibregl.Marker.prototype._updateOpacity=function(){};
/* Die Bibliothek macht jede Marke zu einem Knopf namens „Map marker“. Vorleser nennen dann nur das und nicht den Ort, dessen
   eigener Knopf darin steckt. */
function put(el,lat,lon,options){
  const m=new maplibregl.Marker({element:el,anchor:'center',...options}).setLngLat([lon,lat]).addTo(map);
  el.removeAttribute('role'); el.removeAttribute('aria-label'); return m; }
function addMarkers(){
  for(const [name,lat,lon,side,far] of TOWNS){
    const el=document.createElement('div'); el.className='town-a'+(far?' far':'');
    const label=document.createElement('span'); label.className='town s-r'; label.textContent=name; el.append(label);
    const key=name==='Caleta de Fuste'||name==='Corralejo', mid=name.indexOf(' ',name.length/2-2);
    towns.push({el,label,name,key,two:mid>0?name.slice(0,mid)+'\n'+name.slice(mid+1):null,rank:name==='Puerto del Rosario'?0:key?1:far?3:2,
      sides:[...new Set([{r:'r',l:'l',b:'b',in:'t'}[side],...NEAR])]});
    put(el,lat,lon);
  }
  towns.sort((a,b)=>a.rank-b.rank);
  PLACES.forEach(addMark);
}
function addMark(p){
    if(p.k==='events') for(const t of towns) if(t.name===p.t) t.el.classList.add('ev');
    const el=document.createElement('div'); el.className='mk'+(p.k==='sea'?' sea':p.k==='events'?' events':'')+(TOWNS.some(t=>t[0]===p.t)?' named':'')+(off(p)?' off':''); el.style.setProperty('--c',p.b==='danger'?'var(--no)':'var(--k-'+p.k+')');
    el.innerHTML='<button class="mk-b" type="button" aria-label="'+p.t.replace(/"/g,'')+', '+KINDS[p.k][1]+(p.b==='calm'?', '+S.calm:p.b==='danger'?', '+S.danger:'')+'"><span class="mk-d">'+svg(bathIcon(p))+'</span></button><span class="mk-l" aria-hidden="true"></span>';
    el.querySelector('.mk-l').textContent=p.t;
    el.querySelector('button').addEventListener('click',e=>{e.stopPropagation();select(p);});
    marks.set(p.id,{el,m:put(el,p.lat,p.lon)});
}
/* Termine kommen erst im Browser dazu und werden mit dem neuesten Kalender ersetzt (siehe MapPage.astro).
   Solange ein Ort mit Terminen offen ist, bleibt alles stehen. */
let waiting=null;
if(!EMBED) K.setDates=list=>{
  if(current&&current.k==='events'){ waiting=list; return; }
  waiting=null; for(const t of towns) t.el.classList.remove('ev');
  for(let i=PLACES.length;i--;) if(PLACES[i].k==='events'){ const old=marks.get(PLACES[i].id); if(old){old.m.remove();marks.delete(PLACES[i].id);} PLACES.splice(i,1); }
  PLACES.push(...list);
  if(ready){ list.forEach(addMark); declutter(); }
};
/* Wellen vor den Surfstränden, Wal und Delfin: reine Zierde und nicht antippbar (Wellen: Quelle: visitfuerteventura.com, Lagen der Strände: OpenStreetMap).
   Jede Stelle hat mehrere Lagen im Meer; placeTowns nimmt die erste, die weder Namen noch Punkte berührt. */
const LIFE={ wv:[{a:0,at:[[28.762,-13.995],[28.77,-13.9514],[28.765,-14.02],[28.775,-13.93],[28.78,-13.99]]},{a:-90,at:[[28.7,-14.04],[28.7,-14.06],[28.652,-14.032],[28.68,-14.06],[28.62,-14.045],[28.72,-14.03]]},{a:-70,at:[[28.2165,-14.241],[28.24,-14.225]]}] };
const LIFEBOX={wv:[[-13,-10,13,10]]};
const LIFEHTML={
  wv:'<svg class="wv" viewBox="0 0 32 24"><path d="M4 6q4-3 8 0t8 0 8 0"/><path d="M2 12q4.500-3 9 0t9 0 9 0"/><path d="M5 18q4-3 8 0t8 0 6 0"/></svg>' };
/* Wal und Delfin: echte Bewegtbilder als Bildfolge (12 Bilder je Sekunde, `cols` Bilder je Zeile, doppelt so groß gespeichert wie gezeigt).
   first und every: Sekunden bis zum ersten Auftritt und zwischen zwei Auftritten. Jeder Auftritt beginnt an der nächsten freien Lage in `at`. */
const CLIPS=[
  {name:'delfin',w:95,h:49.500,frames:50,cols:8,first:2,every:17,at:[[28.34,-14.34],[28.02,-14.1],[28.7,-13.58],[28.46,-14.3],[28.06,-13.86],[28.9,-14.18]]},
  {name:'wal',w:120,h:70,frames:59,cols:8,first:8,every:26,at:[[28.06,-14.06],[28.34,-14.5],[28.5,-14.26],[28.7,-13.54],[27.98,-14.1],[28.74,-14.58]]}];
const clipUrl=K.clip||(name=>'/karte/meer/'+name+'.webp');
const life=[];
function addLife(){ for(const k in LIFE) for(const {a,at} of LIFE[k]){ const el=document.createElement('div'); el.className='life lf-'+k; el.setAttribute('aria-hidden','true'); el.innerHTML=LIFEHTML[k];
    const m=put(el,...at[0],{opacityWhenCovered:'1',...(k==='wv'?{rotation:a,rotationAlignment:'map'}:{})});
    life.push({el,m,at,box:LIFEBOX[k]}); }
  if(!EMBED&&!calm) CLIPS.forEach(addClip); }
function addClip({name,frames,cols,first,every,at,...size}){
  const scale=innerWidth<760?0.840:1, w=size.w*scale, h=size.h*scale;
  const el=document.createElement('div'), film=document.createElement('div'); el.className='life'; el.setAttribute('aria-hidden','true'); film.className='film'; el.append(film);
  film.style.cssText='width:'+w+'px;height:'+h+'px;left:'+-w/2+'px;top:'+-h/2+'px;background-size:'+w*cols+'px auto';
  const m=put(el,...at[0],{opacityWhenCovered:'1'}), one={el,m,at,film,box:[[-w/2,-h/2,w/2,h/2]]}; life.push(one);
  const steps=Array.from({length:frames},(_,i)=>({backgroundPosition:-(i%cols)*w+'px '+-Math.floor(i/cols)*h+'px',easing:'step-end'}));
  const again=()=>setTimeout(play,every*1000);
  function play(){ if(document.hidden||root.classList.contains('still')||!el.offsetParent) return again();
    at.push(at.shift()); one.on=true; declutter(); if(el.classList.contains('cov')){ one.on=false; return again(); } film.style.visibility='visible';
    film.animate(steps,{duration:frames/12*1000}).onfinish=()=>{ film.style.visibility=''; one.on=false; again(); }; }
  const picture=new Image(); picture.onload=()=>{ film.style.backgroundImage='url("'+picture.src+'")'; setTimeout(play,first*1000); }; picture.src=clipUrl(name); }
/* Fenster zur Insel: Damit man sieht, dass hinter jedem Punkt etwas steckt, läuft beim Öffnen einmal eine Welle von Norden nach Süden
   durch die Punkte. Danach geht nacheinander an einem Punkt ein rundes Fenster auf, mit einem eigenen Foto des Orts oder mit dem
   nächsten Termin (tools/karte-fenster.py, nextInTown). Es schwebt möglichst über dem Meer und führt zum Ort.
   Sobald jemand die Karte anfasst, ist Ruhe; wer einmal einen Ort geöffnet hat, sieht keine Welle mehr und seltener ein Fenster. */
const SCENES=['betancuria','faro-morro-jable','mn-ajuy','calderon-hondo','costa-calma','molinos-tiscamanita','faro-jandia','salinas-carmen','guise-ayose','pn-jandia','faro-entallada','castillo','sicasumbre'];
const sceneUrl=K.scene||(id=>'/karte/fenster/'+id+'.webp');
let pane=null, turn=0, shots=0, days=0, knows=false, touched=0, clock=0;
const soon=ms=>{ clearTimeout(clock); clock=setTimeout(scene,ms); };
function scene(){
  if(document.hidden||root.matches('.still,.near')||current||map.isMoving()||Date.now()-touched<7000||$('src').classList.contains('open')) return soon(1500);
  const wave=!knows&&!calm&&turn%5===0; if(wave) ripple(); turn++; clearTimeout(clock); clock=setTimeout(openPane,wave?1900:0); }
/* Die Welle: Jeder Punkt hüpft einmal, von Norden nach Süden */
function ripple(){ const top=28.760, span=0.720;
  for(const p of PLACES){ const mark=marks.get(p.id); if(!mark||off(p)||p.k==='sea') continue;
    mark.el.querySelector('.mk-d').animate([{transform:'none'},{transform:'translateY(-9px) scale(1.450)',offset:0.350},{transform:'translateY(1px) scale(0.940)',offset:0.700},{transform:'none'}],
      {duration:620,delay:Math.max(0,(top-p.lat)/span)*1300,easing:'ease-in-out'}); } }
/* Im Wechsel zwei Orte und ein Termin; ist ein Filter gewählt, nur was er zeigt */
function nextPane(){ const dated=PLACES.filter(p=>p.next&&!off(p)), seen=SCENES.map(id=>PLACES.find(p=>p.id===id)).filter(p=>p&&!off(p));
  if(dated.length&&(!seen.length||(shots+days)%3===1)) return dated[days++%dated.length];
  return seen[shots++%seen.length]; }
function openPane(){ const p=nextPane(); if(!p||current||map.isMoving()) return soon(3000);
  if(p.next) return showPane(p); const picture=new Image(); picture.onload=()=>current||map.isMoving()?soon(1500):showPane(p,picture.src); picture.onerror=()=>soon(3000); picture.src=sceneUrl(p.id); }
function showPane(p,photo){ closePane(true);
  const el=document.createElement('div'), line=document.createElement('i'), button=document.createElement('button'), round=document.createElement('span'), name=document.createElement('span');
  const add=(tag,text,to)=>{ const e=document.createElement(tag); e.textContent=text; to.append(e); };
  /* Vorleser finden jeden Ort an seiner Marke; das Fenster kommt und geht und bliebe für sie nur Unruhe. */
  el.className='pane'; el.setAttribute('aria-hidden','true'); button.type='button'; button.tabIndex=-1; round.className='pane-r'; name.className='pane-n';
  if(photo){ const img=document.createElement('img'); img.src=photo; img.alt=''; round.append(img); add('b',p.t,name); }
  else { round.classList.add('date'); p.next.when.forEach((w,i)=>add(i===1?'b':'small',w,round)); add('b',p.next.title,name); if(!p.next.title.includes(p.t)) add('small',p.t,name); }
  button.append(round,name); el.append(line,button); el.style.setProperty('--c','var(--k-'+p.k+')');
  const m=put(el,p.lat,p.lon), size=round.offsetWidth;
  /* Bricht der Name um, bliebe das Schild sonst so breit wie eine volle Zeile. */
  const zoom=round.getBoundingClientRect().width/size, text=document.createRange(), wide=[...name.children].map(line=>{ text.selectNodeContents(line); return text.getBoundingClientRect().width; });
  name.style.width=Math.ceil(Math.max(...wide)/zoom)+26+'px';
  const w=Math.max(size,name.offsetWidth), h=button.offsetHeight, spot=freeSpot(p,size,w,h,name.offsetWidth);
  if(!spot){ m.remove(); return soon(1200); }
  const {x,y,rect,parts,under}=spot, far=Math.hypot(x,y);
  button.style.cssText='left:'+(x-w/2)+'px;top:'+(y-size/2)+'px;width:'+w+'px;transform-origin:'+(w/2-x)+'px '+(size/2-y)+'px';
  line.style.cssText='width:'+Math.max(0,far-size/2)+'px;transform:rotate('+Math.atan2(y,x)+'rad)';
  under.forEach(e=>e.classList.add('under')); pane={m,el,rect,parts,under}; marks.get(p.id).el.classList.add('from'); pane.from=marks.get(p.id).el;
  void el.offsetWidth; el.classList.add('open'); placeTowns(visible());
  const stay=()=>{ if(calm) return; clearTimeout(clock); clock=setTimeout(()=>{ closePane(); soon(knows?9000:1500); },5000); };
  button.addEventListener('click',e=>{ e.stopPropagation(); select(p); });
  button.addEventListener('mouseenter',()=>clearTimeout(clock)); button.addEventListener('mouseleave',()=>{ if(pane&&pane.el===el) stay(); });
  stay(); }
function closePane(now){ if(!pane) return; const {m,el,under,from}=pane; pane=null; under.forEach(e=>e.classList.remove('under')); from.classList.remove('from');
  el.classList.remove('open'); if(now) m.remove(); else setTimeout(()=>{ m.remove(); if(!pane&&!map.isMoving()) placeTowns(visible()); },450); }
/* Der beste Platz für das Fenster rund um seinen Punkt: ganz im Bild, frei von Knöpfen, lieber über dem Meer als über Land und Namen */
function freeSpot(p,size,w,h,tag){
  const box=map.getContainer().getBoundingClientRect(), at=map.project([p.lon,p.lat]), px=box.left+at.x, py=box.top+at.y, frame=visible(), knobs=panels();
  if(!hits({left:px,right:px,top:py,bottom:py},frame,-10)) return null;
  const things=[...[...marks.entries()].filter(([id,{el}])=>id!==p.id&&el.offsetParent&&!el.matches('.off,.cov')).map(([,{el}])=>({el,r:el.querySelector('.mk-d').getBoundingClientRect(),n:1})),
    ...towns.filter(t=>t.el.offsetParent&&!t.label.classList.contains('none')).map(t=>({el:t.el,r:t.label.getBoundingClientRect(),n:4}))];
  const films=life.filter(q=>q.on).map(q=>q.film.getBoundingClientRect());
  let best=null;
  for(let far=size/2+22;far<=size/2+150;far+=16) for(let a=0;a<24;a++){
    const x=Math.cos(a*Math.PI/12)*far, y=Math.sin(a*Math.PI/12)*far, rect={left:px+x-w/2,right:px+x+w/2,top:py+y-size/2,bottom:py+y-size/2+h};
    if(leaves(rect,frame,8)||knobs.some(k=>hits(rect,k,8))||films.some(f=>hits(rect,f,4))||hits({left:px,right:px,top:py,bottom:py},rect,8)) continue;
    const mid=px+x, parts=[{left:mid-size/2,right:mid+size/2,top:rect.top,bottom:rect.top+size},{left:mid-tag/2,right:mid+tag/2,top:rect.top+size,bottom:rect.bottom}];
    const under=things.filter(t=>parts.some(r=>hits(r,t.r,2))); let land=0;
    for(const u of [0.150,0.500,0.850]) for(const v of [0.100,0.500,0.900]) if(isLand(flat(rect.left-box.left+u*w,rect.top-box.top+v*h))) land++;
    /* Die Linie zum Punkt läuft möglichst durch keinen Ortsnamen */
    const crossed=things.filter(t=>t.n>1&&[0.100,0.200,0.300,0.400,0.500,0.600,0.700].some(s=>hits({left:px+x*s,right:px+x*s,top:py+y*s,bottom:py+y*s},t.r,2))).length;
    const cost=under.reduce((n,t)=>n+t.n,0)*3+crossed*9+land*2.500+far/14; if(!best||cost<best.cost) best={x,y,rect,parts,cost,under:under.map(t=>t.el)}; }
  return best; }
map.on('movestart',e=>{ if(e.originalEvent) touched=Date.now(); if(pane){ closePane(); soon(3000); } });

/* Supermärkte erscheinen nur, solange ihr Filter gewählt ist. Wer schon tippt, während die Karte noch lädt, bekommt seine Auswahl
   mit den Marken (addMark), deshalb darf hier eine Marke fehlen. */
function applyFilter(){ root.classList.toggle('nolife',!!filter&&filter!=='sea'&&filter!=='beach'); for(const p of PLACES){ const mark=marks.get(p.id); if(mark) mark.el.classList.toggle('off',off(p)); } root.classList.toggle('dated',filter==='events'); declutter(); }

/* Ein Ort ist gewählt: Marke groß, Ortskarte auf, Fahrt dorthin. Unten bleibt so viel frei, wie die Ortskarte hoch ist;
   die App misst ihre eigene und ruft fly selbst. */
const $=id=>document.getElementById(id);
/* Die Quellen klappen über der Leiste auf. Ein Tipp auf die Karte, einen Ort oder einen Filter klappt sie wieder zu. */
const sources=open=>{ $('src').classList.toggle('open',open); $('srcB').setAttribute('aria-expanded',open); };
function select(p){
  knows=true; closePane();
  if(current) marks.get(current.id).el.classList.remove('on');
  current=p; marks.get(p.id).el.classList.add('on'); applyFilter();
  if(!K.show) fillSheet(p);
  root.classList.add('sel','moved'); sources(false);
  if(K.show) K.show(p.id); else K.fly(flatPhone()?{top:66,bottom:0,left:$('sheet').offsetWidth+16,right:0}:innerWidth<760?{top:70,bottom:$('sheet').offsetHeight+10,left:0,right:0}:{top:0,bottom:0,left:440,right:0});
}
K.select=id=>{ const p=PLACES.find(p=>p.id===id); if(p) select(p); };
/* padding: so viel bleibt für die Ortskarte frei. view: Höhe und Neigung (zoom, pitch), wenn es andere sein sollen als hier. */
K.fly=(padding,view)=>{ const p=current; if(!p) return;
  let hash=0; for(const ch of p.id) hash=(hash*31+ch.charCodeAt(0))%97;
  map.flyTo({center:[p.lon,p.lat],...(view||(p.k==='sea'?{zoom:10.600,pitch:46}:{zoom:11.900,pitch:58})),bearing:pose().bearing-25+hash%50,duration:calm?0:2600,curve:1.250,padding,essential:true}); };

/* Ortskarte der Website */
function fillSheet(p){
  const dates=p.k==='events'; $('sheet').scrollTop=0;
  $('sK').innerHTML=svg(KINDS[p.k][2])+KINDS[p.k][1]; $('sK').style.setProperty('--c','var(--k-'+p.k+')'); $('sK').classList.toggle('events',dates);
  $('sG').hidden=!p.sg; if(p.sg) $('sG').innerHTML=svg(KINDS.nature[2])+S.reserve;
  $('sT').textContent=p.t;
  const bb=$('sB'); bb.hidden=!p.b; bb.innerHTML=!p.b?'':(p.b==='calm'?'<span>'+svg(SWIM)+S.calm+'</span>':'<span class="no">'+svg(NOSWIM)+S.danger+'</span>')
    +(p.g===true?'<span class="pl">'+S.guard+'</span>':p.g===false?'<span class="pl">'+S.noguard+'</span>':'')+(p.b==='calm'?'<span class="pl">'+S.flag+'</span>':'');
  if(p.sp){bb.hidden=false;bb.innerHTML=p.sp.map(s=>'<span class="pl">'+s+'</span>').join('');}
  $('sD').textContent=p.d+(p.sg?' '+S.paths:'');
  $('sD').hidden=dates; $('sE').hidden=$('sA').hidden=!dates; if(dates) listDates(p.dates);
  $('sR').hidden=p.k==='sea'||dates;
  $('sO').hidden=!p.o; if(p.o){$('sOT').textContent=p.o[0]; $('sO').href=p.o[1];}
  const dest=p.q||p.lat+','+p.lon;
  $('sR').href='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(dest);
  const has=!!p.href&&!(EMBED&&new URL(p.href,location.href).pathname===parent.location.pathname); $('sM').hidden=!has; $('sM').style.display=has?'':'none'; if(has) $('sM').href=p.href;
}
/* Titel und Orte stammen zum Teil aus dem amtlichen Kalender: nur als Text einsetzen, nie als HTML */
function listDates(dates){ const add=(tag,text,to)=>{const e=document.createElement(tag); e.textContent=text; to.append(e); return e;};
  $('sE').replaceChildren(...dates.map(d=>{ const li=document.createElement('li'), a=document.createElement('a'), day=document.createElement('span'), txt=document.createElement('span');
    a.href=d.href; day.className='day '+d.tone+(d.span?' span':''); d.when.forEach((w,i)=>w&&add(d.week||i===1?'b':'span',w,day));
    const title=add('strong',d.title,txt); if(d.es) title.lang='es'; add('small',d.info,txt); a.append(day,txt); li.append(a); return li; }));
  $('sE').scrollTop=0; }
const closeSheet=K.close=()=>{ sources(false); if(!current)return; marks.get(current.id).el.classList.remove('on'); current=null; touched=Date.now(); soon(3000); if(waiting) K.setDates(waiting); applyFilter(); root.classList.remove('sel'); if(K.hide) K.hide(); };
if(!K.show) $('sX').addEventListener('click',closeSheet);
if(EMBED) $('sM').target='_top';
$('north').addEventListener('click',()=>{map.easeTo({bearing:0,duration:calm?0:900});root.classList.add('moved');});
map.on('click',()=>{ touched=Date.now(); if(pane){ closePane(); soon(3000); } closeSheet(); });
addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet();});
$('home').addEventListener('click',()=>{closeSheet();overview(2200);});
$('srcB').addEventListener('click',()=>sources(!$('src').classList.contains('open')));

/* Filter */
const chips=$('chips');
function chip(label,k){const b=document.createElement('button');b.type='button';b.className='chip'+(k?'':' all')+(k==='events'?' events':'');b.setAttribute('aria-pressed',String(filter===k));
  if(k){b.style.setProperty('--c','var(--k-'+k+')');b.innerHTML='<i></i>';} b.append(label);
  b.addEventListener('click',()=>{filter=k;sources(false);closePane();soon(1800);applyFilter();chips.querySelectorAll('button').forEach(c=>c.setAttribute('aria-pressed',String(c===b)));});
  chips.append(b);}
chip(S.all,null); for(const k of ['events','beach','nature','view','sight','market','sea','travel','shop']) chip(KINDS[k][0],k);

addEventListener('resize',()=>{ if(!root.classList.contains('moved')) overview(0); });
