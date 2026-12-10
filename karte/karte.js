/* Reliefkarte von Fuerteventura. Daten kommen aus window.KARTE (siehe src/components/MapPage.astro). */
const K=window.KARTE, S=K.s, PLACES=K.places, HAVE=new Set(K.tiles);
if(window.ReactNativeWebView) for(const p of PLACES) if(p.o) p.o[1]=p.o[1].replace('&src=web','&src=app');
const KINDS={beach:[S.kinds.beach[0],S.kinds.beach[1],'<path d="M3 9c2.200 0 2.200 2 4.500 2s2.300-2 4.500-2 2.200 2 4.500 2 2.300-2 4.500-2M3 15c2.200 0 2.200 2 4.500 2s2.300-2 4.500-2 2.200 2 4.500 2 2.300-2 4.500-2"/>'],
  view:[S.kinds.view[0],S.kinds.view[1],'<path d="M2.500 12s3.500-6 9.500-6 9.500 6 9.500 6-3.500 6-9.500 6-9.500-6-9.500-6z"/><circle cx="12" cy="12" r="2.600"/>'],
  nature:[S.kinds.nature[0],S.kinds.nature[1],'<path d="M5 19c0-9 5-14 14-14 0 9-5 14-14 14zM5 19l8-8"/>'],
  sight:[S.kinds.sight[0],S.kinds.sight[1],'<path d="M3.500 9.500L12 4.500l8.500 5M5 20h14M6.500 10.500V17M10.200 10.500V17M13.800 10.500V17M17.500 10.500V17"/>'],
  market:[S.kinds.market[0],S.kinds.market[1],'<path d="M4 10h16l-1.600 9H5.600zM8.500 10l3.500-5.500L15.500 10"/>'],
  sea:[S.kinds.sea[0],S.kinds.sea[1],'<path d="M12 14.500c-.300-2.700-.900-4.300-1.800-5.800C7.700 9.700 4.500 8.700 3 5c3.500-1.200 7 .300 9 3.800 2-3.500 5.500-5 9-3.800-1.500 3.700-4.700 4.700-7.200 3.700-.900 1.500-1.500 3.100-1.800 5.800z"/><path d="M3 19c2.200 0 2.200 1.500 4.500 1.500S9.800 19 12 19s2.200 1.500 4.500 1.500S18.800 19 21 19"/>'],
  shop:[S.kinds.shop[0],S.kinds.shop[1],'<path d="M3.500 5h2.300l2.200 10h9.500l2-7H7"/><circle cx="9.500" cy="18.500" r="1.300"/><circle cx="16.500" cy="18.500" r="1.300"/>']};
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
const raw=key=>fetch('/karte/t/'+key+'.png').then(r=>{if(!r.ok)throw new Error('tile '+key);return r.arrayBuffer()});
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
window.fetch=(u,o)=>{const s=typeof u==='string'?u:(u&&u.url)||''; if(s.startsWith('https://hoehen.invalid/')) return tile(keyOf(s)).then(b=>new Response(b,{headers:{'content-type':'image/png'}})); return realFetch(u,o);};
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
const pad=()=>innerWidth<760?{top:64,bottom:64,left:0,right:0}:{top:70,bottom:40,left:60,right:60};
const map=new maplibregl.Map({container:'map',style,bounds:ISLAND,fitBoundsOptions:{padding:pad()},minZoom:7.800,maxZoom:12.800,maxPitch:68,
  maxBounds:[[-15.300,27.500],[-13.000,29.300]],attributionControl:false,dragRotate:true,pitchWithRotate:true,fadeDuration:200});
map.touchZoomRotate.enable(); map.keyboard.enable();
const pose=()=>innerWidth<760?{pitch:38,bearing:36}:{pitch:48,bearing:-8};
function overview(ms){const P=pose(), c=map.cameraForBounds(ISLAND,{padding:pad(),bearing:P.bearing}); if(!c)return; if(innerWidth<760){c.center=[-14.020,28.385];c.zoom+=0.560;}else c.zoom+=0.350; map.easeTo({...c,...P,duration:calm?0:ms,easing:t=>1-Math.pow(1-t,3)}); root.classList.remove('moved');}

map.on('load',()=>{
  map.setTerrain({source:'land3d',exaggeration:1.700});
  addMarkers(); zoomClass();
  /* Aufruf von einer Ort-Seite (?o=<id>) öffnet gleich diesen Ort */
  const want=PLACES.find(p=>p.id===new URLSearchParams(location.search).get('o'));
  if(want) setTimeout(()=>select(want),350); else setTimeout(()=>overview(2800),350);
});
map.on('zoom',zoomClass);
map.on('rotate',()=>{$('north').firstElementChild.style.transform='rotate('+(-map.getBearing())+'deg)';});
map.on('moveend',e=>{ if(e.originalEvent) root.classList.add('moved'); declutter(); });
function declutter(){ /* Namen, die sich überdecken würden, bleiben aus; der gewählte Ort gewinnt */
  const taken=[]; const list=[...marks.values()].sort((a,b)=>b.el.classList.contains('on')-a.el.classList.contains('on'));
  for(const {el} of list){ const l=el.querySelector('.mk-l'); el.classList.remove('hid'); if(el.classList.contains('off'))continue;
    const r=l.getBoundingClientRect(); const hit=taken.some(q=>r.left<q.right+6&&r.right>q.left-6&&r.top<q.bottom+4&&r.bottom>q.top-4);
    if(hit) el.classList.add('hid'); else taken.push(r); } }
function zoomClass(){const z=map.getZoom(); root.classList.toggle('wide',z>9.900); root.classList.toggle('near',z>10.300); root.classList.toggle('close',z>11.700);}

/* Markierungen und Ortsnamen */
const marks=new Map(); let current=null, filter=null;
function addMarkers(){
  for(const [name,lat,lon,side,far] of TOWNS){
    const el=document.createElement('div'); el.className='town'+(side==='in'?' in':'')+(far?' far':''); el.textContent=name;
    const o={r:['left',[10,0]],l:['right',[-10,0]],b:['top',[0,8]],in:['bottom',[0,-6]]}[side];
    new maplibregl.Marker({element:el,anchor:o[0],offset:o[1]}).setLngLat([lon,lat]).addTo(map);
  }
  for(const p of PLACES){
    const el=document.createElement('div'); el.className='mk'+(p.k==='sea'?' sea':'')+(p.k==='shop'?' off':''); el.style.setProperty('--c',p.b==='danger'?'var(--no)':'var(--k-'+p.k+')');
    el.innerHTML='<button class="mk-b" type="button" aria-label="'+p.t.replace(/"/g,'')+', '+KINDS[p.k][1]+(p.b==='calm'?', '+S.calm:p.b==='danger'?', '+S.danger:'')+'"><span class="mk-d">'+svg(bathIcon(p))+'</span></button><span class="mk-l"></span>';
    el.querySelector('.mk-l').textContent=p.t;
    el.querySelector('button').addEventListener('click',e=>{e.stopPropagation();select(p);});
    marks.set(p.id,{el,m:new maplibregl.Marker({element:el,anchor:'center'}).setLngLat([p.lon,p.lat]).addTo(map)});
  }
}
/* Supermärkte erscheinen nur, solange ihr Filter gewählt ist */
function applyFilter(){ for(const p of PLACES) marks.get(p.id).el.classList.toggle('off',p!==current&&(filter?p.k!==filter:p.k==='shop')); }

/* Ortskarte */
const $=id=>document.getElementById(id);
function select(p){
  if(current) marks.get(current.id).el.classList.remove('on');
  current=p; marks.get(p.id).el.classList.add('on'); applyFilter();
  $('sK').innerHTML=svg(KINDS[p.k][2])+KINDS[p.k][1]; $('sK').style.setProperty('--c','var(--k-'+p.k+')');
  $('sG').hidden=!p.sg; if(p.sg) $('sG').innerHTML=svg(KINDS.nature[2])+S.reserve;
  $('sT').textContent=p.t;
  const bb=$('sB'); bb.hidden=!p.b; bb.innerHTML=!p.b?'':(p.b==='calm'?'<span>'+svg(SWIM)+S.calm+'</span>':'<span class="no">'+svg(NOSWIM)+S.danger+'</span>')
    +(p.g===true?'<span class="pl">'+S.guard+'</span>':p.g===false?'<span class="pl">'+S.noguard+'</span>':'')+(p.b==='calm'?'<span class="pl">'+S.flag+'</span>':'');
  if(p.sp){bb.hidden=false;bb.innerHTML=p.sp.map(s=>'<span class="pl">'+s+'</span>').join('');}
  $('sD').textContent=p.d+(p.sg?' '+S.paths:'');
  $('sR').hidden=p.k==='sea';
  $('sO').hidden=!p.o; if(p.o){$('sOT').textContent=p.o[0]; $('sO').href=p.o[1];}
  const dest=p.lat+','+p.lon;
  $('sR').href='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(dest);
  const has=!!p.href; $('sM').hidden=!has; $('sM').style.display=has?'':'none'; if(has) $('sM').href=p.href;
  root.classList.add('sel','moved'); $('src').classList.remove('open');
  const phone=innerWidth<760, h=$('sheet').offsetHeight;
  let hash=0; for(const ch of p.id) hash=(hash*31+ch.charCodeAt(0))%97;
  map.flyTo({center:[p.lon,p.lat],zoom:p.k==='sea'?10.600:11.900,pitch:p.k==='sea'?46:58,bearing:pose().bearing-25+hash%50,duration:calm?0:2600,curve:1.250,padding:phone?{top:70,bottom:h+10,left:0,right:0}:{top:0,bottom:0,left:440,right:0},essential:true});
}
function closeSheet(){ if(!current)return; marks.get(current.id).el.classList.remove('on'); current=null; applyFilter(); root.classList.remove('sel'); }
$('sX').addEventListener('click',closeSheet);
/* In der App öffnet „Mehr lesen“ den Ort in der App statt im Browser */
$('sM').addEventListener('click',e=>{ if(window.ReactNativeWebView&&current){e.preventDefault();window.ReactNativeWebView.postMessage(JSON.stringify({type:'place',id:current.id}));} });
$('north').addEventListener('click',()=>{map.easeTo({bearing:0,duration:calm?0:900});root.classList.add('moved');});
map.on('click',closeSheet);
addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet();});
$('home').addEventListener('click',()=>{closeSheet();overview(2200);});
$('srcB').addEventListener('click',()=>{const o=$('src').classList.toggle('open');$('srcB').setAttribute('aria-expanded',o);});

/* Filter */
const chips=$('chips');
function chip(label,k){const b=document.createElement('button');b.type='button';b.className='chip'+(k?'':' all');b.setAttribute('aria-pressed',String(filter===k));
  if(k){b.style.setProperty('--c','var(--k-'+k+')');b.innerHTML='<i></i>';} b.append(label);
  b.addEventListener('click',()=>{filter=k;applyFilter();[...chips.children].forEach(c=>c.setAttribute('aria-pressed',String(c===b)));});
  chips.append(b);}
chip(S.all,null); for(const k of ['beach','nature','view','sight','market','sea','shop']) chip(KINDS[k][0],k);

addEventListener('resize',()=>{ if(!root.classList.contains('moved')) overview(0); });
if(window.ReactNativeWebView) document.documentElement.classList.add('app');
