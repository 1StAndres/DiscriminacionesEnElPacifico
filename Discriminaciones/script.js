/* Clave de Google Maps Embed API. Restríngela en Google Cloud (referrers HTTP + solo "Maps Embed API"). */
var MAPS_KEY="AIzaSyBp4I3Bdcu6_DHn0iKljZlwzruNLLcTqHw";

/* Música: pon la ruta del mp3 en "audio" de cada ciudad y el nombre en "artista". */
var CIUDADES={
  tumaco:{nombre:"Tumaco",cx:430,cy:565,vista:[200,420,480,270],audio:"",artista:"",
    desc:"Puerto sobre el Pacífico nariñense. De mayoría afrodescendiente, vive del mar, el manglar y el comercio, con mucho trabajo informal en lanchas, plazas de mercado y esquinas."},
  ipiales:{nombre:"Ipiales",cx:1100,cy:640,vista:[860,505,480,270],audio:"",artista:"",
    desc:"Ciudad andina a pocos kilómetros de Ecuador. El cruce por Rumichaca y los visitantes del santuario de Las Lajas mueven buena parte de su economía."}
};

/* ===== ARCHIVOS LOCALES DE AUDIO Y VIDEO =====
   Las rutas son relativas a index.html. La carpeta AudioVisuales debe estar
   al mismo nivel que index.html, script.js y styles.css.
*/
var PLAYLISTS={
  colombia:[
    "AudioVisuales/Colombia/Canciones/colombia-tierra-querida.mp3",
    "AudioVisuales/Colombia/Canciones/himno-colombia.mp3"
  ],
  tumaco:[
    "AudioVisuales/Tumaco/Canciones/cancion-memoria-resistencia.mp3",
    "AudioVisuales/Tumaco/Canciones/cancion-saberes-pacifico.mp3",
    "AudioVisuales/Tumaco/Canciones/cancion-sesion-clase.mp3",
    "AudioVisuales/Tumaco/Canciones/cancion-verito-asprilla.mp3",
    "AudioVisuales/Tumaco/Canciones/himno-tumaco.mp3"
  ],
  ipiales:[
    "AudioVisuales/Ipiales/Canciones/himno-ipiales.mp3",
    "AudioVisuales/Ipiales/Canciones/ipiales-te-llevo-en-mi-corazon.mp3"
  ]
};
/* Todos los videos se reproducen en línea (no hay archivos de video locales).
   YouTube: "yt" = ID (lo que va después de watch?v=).
   TikTok: "url" = enlace del TikTok; la página intenta incrustarlo y, si TikTok no lo
   permite, ofrece abrirlo. Si conoces el número del video (…/video/NÚMERO), ponlo en
   "tiktok" y se incrusta siempre. Un video sin enlace no aparece en el mapa. */
var AV_MEDIA={
  tumaco:[
    {title:"Documental: Mujeres de Tumaco",yt:"fZxi6eHPjyY",icon:"🎬",type:"documental"},
    {title:"Riqueza, pobreza y racismo",yt:"tvfxa1NxTqk",icon:"🎬",type:"documental"},
    {title:"TikTok: Racismo 1",tiktok:"",url:"https://vt.tiktok.com/ZSsU55u8v/",icon:"📱",type:"vertical"},
    {title:"TikTok: Racismo 2",tiktok:"",url:"https://vt.tiktok.com/ZSsU5T9r7/",icon:"📱",type:"vertical"},
    {title:"TikTok: Tumaco 1",tiktok:"",url:"https://vt.tiktok.com/ZSsUa6bJ8/",icon:"📱",type:"vertical"},
    {title:"TikTok: Tumaco 2",tiktok:"",url:"https://vt.tiktok.com/ZSsUaJWV4/",icon:"📱",type:"vertical"},
    {title:"TikTok: Tumaco 3",tiktok:"",url:"https://vt.tiktok.com/ZSsUaRagQ/",icon:"📱",type:"vertical"}
  ],
  ipiales:[
    {title:"Ciudad fronteriza y Santuario de Las Lajas",yt:"",icon:"🎬",type:"documental"},
    {title:"Reportaje: frontera y migración",yt:"001qzB0kaDg",icon:"🎬",type:"documental"}
  ]
};
var KINDS=[
  {e:"📊",t:"Datos y contexto",x:"Aquí irán las cifras claras de {c}: desempleo, informalidad y geografía."},
  {e:"🎬",t:"Audiovisual",x:"Aquí irán los artistas conocidos y los reels o TikToks, propios o de internet, sobre {c}."},
  {e:"📰",t:"Contexto real",x:"Aquí irán artículos, voces de la gente de {c}, datos curiosos y noticias."},
  {e:"🧍",t:"Mirar la zona",x:"Arrastra el muñeco 🧍 hasta un punto 📍 de {c} y suéltalo para ver cómo es la calle."},
  {e:"💬",t:"Lo que se dice",x:"Frases que suenan inocentes en {c}."}
];

var svg=document.getElementById("mapa"),$=function(i){return document.getElementById(i)},aud=$("aud");
var vb=[0,0,1600,900],actual=null,reduce=matchMedia("(prefers-reduced-motion:reduce)").matches,visitadas={};
var playlistKey="colombia",trackIndex=0,musicPending=false,resumeAfterVideo=false;

/* ajusta cobertura: pantalla ancha = cubre todo; vertical = se ve el mapa completo */
function fit(){var a=innerWidth/innerHeight<1.4?"xMidYMid meet":"xMidYMid slice";svg.setAttribute("preserveAspectRatio",a);encuadreCiudad()}
/* Mapa de ciudad: el encuadre se calcula según la pantalla para que todo el contenido
   (x 0-1600, y 40-900) quede siempre a la vista; el fondo se extiende para cubrir el resto. */
var CONT={y:40,h:860};
function encuadreCiudad(){var c=$("cv"),A=innerWidth/innerHeight,vb,w,h;
  if(A<1.4){var k=innerWidth/1600,off=Math.min(110,Math.max(0,innerHeight-900*k)*0.5);vb=[0,-off/k,1600,innerHeight/k];c.setAttribute("preserveAspectRatio","xMidYMin meet")}
  else{if(A>1600/CONT.h){h=CONT.h;w=h*A;vb=[800-w/2,CONT.y,w,h]}else{w=1600;h=w/A;vb=[0,CONT.y+CONT.h/2-h/2,w,h]}
    c.setAttribute("preserveAspectRatio","xMidYMid slice")}
  c.setAttribute("viewBox",vb.map(function(v){return Math.round(v*10)/10}).join(" "));
  var z=c.querySelector("#zig"),V=visSvg();if(z&&V)z.setAttribute("transform","translate(0 "+Math.round(V.y1-900)+")");}
function visSvg(){var c=$("cv"),m=c.getScreenCTM();if(!m)return null;m=m.inverse();
  var a=new DOMPoint(0,0).matrixTransform(m),b=new DOMPoint(innerWidth,innerHeight).matrixTransform(m);return {x0:a.x,y0:a.y,x1:b.x,y1:b.y}}
function rectSvg(el){if(!el)return null;var r=el.getBoundingClientRect();if(!r.width||!r.height)return null;var m=$("cv").getScreenCTM().inverse(),
  a=new DOMPoint(r.left,r.top).matrixTransform(m),b=new DOMPoint(r.right,r.bottom).matrixTransform(m);return {x0:a.x,y0:a.y,x1:b.x,y1:b.y}}
var capa=null,tmRes;
fit();addEventListener("resize",function(){fit();clearTimeout(tmRes);tmRes=setTimeout(function(){if(actual&&capa){var c=capa;c[0](c[1])}},250)});if(reduce&&svg.pauseAnimations)svg.pauseAnimations();

/* montañas isométricas */
var M=[[700,420,70,120],[820,300,90,170],[980,250,110,210],[1150,330,100,180],[1310,260,120,230],[1050,430,85,140],[1440,420,90,150],[900,805,60,75,1],[1260,815,70,90,1],[1480,810,55,80,1]]
  .sort(function(a,b){return a[1]+a[2]-b[1]-b[2]}),h="";
function lp(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t].join(",")}
M.forEach(function(m){var x=m[0],y=m[1],w=m[2],P=[x,y-m[3]],L=[x-w,y+w/2],B=[x,y+w],R=[x+w,y+w/2],t=.3;
  h+='<polygon points="'+P+" "+L+" "+B+'" fill="'+(m[4]?"#8e7cd8":"#e58a45")+'"/><polygon points="'+P+" "+B+" "+R+'" fill="'+(m[4]?"#5a47b0":"#a8512f")+'"/>'
   +'<polygon points="'+P+" "+lp(P,L,t)+" "+lp(P,B,t)+'" fill="#fff" stroke-width="3"/><polygon points="'+P+" "+lp(P,B,t)+" "+lp(P,R,t)+'" fill="#cfe9f0" stroke-width="3"/>';});
$("mt").innerHTML=h;
h="";for(var i=0;i<13;i++){var t=i/12;h+='<text x="'+(640-180*t+(i%3)*28)+'" y="'+(40+t*540+(i%2)*14)+'">'+(i%4==3?"🥥":"🌴")+'</text>';}
[430,560,700,1040,1380].forEach(function(x,i){h+='<text x="'+x+'" y="868">'+(i%2?"🌹":"🍌")+'</text>'});
$("palm").innerHTML=h;

function zoom(t,ms){
  var s=vb.slice(),t0=performance.now();ms=reduce?0:ms;
  (function f(n){var k=ms?Math.min(1,Math.max(0,(n-t0)/ms)):1;k=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
    vb=s.map(function(v,i){return v+(t[i]-v)*k});svg.setAttribute("viewBox",vb.join(" "));
    if(k<1)requestAnimationFrame(f)})(t0);
}
function ocultarAudiovisuales(){capa=null;["#av-markers","#ctx-markers","#fr-markers"].forEach(function(s){var g=cv.querySelector(s);if(g)g.remove()})}
function mostrar(c,k){ocultarAudiovisuales();$("it").textContent=k.e+" "+k.t;$("ix").textContent=k.x.replace("{c}",c.nombre);$("item").hidden=false}
function activable(g,fn){g.addEventListener("click",fn);g.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();fn()}})}

Object.keys(CIUDADES).forEach(function(id){
  var c=CIUDADES[id],g=document.createElementNS("http://www.w3.org/2000/svg","g");
  g.setAttribute("class","pt");g.setAttribute("tabindex","0");g.setAttribute("role","button");g.setAttribute("aria-label","Entrar a "+c.nombre);
  g.setAttribute("transform","translate("+c.cx+" "+c.cy+")");
  g.innerHTML='<ellipse class="pulse" rx="34" ry="15" fill="#e8553d"/><ellipse rx="22" ry="10" fill="#12303a" opacity=".35"/>'
   +'<path class="pin" d="M0 0C-26-34-32-52-32-64a32 32 0 1 1 64 0C32-52 26-34 0 0Z" fill="#e8553d" stroke="#12303a" stroke-width="6"/><circle cy="-64" r="11" fill="#fff3d6"/>'
   +'<rect x="-66" y="14" width="132" height="40" rx="20" fill="#fff3d6" stroke="#12303a" stroke-width="5"/><text y="43" text-anchor="middle" font-family="Lilita One" font-size="26" fill="#12303a">'+c.nombre+'</text>';
  activable(g,function(){entrar(id)});$("pts").appendChild(g);
});
/* ===== Puente Tumaco-Ipiales: aparece solo al visitar ambas ciudades ===== */
var NS="http://www.w3.org/2000/svg";
var puente=document.createElementNS(NS,"g");puente.id="puente";puente.setAttribute("tabindex","0");puente.setAttribute("role","button");puente.setAttribute("aria-label","Ver el análisis entre Tumaco e Ipiales");puente.style.display="none";
(function(){
  function B(p0,p1,p2,t){var u=1-t;return[u*u*p0[0]+2*u*t*p1[0]+t*t*p2[0],u*u*p0[1]+2*u*t*p1[1]+t*t*p2[1]]}
  var dP=[[430,548],[765,408],[1100,623]],cP=[[430,545],[765,318],[1100,620]],t,a,b2,hang="";
  for(t=0.12;t<=0.88;t+=0.076){a=B(cP[0],cP[1],cP[2],t);b2=B(dP[0],dP[1],dP[2],t);hang+='<line x1="'+a[0].toFixed(1)+'" y1="'+a[1].toFixed(1)+'" x2="'+b2[0].toFixed(1)+'" y2="'+b2[1].toFixed(1)+'" stroke="#12303a" stroke-width="3"/>'}
  var cable='<path d="M430 545 Q765 318 1100 620" fill="none" stroke="#12303a" stroke-width="5"/>';
  var tow='<g stroke="#12303a" stroke-width="5"><rect x="420" y="472" width="20" height="95" rx="4" fill="#d79a4e"/><rect x="1092" y="548" width="20" height="95" rx="4" fill="#d79a4e"/></g>';
  var deck='<path d="M430 548 Q765 408 1100 623" fill="none" stroke="#12303a" stroke-width="24" stroke-linecap="round"/><path d="M430 548 Q765 408 1100 623" fill="none" stroke="#e0a85a" stroke-width="15" stroke-linecap="round"/>';
  var c=B(dP[0],dP[1],dP[2],0.5);
  var badge='<g transform="translate('+c[0].toFixed(0)+' '+(c[1]-4).toFixed(0)+')"><ellipse class="pulse" rx="40" ry="18" fill="#e8553d"/><circle r="34" fill="#fff3d6" stroke="#12303a" stroke-width="6"/><text y="13" text-anchor="middle" font-size="36">\u2696\ufe0f</text><rect x="-126" y="40" width="252" height="40" rx="20" fill="#12303a" stroke="#fff3d6" stroke-width="3"/><text x="0" y="67" text-anchor="middle" font-family="Lilita One" font-size="22" fill="#fff3d6">Análisis entre las dos</text></g>';
  puente.innerHTML=cable+hang+tow+deck+badge;
})();
svg.appendChild(puente);
activable(puente,abrirAnalisis);
function revisarPuente(){if(visitadas.tumaco&&visitadas.ipiales){puente.style.display="";requestAnimationFrame(function(){puente.classList.add("on")})}}
/* ===== mapas de ciudad (formas tomadas de Google Maps, estilizadas) ===== */
var tm,cv=$("cv");
var DT={
 ta:"M-60 330C100 320 260 360 340 420L560 460C640 540 620 640 600 740C590 820 610 880 620 960L625 1400L-900 1400L-900 330Z",
 tu:"M380 450C450 430 540 470 560 520C590 590 590 660 560 720C540 790 560 850 570 940L575 1400L425 1400L430 940C410 840 370 740 360 640C350 560 350 480 380 450Z",
 tb:"M640 430C670 360 770 335 880 355C960 365 1020 335 1060 305L1115 345C1065 415 985 470 885 480C765 500 660 490 640 430Z",
 tc:"M1080 305C1160 245 1300 155 1440 95C1500 75 1540 95 1520 145C1460 205 1340 285 1220 335C1160 355 1115 350 1080 305Z",
 td:"M1100 570C1200 530 1350 565 1460 640C1560 700 1640 800 1700 900L2600 900L2600 1400L990 1400L1000 960C1020 830 1060 700 1100 570Z",
 ip:"M170 360C260 270 430 260 560 290C700 230 900 250 1040 280C1180 260 1320 290 1440 350C1500 410 1440 490 1340 520C1180 570 1020 530 880 570C700 620 520 590 380 630C300 650 240 620 200 580C140 530 130 410 170 360Z"};
var PTS={tumaco:[[0,900,430],[2,440,640],[1,1400,155],[3,1180,300],[4,520,812]],ipiales:[[0,620,450],[1,960,500],[2,1190,400],[3,262,625]]};
/* Puntos con Street View: x,y = lugar en el mapa dibujado; lat,lng = lugar real; h = hacia dónde mira (0-360) */
var SPOTS={
  tumaco:[{n:"Centro de Tumaco",x:780,y:445,lat:1.8067,lng:-78.7647,h:0,r:"Mira las calles con la pregunta de la clase: ¿qué servicios e inversión llegan aquí y cuáles no?"},{n:"Playa del Morro",x:1320,y:185,lat:1.82966,lng:-78.73241,h:344,r:"Por años las noticias mostraron a Tumaco como «zona roja» y los turistas no venían; en clase se dijo que esa imagen está cambiando."}],
  ipiales:[{n:"Centro de Ipiales",x:800,y:505,lat:0.8303,lng:-77.6444,h:0,r:"Aquí la mayoría es mestiza: comparar con Tumaco muestra que el racismo cambia de blanco según el lugar."},{n:"Puente de Rumichaca",x:255,y:700,lat:0.8142,lng:-77.6645,h:180,r:"Por este paso llegaron los migrantes que en 2019 quedaron represados en Ipiales, cuando aumentó la xenofobia."},{n:"Santuario de Las Lajas",x:1400,y:650,lat:0.8055,lng:-77.5860,h:0,r:"Un lugar que se promociona como orgullo nacional: ¿qué territorios se muestran como patrimonio y cuáles como peligro?"}]
};
var CASAS=[["#ffd166","#ef476f","#b83257"],["#fff3d6","#06b6c4","#0a7f8c"],["#ffd166","#f4a261","#c46a2b"],["#fff3d6","#9b5de5","#6b3aa8"],["#fff3d6","#ff9f1c","#c77700"]];
var DEFS='<defs><pattern id="w2" width="48" height="28" patternUnits="userSpaceOnUse"><path d="M0 18q12-16 24 0t24 0" fill="none" stroke="#8ff0e6" stroke-width="3"/><animateTransform attributeName="patternTransform" type="translate" from="0 0" to="48 0" dur="6s" repeatCount="indefinite"/></pattern><pattern id="st" width="46" height="42" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)"><path d="M0 0H46M0 0V42" stroke="#fff3d6" stroke-width="4" fill="none" opacity=".85"/></pattern></defs>';
function rnd(s){return function(){s=s*16807%2147483647;return s/2147483647}}
function sh(id,d,f,dy){return '<path'+(id?' id="'+id+'"':'')+' d="'+d+'" fill="'+f+'" stroke="#12303a" stroke-width="6" stroke-linejoin="round"'+(dy?' transform="translate(0 '+dy+')"':'')+'/>'}
var LABELS=[];
function lab(t,x,y,b){var f=b?32:21,w=t.length*(b?17:11.5)+26;LABELS.push({x:x-w/2,y:y-f,w:w,h:f*1.5});return '<rect x="'+(x-w/2)+'" y="'+(y-f)+'" width="'+w+'" height="'+f*1.5+'" rx="'+f*.75+'" fill="#fff3d6" stroke="#12303a" stroke-width="4"/><text x="'+x+'" y="'+(y+f*.12)+'" text-anchor="middle" font-family="'+(b?'Lilita One':'Nunito')+'" font-weight="700" font-size="'+f+'" fill="#12303a">'+t+'</text>'}
function rd(d){return '<path d="'+d+'" fill="none" stroke="#12303a" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/><path d="'+d+'" fill="none" stroke="#ffd86b" stroke-width="8" stroke-dasharray="18 14"/>'}
function truck(d,t){return '<text font-size="44" text-anchor="middle">🚚<animateMotion dur="'+t+'s" repeatCount="indefinite" path="'+d+'"/></text>'}
function casa(x,y,r,a){var c=CASAS[Math.floor(r()*5)],g=a*1.1;
  return '<polygon points="'+[x,y-g-a/2,x+a,y-g,x,y-g+a/2,x-a,y-g]+'" fill="'+c[0]+'"/><polygon points="'+[x-a,y-g,x,y-g+a/2,x,y+a/2,x-a,y]+'" fill="'+c[1]+'"/><polygon points="'+[x,y-g+a/2,x+a,y-g,x+a,y,x,y+a/2]+'" fill="'+c[2]+'"/>'}
function cas(x,y,r){return casa(x,y,r,9+r()*4)}
function emo(x,y,r){return '<text x="'+x+'" y="'+y+'">'+(r()<.7?"🌴":"🌿")+'</text>'}
/* reparte elementos dentro de una forma */
function llenar(sel,paso,fn,sem){var p=cv.querySelector(sel),bb=p.getBBox(),r=rnd(sem),o=[],x,y,q;
  for(y=bb.y;y<bb.y+bb.height;y+=paso)for(x=bb.x;x<bb.x+bb.width;x+=paso){q=[x+r()*paso*.8,y+r()*paso*.8];if(p.isPointInFill(new DOMPoint(q[0],q[1])))o.push(q)}
  o.sort(function(m,n){return m[1]-n[1]});return o.map(function(q){return fn(q[0],q[1],r)}).join("")}
function zig(){var z='<g id="zig">',i;for(i=-60;i<100;i++)z+='<polygon points="'+[i*40,900,i*40+20,872,i*40+40,900]+'" fill="'+(i%2?"#f2a900":"#e8553d")+'" stroke="#12303a" stroke-width="3"/>';return z+"</g>"}
var NUBES='<text class="bob" x="300" y="80" font-size="80">☁️</text><text class="bob" x="1100" y="70" font-size="70" style="animation-delay:-1.5s">☁️</text>';
function tumaco(){var R="M500 950C520 800 520 640 560 490L650 440C760 410 900 405 1000 385C1100 355 1250 255 1440 120";
 return '<rect x="-2000" y="-2000" width="6000" height="6000" fill="#2fb7c9"/><rect x="-2000" y="-2000" width="6000" height="6000" fill="url(#w2)" opacity=".5"/>'
 +'<path d="M1000 540C1100 480 1200 450 1300 420" fill="none" stroke="#9af3ec" stroke-width="40" stroke-linecap="round" opacity=".5"/>'
 +sh(0,DT.ta,"#1f5c3a",26)+sh(0,DT.td,"#1f5c3a",26)+sh(0,DT.tb,"#b9822f",26)+sh(0,DT.tc,"#b9822f",26)
 +sh("ta",DT.ta,"#6cc27a")+sh("td",DT.td,"#6cc27a")+'<g id="mg" font-size="44" text-anchor="middle"></g>'
 +sh("tc",DT.tc,"#f6d58e")+sh("tb",DT.tb,"#ffb38a")+sh(0,DT.tb,"url(#st)")+sh("tu",DT.tu,"#ffb38a")+sh(0,DT.tu,"url(#st)")
 +'<g id="hs" stroke="#12303a" stroke-width="2.5" stroke-linejoin="round"></g>'
 +'<path d="M570 490L655 440" stroke="#12303a" stroke-width="34" stroke-linecap="round"/><path d="M570 490L655 440" stroke="#e5e5e5" stroke-width="22" stroke-linecap="round"/>'
 +rd("M495 1400L500 950"+R.slice(8))+truck(R,16)
 +lab("Tumaco",830,318,1)+lab("El Bajito",700,380)+lab("Br. Obrero",440,560)+lab("Chapilar",450,720)+lab("Playa del Morro",1250,75)
 +'<text x="1010" y="545" font-family="Nunito" font-style="italic" font-weight="700" font-size="28" fill="#0b4d63" stroke="#fff3d6" stroke-width="6" paint-order="stroke">Río Rosario</text>'
 +'<text class="bob" x="250" y="200" font-size="120">🐋</text><text class="bob" x="900" y="590" font-size="56">🛶</text><text class="bob" x="1250" y="500" font-size="44" style="animation-delay:-1s">🐟</text><text class="bob" x="150" y="640" font-size="44">🦀</text>'+NUBES}
function ipiales(){var s="",r=rnd(7),i,j,x,y,P=["#b8d96a","#e8cf72","#8fc25d","#dba95a","#a4cf70"],E=["#f4a261","#f6bd60","#e76f51","#ee9b5b","#f7b267"],
  RI="M-60 490C120 450 260 490 400 520C560 550 760 470 960 460C1160 450 1340 470 1700 400",RB="M400 520C340 580 300 640 255 705L235 960",RV="M-60 705C300 690 800 745 1700 705";
 for(j=-4;j<19;j++)for(i=-9;i<30;i++){x=i*80+(j%2)*40;y=j*66-20;s+='<polygon points="'+[x,y+20,x+80,y,x+80,y+76,x,y+96]+'" fill="'+(y>700?E:P)[Math.floor(r()*5)]+'" stroke="#12303a" stroke-opacity=".18" stroke-width="2"/>'}
 for(i=0;i<7;i++)s+='<text x="'+(100+i*215)+'" y="'+(790+(i%2)*40)+'" font-size="40">'+(i%2?"🌹":"🍌")+'</text>';
 return '<rect x="-2000" y="-2000" width="6000" height="6000" fill="#a4cf70"/>'+s
 +'<path d="M-1000 705L-60 705'+RV.slice(8)+'L2600 705" fill="none" stroke="#12303a" stroke-width="58" stroke-linecap="round"/><path d="M-1000 705L-60 705'+RV.slice(8)+'L2600 705" fill="none" stroke="#4fd8d0" stroke-width="44" stroke-linecap="round"/>'
 +'<path id="ipz" d="M-1000 -400H2600V640H-1000Z" fill="none" pointer-events="none"/>'+sh(0,DT.ip,"#a24a3a",24)+sh("ip",DT.ip,"#ffb38a")+sh(0,DT.ip,"url(#st)")
 +'<g id="hs" stroke="#12303a" stroke-width="2.5" stroke-linejoin="round"></g>'
 +rd("M-1000 490L-60 490"+RI.slice(8)+"L2600 400")+rd(RB+"L230 1400")+truck(RI,18)
 +'<path d="M258 672L252 742" stroke="#12303a" stroke-width="40" stroke-linecap="round"/><path d="M258 672L252 742" stroke="#e5e5e5" stroke-width="28" stroke-linecap="round"/>'
 +lab("Ipiales",800,440,1)+lab("Villa Grazzia",760,300)+lab("Br. Obrero",1000,330)+lab("Br. Centenario",1230,470)+lab("Barrio Puenes",290,470)+lab("Gran Plaza Ipiales",430,330)+lab("La Victoria",1370,230)
 +lab("Puente de Rumichaca",400,775)+lab("Ecuador: Tulcán",800,830,1)+lab("Santuario de Las Lajas",1400,590)
 +'<text class="bob" x="1000" y="640" font-size="52">🦙</text><text class="bob" x="1120" y="655" font-size="46" style="animation-delay:-1s">🦙</text>'+NUBES}
/* ===== muñeco tipo Street View ===== */
var peg=$("peg");
function cercano(id,p){var b=null,d=100;SPOTS[id].forEach(function(o){var e=Math.hypot(o.x-p.x,o.y-p.y);if(e<d){d=e;b=o}});return b}
function arrastrable(q,id){
  q.style.touchAction="none";
  q.addEventListener("pointerdown",function(e){
    e.preventDefault();ocultarAudiovisuales();var mov=false,x0=e.clientX,y0=e.clientY;
    function mueve(ev){if(Math.abs(ev.clientX-x0)+Math.abs(ev.clientY-y0)>8){mov=true;peg.hidden=false;document.body.classList.add("drag")}peg.style.left=ev.clientX+"px";peg.style.top=ev.clientY+"px"}
    function suelta(ev){removeEventListener("pointermove",mueve);removeEventListener("pointerup",suelta);peg.hidden=true;document.body.classList.remove("drag");
      var o=mov&&cercano(id,new DOMPoint(ev.clientX,ev.clientY).matrixTransform(cv.getScreenCTM().inverse()));
      if(o)abrirSV(o);else mostrar(CIUDADES[id],KINDS[3])}
    addEventListener("pointermove",mueve);addEventListener("pointerup",suelta);
  });
  q.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();mostrar(CIUDADES[id],KINDS[3])}});
}
function abrirSV(o){
  ocultarAudiovisuales();
  $("svt").innerHTML="📍 "+o.n+(o.r?'<small class="sv-r">🔗 '+o.r+'</small>':"");
  $("svf").src="https://www.google.com/maps/embed/v1/streetview?key="+MAPS_KEY+"&location="+o.lat+","+o.lng+"&heading="+(o.h||0)+"&pitch=0&fov=90";
  $("sv").hidden=false;$("svx").focus();
}
function cerrarSV(){$("sv").hidden=true;$("svf").src="about:blank"}
$("svx").addEventListener("click",cerrarSV);
addEventListener("keydown",function(e){
  if(e.key!=="Escape")return;
  if(!$("av").hidden)cerrarVideo();
  else if(!$("sv").hidden)cerrarSV();
  else if(!$("creditos").hidden)cerrarCreditos();
  else if(!$("memoria").hidden)cerrarMemoria();
  else if(!$("analisis").hidden)cerrarAnalisis();
  else if(!$("datos").hidden)cerrarDatos();
});
function mostrarAudiovisuales(id){
  ocultarAudiovisuales();capa=[mostrarAudiovisuales,id];$("item").hidden=false;$("it").textContent="🎬 Audiovisuales de "+CIUDADES[id].nombre;
  $("ix").textContent="Selecciona uno de los marcadores para reproducir el contenido.";
  /* Coordenadas dibujadas sobre las zonas terrestres de cada ciudad.
     Se evitan los rótulos de barrios y el botón de la función Audiovisual. */
  var lista=(AV_MEDIA[id]||[]).filter(tieneFuente),posiciones=posicionesAV(id,lista.length,0,{zonas:id==="tumaco"?["#tu","#tb","#tc","#ta"]:null,hw:84,top:36,bot:64});
  var g=document.createElementNS("http://www.w3.org/2000/svg","g");g.setAttribute("id","av-markers");
  lista.forEach(function(o,i){var pos=posiciones[i];if(!pos)return;var m=document.createElementNS("http://www.w3.org/2000/svg","g");
    m.setAttribute("class","av-marker");m.setAttribute("tabindex","0");m.setAttribute("role","button");m.setAttribute("aria-label","Reproducir "+o.title);m.setAttribute("transform","translate("+pos[0]+" "+pos[1]+")");
    m.innerHTML='<circle class="av-pulse" r="31"/><circle class="av-disc" r="27"/><text class="av-emoji" text-anchor="middle" y="11">'+o.icon+'</text><rect class="av-label-bg" x="-78" y="34" width="156" height="27" rx="13"/><text class="av-label" text-anchor="middle" y="53">'+(i+1)+'. '+o.title+'</text>';
    activable(m,function(){abrirVideo(o)});g.appendChild(m);
  });cv.appendChild(g);
}
/* ===== CONTEXTO REAL (datos del documento "El precio del color", sin repetir cifras ya mostradas) ===== */
var CONTEXTO={
 tumaco:[
  {t:"Un municipio rural",d:"El 66,2 % de la población de Tumaco vive en zonas rurales (2024). Por eso importan el campo y la conectividad, no solo la cabecera urbana.",f:"Plan de Desarrollo Distrital 2024-2027",r:"En lo rural están muchos consejos comunitarios negros: cuando la inversión se queda en la cabecera, la brecha también es racial."},
  {t:"¿En qué se ocupa la cabecera?",d:"En 2023, el comercio y la reparación de vehículos ocupaban al 23,7 % de las personas; los servicios artísticos y recreativos, al 13,3 %; y el transporte, al 12,3 %.",f:"DANE (2024)",r:"Son empleos de ingresos variables: la idea de «falta de esfuerzo» no explica por qué el empleo formal es tan escaso."},
  {t:"Informal no es ilegal",d:"El 91,6 % es la privación por trabajo informal en la pobreza multidimensional: mide hogares, no dice que ese % de trabajadores sea informal. Muchas actividades populares son legítimas.",f:"Concejo Municipal de Tumaco (2024)",r:"Asociar el trabajo popular negro con lo ilegal es un estigma: el dominio disciplinario decide a quién se vigila y se sanciona."},
  {t:"Pesca y piangua",d:"Buena parte del sustento viene de la pesca artesanal y la recolección de piangua, con problemas de comercialización y sostenibilidad señalados en el Plan.",f:"Plan de Desarrollo Distrital 2024-2027",r:"Es un oficio tradicional, en buena parte de mujeres negras: verlo como economía y no como pobreza ayuda a desmontar estereotipos."},
  {t:"Cacao por la vida",d:"En el Consejo Comunitario Rescate Las Varas, productores impulsan el cacao como alternativa a los cultivos de uso ilícito: permanecer también es poder producir y vender.",f:"Radio Nacional de Colombia (2026)",r:"Los consejos comunitarios son territorios colectivos de comunidades negras reconocidos por la Ley 70 de 1993: producir allí es también defender un derecho étnico."},
  {t:"La voz del territorio",d:"Columnas como «¿Pa\u2019 dónde vamos, pueblo?» (2025) y «Tumaco duele» (2017) piden mirar la desigualdad racializada desde dentro, sin retratar a la gente como pasiva.",f:"La Silla Vacía"},
  {t:"Una rifa para ir al médico",d:"Mientras unas personas deben hacer una rifa para costear el viaje a una cita médica en Pasto, otras pueden viajar sin esa dificultad. La clase social y el lugar donde se vive cambian las posibilidades.",f:"Memoria del aula (clase guía)"},
  {t:"Agua, salud y estudio",d:"En clase se habló de la falta de agua potable, de lo difícil que es acceder a atención médica y de las pocas oportunidades de estudio y trabajo: resultado de decisiones sobre qué territorios reciben inversión y servicios.",f:"Memoria del aula (clase guía)"},
  {t:"¿Irse de Tumaco?",d:"Hay jóvenes que piensan salir de Tumaco porque no ven cómo realizar allí sus proyectos de vida. En clase también se cuestionó que estudiar sea la única opción que se les propone.",f:"Memoria del aula (clase guía)"},
  {t:"Volver y quedarse",d:"Una participante estudió fuera, regresó y trabajó en el hospital, y no considera privilegiada su trayectoria. Su testimonio abrió la pregunta de por qué no todas las personas del Pacífico parten del mismo lugar.",f:"Memoria del aula (clase guía)"}
 ],
 ipiales:[
  {t:"Tierra de microempresas",d:"El tejido empresarial de Ipiales está dominado por microempresas. Su posición fronteriza da intercambio, pero no asegura un empleo estable.",f:"OIM, Diagnóstico de Ipiales (2024)",r:"Una economía de microempresas depende de capital y redes propias: quien llega como migrante o desde el campo arranca con menos."},
  {t:"Un dato que falta",d:"No hay una tasa de desempleo municipal del DANE comparable con la de Tumaco; solo existen estimaciones de la Cámara de Comercio a junio de 2023. Por eso no se comparan como iguales.",f:"OIM (2024); Cámara de Comercio de Ipiales (2024)",r:"Si no hay cifra municipal de empleo, menos aún separada por pueblo o etnia: lo que no se mide no se ve, y así es difícil probar brechas raciales."},
  {t:"Movimientos, no personas",d:"El tránsito por Rumichaca cuenta cruces, no personas únicas ni residentes: alguien puede entrar y salir varias veces en el mismo año.",f:"Procuraduría (2024), con Migración Colombia",r:"Detrás de cada cruce hay personas a las que a veces se mira con sospecha por su nacionalidad: contar flujos no debería borrar sus historias."},
  {t:"Casos que no son iguales",d:"Ipiales (andina y fronteriza) y Tumaco (litoral Pacífico) se contrastan para abrir la discusión sobre trabajo y movilidad, no para igualarlos.",f:"Memoria transmedia «El precio del color»",r:"Comparar no es igualar: en Tumaco el racismo recae sobre la mayoría negra; en Ipiales, sobre indígenas, migrantes y la pequeña minoría afro."},
  {t:"Territorio de los Pastos",d:"Ipiales hace parte del territorio del pueblo indígena de los Pastos, que abarca 22 municipios del sur de Nariño y continúa al otro lado de la frontera, en Ecuador. Por eso un tercio de su población se reconoce indígena.",f:"Revista Sociológico (UNAD); Ministerio de Cultura; DANE"},
  {t:"Ser visto como mestizo",d:"En los Andes de Nariño, el proyecto de mestizaje del siglo XIX llevó a muchas personas indígenas a dejar su identidad para ser vistas como mestizas. Desde los años 70, y con la Constitución de 1991, algunas comunidades la han reafirmado.",f:"Chamorro Rosero (2025), sobre Gualmatán, territorio Pasto"},
  {t:"Xenofobia en la frontera",d:"En 2019, cuando Ecuador endureció los requisitos de entrada, cientos de migrantes venezolanos quedaron represados en Ipiales y la Alcaldía declaró calamidad pública. En 2020 la OIM incluyó a Ipiales en su campaña contra la xenofobia «Juntos Más Grandes».",f:"Cancillería de Colombia (2019); La República (2020)"},
  {t:"Ser afro en los Andes",d:"En Ipiales menos del 1 % de la población se reconoce afrodescendiente. Quien llega del Pacífico es una minoría muy visible: en la Universidad de Nariño, en Pasto, se han documentado prejuicios hacia estudiantes afrocolombianos.",f:"DANE; Plumilla Educativa (2015)"}
 ]
};
function mostrarContexto(id){
  ocultarAudiovisuales();capa=[mostrarContexto,id];$("item").hidden=false;$("it").textContent="\ud83d\udcf0 Contexto real de "+CIUDADES[id].nombre;
  $("ix").textContent="Toca una cabeza \ud83e\udd14 para leer un dato que no está en el resto de la infografía.";
  var T=id==="tumaco",lista=CONTEXTO[id]||[],pos=posicionesAV(id,lista.length,T?131:165,{zonas:T?["#tu","#tb","#tc","#ta"]:null,zonas2:T?null:["#ipz"],hw:92,top:36,bot:64});
  var g=document.createElementNS("http://www.w3.org/2000/svg","g");g.setAttribute("id","ctx-markers");
  lista.forEach(function(o,i){var p=pos[i];if(!p)return;var m=document.createElementNS("http://www.w3.org/2000/svg","g");
    m.setAttribute("class","ctx-marker");m.setAttribute("tabindex","0");m.setAttribute("role","button");m.setAttribute("aria-label","Dato: "+o.t);m.setAttribute("transform","translate("+p[0]+" "+p[1]+")");
    m.innerHTML='<circle class="av-pulse ctx-pulse" r="31"/><circle class="ctx-disc" r="27"/><text class="av-emoji" text-anchor="middle" y="11">\ud83e\udd14</text><rect class="av-label-bg" x="-84" y="34" width="168" height="27" rx="13"/><text class="av-label" text-anchor="middle" y="53">'+(i+1)+'. '+o.t+'</text>';
    activable(m,(function(dato){return function(){verContexto(dato)}})(o));g.appendChild(m);
  });cv.appendChild(g);
  g.querySelectorAll(".ctx-marker").forEach(function(m){var t=m.querySelector(".av-label"),r=m.querySelector(".av-label-bg");
    try{var w=t.getBBox().width;if(w>150){var nw=Math.ceil(w+18);r.setAttribute("x",-nw/2);r.setAttribute("width",nw)}}catch(e){}});
}
function verContexto(o){$("item").hidden=false;$("it").textContent="\ud83e\udd14 "+o.t;$("ix").innerHTML=o.d+(o.r?'<span class="rel">🔗 <strong>¿Y el racismo?</strong> '+o.r+'</span>':'')+' <span class="ctx-fuente">Fuente: '+o.f+'</span>';}

var avToken=0;
function tieneFuente(o){return !!(o.yt||o.tiktok||o.url||o.embed||o.file)}
function ponerIframe(src,o){$("avemb").innerHTML='<iframe src="'+src+'" title="'+o.title+'" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>'}
function tiktokFallback(o){$("avemb").innerHTML='<div class="av-fallback"><p>TikTok no permitió mostrar este video dentro de la página.</p><a class="btn-link" href="'+o.url+'" target="_blank" rel="noopener">Ver en TikTok ↗</a></div>'}
function abrirVideo(o){
  resumeAfterVideo=!aud.paused;aud.pause();var t=++avToken;
  $("avt").textContent=o.icon+" "+o.title;var v=$("avv"),av=$("av");av.hidden=false;
  v.pause();v.removeAttribute("src");v.hidden=true;
  av.classList.remove("horizontal","vertical");av.classList.add(o.type==="vertical"?"vertical":"horizontal");
  $("avx").focus();
  if(o.yt)return ponerIframe("https://www.youtube-nocookie.com/embed/"+o.yt+"?autoplay=1&rel=0",o);
  if(o.tiktok)return ponerIframe("https://www.tiktok.com/embed/v2/"+o.tiktok,o);
  if(o.embed)return ponerIframe(o.embed,o);
  if(o.url){$("avemb").innerHTML='<p class="av-cargando">Cargando TikTok…</p>';
    fetch("https://www.tiktok.com/oembed?url="+encodeURIComponent(o.url)).then(function(r){return r.json()}).then(function(j){
      if(t!==avToken)return;var id=j&&j.embed_product_id;
      if(id){o.tiktok=id;ponerIframe("https://www.tiktok.com/embed/v2/"+id,o)}else tiktokFallback(o)
    }).catch(function(){if(t===avToken)tiktokFallback(o)});return;}
  if(o.file){$("avemb").innerHTML="";v.hidden=false;v.src=o.file;v.load();v.play().catch(function(){});}
}
function cerrarVideo(){avToken++;var v=$("avv");v.pause();v.removeAttribute("src");v.load();v.hidden=true;$("avemb").innerHTML="";$("av").hidden=true;
  if(resumeAfterVideo){aud.play().catch(function(){});}resumeAfterVideo=false;
}
$("avx").addEventListener("click",cerrarVideo);
function cargarPista(){var lista=PLAYLISTS[playlistKey]||[];if(!lista.length){aud.pause();aud.removeAttribute("src");return;}
  aud.src=lista[trackIndex%lista.length];aud.load();var p=aud.play();if(p&&p.catch)p.catch(function(){musicPending=true;});else musicPending=false;
}
function cambiarPlaylist(key){playlistKey=key;trackIndex=0;musicPending=false;cargarPista();actualizarBotonMusica();}
function actualizarBotonMusica(){var m=$("music"),c=actual&&CIUDADES[actual];if(!m)return;
  m.textContent=aud.paused?"▶ Reanudar música":"⏸ Pausar música"+(c&&c.artista?" de "+c.artista:"");}
aud.addEventListener("ended",function(){var l=PLAYLISTS[playlistKey]||[];if(l.length){trackIndex=(trackIndex+1)%l.length;cargarPista();}});
/* Los navegadores pueden bloquear autoplay con sonido: reintentar en la primera interacción. */
function activarMusicaInicial(){if(musicPending&&$("av").hidden){musicPending=false;aud.play().catch(function(){musicPending=true;});}}
document.addEventListener("pointerdown",activarMusicaInicial,{once:true});document.addEventListener("keydown",activarMusicaInicial,{once:true});

/* ===== DATOS Y CONTEXTO (fuente: documento del usuario; se excluye "Análisis entre las dos") ===== */
var DATOS={
 tumaco:{
  intro:"La población afrodescendiente es mayoritaria en Tumaco. Por eso, mirar su economía y el racismo estructural exige reconocer la dimensión histórica y social de estas comunidades.",
  fichas:[
   {n:"277.065",u:"habitantes",l:"Población proyectada para 2026.",src:"Plan de Desarrollo Distrital de Tumaco 2024-2027",r:"Tiene más del doble de habitantes que Ipiales, pero eso no le asegura más inversión: el racismo estructural también pesa en qué territorios reciben servicios."},
   {n:"211.715",u:"personas afrodescendientes",pct:80.2,l:"80,2 % se autorreconoce como población negra, mulata, afrodescendiente o afrocolombiana.",src:"Plan de Desarrollo Distrital de Tumaco (tabla 2022)",r:"Como la mayoría es afro, cada brecha del municipio es también una brecha racial: el abandono de un territorio negro recae sobre personas negras."},
   {n:"22,6 %",u:"tasa de desocupación",l:"Desempleo registrado en el municipio en 2026.",src:"DANE, mercado laboral julio 2026",r:"No se explica con «falta de esfuerzo»: depende de la inversión, de que haya empresa formal y de la discriminación al contratar."},
   {n:"75,4 %",u:"sector terciario",pct:75.4,l:"Participación del sector terciario en las actividades económicas registradas (2024).",src:"Encuesta Socioeconómica de Tumaco 2024, U. de Nariño",r:"Mucho comercio no es lo mismo que buen empleo: tener trabajo no garantiza las mismas condiciones ni la misma protección."},
   {n:"109.515",u:"víctimas de desplazamiento",l:"Personas registradas en 2022: 59.910 mujeres (54,7 %) y 49.356 hombres (45,07 %).",src:"RUV-SISPRO, Plan de Desarrollo Distrital 2024-2027",r:"En un municipio de mayoría afro, y con más mujeres víctimas, raza, género y territorio se cruzan (lo muestra el documental «Mujeres de Tumaco»)."}
  ],
  vive:{t:"¿De qué vive la gente?",items:[
   {t:"Pesca y actividades marítimas",d:"Pesca artesanal y recolección de piangua en el manglar; se vende fresca o procesada. Es un sustento familiar de ingresos variables, con problemas de comercialización.",z:"En la zona insular y costera —alrededor de El Morro, los esteros y manglares— y se comercializa en las plazas de Tumaco y El Bajito.",r:"Es un oficio tradicional de las comunidades negras del manglar. El problema no es el oficio, sino la falta de vías, compradores justos e inversión."},
   {t:"Agricultura: cacao, coco y palma",d:"Cultivos propios del Pacífico; el cacao se impulsa como alternativa a los cultivos de uso ilícito. Combina venta y autoconsumo.",z:"Sobre todo en la zona rural del municipio (consejos comunitarios y veredas), no en el casco urbano.",r:"Cambiar cultivos ilícitos por cacao exige vías y compradores: sin inversión del Estado, la «alternativa» queda en manos de las comunidades solas."},
   {t:"Comercio y transporte",d:"Tiendas, plazas de mercado y ventas ambulantes, más el transporte de personas y carga en lanchas, mototaxis y camiones. Buena parte es informal.",z:"En el núcleo urbano —centro de Tumaco, El Bajito, Br. Obrero y Chapilar— y en los muelles que conectan con la zona rural.",r:"Que buena parte sea informal no es falta de esfuerzo: es la respuesta a la escasez de empleo formal en un territorio con poca inversión. Informal no es ilegal."},
   {t:"Actividades portuarias",d:"Carga, descarga y logística ligadas al puerto sobre el Pacífico; mueven productos, combustible y mercancías.",z:"En la bahía y el frente portuario de la isla, cerca del centro y de El Morro.",r:"El puerto mueve riqueza, pero ¿quién se queda con ella? Es la pregunta del video «Riqueza, pobreza y racismo» y del meme de los recursos."}
  ]},
  enfoque:{t:"El racismo también es estructural",items:[
   ["💼","Acceso al trabajo","Barreras y discriminación en las oportunidades laborales."],
   ["🏛️","Inversión y territorio","Desigualdades en infraestructura, recursos y atención institucional."],
   ["👥","Reconocimiento social","Jerarquías raciales que excluyen o invisibilizan a las comunidades."]
  ]},
  graficos:[
   {icon:"🥧",t:"Composición étnica",tipo:"dona",
    nota:"8 de cada 10 habitantes de Tumaco se autorreconocen como afrodescendientes.",
    segs:[{label:"Afrodescendiente",value:80.2,color:"#e8553d"},{label:"Resto de la población",value:19.8,color:"#f2a900"}]},
   {icon:"📊",t:"Desplazamiento por sexo (2022)",tipo:"barras",fmt:"miles",
    nota:"Las mujeres son algo más de la mitad de las víctimas de desplazamiento registradas.",
    items:[{label:"Mujeres",value:59910,color:"#e8553d"},{label:"Hombres",value:49356,color:"#2a6fdb"}]},
   {icon:"💹",t:"Indicadores económicos",tipo:"barras",fmt:"pct",
    nota:"El sector terciario domina la economía registrada, pero el desempleo sigue siendo alto.",
    items:[{label:"Sector terciario",value:75.4,color:"#1f8a6d"},{label:"Desempleo",value:22.6,color:"#e8553d"}]}
  ]
 },
 ipiales:{
  intro:"Ipiales vive de su condición fronteriza con Ecuador. Su actividad comercial es importante, pero eso no significa que todas las personas tengan las mismas oportunidades.",
  fichas:[
   {n:"122.747",u:"habitantes",l:"Población proyectada para 2026.",src:"Proyecciones DANE con base en el Censo 2018",r:"Menos de la mitad que Tumaco y con mayoría mestiza: eso cambia hacia quién apunta la discriminación."},
   {n:"40.672",u:"personas indígenas",pct:33.66,l:"33,66 % de la población municipal es indígena (2023); 867 personas afrodescendientes.",src:"DANE, proyecciones por pertenencia etnica",r:"Aquí el racismo recae sobre todo en lo indígena; quien llega afro del Pacífico hace parte de una minoría muy visible."},
   {n:"86,5 %",u:"sector terciario",pct:86.5,l:"Participación del sector terciario en el valor agregado municipal (2021).",src:"U. de Nariño, Contexto de Ipiales (DANE)",r:"¿Quién es dueño del negocio y quién vende en la calle? Ser migrante, indígena o afro puede cambiar la respuesta."},
   {n:"103.416",u:"ingresos por Rumichaca",l:"Ingresos regulares de extranjeros hasta octubre de 2023; 80.503 salidas en el mismo período.",src:"Migración Colombia, citada por la Procuraduría (2024)",r:"Cruzar no es igual para todos: en 2019 la xenofobia hacia migrantes venezolanos se hizo visible en Ipiales."}
  ],
  vive:{t:"¿De qué vive la gente?",items:[
   {t:"Comercio fronterizo",d:"Compra y venta ligada al paso con Ecuador; cambia según los precios y el tipo de cambio. Predominan las microempresas.",z:"En el centro de Ipiales, la Gran Plaza y los barrios comerciales, y en el paso de Rumichaca.",r:"En la frontera también circulan prejuicios: el trato puede cambiar según el origen, el acento o la nacionalidad de quien compra o vende."},
   {t:"Transporte y logística",d:"Movimiento de personas y mercancías por la Panamericana y el paso internacional: transporte urbano, intermunicipal y de carga.",z:"Sobre el eje de la vía 25 y Rumichaca, con terminales y bodegas en los bordes de la ciudad.",r:"Por esta misma vía llegaron los migrantes que en 2019 quedaron represados en la ciudad: la movilidad también tiene jerarquías."},
   {t:"Servicios y turismo",d:"Hospedaje, alimentación y servicios para viajeros y peregrinos; muchos visitan el Santuario de Las Lajas.",z:"En el centro (hoteles y restaurantes) y en el entorno del Santuario de Las Lajas, al oriente.",r:"Las Lajas se promociona como patrimonio, mientras el Pacífico negro se mostró por años como «zona roja»: qué territorio se vende como orgullo también es una decisión cultural."},
   {t:"Agricultura y actividades agropecuarias",d:"Cultivos de clima frío y ganadería de la zona andina que abastecen los mercados locales.",z:"En las veredas y comunidades rurales alrededor de la ciudad, no en el centro.",r:"Buena parte del campo es territorio del pueblo de los Pastos: la brecha entre campo y ciudad toca también a comunidades indígenas."}
  ]},
  enfoque:{t:"Desigualdades en una ciudad fronteriza",items:[
   ["💼","Empleo","Acceso a trabajos formales y a condiciones laborales dignas."],
   ["🛒","Economía fronteriza","Oportunidades y dificultades para comerciantes y trabajadores."],
   ["🏥","Servicios e infraestructura","Diferencias en el acceso a educación, salud y otros servicios."],
   ["🌾","Comunidades rurales","Acceso a recursos y oportunidades frente a la zona urbana."],
   ["🪶","Pueblo de los Pastos","Un tercio de la población es indígena: aquí la discriminación apunta más a lo indígena y a los migrantes que a lo afro."]
  ]},
  graficos:[
   {icon:"🥧",t:"Composición étnica (2023)",tipo:"dona",
    nota:"Un tercio de la población es indígena; la población afrodescendiente es minoritaria.",
    segs:[{label:"Indígena",value:33.66,color:"#1f8a6d"},{label:"Afrodescendiente",value:0.71,color:"#e8553d"},{label:"Resto",value:65.63,color:"#f2a900"}]},
   {icon:"🔁",t:"Movilidad por Rumichaca (2023)",tipo:"barras",fmt:"miles",
    nota:"Por el puente internacional entran más personas de las que salen en el mismo período.",
    items:[{label:"Ingresos",value:103416,color:"#1f8a6d"},{label:"Salidas",value:80503,color:"#e8553d"}]},
   {icon:"💹",t:"Peso del sector terciario",tipo:"barras",fmt:"pct",
    nota:"Casi 9 de cada 10 del valor agregado municipal viene del comercio y los servicios.",
    items:[{label:"Sector terciario",value:86.5,color:"#1f8a6d"},{label:"Otros sectores",value:13.5,color:"#f2a900"}]}
  ]
 }
};
function fnum(v,fmt){if(fmt==="pct")return(""+v).replace(".",",")+" %";if(fmt==="miles")return v.toLocaleString("es-CO");return""+v}
function barrasHTML(items,fmt){var max=Math.max.apply(null,items.map(function(i){return i.value}));
  return '<div class="g-bars">'+items.map(function(it){var w=max?Math.max(4,it.value/max*100):0;
    return '<div class="g-row"><span class="g-lab">'+it.label+'</span><span class="g-track"><i style="width:'+w+'%;background:'+it.color+'"></i></span><span class="g-val">'+fnum(it.value,fmt)+'</span></div>'}).join("")+'</div>'}
function donaHTML(segs){var total=segs.reduce(function(a,s){return a+s.value},0),c=2*Math.PI*54,off=0;
  var arcs=segs.map(function(s){var len=s.value/total*c,el='<circle cx="80" cy="80" r="54" fill="none" stroke="'+s.color+'" stroke-width="30" stroke-dasharray="'+len+' '+(c-len)+'" stroke-dashoffset="'+(-off)+'" transform="rotate(-90 80 80)"/>';off+=len;return el}).join("");
  var leg=segs.map(function(s){return '<div class="g-leg"><span style="background:'+s.color+'"></span>'+s.label+' — <strong>'+(s.value/total*100).toFixed(1).replace(".",",")+' %</strong></div>'}).join("");
  return '<div class="g-dona"><svg viewBox="0 0 160 160" width="168" height="168" aria-hidden="true">'+arcs+'<circle cx="80" cy="80" r="33" fill="#fff3d6"/></svg><div class="g-legs">'+leg+'</div></div>'}
function pintarGrafico(id,i){var g=DATOS[id].graficos[i];if(!g)return;
  var cuerpo=g.tipo==="dona"?donaHTML(g.segs):barrasHTML(g.items,g.fmt);
  $("grafArea").innerHTML='<div class="graf-card"><h4>'+g.icon+' '+g.t+'</h4>'+cuerpo+'<p class="graf-nota">'+g.nota+'</p></div>';
  var tabs=document.querySelectorAll(".graf-tab");for(var j=0;j<tabs.length;j++)tabs[j].classList.toggle("on",+tabs[j].dataset.i===i);}
var MEMES=[
 {src:"img/meme-recursos.png",alt:"Meme de Drake: rechaza decir que un territorio tiene recursos naturales; prefiere preguntar quien controla los recursos y quien recibe sus beneficios.",cap:"No basta con decir que un territorio tiene recursos: la pregunta es quien los controla y quien recibe los beneficios.",r:"En Tumaco, territorio de mayoría negra, esa pregunta también es racial."},
 {src:"img/meme-igualdad.png",alt:"Meme de Pikachu sorprendido al hablar de igualdad de oportunidades ignorando las desigualdades historicas.",cap:"Hablar de igualdad de oportunidades sin mirar las desigualdades historicas deja la foto incompleta.",r:"Es la frase «pero si todos somos iguales…» convertida en meme."},
 {src:"img/meme-decision.png",alt:"Meme de los dos botones: buscar oportunidades en otro lugar o quedarse en el territorio; y si las condiciones del entorno tambien influyen en la decision.",cap:"Irse o quedarse no es solo una decision personal: las condiciones del entorno tambien pesan.",r:"Agua, salud y empleo pesan más donde el Estado ha invertido menos, como en el Pacífico negro."}
];
function memesHTML(){return '<div class="st-sec meme-sec"><h3>🧠 Para reflexionar</h3><div class="memes">'+MEMES.map(function(m){return '<figure class="meme"><img src="'+m.src+'" alt="'+m.alt+'" loading="lazy"><figcaption>'+m.cap+(m.r?'<span class="rel">🔗 '+m.r+'</span>':'')+'</figcaption></figure>'}).join("")+'</div></div>'}
function fichaHTML(f){return '<div class="ficha"><div class="n">'+f.n+'</div><div class="u">'+f.u+'</div>'+(f.pct?'<div class="barra"><i style="width:'+f.pct+'%"></i></div>':'')+'<div class="l">'+f.l+'</div>'+(f.r?'<div class="rel">🔗 '+f.r+'</div>':'')+'<div class="src">Fuente: '+f.src+'</div></div>'}
function pintarVive(id,i){var v=DATOS[id].vive.items[i];if(!v)return;
  $("viveArea").innerHTML='<div class="vive-card"><h4>'+v.t+'</h4><p>'+v.d+'</p><p class="vive-zonas"><strong>Dónde se hace:</strong> '+v.z+'</p>'+(v.r?'<p class="rel">🔗 <strong>¿Y el racismo?</strong> '+v.r+'</p>':'')+'</div>';
  var cs=document.querySelectorAll(".vive-chip");for(var k=0;k<cs.length;k++)cs[k].classList.toggle("on",+cs[k].dataset.i===i);}
function abrirDatos(id){var d=DATOS[id];if(!d)return;
  var html='<h2 class="st-h2">📊 '+CIUDADES[id].nombre+' en cifras</h2><p class="st-intro">'+d.intro+'</p>'
   +'<div class="fichas">'+d.fichas.map(fichaHTML).join("")+'</div>'
   +'<div class="st-sec graf-sec"><h3>📈 Explora los datos en gráficos</h3><p class="graf-ayuda">Toca un icono para ver el compendio.</p><div class="graf-tabs">'+d.graficos.map(function(g,i){return '<button class="graf-tab'+(i===0?" on":"")+'" data-i="'+i+'">'+g.icon+' '+g.t+'</button>'}).join("")+'</div><div id="grafArea"></div></div>'
   +'<div class="st-sec vive-sec"><h3>'+d.vive.t+'</h3><p class="graf-ayuda">Toca una actividad para ver qué es y dónde se hace.</p><div class="chips">'+d.vive.items.map(function(x,i){return '<button class="chip vive-chip" data-i="'+i+'">'+x.t+'</button>'}).join("")+'</div><div id="viveArea"></div></div>'
   +'<div class="st-sec"><h3>'+d.enfoque.t+'</h3><div class="enf">'+d.enfoque.items.map(function(x){return '<div><span class="e">'+x[0]+'</span><span><strong>'+x[1]+'</strong><br>'+x[2]+'</span></div>'}).join("")+'</div><button class="mem-link" data-open="memoria" data-s="mem-razas">🎙️ Profundizar: ¿qué son las razas? (memoria del aula)</button></div>'+memesHTML();
  $("stbody").innerHTML=html;$("stbody").scrollTop=0;$("datos").hidden=false;$("stx").focus();
  var tabs=document.querySelectorAll(".graf-tab");for(var j=0;j<tabs.length;j++)(function(b){b.addEventListener("click",function(){pintarGrafico(id,+b.dataset.i)})})(tabs[j]);
  var vc=document.querySelectorAll(".vive-chip");for(var w=0;w<vc.length;w++)(function(b){b.addEventListener("click",function(){pintarVive(id,+b.dataset.i)})})(vc[w]);
  pintarGrafico(id,0);}
function cerrarDatos(){$("datos").hidden=true}
$("stx").addEventListener("click",cerrarDatos);
var TUM_B=["Economía vinculada a la pesca, la agricultura, el puerto y el comercio.","Alta participación de población afrodescendiente.","Desigualdades laborales y territoriales.","Desplazamiento forzado y restricciones a la movilidad."];
var IPI_B=["Economía con predominio del comercio y los servicios.","Actividad ligada a la frontera con Ecuador.","Movilidad internacional, tránsito y recepción de migrantes.","Retos de integración socioeconómica y atención a migrantes."];
function li(a){return a.map(function(x){return "<li>"+x+"</li>"}).join("")}
function abrirAnalisis(){
  $("anbody").innerHTML='<h2 class="st-h2">\u2696\ufe0f Análisis entre las dos</h2>'
   +'<p class="st-intro">Ambos municipios tienen economías donde predominan las actividades terciarias, pero sus dinámicas son diferentes. Generar riqueza en un territorio no significa que todos sus habitantes puedan acceder a ella por igual.</p>'
   +'<figure class="meme meme-ancho"><img src="img/meme-analisis.png" alt="Meme de Gru: el plan es comparar Tumaco e Ipiales, encontrar economías y dinámicas migratorias diferentes, y entender que no todos los territorios enfrentan las mismas desigualdades." loading="lazy"><figcaption>Comparar no es igualar: el objetivo es entender que no todos los territorios enfrentan las mismas desigualdades.</figcaption></figure>'
   +'<div class="st-sec"><h3>Economía</h3><p>En Tumaco la economía se vincula al litoral Pacífico y sus recursos naturales; en Ipiales, el comercio y los servicios dependen de su ubicación fronteriza.</p></div>'
   +'<div class="st-sec"><h3>Situación laboral</h3><p>Las cifras del Plan de Desarrollo (GEIH-DANE, 2022) muestran una brecha laboral importante entre Tumaco y el promedio de Nariño. Esto invita a cuestionar las condiciones estructurales que limitan el acceso al empleo.</p></div>'
   +'<div class="st-sec"><h3>Movilidad</h3><p>En Tumaco el desplazamiento forzado refleja cómo la violencia afecta la permanencia en el territorio; en Ipiales, la frontera lo convierte en un espacio de tránsito y recepción de migrantes.</p></div>'
   +'<div class="comp"><div class="comp-col"><h4>\ud83c\udf0a Tumaco</h4><ul>'+li(TUM_B)+'</ul></div><div class="comp-col"><h4>\u26f0\ufe0f Ipiales</h4><ul>'+li(IPI_B)+'</ul></div></div>'
   +'<div class="st-sec"><h3>🎭 El racismo no se ve igual en las dos ciudades</h3><p>Los cuatro dominios de poder de Patricia Hill Collins (estructural, disciplinario, cultural e interpersonal) operan en ambas ciudades, pero sobre grupos distintos.</p>'
   +'<div class="comp"><div class="comp-col"><h4>🌊 Tumaco</h4><ul><li>Mayoría afrodescendiente (80,2 %).</li><li>Racismo estructural y territorial: poca inversión en agua, salud y empleo, y el estigma de «zona roja».</li><li>En lo cotidiano, frases como «hay que mejorar la raza».</li></ul></div>'
   +'<div class="comp-col"><h4>⛰️ Ipiales</h4><ul><li>Mayoría mestiza, con un tercio indígena (pueblo de los Pastos) y menos del 1 % afro.</li><li>La discriminación apunta sobre todo a lo indígena (el mestizaje llevó a muchos a ocultar esa identidad) y a los migrantes, con xenofobia en la frontera.</li><li>Una persona negra que llega del Pacífico es una minoría muy visible.</li></ul></div></div></div>'
   +'<div class="st-sec"><h3>Interpretación conjunta</h3><p>Las oportunidades y las experiencias de movilidad no son iguales. En Tumaco hay que analizar las desigualdades históricas racializadas; en Ipiales, las dinámicas comerciales y migratorias propias de una ciudad fronteriza.</p></div>'
   +'<div class="cierre"><h3>\u00bfEl lugar donde nacemos condiciona nuestras oportunidades?</h3><p>Tumaco e Ipiales muestran que las oportunidades económicas y la movilidad están ligadas a las condiciones históricas, sociales y territoriales de cada lugar.</p></div>'
   +'<div class="mem-links"><button class="mem-link" data-open="memoria">🎙️ Ver la memoria del aula</button><button class="mem-link" data-open="creditos">👥 Créditos y fuentes</button></div>'
   +'<p class="firma">Una infografía de '+EQUIPO.join(", ").replace(/, ([^,]*)$/," y $1")+'.</p>';
  $("anbody").scrollTop=0;$("analisis").hidden=false;$("anx").focus();
}
function cerrarAnalisis(){$("analisis").hidden=true}
$("anx").addEventListener("click",cerrarAnalisis);
/* ===== posiciones de marcadores audiovisuales: solo sobre tierra, lejos de rotulos, iconos y panel ===== */
function zonasTierra(id){return id==="tumaco"?["#tu","#tb","#tc"]:["#ip"]}
/* Coloca n marcadores sobre tierra, dentro de lo que se ve en pantalla y sin tapar rótulos,
   iconos, puntos de Street View, el panel lateral ni el botón de créditos.
   Cada marcador ocupa una caja: hw = media anchura, top/bot = alto por encima/debajo del centro. */
function posicionesAV(id,n,seed,o,nivel){o=o||{};nivel=nivel||0;
  var hw=o.hw||88,tp=o.top||36,bt=o.bot||64,mg=[12,6,2,2][nivel],
      paths=(o.zonas||zonasTierra(id)).map(function(s){return cv.querySelector(s)}).filter(Boolean),
      extra=(o.zonas2||[]).map(function(s){return cv.querySelector(s)}).filter(Boolean),
      r=rnd(seed||(id==="tumaco"?91:73)),obs=[],cand=[],i,
      V=visSvg()||{x0:0,y0:0,x1:1600,y1:900},sh=rectSvg($("sheet")),tn=rectSvg(document.querySelector(".topnav"));
  LABELS.forEach(function(L){obs.push([L.x,L.y,L.x+L.w,L.y+L.h])});
  (PTS[id]||[]).forEach(function(p){obs.push([p[1]-42,p[2]-42,p[1]+42,p[2]+42])});
  (SPOTS[id]||[]).forEach(function(q){obs.push([q.x-30,q.y-46,q.x+30,q.y+16])});
  if(sh&&!(nivel===3&&innerWidth/innerHeight<1.4)){
    if(innerWidth/innerHeight>=1.4){var lim=new DOMPoint(0,innerHeight*0.38).matrixTransform($("cv").getScreenCTM().inverse()).y;sh.y0=Math.min(sh.y0,lim)}
    obs.push([sh.x0,sh.y0,sh.x1,sh.y1])}
  if(tn)obs.push([tn.x0,tn.y0,tn.x1,tn.y1]);
  for(var y=50;y<=900;y+=20)for(var x=-200;x<=1800;x+=20){
    var jx=x+r()*14,jy=y+r()*14;
    if(jx-hw<V.x0+8||jx+hw>V.x1-8||jy-tp<V.y0+8||jy+bt>V.y1-34)continue;
    var x0=jx-hw-mg,x1=jx+hw+mg,y0=jy-tp-mg,y1=jy+bt+mg,mal=false;
    for(i=0;i<obs.length;i++){var E=obs[i];if(x1>E[0]&&x0<E[2]&&y1>E[1]&&y0<E[3]){mal=true;break}}
    if(mal)continue;
    var pt=new DOMPoint(jx,jy),dentro=false;
    for(i=0;i<paths.length;i++)if(paths[i].isPointInFill(pt)){dentro=true;break}
    var ex=false;if(!dentro)for(i=0;i<extra.length;i++)if(extra[i].isPointInFill(pt)){ex=true;break}
    if(dentro||ex)cand.push([Math.round(jx*10)/10,Math.round(jy*10)/10,ex?1:0]);
  }
  cand.sort(function(a,b){return(a[2]-b[2])||(a[1]-b[1])||(a[0]-b[0])});
  var bw=2*hw+6,bh=tp+bt+6,sc=1.4,res=[];
  while(sc>=0.999){res=[];for(var a=0;a<cand.length&&res.length<n;a++){var c=cand[a],ok=true;
      for(var q=0;q<res.length;q++)if(Math.abs(c[0]-res[q][0])<bw*sc&&Math.abs(c[1]-res[q][1])<bh*sc){ok=false;break}
      if(ok)res.push(c)}if(res.length>=n)break;sc-=0.1}
  if(res.length<n&&nivel<3)return posicionesAV(id,n,seed,o,nivel+1);
  return res.map(function(c){return [c[0],c[1]]});
}
function escena(id){
  var T=id=="tumaco",g=function(q){return cv.querySelector(q)},s="";
  LABELS=[];
  cv.innerHTML=DEFS+(T?tumaco():ipiales());
  if(T){g("#mg").innerHTML=llenar("#ta",64,emo,5)+llenar("#td",70,emo,6);g("#hs").innerHTML=llenar("#tu",26,cas,2)+llenar("#tb",26,cas,3)+llenar("#tc",56,cas,4)}
  else g("#hs").innerHTML=llenar("#ip",30,cas,3);
  PTS[id].forEach(function(p){var k=KINDS[p[0]];s+='<g class="ci" tabindex="0" role="button" aria-label="'+k.t+'" transform="translate('+p[1]+' '+p[2]+')"><circle class="pulse" r="34" fill="#e8553d"/><circle r="36" fill="#fff3d6" stroke="#12303a" stroke-width="6"/><text y="13" text-anchor="middle" font-size="38">'+k.e+'</text></g>'});
  var sp="";SPOTS[id].forEach(function(o){sp+='<g class="sp" tabindex="0" role="button" aria-label="Ver la calle: '+o.n+'" transform="translate('+o.x+' '+o.y+')"><title>'+o.n+'</title><ellipse class="pulse" rx="26" ry="12" fill="#2a6fdb"/><text y="8" text-anchor="middle" font-size="46">📍</text></g>'});
  cv.insertAdjacentHTML("beforeend",zig()+sp+s);
  encuadreCiudad();
  cv.querySelectorAll(".sp").forEach(function(q,i){activable(q,function(){abrirSV(SPOTS[id][i])})});
  cv.querySelectorAll(".ci").forEach(function(q,i){var k=PTS[id][i][0];if(k==3)arrastrable(q,id);else activable(q,function(){if(k===1)mostrarAudiovisuales(id);else if(k===0)abrirDatos(id);else if(k===2)mostrarContexto(id);else if(k===4)mostrarFrases(id);else mostrar(CIUDADES[id],KINDS[k])})});
  clearTimeout(tm);tm=setTimeout(function(){document.body.classList.add("sc")},reduce?0:1000);
}
function entrar(id){
  var c=CIUDADES[id];actual=id;visitadas[id]=true;revisarPuente();
  svg.setAttribute("class","zoomed");zoom(c.vista,1100);document.body.classList.add("in");escena(id);
  $("cn").textContent=c.nombre;$("cd").textContent=c.desc;$("item").hidden=true;
  cambiarPlaylist(id);
}
$("back").addEventListener("click",function(){actual=null;ocultarAudiovisuales();cambiarPlaylist("colombia");svg.setAttribute("class","");document.body.classList.remove("sc");clearTimeout(tm);tm=setTimeout(function(){cv.innerHTML=""},800);document.body.classList.remove("in");zoom([0,0,1600,900],1000)});
$("music").addEventListener("click",function(){
  if(aud.paused){aud.play().then(function(){musicPending=false;actualizarBotonMusica();}).catch(function(){musicPending=true;});}
  else aud.pause();actualizarBotonMusica();
});
aud.addEventListener("play",actualizarBotonMusica);aud.addEventListener("pause",actualizarBotonMusica);
/* Música de Colombia al abrir la página (sujeta al permiso de autoplay del navegador). */
cambiarPlaylist("colombia");

/* =====================================================================
   MEMORIA DEL AULA (raza y racismo estructural) + CRÉDITOS Y FUENTES
   Fuente: "Información memoria transmediática" (notas de clase del equipo),
   videos de Lali Riascos y Restrepo (2023).
   ===================================================================== */
var EQUIPO=["Andrés Arbeláez Morales","Juan David Ospina Almansa","Andrea Juliana Martínez Rodrigues","Emmanuel Castaño Vallejo"];

var LALI={
  raza:{t:"«Mejorar la raza»",f:"30 sep. 2024",src:"YouTube",embed:"https://www.youtube-nocookie.com/embed/iYRtkTsi014",url:"https://www.youtube.com/shorts/iYRtkTsi014"},
  existen:{t:"«¿Existen las razas?»",f:"2 jul. 2024",src:"Instagram",embed:"https://www.instagram.com/reel/C87zRWly6zb/embed/",url:"https://www.instagram.com/reel/C87zRWly6zb/"},
  estructural:{t:"«Racismo estructural»",f:"9 ene. 2023",src:"Instagram",embed:"https://www.instagram.com/reel/CnNKE1WJSoX/embed/",url:"https://www.instagram.com/reel/CnNKE1WJSoX/"}
};

var DOMINIOS=[
  {e:"🏛️",t:"Estructural",d:"Opera en las leyes y las instituciones.",ej:"Las decisiones sobre qué territorios reciben inversión y servicios: en Tumaco se habló de la falta de agua potable, de atención médica cercana y de oportunidades de estudio y trabajo."},
  {e:"👮",t:"Disciplinario",d:"Opera en la vigilancia y las sanciones.",ej:"¿A quién se vigila, se señala o se sanciona más? Pensar en el estigma de «zona roja» que cargó Tumaco ayuda a verlo."},
  {e:"📺",t:"Cultural",d:"Opera en las ideas que los medios y otros espacios vuelven normales.",ej:"Noticias que solo mostraban a Tumaco como violencia y pobreza, un Pacífico reducido a música, comida y deporte, o la idea de que las personas negras no son «tan» colombianas."},
  {e:"🗣️",t:"Interpersonal",d:"Opera en el trato cotidiano.",ej:"Frases como «estás mejorando la raza» o «eres muy bonito para ser negro». En el mapa de Tumaco, el icono 💬 las muestra como globos."}
];
var VOCES=[
  {w:"Compañero",q:"Es muy diferente escuchar la canción y disfrutarla, a escucharla prestando atención a lo que realmente se vive."},
  {w:"Compañera",q:"La canción muestra la pobreza, el abandono estatal y la discriminación, pero también el orgullo por la tierra y la cultura. Funciona como crítica social."},
  {w:"Compañero",q:"La canción me hace sentir orgulloso de ser negro, de lo que soy, y me da ganas de mostrarlo."},
  {w:"Compañero",q:"La canción muestra personas negras orgullosas de pertenecer a un pueblo negro. Aunque el día a día sea difícil, es un mensaje de resiliencia."},
  {w:"Reflexión de la clase",q:"Dentro y fuera del país hay quien no cree que las personas negras también son colombianas: solo quieren que les hablen de «mor, parce»."},
  {w:"Compañera",q:"Al Chocó se le ha visto como el departamento de la pobreza. La canción es un llamado al Estado: el Chocó no es tragedia, sigue, persiste y es símbolo de resistencia."},
  {w:"Compañera",q:"Los turistas no querían ir a Tumaco porque las noticias solo mostraban violencia y «zona roja». Esa visión está cambiando, y el Pacífico en general vive lo mismo."},
  {w:"Profesor",q:"El Pacífico implica otras geografías, aunque lo articulan procesos de despojo y racismos estructurales."},
  {w:"Profesor",q:"Se habla de orgullo e identidad, pero también de una posición política que denuncia el racismo estructural. El país ha producido ideas sobre los cuerpos que lo habitan y sobre las zonas que lo representan."}
];

var FRASES=[
  {f:"Pero si todos somos iguales…",d:"Iguales en dignidad y derechos, sí. Pero no todos partimos del mismo lugar: decirlo así borra desigualdades históricas que siguen existiendo."},
  {f:"Eso de la raza ya no existe, es cosa del pasado.",d:"Las razas no existen biológicamente, pero el racismo que produjeron sigue organizando oportunidades: quién accede a empleo, educación o inversión."},
  {f:"Es que aquí no hay racismo, ¡aquí todos nos llevamos bien!",d:"El racismo estructural no depende de que la gente se trate mal: opera en instituciones y en la distribución de recursos aunque haya cordialidad."},
  {f:"Seguro es por falta de esfuerzo… Si se propone, puede salir adelante.",d:"Pone toda la responsabilidad en la persona e ignora el punto de partida: territorios con menos inversión, empleo formal y servicios."},
  {f:"Yo no veo colores, para mí todos son seres humanos.",d:"Suena incluyente, pero no ver el color también es no ver cómo el color ha marcado trayectorias y oportunidades."},
  {f:"Eres muy bonito/a para ser negro/a.",d:"Es un «cumplido» que parte de la idea de que lo negro no es bello: reproduce una jerarquía estética racial."},
  {f:"La raza es solo una cuestión biológica.",d:"La raza fue una invención colonial para clasificar y jerarquizar cuerpos. Su peso es histórico y político, no biológico."},
  {f:"Aquí no hay privilegios, eso es puro cuento.",d:"Agua, comida, buen colegio o empleo cerca no deberían ser privilegios, pero en muchos territorios del Pacífico no están garantizados."},
  {f:"Es que ustedes tienen muchas oportunidades ahora.",d:"Las políticas recientes no borran siglos de exclusión: las brechas en pobreza, empleo y educación siguen presentes."},
  {f:"Hay que mejorar la raza.",v:"raza",d:"Supone que lo blanco es «mejor» y que lo negro hay que corregirlo. Es racismo interiorizado, que se escucha incluso entre personas negras; hay quien felicita a un hombre negro por salir con una mujer blanca diciéndole «estás mejorando la raza»."}
];

var ICONICAS=[
  "A veces uno solo valora el lugar en el que está cuando ha estado en otros lugares.",
  "Desmontemos esos sentidos comunes de que todos partimos del mismo lugar, de que todos tenemos la misma trayectoria y de que todos vivimos del mismo modo. Somos una heterogeneidad de realidades en las que, a partir de nuestra posición de clase social, tenemos realidades radicalmente distintas.",
  "El racismo estructural opera negando ciertas posibilidades."
];

var PREGUNTAS=[
  "¿Qué implicaciones políticas y sociales tiene el racismo para pensar la economía del Pacífico colombiano?",
  "¿De qué manera el racismo estructural limita el acceso de la juventud del Pacífico al mercado laboral formal en sus territorios, específicamente en el ámbito académico?",
  "¿Cómo se manifiesta la brecha socioeconómica en los indicadores de pobreza del Pacífico respecto al interior del país?",
  "¿Quién decide que una característica hace que una persona sea mejor que otra?",
  "¿Por qué considerar como «privilegio» cosas que deberían ser normales, como el acceso al agua o a la comida?"
];

var RESTREPO_URL="https://simehbucket.s3.amazonaws.com/miscfiles/desprecios-que-matan-desigualdad-racismo-violencia-en-colombia-ebook_e9pul5g1.pdf";
var CANCION_URL="https://www.youtube.com/results?search_query=De+d%C3%B3nde+vengo+yo+ChocQuibTown";

function videoLali(k){var v=LALI[k];
  return '<div class="vcard"><div class="vmeta"><span class="vsrc">'+v.src+' · Lali Riascos · '+v.f+'</span><strong>'+v.t+'</strong></div>'
   +'<div class="vframe"><button class="vplay" data-k="'+k+'">▶ Ver video aquí</button><a class="vlink" href="'+v.url+'" target="_blank" rel="noopener">Abrir en '+v.src+' ↗</a></div></div>'}

var memResume=false;
function cargarLali(btn){var v=LALI[btn.dataset.k],box=btn.parentNode;
  if(!aud.paused){memResume=true;aud.pause();}
  box.innerHTML='<iframe src="'+v.embed+'" title="'+v.t+' — Lali Riascos" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe><a class="vlink" href="'+v.url+'" target="_blank" rel="noopener">Abrir en '+v.src+' ↗</a>';}

function seccion(id,titulo,cuerpo){return '<section class="st-sec mem-sec" id="'+id+'"><h3>'+titulo+'</h3>'+cuerpo+'</section>'}

function abrirMemoria(ir){
  var idx=[["mem-cancion","🎵 La canción"],["mem-estructural","🧩 Racismo estructural"],["mem-diverso","🌊 Un Pacífico diverso"],["mem-razas","🧬 ¿Qué son las razas?"],["mem-frases","💬 Frases inocentes"],["mem-debate","⚖️ El debate"],["mem-iconicas","📌 Frases que quedan"],["mem-preguntas","❓ Preguntas"],["mem-lectura","📚 Para profundizar"]];
  var h='<h2 class="st-h2">🎙️ Memoria del aula</h2>'
   +'<p class="st-intro"><strong>Economías del Pacífico: racismo estructural y desigualdades.</strong> Lo que discutimos en clase para leer la economía del Pacífico más allá de las cifras: ¿qué relación existe entre economía y racismo?</p>'
   +'<nav class="mem-indice" aria-label="Partes de la memoria">'+idx.map(function(x){return '<button data-ir="'+x[0]+'">'+x[1]+'</button>'}).join("")+'</nav>'

   +seccion("mem-cancion","🎵 1. Todo empezó con una canción",
     '<p>La clase abrió con <strong>«De dónde vengo yo»</strong> (ChocQuibTown). Escucharla con atención cambió la conversación: no es solo una canción para bailar, es una forma de contar el Pacífico desde adentro.</p>'
     +'<p><a class="btn-link" href="'+CANCION_URL+'" target="_blank" rel="noopener">🎧 Escuchar «De dónde vengo yo» ↗</a></p>'
     +'<div class="voces">'+VOCES.map(function(v){return '<figure class="voz"><p>'+v.q+'</p><footer>— '+v.w+'</footer></figure>'}).join("")+'</div>')

   +seccion("mem-estructural","🧩 2. Racismo estructural: más que actitudes",
     '<blockquote class="cita-prof">«La idea es desmontar un poco la retórica que históricamente se ha leído: que el Pacífico es de gente pobre, de gente que no tiene posibilidades.»<span>— Profesor de la clase guía</span></blockquote>'
     +'<p>El racismo en Colombia sobrepasa las violencias y las actitudes entre personas: ha organizado un Estado nación para que unas personas tengan mayores posibilidades y otras no las tengan.</p>'
     +'<div class="comp"><div class="comp-col"><h4>👤 Discriminación racial</h4><p>Ocurre entre personas: un insulto, un chiste, un trato distinto.</p></div><div class="comp-col"><h4>🏛️ Racismo estructural</h4><p>Opera por medio de las instituciones, las normas y las decisiones sobre qué territorios reciben inversión y servicios.</p></div></div>'
     +'<p><strong>¿Cómo se sostiene?</strong> En clase se retomaron los cuatro dominios de poder de Patricia Hill Collins. Toca cada uno:</p>'
     +'<div class="dominios">'+DOMINIOS.map(function(x,i){return '<button class="dom-btn" data-i="'+i+'"><span aria-hidden="true">'+x.e+'</span>'+x.t+'</button>'}).join("")+'</div><div id="domRes" aria-live="polite"></div>'
     +'<div class="resp"><h4>Lo que dejó la discusión</h4><ul class="puntos"><li>El reconocimiento cultural importa, pero también hacen falta cambios materiales que mejoren las condiciones de vida.</li><li>El Estado tiene responsabilidad y algunos actores locales también tienen un papel. Eso no significa culpar a la población por la desigualdad que enfrenta, ni llamar racismo a todo acto de corrupción.</li></ul></div>')

   +seccion("mem-diverso","🌊 3. El Pacífico no es una sola imagen",
     '<p>Las diferencias entre Guapi, Tumaco y Quibdó muestran que en la región hay realidades urbanas y rurales muy distintas. Un compañero que trabaja en un restaurante puso como ejemplo la riqueza gastronómica de Tumaco, y los profesores advirtieron que mostrar el Pacífico solo por su música, su comida o su deporte deja por fuera buena parte de cómo se vive allí.</p>'
     +'<div class="fotos"><figure class="lamina"><img src="img/tumaco-2007.jpg" alt="Vista aérea de Tumaco: casas sobre el agua y el mar al fondo." loading="lazy"><figcaption>Tumaco, Nariño (2007). Foto del Gobierno de EE. UU., dominio público.</figcaption></figure>'
     +'<figure class="lamina"><img src="img/guapi-2016.jpg" alt="Vista aérea de Guapi junto al río Guapi, rodeado de selva." loading="lazy"><figcaption>Guapi y el río Guapi, Cauca (2016). Foto de GuapiTown, CC BY-SA 4.0.</figcaption></figure></div>')

   +seccion("mem-razas","🧬 4. ¿Qué son las razas? ¿Existen?",
     '<figure class="lamina"><img src="img/razas.jpg" alt="Lámina de clase: ¿Qué son las razas? ¿Biología o un hecho histórico? Las razas no están en la naturaleza, están en la historia." loading="lazy"><figcaption>Lámina de la clase guía.</figcaption></figure>'
     +'<p class="quiz-preg"><strong>Antes de leer, responde:</strong> las razas son…</p>'
     +'<div class="quiz"><button data-r="bio">🧬 Algo biológico</button><button data-r="his">📜 Un hecho histórico</button></div><div id="quizRes" class="quiz-res" aria-live="polite"></div>'
     +'<div class="resp"><h4>Lo que explicó el profesor</h4><ul class="puntos">'
     +'<li>La raza es una <strong>invención colonial</strong> para clasificar, y también una apuesta de economía política: desde ella se produjo riqueza, se organizó una sociedad y se jerarquizaron cuerpos.</li>'
     +'<li>No operó solo desde lo económico (la esclavitud), sino también desde lo religioso y la academia: el <strong>darwinismo social</strong> decía que la forma del cráneo o el tamaño de la nariz definían quién podía pensar.</li>'
     +'<li><strong>Las razas no existen</strong>, pero entenderlas permite ver cómo se produjo la desigualdad desde la modernidad hasta hoy.</li>'
     +'<li>Una compañera lo resumió así: «Existen por la misma sociedad, porque la ha creado».</li></ul></div>'
     +videoLali("existen"))

   +seccion("mem-frases","💬 5. Frases que suenan inocentes… ¿qué hay detrás?",
     '<figure class="lamina"><img src="img/frases.jpg" alt="Lámina de clase con frases cotidianas en globos de diálogo sobre una calle del Pacífico." loading="lazy"><figcaption>Raza, sociedad y vida cotidiana: ideas que circulan, realidades que persisten.</figcaption></figure>'
     +'<p>Estas frases viven en el mapa: en Tumaco, el icono 💬 «Lo que se dice» las pone como globos sobre la ciudad y cada uno revela lo que hay detrás.</p>'
     +(actual==="tumaco"?'<p><button class="mem-link" data-mapa="1">💬 Verlas sobre el mapa de Tumaco</button></p>':'')
     +videoLali("raza"))

   +seccion("mem-debate","⚖️ 6. El debate: ¿contar la realidad es victimizarse?",
     '<p>Dentro de la misma comunidad hay posiciones distintas, y en clase se notó:</p>'
     +'<div class="comp"><div class="comp-col"><h4>🙋‍♀️ Una postura (profesora)</h4><p>Por mejores lugares u oportunidades que se tengan, se sigue siendo la misma persona sencilla y fiel a sus raíces, que quiere salir adelante sin quejarse ni victimizarse.</p></div>'
     +'<div class="comp-col"><h4>🙋 Otra postura (compañeros)</h4><p>Poder decir eso también tiene que ver con tener privilegios. Nombrar las dificultades no siempre es victimizarse: muchas veces es describir una realidad.</p></div></div>')

   +seccion("mem-iconicas","📌 7. Frases que nos quedaron",
     '<div class="iconicas">'+ICONICAS.map(function(q){return '<blockquote class="iconica">«'+q+'»</blockquote>'}).join("")+'</div>'
     +videoLali("estructural"))

   +seccion("mem-preguntas","❓ 8. Preguntas para seguir pensando",
     '<ol class="preguntas">'+PREGUNTAS.map(function(p){return '<li>'+p+'</li>'}).join("")+'</ol>'
     +'<div class="investigacion"><strong>Pregunta de investigación:</strong> ¿Qué tiene que ver el racismo estructural con las muertes violentas de las y los jóvenes del Pacífico?</div>')

   +seccion("mem-lectura","📚 9. Para profundizar",
     '<div class="libro"><span class="ico" aria-hidden="true">📖</span><div><strong>Restrepo, Eduardo (2023).</strong> <em>Desprecios que matan: desigualdad, violencia y racismo en Colombia.</em> Guadalajara: Calas – Universidad de Guadalajara.<br><a class="btn-link" href="'+RESTREPO_URL+'" target="_blank" rel="noopener">Leer el libro (PDF) ↗</a></div></div>')

   +'<p class="firma">Memoria transmediática del equipo: '+EQUIPO.join(", ").replace(/, ([^,]*)$/," y $1")+'.</p>';

  var b=$("membody");b.innerHTML=h;b.scrollTop=0;$("memoria").hidden=false;$("memx").focus();
  b.querySelectorAll("[data-ir]").forEach(function(x){x.addEventListener("click",function(){var t=$(x.dataset.ir);if(t)t.scrollIntoView({behavior:reduce?"auto":"smooth",block:"start"})})});
  b.querySelectorAll(".quiz button").forEach(function(x){x.addEventListener("click",function(){
    var ok=x.dataset.r==="his";b.querySelectorAll(".quiz button").forEach(function(y){y.classList.remove("ok","no")});x.classList.add(ok?"ok":"no");
    $("quizRes").innerHTML='<div class="resp"><h4>'+(ok?"✅ ¡Exacto!":"🤔 Casi, pero no")+'</h4><p>'+(ok
      ?"La idea de raza no surge de la naturaleza, sino de procesos históricos concretos: la colonización, la esclavización, la construcción de naciones y la organización de jerarquías en el mundo."
      :"Durante mucho tiempo se intentó explicar la diferencia entre personas por rasgos físicos, como si existieran «tipos humanos» naturales, fijos e inmutables. Pero las razas no están en la naturaleza: están en la historia.")+'</p><p><em>Nombrar, clasificar, jerarquizar… también es una forma de gobernar.</em></p></div>';})});
  b.querySelectorAll(".burbuja").forEach(function(x){x.addEventListener("click",function(){
    var f=FRASES[+x.dataset.i];b.querySelectorAll(".burbuja").forEach(function(y){y.classList.toggle("on",y===x)});
    $("fraseRes").innerHTML='<div class="resp"><h4>«'+f.f+'»</h4><p><strong>Lo que hay detrás:</strong> '+f.d+'</p></div>';})});
  b.querySelectorAll(".dom-btn").forEach(function(x){x.addEventListener("click",function(){var o=DOMINIOS[+x.dataset.i];
    b.querySelectorAll(".dom-btn").forEach(function(y){y.classList.toggle("on",y===x)});
    $("domRes").innerHTML='<div class="resp"><h4>'+o.e+' Dominio '+o.t.toLowerCase()+'</h4><p>'+o.d+'</p><p><strong>En el Pacífico:</strong> '+o.ej+'</p></div>';})});
  b.querySelectorAll(".vplay").forEach(function(x){x.addEventListener("click",function(){cargarLali(x)})});
  if(ir){var t=$(ir);if(t)setTimeout(function(){t.scrollIntoView({block:"start"})},30);}
}
function cerrarMemoria(){$("membody").innerHTML="";$("memoria").hidden=true;
  if(memResume){aud.play().catch(function(){});}memResume=false;}
$("memx").addEventListener("click",cerrarMemoria);

function abrirCreditos(){
  function iniciales(n){var p=n.split(" ");return (p[0][0]+p[p.length-2][0]).toUpperCase()}
  function lista(a){return '<ul class="fuentes">'+a.map(function(x){return '<li>'+x+'</li>'}).join("")+'</ul>'}
  function ln(t,u){return '<a href="'+u+'" target="_blank" rel="noopener">'+t+'</a>'}
  var h='<h2 class="st-h2">👥 Créditos y fuentes</h2>'
   +'<p class="st-intro">Infografía interactiva <strong>«Economías del Pacífico: racismo estructural y desigualdades»</strong>: trabajo, desigualdad y movilidad entre Tumaco e Ipiales.</p>'
   +'<section class="st-sec"><h3>Hecha por</h3><div class="equipo">'+EQUIPO.map(function(n){return '<div class="persona"><span class="ini" aria-hidden="true">'+iniciales(n)+'</span><span>'+n+'</span></div>'}).join("")+'</div></section>'
   +'<section class="st-sec"><h3>📊 Datos y estadísticas</h3>'+lista([
      "Plan de Desarrollo Distrital de Tumaco 2024-2027 (población, composición étnica, ruralidad, víctimas RUV-SISPRO).",
      "DANE: proyecciones de población (Censo 2018), proyecciones por pertenencia étnica, mercado laboral y GEIH.",
      "Universidad de Nariño (CEDRE): Encuesta Socioeconómica de Tumaco 2024 y Contexto de Ipiales.",
      "Migración Colombia, citada por la Procuraduría General de la Nación (2024): movimientos por Rumichaca.",
      "OIM (2024): Diagnóstico de Ipiales. Cámara de Comercio de Ipiales (2024).",
      "Concejo Municipal de Tumaco (2024): pobreza multidimensional."])+'</section>'
   +'<section class="st-sec"><h3>📰 Contexto y prensa</h3>'+lista([
      "Radio Nacional de Colombia (2026): cacao en el Consejo Comunitario Rescate Las Varas.",
      "La Silla Vacía: «¿Pa’ dónde vamos, pueblo?» (2025) y «Tumaco duele» (2017)."])+'</section>'
   +'<section class="st-sec"><h3>🎙️ Memoria del aula y lecturas</h3>'+lista([
      "Hill Collins, P.: los cuatro dominios de poder (estructural, disciplinario, cultural e interpersonal), retomados en la clase guía.",
      "Fotos: Tumaco, Nariño (2007), Gobierno de EE. UU., dominio público; Guapi y el río Guapi, Cauca (2016), GuapiTown, CC BY-SA 4.0.",
      "Memoria transmediática de la clase guía: canción «De dónde vengo yo» (ChocQuibTown), debate sobre raza y racismo estructural, láminas de clase.",
      "Restrepo, E. (2023). <em>Desprecios que matan: desigualdad, violencia y racismo en Colombia</em>. Calas – Universidad de Guadalajara. "+ln("PDF ↗",RESTREPO_URL),
      "Lali Riascos: "+ln("«Mejorar la raza» (2024)",LALI.raza.url)+", "+ln("«¿Existen las razas?» (2024)",LALI.existen.url)+", "+ln("«Racismo estructural» (2023)",LALI.estructural.url)+"."])+'</section>'
   +'<section class="st-sec"><h3>⛰️ Ipiales: pueblos, mestizaje y migración</h3>'+lista([
      "Revista Sociológico (UNAD): el resguardo de Ipiales dentro del territorio de los Pastos (22 municipios del sur de Nariño). Ministerio de Cultura: caracterización del pueblo Pasto.",
      "Chamorro Rosero, M. (2025). Desindigenización y reindigenización en los Andes colombianos: Gualmatán. <em>Revista Faculdade de Direito</em>, 49(1).",
      "Cancillería de Colombia (2019): migrantes venezolanos represados en Ipiales y declaratoria de calamidad pública.",
      "La República (2020): campaña de la OIM «Juntos Más Grandes» contra la xenofobia, con foco en Ipiales.",
      "Martínez Hoyos, M. F. y otros (2015). Estudiantes afrocolombianos en la Universidad de Nariño: prejuicios, estereotipos y discriminación. <em>Plumilla Educativa</em>."])+'</section>'
   +'<section class="st-sec"><h3>🎬 Material audiovisual</h3>'+lista([
      ln("Documental: mujeres, trabajo y racismo estructural en Tumaco","https://www.youtube.com/watch?v=fZxi6eHPjyY"),
      ln("Riqueza territorial, pobreza y racismo estructural","https://www.youtube.com/watch?v=tvfxa1NxTqk"),
      ln("Reportaje: restricciones fronterizas y movilidad","https://www.youtube.com/watch?v=001qzB0kaDg"),
      "TikToks sobre racismo estructural y Tumaco: "+["ZSsU55u8v","ZSsU5T9r7","ZSsUa6bJ8","ZSsUaJWV4","ZSsUaRagQ"].map(function(c,i){return ln("video "+(i+1),"https://vt.tiktok.com/"+c+"/")}).join(", ")+".",
      "Canciones de fondo: himnos y canciones de Colombia, Tumaco e Ipiales seleccionadas por el equipo."])+'</section>'
   +'<section class="st-sec"><h3>🗺️ Mapas</h3>'+lista([
      "Vista de calle: Google Maps Street View (Maps Embed API).",
      "Formas de Tumaco e Ipiales dibujadas a partir de Google Maps; mapa e ilustraciones hechos por el equipo en SVG."])+'</section>';
  var b=$("crbody");b.innerHTML=h;b.scrollTop=0;$("creditos").hidden=false;$("crx").focus();
}
function cerrarCreditos(){$("creditos").hidden=true}
$("crx").addEventListener("click",cerrarCreditos);
$("btnCred").addEventListener("click",abrirCreditos);
/* botones con data-open dentro de otros paneles (datos, análisis) */
document.addEventListener("click",function(e){var x=e.target.closest&&e.target.closest("[data-open]");if(!x)return;
  if(x.dataset.open==="memoria")abrirMemoria(x.dataset.s);else if(x.dataset.open==="creditos")abrirCreditos();});

/* ===== TUMACO: "Lo que se dice" — frases que suenan inocentes como globos sobre el mapa ===== */
var COL_GLOBO=[["#fff3d6","#12303a"],["#c8643c","#fff3d6"],["#4f6b4a","#fff3d6"]];
function corto(t,n){return t.length>n?t.slice(0,n-1).replace(/[\s,.]+$/,"")+"…":t}
function mostrarFrases(id){
  ocultarAudiovisuales();capa=[mostrarFrases,id];$("item").hidden=false;$("it").textContent="💬 Frases que suenan inocentes… ¿qué hay detrás?";
  $("ix").innerHTML='Son frases que se escuchan en la calle, también en Tumaco. Toca un globo para ver lo que hay detrás. <button class="mini-link" data-open="memoria">🎙️ Ver la clase completa</button>';
  var pos=posicionesAV(id,FRASES.length,211,{zonas:["#tu","#tb","#tc","#ta"],hw:84,top:28,bot:42});
  var g=document.createElementNS(NS,"g");g.setAttribute("id","fr-markers");
  FRASES.forEach(function(f,i){var p=pos[i];if(!p)return;var c=COL_GLOBO[i%3],m=document.createElementNS(NS,"g");
    m.setAttribute("class","fr-marker");m.setAttribute("tabindex","0");m.setAttribute("role","button");m.setAttribute("aria-label","Frase: "+f.f);
    m.setAttribute("transform","translate("+p[0]+" "+p[1]+") rotate("+((i%2?1:-1)*3)+")");
    m.innerHTML='<ellipse class="fr-pulse" rx="60" ry="24"/><path class="fr-globo" d="M-70 -24h140a12 12 0 0 1 12 12v22a12 12 0 0 1-12 12h-100l-20 16 3-16h-23a12 12 0 0 1-12-12v-22a12 12 0 0 1 12-12z" fill="'+c[0]+'"/>'
      +'<text class="fr-txt" text-anchor="middle" y="5" fill="'+c[1]+'">«'+corto(f.f,19)+'»</text>';
    activable(m,(function(x){return function(){verFrase(x)}})(f));g.appendChild(m);
  });cv.appendChild(g);
}
function verFrase(f){$("item").hidden=false;$("it").textContent="💬 «"+f.f+"»";
  $("ix").innerHTML='<strong>Lo que hay detrás:</strong> '+f.d+(f.v?' <button class="mini-link" data-video="'+f.v+'">▶ Ver «Mejorar la raza» (Lali Riascos)</button>':'')+' <button class="mini-link" data-open="memoria">🎙️ Clase completa</button>';}
document.addEventListener("click",function(e){var x=e.target.closest&&e.target.closest("[data-video],[data-mapa]");if(!x)return;
  if(x.dataset.video){var v=LALI[x.dataset.video];abrirVideo({icon:"📱",title:v.t+" — Lali Riascos",embed:v.embed,type:"vertical"});}
  else{cerrarMemoria();if(actual==="tumaco")mostrarFrases("tumaco");}});
