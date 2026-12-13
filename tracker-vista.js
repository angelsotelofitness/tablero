/* Pestaña "Success Tracker" (desde el 10 nov 2026): el Success Tracker v2 graficado. Los números llegan de tracker.js; aquí solo se dibujan.
   11 nov 2026 (Angel): absorbe lo que funcionaba de Negocio (totales, tendencia de 3 meses, Diagnóstico Dominó, dinero mes con mes).
   Tasas al estilo de Negocio: un punto y su número por mes o semana, franja del rango Bluehackers y la tasa acumulada a la fecha.
   Conteos, dinero y valores con ceros o negativos en barras (apiladas por fuente cuando cuadran). Acumulados contra meta en línea. */
(function(){
  var G=function(){return window.ASFN.graf};
  var MES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'],DIA=['dom','lun','mar','mié','jue','vie','sáb'];
  var norm=function(s){return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/\s+/g,' ').trim()};
  // Fila del mes por el inicio de su etiqueta (como en el tracker)
  function F(m,pre){if(!m)return null;var p=norm(pre);for(var i=0;i<m.filas.length;i++){if(norm(m.filas[i].et).indexOf(p)===0)return m.filas[i]}return null}
  var tot=function(m,pre){var f=F(m,pre);return f?f.total:null};
  var X100=function(n){return n==null?'—':(Math.round(n*100)/100)+'x'};
  var X1=function(n){return n==null?'—':n.toFixed(1)+'x'};
  function fmtDe(f){var g=G();if(!f)return g.nn;if(f.pct||/^\s*%/.test(f.et))return g.pc;if(/^\s*\$/.test(f.et))return g.din;if(/^# (return|roi)/i.test(f.et))return X100;return g.nn}
  var esTasa=function(f){return f&&(f.pct||/^\s*%/.test(f.et))};
  var FUENTES=[['DM','DM (anuncios)','var(--p1)'],['HO','Hiperorgánico','var(--p2)'],['O','Orgánico','var(--p3)'],['Otro','Booking funnel','var(--p4)']];
  var subDe=function(f,k){return f&&f.sub?f.sub.filter(function(s){return s.fuente===k})[0]:null};
  var corta=function(et){return String(et).replace(/\s*\((target|meta)[^)]*\)/ig,'').replace(/\s*\[[^\]]*\]/g,'').replace(/^[#$%]\s*/,'').trim()};
  var fDia=function(f){var d=new Date(f+'T12:00');return DIA[d.getDay()]+' '+d.getDate()+' '+MES[d.getMonth()]};
  var hoyISO=function(){return new Date().toLocaleDateString('sv')};
  var div=function(a,b){return a==null||!b?null:a/b*100};
  var suma=function(l){var x=l.filter(function(v){return v!=null});return x.length?x.reduce(function(a,b){return a+b},0):null};

  // Rangos Bluehackers de cada tasa (contexto/bluehackers 07 y 20; los mismos que usaba Negocio)
  // Filas del tracker (11 nov 2026, Angel): close rate calificados = ventas ÷ ofertas a calificados (el que manda, rango BH);
  // close rate total = ventas ÷ show ups; commitment = (ventas + reservas) ÷ ofertas a calificados.
  var CR_CAL='%Close Rate calificados',CR_TOT='%Close Rate total',COMMIT='% Commitment';
  var BK=null; // Bookings resumido (porMes, porDia) del tracker
  var ofcMes=function(m){var x=BK&&BK.porMes?BK.porMes[m.id]:null;return x?x.ofertasCalif:null};
  var RANGOS=[['%show up rate',[65,75],'BH 65 a 75%'],['%close rate calificados',[25,30],'BH 25 a 30%'],['% offers',[90,100],'BH +90%'],['%dm to booking',[5,10],'BH 5 a 10%'],['%booking offer to booking',[50,70],'BH 50 a 70%'],['% cash collected',[50,100],'BH más de 50%']];
  var rangoDe=function(et){var n=norm(et);for(var i=0;i<RANGOS.length;i++)if(n.indexOf(RANGOS[i][0])===0)return RANGOS[i];return null};
  // Verde en el rango, ámbar cerca (75% del piso), rojo lejos
  var colorRango=function(v,r){if(v==null||!r)return null;return v>=r[0]?'var(--ok)':v>=r[0]*.75?'var(--med)':'var(--mal)'};

  /* Estilos propios de esta pestaña */
  var CSS='.kp2{display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:10px;margin:12px 0}'+
    '.k2{background:var(--s1);border:1px solid var(--line);border-top:4px solid var(--c,var(--p1));padding:14px 16px;min-width:0}'+
    '.k2 span{display:block;font-size:12px;color:var(--mid)}'+
    '.k2 b{display:block;font-size:28px;font-weight:600;line-height:1.2;color:var(--c,var(--fg));font-variant-numeric:tabular-nums;white-space:nowrap;margin-top:2px}'+
    '.k2 small{display:block;font-size:11.5px;color:var(--mid);margin-top:2px}'+
    '.k2 em{display:inline-block;font-style:normal;font-size:11.5px;font-weight:600;padding:2px 9px;border-radius:999px;margin-top:7px;background:var(--s2);color:var(--mid)}'+
    '.k2 em.up{background:color-mix(in srgb,var(--ok) 18%,transparent);color:var(--ok)}.k2 em.dn{background:color-mix(in srgb,var(--mal) 18%,transparent);color:var(--mal)}'+
    '.vl{font-size:12.5px;font-weight:600;font-variant-numeric:tabular-nums}.vg{font-size:15px;font-weight:700;font-variant-numeric:tabular-nums}'+
    '.rng{fill:var(--ok);fill-opacity:.13}.rngT{fill:var(--ok);font-size:11px;font-weight:600}'+
    '.dmh{width:100%;border-collapse:separate;border-spacing:3px;font-size:13px;min-width:620px}'+
    '.dmh th{font-size:11px;color:var(--mid);font-weight:500;text-align:center;padding:4px}.dmh th:first-child{text-align:left}'+
    '.dmh td{text-align:center;padding:9px 6px;font-weight:600;font-variant-numeric:tabular-nums;border-radius:4px;white-space:nowrap}'+
    '.dmh td.k{text-align:left;font-weight:500;color:var(--fg);background:none}.dmh td.k small{display:block;color:var(--mid);font-weight:400;font-size:11px}'+
    '.dmh td.ok{background:color-mix(in srgb,var(--ok) 22%,transparent);color:var(--ok)}'+
    '.dmh td.medio{background:color-mix(in srgb,var(--med) 22%,transparent);color:var(--medT)}'+
    '.dmh td.bajo{background:color-mix(in srgb,var(--mal) 20%,transparent);color:var(--mal)}'+
    '.dmh td.sin{background:var(--s2);color:var(--mid);font-weight:400}.dmh td.pal{box-shadow:inset 0 0 0 2px var(--mal)}'+
    '.dmh tr.pl td{font-size:11.5px;font-weight:500;color:var(--mal);background:none;white-space:normal}'+
    '.pal2{margin-top:14px;padding:12px 14px;border-left:4px solid var(--mal);background:color-mix(in srgb,var(--mal) 8%,transparent)}.pal2 b{color:var(--mal)}.pal2 ul{margin:6px 0 0 18px;padding:0;font-size:13px}';
  // Van en <head> una sola vez (si fueran dentro de la vista se perderían al volver a dibujarla)
  CSS+='.ef{display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:0;margin:14px 0 6px;border:1px solid var(--line);background:var(--s1)}'+
    '.ef>div{position:relative;padding:14px 14px 12px 18px;min-width:0;border-left:1px solid var(--line)}.ef>div:first-child{border-left:0}'+
    '.ef>div:not(:first-child)::before{content:"›";position:absolute;left:-7px;top:38%;width:14px;height:14px;line-height:12px;text-align:center;font-size:15px;color:var(--mid);background:var(--s1);border-radius:50%}'+
    '.ef span{display:block;font-size:11.5px;color:var(--mid);min-height:16px}'+
    '.ef b{display:block;font-size:30px;font-weight:700;line-height:1.15;color:var(--c);font-variant-numeric:tabular-nums;white-space:nowrap}'+
    '.ef b.m{font-size:22px;padding-top:6px}.ef .cb{font-size:20px;line-height:1.3}.ef .cb small{font-size:11px;color:var(--mid);font-weight:400;margin-left:4px}'+
    '.ef u{display:block;height:5px;background:var(--s2);margin:8px 0 7px;text-decoration:none}.ef u i{display:block;height:100%;background:var(--c)}'+
    '.ef em{display:inline-block;font-style:normal;font-size:12px;font-weight:700;padding:2px 8px;border-radius:999px;background:color-mix(in srgb,var(--c) 16%,transparent);color:var(--c)}'+
    '.ef small.q{display:block;font-size:10.5px;color:var(--mid);margin-top:4px}';
  function estilos(){if(!document.getElementById('asft-css')){var e=document.createElement('style');e.id='asft-css';e.textContent=CSS;document.head.appendChild(e)}return ''}

  /* Tarjetas de arriba: número grande en color, con su chip de cambio. l: [{t,v,sub,c,d:{tx,bien}}] */
  function kpis(l){return '<div class="kp2">'+l.map(function(x){var g=G();
    return '<div class="k2" style="--c:'+(x.c||'var(--fg)')+'"><span>'+g.esc(x.t)+'</span><b>'+g.esc(x.v)+'</b>'+(x.sub?'<small>'+g.esc(x.sub)+'</small>':'')+(x.d?'<em class="'+(x.d.bien===true?'up':x.d.bien===false?'dn':'')+'">'+g.esc(x.d.tx)+'</em>':'')+'</div>'}).join('')+'</div>'}

  var uid=0;
  function bonito(x){if(!(x>0))return 1;var p=Math.pow(10,Math.floor(Math.log10(x))),f=x/p;return (f<=1?1:f<=1.2?1.2:f<=1.6?1.6:f<=2?2:f<=2.5?2.5:f<=4?4:f<=5?5:f<=8?8:10)*p}

  /* Franjas por semana (lunes a domingo), como las fases del cliente. edge(i) = x donde empieza el punto i. */
  function bandasSem(fechas,n,edge,T,H,B,W,enCurso){
    var s='',ini=[0],hoy=hoyISO();fechas.forEach(function(f,i){if(i&&new Date(f+'T12:00').getDay()===1)ini.push(i)});
    ini.forEach(function(a,k){var b=k+1<ini.length?ini[k+1]:n,x0=edge(a),x1=edge(b),cur=enCurso&&fechas[a]<=hoy&&hoy<=fechas[b-1];
      if(k%2===1)s+='<rect class="ban" x="'+x0+'" y="'+(T-4)+'" width="'+(x1-x0)+'" height="'+(H-T-B+4)+'"/>';
      if(k)s+='<line class="hito" x1="'+x0+'" x2="'+x0+'" y1="'+(T-4)+'" y2="'+(H-B)+'"/>';
      s+='<text class="tag" x="'+(x0+6)+'" y="16">'+(W>700?'Semana '+(k+1)+(cur?' · en curso':''):'S'+(k+1)+(cur?' · hoy':''))+'</text>'});
    return s;
  }

  /* Curva: línea recta de punto a punto con área degradada (acumulados contra meta). Se queda para reels y setting. */
  function curva(et,S,o){
    o=o||{};var g=G(),fm=o.fmt||g.nn,n=et.length;
    S=S.filter(function(s){return s.v.some(function(x){return x!=null})});
    if(!S.length||!n)return g.sinDato;
    var W=o.w||1100,H=o.h||(W>700?300:260),L=W>700?58:50,R=W>700?78:66,T=o.fechas?34:18,B=28;
    var meta=o.meta?(Array.isArray(o.meta.v)?o.meta.v:et.map(function(){return o.meta.v})):null;
    var vals=[];S.forEach(function(s){s.v.forEach(function(x){if(x!=null)vals.push(x)})});if(meta)vals=vals.concat(meta);
    var mn=Math.min(0,Math.min.apply(null,vals)),mx=o.max||bonito(Math.max.apply(null,vals)*1.1);if(mx<=mn)mx=mn+1;
    var X=function(i){return L+(W-L-R)*(n>1?i/(n-1):.5)},Y=function(v){return T+(H-T-B)*(mx-v)/(mx-mn)};
    var s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+g.esc(o.alt||'Curva en el tiempo')+'"><defs>';
    var ids=S.map(function(x){var id='tg'+(++uid);s+='<linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:'+x.c+';stop-opacity:'+(S.length>2?.12:.30)+'"/><stop offset="1" style="stop-color:'+x.c+';stop-opacity:0"/></linearGradient>';return id});
    s+='</defs>';
    if(o.fechas)s+=bandasSem(o.fechas,n,function(i){return i<=0?L-8:i>=n?W-R+8:(X(i-1)+X(i))/2},T,H,B,W,o.enCurso);
    for(var k=0;k<=4;k++){var v=mn+(mx-mn)*k/4;s+='<line class="gl" x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(v)+'" y2="'+Y(v)+'"/><text x="'+(L-8)+'" y="'+(Y(v)+4)+'" text-anchor="end">'+fm(v)+'</text>'}
    var cada=o.cada||Math.max(1,Math.ceil(n/(W>700?18:9)));
    et.forEach(function(t,i){if(i%cada===0||i===n-1&&n<=12)s+='<text x="'+X(i)+'" y="'+(H-8)+'" text-anchor="middle">'+g.esc(t)+'</text>'});
    if(meta){s+='<path class="meta" fill="none" d="'+meta.map(function(v,i){return (i?'L':'M')+X(i)+' '+Y(v)}).join('')+'"/>';
      s+='<text class="fuerte" x="'+(X(n-1)+8)+'" y="'+(Y(meta[n-1])+4)+'" style="fill:var(--mid)">'+g.esc(o.meta.tx||fm(meta[n-1]))+'</text>'}
    var fines=[];
    S.forEach(function(x,si){
      var tramos=[],tr=[];x.v.forEach(function(v,i){if(v==null){if(tr.length)tramos.push(tr);tr=[];return}tr.push([X(i),Y(v),v,i])});if(tr.length)tramos.push(tr);
      tramos.forEach(function(p){
        var d='M'+p[0][0]+' '+p[0][1];for(var j=1;j<p.length;j++)d+=' L'+p[j][0]+' '+p[j][1];
        if(p.length>1)s+='<path d="'+d+' L'+p[p.length-1][0]+' '+Y(mn)+' L'+p[0][0]+' '+Y(mn)+' Z" style="fill:url(#'+ids[si]+')"/>';
        s+='<path class="trazo draw" pathLength="1" d="'+d+'" style="stroke:'+x.c+'"/>';
        if(n<=45)p.forEach(function(q){s+='<circle cx="'+q[0]+'" cy="'+q[1]+'" r="2.4" style="fill:'+x.c+';opacity:.55"/>'});
      });
      var u=tramos[tramos.length-1];u=u[u.length-1];fines.push({x:u[0],y:u[1],v:u[2],c:x.c});
    });
    fines.sort(function(a,b){return a.y-b.y});fines.forEach(function(e,j){e.ty=j&&e.y-fines[j-1].ty<15?fines[j-1].ty+15:e.y});
    fines.forEach(function(e){s+='<circle class="fin" cx="'+e.x+'" cy="'+e.y+'" r="5.5" style="fill:'+e.c+'"/><text class="vg" x="'+(e.x+11)+'" y="'+(e.ty+5)+'" style="fill:'+e.c+'">'+fm(e.v)+'</text>'});
    var paso=(W-L-R)/Math.max(n-1,1);
    et.forEach(function(t,i){var tip='<b>'+g.esc(o.fechas?fDia(o.fechas[i]):t)+'</b>'+S.map(function(x){return '<br>'+g.esc(x.n)+': '+fm(x.v[i])}).join('')+(meta?'<br>'+g.esc(o.meta.nombre||'Meta')+': '+fm(meta[i]):'')+(o.extra?'<br>'+o.extra(i):'');
      s+='<rect class="hit" x="'+(X(i)-paso/2)+'" y="'+T+'" width="'+paso+'" height="'+(H-T-B)+'" data-tip="'+g.esc(tip)+'"/>'});
    s+='</svg>';
    return (S.length>1||meta?g.leyenda(S.map(function(x){return {n:x.n,c:x.c}}).concat(meta?[{n:o.meta.nombre||'Meta',c:'var(--mid)'}]:[])):'')+s;
  }

  /* Tasa, al estilo de Negocio: cada punto con su número, en verde, ámbar o rojo según el rango Bluehackers (la franja verde).
     S: [{n,c,v,dash}] la serie con dash es la tasa acumulada a la fecha. o: {w,h,rango,fmt,fechas,enCurso,max,alt} */
  function tasa(et,S,o){
    o=o||{};var g=G(),fm=o.fmt||g.pc,n=et.length,r=o.rango;
    S=S.filter(function(s){return s.v.some(function(x){return x!=null})});
    if(!S.length||!n)return g.sinDato;
    var W=o.w||560,H=o.h||(W>700?280:250),L=44,R=W>700?96:70,T=o.fechas?36:26,B=28;
    var vals=[];S.forEach(function(s){s.v.forEach(function(x){if(x!=null)vals.push(x)})});
    var top=Math.max.apply(null,vals.concat(r?[Math.min(r[1],Math.max(r[0]*1.3,Math.max.apply(null,vals)))]:[]));
    var mx=o.max||(top>60?Math.max(100,bonito(top*1.08)):bonito(top*1.25)),mn=Math.min(0,Math.min.apply(null,vals));
    var X=function(i){return L+(W-L-R)*(n>1?i/(n-1):.5)},Y=function(v){return T+(H-T-B)*(mx-v)/(mx-mn)};
    var s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+g.esc(o.alt||'Tasa en el tiempo')+'">';
    if(o.fechas)s+=bandasSem(o.fechas,n,function(i){return i<=0?L-8:i>=n?W-R+8:(X(i-1)+X(i))/2},T,H,B,W,o.enCurso);
    if(r){var y1=Y(Math.min(r[1],mx)),y0=Y(r[0]);s+='<rect class="rng" x="'+L+'" width="'+(W-L-R)+'" y="'+y1+'" height="'+(y0-y1)+'"/><text class="rngT" x="'+(W-R+8)+'" y="'+((y0+y1)/2+4)+'">'+g.esc(o.rangoTx||'Rango BH')+'</text>'}
    [mn,(mn+mx)/2,mx].forEach(function(v){s+='<line class="gl" x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(v)+'" y2="'+Y(v)+'"/><text x="'+(L-8)+'" y="'+(Y(v)+4)+'" text-anchor="end">'+fm(v)+'</text>'});
    var cada=Math.max(1,Math.ceil(n/(W>700?18:10)));
    et.forEach(function(t,i){if(i%cada===0||n<=14)s+='<text x="'+X(i)+'" y="'+(H-8)+'" text-anchor="middle">'+g.esc(t)+'</text>'});
    // ¿Qué puntos llevan número? Todos si son pocos; si es día por día, el cierre de cada semana y el último
    var ultimo=function(v){for(var i=v.length-1;i>=0;i--)if(v[i]!=null)return i;return -1};
    var lleva=function(v,i){if(v[i]==null)return false;if(n<=14)return true;if(i===ultimo(v))return true;return o.fechas?new Date(o.fechas[i]+'T12:00').getDay()===0:i%cada===0};
    S.forEach(function(x){
      var d='',pen=false;x.v.forEach(function(v,i){if(v==null){pen=false;return}d+=(pen?' L':'M')+X(i)+' '+Y(v);pen=true});
      s+='<path class="trazo draw" pathLength="1" d="'+d+'" style="stroke:'+x.c+(x.dash?';stroke-dasharray:6 5;stroke-width:2;opacity:.85':';stroke-width:3')+'"/>';
    });
    S.forEach(function(x){
      var u=ultimo(x.v);
      x.v.forEach(function(v,i){if(v==null)return;
        if(x.dash){if(i===u)s+='<circle cx="'+X(i)+'" cy="'+Y(v)+'" r="4" style="fill:'+x.c+'"/><text class="vl" x="'+(X(i)+8)+'" y="'+(Y(v)+14)+'" style="fill:'+x.c+'">'+fm(v)+' acum.</text>';return}
        var c=colorRango(v,r)||x.c;
        s+='<circle cx="'+X(i)+'" cy="'+Y(v)+'" r="'+(i===u?6:4.5)+'" style="fill:'+c+';stroke:var(--s1);stroke-width:2"/>';
        if(lleva(x.v,i))s+='<text class="'+(i===u?'vg':'vl')+'" x="'+X(i)+'" y="'+(Y(v)-10)+'" text-anchor="middle" style="fill:'+c+'">'+fm(v)+'</text>';
      });
    });
    var paso=(W-L-R)/Math.max(n-1,1);
    et.forEach(function(t,i){var tip='<b>'+g.esc(o.fechas?fDia(o.fechas[i]):t)+'</b>'+S.map(function(x){return '<br>'+g.esc(x.n)+': '+fm(x.v[i])}).join('')+(r?'<br>Rango: '+g.esc(o.rangoTx||''):'')+(o.extra?'<br>'+o.extra(i):'');
      s+='<rect class="hit" x="'+(X(i)-paso/2)+'" y="'+T+'" width="'+paso+'" height="'+(H-T-B)+'" data-tip="'+g.esc(tip)+'"/>'});
    s+='</svg>';
    var ley=S.map(function(x){return {n:x.n,c:x.c}});
    if(r)ley.push({n:'En rango',c:'var(--ok)'},{n:'Cerca',c:'var(--med)'},{n:'Lejos',c:'var(--mal)'});
    return (ley.length>1?g.leyenda(ley):'')+s;
  }

  /* Barras: conteos y dinero. Varias series se apilan (DM, HO, O, Otro). Los negativos bajan en rojo.
     o: {w,h,fmt,fechas,enCurso,meta:{v,nombre,tx},alt,extra(i)} */
  function barrasT(et,S,o){
    o=o||{};var g=G(),fm=o.fmt||g.nn,n=et.length;
    S=S.filter(function(s){return s.v.some(function(x){return x!=null&&x!==0})});
    if(!S.length||!n)return g.sinDato;
    var W=o.w||560,H=o.h||(W>700?280:240),meta=o.meta?(Array.isArray(o.meta.v)?o.meta.v:et.map(function(){return o.meta.v})):null;
    var L=46,R=meta?(W>700?70:56):14,T=o.fechas?36:24,B=28;
    var pos=et.map(function(t,i){return S.reduce(function(a,x){return a+Math.max(x.v[i]||0,0)},0)}),neg=et.map(function(t,i){return S.reduce(function(a,x){return a+Math.min(x.v[i]||0,0)},0)});
    var mx=bonito(Math.max.apply(null,pos.concat(meta||[]).concat([0]))*1.15)||1,lo=Math.min.apply(null,neg),mn=lo<0?-bonito(-lo*1.2):0;
    var paso=(W-L-R)/n,bw=Math.max(2,Math.min(40,paso*.68)),cx=function(i){return L+paso*i+paso/2},Y=function(v){return T+(H-T-B)*(mx-v)/(mx-mn)};
    var s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+g.esc(o.alt||'Barras')+'">';
    if(o.fechas)s+=bandasSem(o.fechas,n,function(i){return L+paso*i},T,H,B,W,o.enCurso);
    var hoy=hoyISO();if(o.fechas){var ih=o.fechas.indexOf(hoy);if(ih>=0)s+='<rect x="'+(L+paso*ih)+'" y="'+(T-4)+'" width="'+paso+'" height="'+(H-T-B+4)+'" style="fill:var(--fg);fill-opacity:.06"/>'}
    (mn<0?[mn,0,mx]:[0,mx/2,mx]).forEach(function(v){s+='<line class="gl" x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(v)+'" y2="'+Y(v)+'"/><text x="'+(L-8)+'" y="'+(Y(v)+4)+'" text-anchor="end">'+fm(v)+'</text>'});
    var cada=Math.max(1,Math.ceil(n/(W>700?18:11)));
    et.forEach(function(t,i){
      var up=0,dn=0;
      S.forEach(function(x){var v=x.v[i];if(!v)return;var a,b;if(v>0){a=Y(up+v);b=Y(up);up+=v}else{a=Y(dn);b=Y(dn+v);dn+=v}
        s+='<rect x="'+(cx(i)-bw/2)+'" y="'+a+'" width="'+bw+'" height="'+Math.max(b-a,1.5)+'" rx="2" style="fill:'+(v<0?'var(--mal)':x.c)+'"/>'});
      var t2=pos[i]+neg[i];
      if(t2&&paso>=10){var fs=paso>=24?'vl':'vl',yy=t2<0?Y(neg[i])+13:Y(pos[i])-5,txt=fm(t2);if(paso<18&&txt.length>3)txt='';
        if(txt)s+='<text class="'+fs+'" x="'+cx(i)+'" y="'+yy+'" text-anchor="middle" style="fill:'+(t2<0?'var(--mal)':'var(--fg)')+(paso<16?';font-size:9px':'')+'">'+txt+'</text>'}
      if(i%cada===0||n<=14)s+='<text x="'+cx(i)+'" y="'+(H-8)+'" text-anchor="middle">'+g.esc(t)+'</text>';
    });
    if(meta){s+='<path class="meta" fill="none" d="'+meta.map(function(v,i){return (i?'L':'M')+(L+paso*i)+' '+Y(v)+' L'+(L+paso*(i+1))+' '+Y(v)}).join('')+'"/><text class="fuerte" x="'+(W-R+6)+'" y="'+(Y(meta[n-1])+4)+'" style="fill:var(--mid)">'+g.esc(o.meta.tx||'Meta')+'</text>'}
    et.forEach(function(t,i){var tip='<b>'+g.esc(o.fechas?fDia(o.fechas[i]):t)+'</b>'+(S.length>1?S.map(function(x){return '<br>'+g.esc(x.n)+': '+fm(x.v[i])}).join('')+'<br><b>Total: '+fm(pos[i]+neg[i])+'</b>':'<br>'+fm(S[0].v[i]))+(meta?'<br>'+g.esc(o.meta.nombre||'Meta')+': '+fm(meta[i]):'')+(o.extra?'<br>'+o.extra(i):'');
      s+='<rect class="hit" x="'+(L+paso*i)+'" y="'+T+'" width="'+paso+'" height="'+(H-T-B)+'" data-tip="'+g.esc(tip)+'"/>'});
    s+='</svg>';
    var ley=S.length>1?S.map(function(x){return {n:x.n,c:x.c}}):[];if(meta)ley.push({n:o.meta.nombre||'Meta',c:'var(--mid)'});
    return (ley.length?g.leyenda(ley):'')+s;
  }

  /* ---------- Diagnóstico Dominó: el número más lejos de su rango BH es la palanca ---------- */
  var DOMINO=[
    {k:'Asistencia',meta:70,palanca:'Palanca #4 · No asisten',hacer:['Confirmar apenas agenden','Máximo 72 horas entre agendar y llamada','Recordar el por qué de la llamada, no solo el link'],v:function(m){return tot(m,'%Show Up Rate')}},
    {k:'Ofertas',meta:90,palanca:'Palanca #5 · Offer rate',hacer:['Presentar oferta en toda llamada calificada','No descartar por corazonada'],v:function(m){return div(tot(m,'# Offers'),tot(m,'# Show Ups'))}},
    {k:'Cierre',meta:25,palanca:'Palanca #5 · No compran',hacer:['Filtro financiero antes de mandar el link','Aislar la objeción antes de responder','Link de pago listo y cobro en vivo','Revisar 2 llamadas perdidas por semana en Fathom'],v:function(m){return tot(m,CR_CAL)}},
    {k:'Cobrado por adelantado',meta:50,palanca:'Palanca #6 · Pagan poco',hacer:['Premiar el contado','Reserva con plazo, con ok de Angel'],v:function(m){return tot(m,'% Cash Collected')}},
    {k:'Costo por cliente',meta:25,u:'% del precio',inverso:true,palanca:'Palanca #7 · ROI',hacer:['Mejorar cierre antes de subir inversión'],v:function(m){var c=tot(m,'$ Client Acquisition'),p=tot(m,'$Offer Price');return c==null||!p?null:c/p*100}}];
  function domino(m){
    var l=DOMINO.map(function(x){var v=x.v(m);if(v==null)return null;var av=x.inverso?(v?Math.min(100,x.meta/v*100):100):Math.min(100,v/x.meta*100);
      return {k:x.k,v:v,meta:x.meta,inverso:x.inverso,palanca:x.palanca,hacer:x.hacer,avance:Math.round(av),estado:av>=100?'ok':av>=75?'medio':'bajo'}}).filter(Boolean);
    return {lista:l,palanca:l.slice().sort(function(a,b){return a.avance-b.avance})[0]||null};
  }
  function dominoPanel(m,titulo,sub){
    var g=G(),d=domino(m),p=d.palanca;if(!d.lista.length)return g.panel(titulo,sub,g.sinDato,'full');
    var C={ok:'var(--ok)',medio:'var(--med)',bajo:'var(--mal)'};
    return g.panel(titulo,sub,g.acostadas(d.lista.map(function(x){return {t:x.k,v:x.avance,tx:g.pc(x.v)+' · meta '+(x.inverso?'máx ':'')+x.meta+'%',c:p&&x.k===p.k?'var(--mal)':C[x.estado]}}),{max:100})+
      (p?'<div class="pal2"><b>Tu palanca: '+g.esc(p.palanca)+'</b> ('+g.esc(p.k)+' en '+g.pc(p.v)+')<ul>'+p.hacer.map(function(t){return '<li>'+g.esc(t)+'</li>'}).join('')+'</ul></div>':''),'full');
  }
  // Mapa de calor: cada medida del Dominó en cada mes, en su color
  function dominoMeses(M){
    var g=G(),D=M.map(domino),s='<div class="tscroll"><table class="dmh"><thead><tr><th>Medida</th>'+M.map(function(m){return '<th>'+g.esc(m.et)+'</th>'}).join('')+'</tr></thead><tbody>';
    DOMINO.forEach(function(x){s+='<tr><td class="k">'+g.esc(x.k)+'<small>meta '+(x.inverso?'máx ':'')+x.meta+'%</small></td>'+D.map(function(d,i){var y=d.lista.filter(function(z){return z.k===x.k})[0];
      if(!y)return '<td class="sin">—</td>';return '<td class="'+y.estado+(d.palanca&&d.palanca.k===x.k?' pal':'')+'" data-tip="'+g.esc('<b>'+M[i].et+' · '+x.k+'</b><br>'+g.pc(y.v)+' · meta '+x.meta+'%'+(d.palanca&&d.palanca.k===x.k?'<br>Palanca del mes':''))+'">'+g.pc(y.v)+'</td>'}).join('')+'</tr>'});
    s+='<tr class="pl"><td class="k">Palanca</td>'+D.map(function(d){return '<td>'+(d.palanca?g.esc(d.palanca.k):'—')+'</td>'}).join('')+'</tr>';
    return s+'</tbody></table></div><div class="nley"><span><i style="background:var(--ok)"></i>En rango</span><span><i style="background:var(--med)"></i>Cerca (75% o más de la meta)</span><span><i style="background:var(--mal)"></i>Lejos</span><span>Marco rojo: la palanca de ese mes</span></div>';
  }

  /* Embudo de arriba (Angel, 11 nov 2026): agendadas → confirmadas → show up → calificadas → ofertas → cierre (ventas y reservas) → cash front end.
     val(pre) da el total de esa fila (un mes o la suma de todos). Debajo de cada número, el % contra la etapa anterior. */
  /* Etapas de un mes. Abril a septiembre salen del Success Tracker original (Angel, 11 nov 2026: "que cuadre"), vía negocio.json:
     ahí todos contaban como confirmados, así que agendadas = confirmadas = bookings. Las ofertas a calificados salen de Bookings en todos los meses. */
  var ORIGINAL_HASTA='2026-07'; // 12 nov 2026 (Angel): de julio en adelante el embudo usa el v2 (Bookings verificado con Calendly + Fathom); abril a junio siguen con el original
  function etapas(m,N,T){
    var o=null,bm=T&&T.bookings&&T.bookings.porMes?T.bookings.porMes[m.id]:null;
    if(m.id<ORIGINAL_HASTA&&N&&N.meses)o=N.meses.filter(function(x){return x.id===m.id})[0];
    var e=o?{ag:o.bookings,cf:o.bookings,sh:o.show,qb:o.qb,of:o.ofertas,vt:o.ventas,rs:tot(m,'# Reservas'),fe:o.cashNuevo!=null?o.cashNuevo:o.cash,original:true}
      :{ag:tot(m,'# Llamadas del d'),cf:tot(m,'# Today Bookings'),sh:tot(m,'# Show Ups'),qb:tot(m,'# Quality Booking Show Up'),of:tot(m,'# Offers'),vt:tot(m,'#Sales'),rs:tot(m,'# Reservas'),fe:tot(m,'Cash Collected / FrontEnd'),original:false};
    // Ofertas a calificados: de Bookings; nunca más que las ofertas ni que los calificados del mes
    e.ofc=bm?Math.min(bm.ofertasCalif,e.of==null?bm.ofertasCalif:e.of,e.qb==null?bm.ofertasCalif:e.qb):null;
    return e;
  }
  function sumaEtapas(l){var r={};['ag','cf','sh','qb','of','vt','rs','fe','ofc'].forEach(function(k){r[k]=suma(l.map(function(e){return e[k]}))});r.original=l.some(function(e){return e.original});return r}
  function embudoArriba(e,nota){
    var g=G(),ag=e.ag,cf=e.cf,sh=e.sh,qb=e.qb,of=e.of,ofc=e.ofc,vt=e.vt,rs=e.rs,fe=e.fe;
    if(ag==null&&cf==null)return '';
    var ofNo=ofc!=null&&of!=null?of-ofc:null;
    var mx=Math.max(ag||0,cf||0,1),pct=function(a,b){return a==null||!b?null:Math.round(a/b*1000)/10};
    var paso=function(t,v,c,p,q){return '<div style="--c:'+c+'"><span>'+g.esc(t)+'</span><b>'+g.nn(v)+'</b><u><i style="width:'+Math.min((v||0)/mx*100,100)+'%"></i></u>'+(p!=null?'<em>'+p+'%</em>':'<em style="visibility:hidden">—</em>')+(q?'<small class="q">'+g.esc(q)+'</small>':'')+'</div>'};
    var psh=pct(sh,cf);
    return '<div class="ef">'+
      paso('Llamadas agendadas',ag,'var(--p1)',null,'del mes, con canceladas')+
      paso('Confirmadas',cf,'var(--p1)',pct(cf,ag),'de las agendadas')+
      paso('Show up',sh,colorRango(psh,[65,75])||'var(--p2)',psh,'de las confirmadas · BH 65-75%')+
      paso('Calificadas',qb,'var(--p2)',pct(qb,sh),'de los show up')+
      (ofc!=null?paso('Ofertas a calificadas',ofc,'var(--p3)',pct(ofc,qb),'de las calificadas'+(ofNo>0?' · +'+ofNo+' a no calificadas':'')):paso('Ofertas',of,'var(--p3)',pct(of,qb),'de las calificadas'))+
      // Commitment (Angel, 11 nov 2026, noche) = (ventas + reservas) ÷ show ups
      '<div style="--c:var(--ok)"><span>Cierre</span><b class="cb">'+g.nn(vt)+'<small>ventas</small></b><b class="cb" style="color:var(--p4)">'+g.nn(rs)+'<small>reservas</small></b><em style="--c:var(--p4)">'+(pct((vt||0)+(rs||0),sh)==null?'—':pct((vt||0)+(rs||0),sh)+'%')+'</em><small class="q">commitment: ventas + reservas entre show ups</small></div>'+
      '<div style="--c:var(--ok)"><span>Cash front end</span><b class="m">'+g.din(fe)+'</b><small class="q">'+(vt?g.din(fe/vt)+' por venta':'Cobrado de ventas nuevas')+'</small></div>'+
    '</div>'+(nota?'<p class="nsub" style="margin:0 0 6px;font-size:12px">'+g.esc(nota)+'</p>':'');
  }

  /* ---------- Un mes ---------- */
  function tarjetas(m,prev){
    var g=G(),f=function(p){return tot(m,p)};
    var dmo=subDe(F(m,'$ Investment ADS Total'),'DM'),ho=subDe(F(m,'$ Investment ADS Total'),'HO'),res=f('# Reservas'),of=f('# Offers');
    var tgt=function(p){var x=F(m,p);return x&&x.target!=null?x.target:null};
    var chip=function(p,u){if(!prev)return null;var a=f(p),b=tot(prev,p);if(a==null||b==null)return null;var d=a-b;
      return {tx:(d>0?'▲ ':d<0?'▼ ':'▶ ')+(u==='%'?Math.abs(Math.round(d*10)/10)+' pts':u==='$'?g.corto(Math.abs(d)):g.nn(Math.abs(d)))+' vs '+prev.et,bien:d>0?true:d<0?false:null}};
    var rs=function(p){return colorRango(f(p),(rangoDe(p)||[])[1])};
    return kpis([
      {t:'Bookings',v:g.nn(f('# Total Bookings')),sub:'Confirmados '+g.nn(f('# Today Bookings'))+' · asistieron '+g.nn(f('# Show Ups')),c:'var(--p1)',d:chip('# Total Bookings')},
      {t:'Show up rate',v:g.pc(f('%Show Up Rate')),sub:'Rango BH 65 a 75%',c:rs('%Show Up Rate')||'var(--p2)',d:chip('%Show Up Rate','%')},
      {t:'Commitment rate',v:g.pc(f(COMMIT)),sub:g.nn(f('#Sales'))+' ventas + '+g.nn(res)+' reservas de '+g.nn(f('# Show Ups'))+' show ups',c:'var(--p4)',d:chip(COMMIT,'%')},
      {t:'Close rate calificados',v:g.pc(f(CR_CAL)),sub:g.nn(f('#Sales'))+' ventas de '+g.nn(ofcMes(m))+' ofertas a calificados · BH 25-30%',c:rs(CR_CAL)||'var(--p3)',d:chip(CR_CAL,'%')},
      {t:'Close rate total',v:g.pc(f(CR_TOT)),sub:g.nn(f('#Sales'))+' ventas de '+g.nn(f('# Show Ups'))+' show ups',c:'var(--mid)',d:chip(CR_TOT,'%')},
      {t:'Gastado en anuncios',v:g.din(f('$ Investment ADS Total')),sub:'DM '+g.din(dmo&&dmo.total)+' · HO '+g.din(ho&&ho.total),c:'var(--p3)'},
      {t:'Cash collected',v:g.din(f('$ Cash Collected')),sub:tgt('$ Cash Collected')!=null?'Meta '+g.din(tgt('$ Cash Collected')):'Lo que entró',c:'var(--ok)',d:chip('$ Cash Collected','$')},
      (function(){var c=f('$ Cash Collected'),a=f('$ Investment ADS Total'),p=c==null?null:c-(a||0);return {t:'Profit',v:g.din(p),sub:(c?g.pc(p/c*100)+' del cash · ':'')+'cash collected − anuncios',c:p==null?'var(--mid)':p>=0?'var(--ok)':'var(--mal)'}})(),
      // % Profit sobre Cash Collected (Angel, 13 dic 2026), %Profit BH 40 a 60%
      (function(){var c=f('$ Cash Collected'),a=f('$ Investment ADS Total'),pp=c?(c-(a||0))/c*100:null;return {t:'% Profit sobre Cash Collected',v:g.pc(pp),sub:'BH 40 a 60%',c:pp==null?'var(--mid)':pp>=40?'var(--ok)':pp>=0?'var(--med)':'var(--mal)'}})(),
      {t:'Facturado nuevo',v:g.din(f('$ New Sales Revenue')),sub:'New Sales Revenue',c:'var(--p2)',d:chip('$ New Sales Revenue','$')},
      {t:'Retorno sobre anuncios',v:X1(f('# Return on Ads (ROAS) Total CC')),sub:'Cash entre anuncios · BH +3x',c:f('# Return on Ads (ROAS) Total CC')>=3?'var(--ok)':f('# Return on Ads (ROAS) Total CC')>=1?'var(--med)':'var(--mal)'}]);
  }

  function metas(m){
    var g=G(),l=m.filas.filter(function(f){return f.target!=null});
    if(!l.length)return g.panel('Metas del mes','Las de la columna Target del tracker.',g.sinDato,'full');
    return g.panel('Metas del mes','Lo que llevas contra la columna Target del tracker. Verde: cumplida; ámbar: 70% o más; rojo: menos.',g.acostadas(l.map(function(f){var fm=fmtDe(f),a=f.achieved!=null?f.achieved:(f.target?f.total/f.target*100:null);return {t:corta(f.et),v:Math.min(a||0,100),tx:fm(f.total)+' de '+fm(f.target),c:a>=100?'var(--ok)':a>=70?'var(--med)':'var(--mal)'}}),{max:100}),'full');
  }

  function embudo(m){
    var g=G(),P=[['# Booking Offers','Propuestas de llamada'],['# Total Bookings','Bookings'],['# Today Bookings','Confirmados'],['# Show Ups','Asistieron'],['# Quality Booking Show Up','Calificados que asistieron'],['# Offers','Ofertas'],['# Reservas','Reservas'],['#Sales','Ventas']];
    var p=P.map(function(x){var f=F(m,x[0]);return {t:x[1],v:f?f.total||0:null}}).filter(function(x){return x.v!=null});
    return g.panel('El embudo del mes','De la propuesta a la venta. El porcentaje compara con el paso anterior.',p.length&&p[0].v?g.embudo(p):g.sinDato,'full');
  }

  function porFuente(m){
    var g=G(),b=F(m,'# Total Bookings'),rev=F(m,'$ New Sales Revenue'),inv=F(m,'$ Investment ADS Total');
    var reparto=FUENTES.map(function(fu){var x=subDe(b,fu[0]);return {t:fu[1],n:x&&x.total||0}}).filter(function(x){return x.n});
    var s=g.panel('De dónde vinieron los bookings','Según la fuente marcada en el tracker.',reparto.length?g.dona(reparto,g.nn(b&&b.total),'bookings'):g.sinDato);
    var filas=FUENTES.map(function(fu){var bb=subDe(b,fu[0]),sh=subDe(F(m,'# Show Ups'),fu[0]),v=subDe(F(m,'#Sales'),fu[0]),r=subDe(rev,fu[0]),i=subDe(inv,fu[0]),cpb=subDe(F(m,'$ Cost per Booking'),fu[0]);
      return '<tr><td class="n"><i style="display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:8px;background:'+fu[2]+'"></i>'+g.esc(fu[1])+'</td><td>'+g.nn(bb&&bb.total)+'</td><td>'+g.nn(sh&&sh.total)+'</td><td>'+g.nn(v&&v.total)+'</td><td class="hl">'+g.din(r&&r.total)+'</td><td>'+(i?g.din(i.total):'—')+'</td><td>'+(cpb?g.din(cpb.total):'—')+'</td></tr>'}).join('');
    s+=g.panel('Cuánto cuesta cada fuente','Totales del mes en el tracker.','<div class="tscroll"><table class="tt"><thead><tr><th>Fuente</th><th>Bookings</th><th>Asistieron</th><th>Ventas</th><th class="hl">Facturado</th><th>Invertido</th><th>Costo por booking</th></tr></thead><tbody>'+filas+'</tbody></table></div>');
    return s;
  }

  // Subfilas por fuente: se apilan. Lo que el total trae de más (meses sin desglose) sale en gris como "Sin fuente".
  // Si las fuentes suman más que el total, no cuadran: va el total solo.
  function apilable(f,k){
    var subs=(f.sub||[]).filter(function(x){return x.fuente&&x[k]&&x[k].some(function(v){return v!=null&&v!==0})});
    if(!subs.length||!f[k])return null;
    var resto=f[k].map(function(t,i){if(t==null)return null;return t-subs.reduce(function(a,x){return a+(x[k][i]||0)},0)});
    if(resto.some(function(r){return r!=null&&r<-.01}))return null;
    var S=subs.map(function(x){return serieF(x,k)});
    if(resto.some(function(r){return r>.01}))S.push({n:'Sin fuente en el tracker',c:'var(--viejo)',v:resto.map(function(r){return r>.01?r:null})});
    return S;
  }
  // Lo mismo con series ya armadas contra un total
  function conResto(S,total){
    var resto=total.map(function(t,i){if(t==null)return null;return t-S.reduce(function(a,x){return a+(x.v[i]||0)},0)});
    if(resto.some(function(r){return r!=null&&r<-.01}))return S;
    return resto.some(function(r){return r>.01})?S.concat([{n:'Sin desglose en el tracker',c:'var(--viejo)',v:resto.map(function(r){return r>.01?r:null})}]):S;
  }
  var serieF=function(x,k){var fu=FUENTES.filter(function(q){return q[0]===x.fuente})[0];return {n:fu?fu[1]:corta(x.et),c:fu?fu[2]:'var(--p4)',v:x[k]}};

  function diaPorDia(m){
    var g=G(),hoy=hoyISO(),fechas=m.dias;if(!fechas.length)return '';
    var et=fechas.map(function(f){return String(+f.slice(8))});
    var col=function(f){return f?f.dias.slice():fechas.map(function(){return null})};
    var corte=function(a){return a.map(function(x,i){return fechas[i]>hoy?null:x})};
    var acum=function(a){var t=0;return a.map(function(x,i){if(fechas[i]>hoy)return null;t+=x||0;return t})};
    var tasaAc=function(nu,de){var a=acum(nu),b=acum(de);return a.map(function(x,i){return x==null||!b[i]?null:x/b[i]*100})};
    var o=function(x){x.fechas=fechas;x.enCurso=true;return x};
    var s='<h2 class="sect">El mes, día por día</h2><p class="nsub">El mes completo. Cada franja es una semana del tracker y la columna sombreada es hoy. Pasa el dedo o el mouse para ver cada día.</p>';
    var fb=F(m,'# Total Bookings'),bk=col(fb),pr=col(F(m,'# Booking Offers'));
    s+=g.panel('Bookings del mes','Acumulado contra el ritmo de 2 al día (la línea punteada).',curva(et,[{n:'Bookings acumulados',c:'var(--p1)',v:acum(bk)}],o({w:1100,meta:{v:et.map(function(x,i){return 2*(i+1)}),nombre:'Ritmo de 2 al día',tx:'Ritmo'},extra:function(i){return 'Ese día: '+g.nn(bk[i])+' bookings'},alt:'Bookings acumulados del mes'})),'full');
    var sb=apilable(fb,'dias');
    s+=g.panel('Bookings por día y por fuente','Cada barra es un día; los colores son la fuente. La línea punteada es la meta de 2 al día.',barrasT(et,sb||[{n:'Bookings',c:'var(--p1)',v:bk}],o({w:1100,meta:{v:2,nombre:'Meta 2 al día',tx:'Meta 2'},alt:'Bookings por día'})),'full');
    s+='<h2 class="sect">Tasas acumuladas a la fecha</h2><p class="nsub">Cómo va cada tasa sumando el mes hasta ese día. La franja verde es el rango Bluehackers.</p>';
    var cf=col(F(m,'# Today Bookings')),sh=col(F(m,'# Show Ups')),of=col(F(m,'# Offers')),rs=col(F(m,'# Reservas')),vt=col(F(m,'#Sales'));
    s+=g.panel('Show up acumulado','Asistieron entre confirmados, del día 1 a ese día.',tasa(et,[{n:'Show up acumulado',c:'var(--p2)',v:tasaAc(sh,cf)}],o({w:1100,h:230,rango:[65,75],rangoTx:'BH 65-75%',max:100,alt:'Show up acumulado'})),'full');
    var ofcD=fechas.map(function(f){return BK&&BK.porDia?BK.porDia[f]||0:null}),vr=vt.map(function(x,i){return (x||0)+(rs[i]||0)});
    s+=g.panel('Commitment acumulado','Ventas + reservas entre show ups, del día 1 a ese día.',tasa(et,[{n:'Commitment acumulado',c:'var(--p4)',v:tasaAc(vr,sh)}],o({w:1100,h:230,max:100,alt:'Commitment acumulado'})),'full');
    s+=g.panel('Close rate acumulado','La línea de color es el close rate calificados (ventas entre ofertas a calificados); la punteada, el close rate total (ventas entre show ups).',tasa(et,[{n:'Close rate calificados',c:'var(--p3)',v:tasaAc(vt,ofcD)},{n:'Close rate total',c:'var(--mid)',v:tasaAc(vt,sh),dash:true}],o({w:1100,h:230,rango:[25,30],rangoTx:'BH 25-30%',alt:'Close rate acumulado'})),'full');
    s+='<div class="grid two">';
    var inv=F(m,'$ Investment ADS Total'),dm=col(subDe(inv,'DM')),ho=col(subDe(inv,'HO'));
    s+=g.panel('Gastado en anuncios','Acumulado del mes por campaña, en pesos.',curva(et,[{n:'DM (anuncios)',c:'var(--p1)',v:acum(dm)},{n:'Hiperorgánico',c:'var(--p2)',v:acum(ho)}],o({w:560,fmt:g.corto,extra:function(i){return 'Ese día: DM '+g.din(dm[i])+' · HO '+g.din(ho[i])},alt:'Inversión acumulada'})));
    var cc=col(F(m,'$ Cash Collected'));
    s+=g.panel('Cash collected','Lo que ha entrado en el mes, acumulado.',curva(et,[{n:'Cash acumulado',c:'var(--ok)',v:acum(cc)}],o({w:560,fmt:g.corto,extra:function(i){return 'Ese día: '+g.din(cc[i])},alt:'Cash acumulado'})));
    s+=g.panel('Propuestas de llamada por día','La línea punteada es la meta de 5 al día.',barrasT(et,[{n:'Propuestas',c:'var(--p3)',v:corte(pr)}],o({meta:{v:5,nombre:'Meta 5 al día',tx:'Meta 5'},alt:'Propuestas por día'})));
    var cd=F(m,'# Conversaciones Iniciadas DM'),ch=F(m,'# Conversaciones Iniciadas y nuevos seguidores HO'),reales=ch&&ch.sub?ch.sub.filter(function(x){return /reales/i.test(x.et)})[0]:null,seg=ch&&ch.sub?ch.sub.filter(function(x){return /seguidores/i.test(x.et)})[0]:null;
    s+=g.panel('Conversaciones por día','DM de anuncios y conversaciones reales de HO (contestaron la apertura), apiladas.',barrasT(et,[{n:'DM',c:'var(--p1)',v:corte(col(cd))},{n:'HO reales',c:'var(--p2)',v:corte(col(reales))}],o({alt:'Conversaciones por día'})));
    if(seg)s+=g.panel('Nuevos seguidores por día','De Instagram.',barrasT(et,[{n:'Nuevos seguidores',c:'var(--p4)',v:corte(col(seg))}],o({alt:'Nuevos seguidores por día'})));
    return s+'</div>';
  }

  function semanas(m){
    var g=G();if(!m.semanas.length)return '';
    var et=m.semanas.map(function(x){return x.replace('Semana ','S')});
    var v=function(pre){var f=F(m,pre);return m.semanas.map(function(x,i){return f?f.semanas[i]:null})};
    var s='<h2 class="sect">Semana a semana</h2><p class="nsub">Columnas Week del tracker. La última puede ir en curso.</p><div class="grid three">';
    s+=g.panel('Show up por semana','',tasa(et,[{n:'Show up',c:'var(--p2)',v:v('%Show Up Rate')}],{rango:[65,75],rangoTx:'BH 65-75%',max:100,alt:'Show up por semana'}));
    s+=g.panel('Commitment por semana','Ventas + reservas entre show ups.',tasa(et,[{n:'Commitment',c:'var(--p4)',v:v(COMMIT)}],{max:100,alt:'Commitment por semana'}));
    s+=g.panel('Close rate por semana','Color: calificados. Punteada: total.',tasa(et,[{n:'Calificados',c:'var(--p3)',v:v(CR_CAL)},{n:'Total',c:'var(--mid)',v:v(CR_TOT),dash:true}],{rango:[25,30],rangoTx:'BH 25-30%',alt:'Close rate por semana'}));
    s+='</div><div class="grid two">';
    s+=g.panel('Bookings, asistencia y ventas','Cuántos por semana.',g.grupos(et,[{n:'Bookings',c:'var(--p1)',v:v('# Total Bookings'),et:true},{n:'Asistieron',c:'var(--p2)',v:v('# Show Ups'),et:true},{n:'Ventas',c:'var(--ok)',v:v('#Sales'),et:true}],{fmt:g.nn}));
    s+=g.panel('Anuncios contra cash','Lo que se gastó y lo que entró cada semana.',g.grupos(et,[{n:'Gastado en anuncios',c:'var(--p3)',v:v('$ Investment ADS Total'),et:true},{n:'Cash',c:'var(--ok)',v:v('$ Cash Collected'),et:true}],{tipFmt:g.din}));
    s+=g.panel('Costo por booking','Gasto en anuncios entre bookings. La línea es el máximo BH: 5% del precio.',barrasT(et,[{n:'Costo por booking',c:'var(--p4)',v:v('$ Cost per Booking')}],{fmt:g.corto,meta:tot(m,'$Offer Price')?{v:tot(m,'$Offer Price')*.05,nombre:'Máximo BH (5% del precio)',tx:'Máx 5%'}:null,alt:'Costo por booking por semana'}));
    var fb=F(m,'# Total Bookings'),sb=apilable(fb,'semanas');
    s+=g.panel('Bookings por fuente','Por semana, apilados.',barrasT(et,sb||[{n:'Bookings',c:'var(--p1)',v:v('# Total Bookings')}],{alt:'Bookings por fuente por semana'}));
    return s+'</div>';
  }

  // Cada fila del tracker con su gráfica (Angel, 11 nov 2026: "literalmente todo"). Tasas en línea con números; lo demás en barras.
  function grafFila(f,et,k,o){
    var g=G(),fm=fmtDe(f),fmc=fm===g.din?g.corto:fm;
    if(esTasa(f)){var r=rangoDe(f.et),subs=(f.sub||[]).filter(function(x){return x[k]&&x[k].some(function(v){return v!=null})});
      var S=[{n:'Total',c:'var(--trazo)',v:f[k]}];
      return tasa(et,S,Object.assign({rango:r&&r[1],rangoTx:r&&r[2],extra:subs.length?function(i){return subs.map(function(x){return g.esc(serieF(x,k).n)+': '+fm(x[k][i])}).join('<br>')}:null,alt:f.et},o));
    }
    var sb=apilable(f,k),otros=(f.sub||[]).filter(function(x){return x[k]&&x[k].some(function(v){return v!=null})});
    return barrasT(et,sb||[{n:corta(f.et),c:'var(--p1)',v:f[k]}],Object.assign({fmt:fmc,extra:!sb&&otros.length?function(i){return otros.map(function(x){return g.esc(corta(x.et))+': '+fm(x[k][i])}).join('<br>')}:null,alt:f.et},o));
  }
  function todas(m){
    var g=G(),hoy=hoyISO(),et=m.dias.map(function(f){return String(+f.slice(8))}),sec='',ab=false;
    var s='<h2 class="sect">Todo el Success Tracker</h2><p class="nsub">Cada fila del tracker, día por día en el mes completo. Las tasas van en línea con su número y su rango; lo demás en barras, apiladas por fuente (DM, HO, O, booking funnel) cuando la fila tiene desglose.</p>';
    m.filas.forEach(function(f){
      if(f.seccion!==sec){if(ab)s+='</div>';sec=f.seccion;s+='<h2 class="sect" style="margin-top:28px">'+g.esc(sec)+'</h2><div class="grid two">';ab=true}
      var fm=fmtDe(f),sub='Total del mes: '+fm(f.total)+(f.target!=null?' · Meta '+fm(f.target)+(f.achieved!=null?' ('+Math.round(f.achieved)+'%)':''):'');
      var fx={};for(var k in f)fx[k]=f[k];
      if(esTasa(f))fx.dias=f.dias.map(function(v,i){return m.dias[i]>hoy?null:v});
      s+=g.panel(corta(f.et)||f.et,sub,grafFila(fx,et,'dias',{fechas:m.dias,enCurso:true}));
    });
    return s+(ab?'</div>':'');
  }

  function tabla(m){
    var g=G(),h='<tr><th>Fila del tracker</th>'+m.semanas.map(function(s){return '<th>'+g.esc(s)+'</th>'}).join('')+'<th class="hl">Total</th><th>Target</th><th>Achieved</th></tr>';
    var fila=function(f,sub){var fm=fmtDe(f),a=f.achieved;return '<tr><td class="n"'+(sub?' style="padding-left:22px;opacity:.8"':'')+'>'+(sub?'↳ ':'')+g.esc(f.et)+'</td>'+f.semanas.map(function(v){return '<td>'+fm(v)+'</td>'}).join('')+'<td class="hl">'+fm(f.total)+'</td><td>'+(f.target!=null?fm(f.target):'')+'</td><td'+(a!=null?' style="font-weight:600;color:'+(a>=100?'var(--ok)':a>=70?'var(--medT)':'var(--mal)')+'"':'')+'>'+(a!=null?Math.round(a)+'%':'')+'</td></tr>'};
    var b='',sec='';m.filas.forEach(function(f){if(f.seccion!==sec){sec=f.seccion;b+='<tr><td class="n" colspan="'+(m.semanas.length+4)+'"><b>'+g.esc(sec)+'</b></td></tr>'}b+=fila(f,false);(f.sub||[]).forEach(function(s){b+=fila(s,true)})});
    return '<details class="panel full"><summary><h2 style="display:inline">Tabla completa</h2> <span class="sub">Todas las filas del tracker por semana</span></summary><div class="tscroll"><table class="tt"><thead>'+h+'</thead><tbody>'+b+'</tbody></table></div></details>';
  }

  function mes(T,id,N){
    var g=G(),i=T.meses.map(function(x){return x.id}).indexOf(id),m=T.meses[i];if(!m)return '<div class="wrap">'+g.sinDato+'</div>';
    var prev=T.meses[i-1]||null,curso=id===hoyISO().slice(0,7);BK=T.bookings;
    var e=etapas(m,N,T);
    var s=estilos()+'<div class="wrap">'+g.cab('Success Tracker','<strong>'+g.esc(m.nombre)+'</strong> '+m.id.slice(0,4),'Cada número es una celda del Success Tracker v2 ('+m.pestana+'). Se actualiza cada 30 min.'+(curso?' El mes va en curso: el chip compara con el total de '+(prev?prev.et:'el mes pasado')+'.':''));
    s+=embudoArriba(e,m.id<'2026-07'?'⚠ Datos insuficientes: antes de julio se usaban otras cuentas de Fathom y Calendly y no hay forma de verificar cada llamada. Son los números tal cual del Success Tracker original.':e.original?'Embudo con los números del Success Tracker original (en esos meses todos contaban como confirmados). Las ofertas a calificadas salen de Bookings.':'')+tarjetas(m,prev);
    s+='<h2 class="sect">Diagnóstico Dominó</h2>'+dominoPanel(m,'Contra los rangos Bluehackers','La barra llena es estar en el rango. La que está más lejos es tu palanca del mes.');
    s+=diaPorDia(m)+semanas(m)+'<h2 class="sect">Metas y embudo</h2><div class="grid two">'+metas(m)+embudo(m)+porFuente(m)+'</div>'+todas(m)+tabla(m);
    return s+'</div>';
  }

  /* ---------- Todos los meses ---------- */
  function general(T,N){
    var g=G(),M=T.meses,et=M.map(function(m){return m.et}),hoyM=hoyISO().slice(0,7);BK=T.bookings;
    var v=function(pre,k){return M.map(function(m){var f=F(m,pre);if(k)f=subDe(f,k);return f?f.total:null})};
    var S_=function(pre){return suma(v(pre))};
    var s=estilos()+'<div class="wrap">'+g.cab('Success Tracker','Todo el negocio, de <strong>'+g.esc(M[0].nombre.toLowerCase())+'</strong> a hoy','Sale del Success Tracker v2, en pesos. Toca un mes arriba para ver su detalle.');
    // Lo de arriba de Negocio
    var cash=S_('$ Cash Collected'),fact=S_('$ New Sales Revenue'),vent=S_('#Sales'),bks=S_('# Total Bookings'),ads=S_('$ Investment ADS Total'),roas=ads?cash/ads:null,precio=tot(M[M.length-1],'$Offer Price');
    s+=embudoArriba(sumaEtapas(M.map(function(m){return etapas(m,N,T)})),'Abril a junio: datos insuficientes (otras cuentas de Fathom y Calendly), números tal cual del Success Tracker original. De julio en adelante, el v2 (verificado con Calendly y Fathom). Las ofertas a calificadas salen de Bookings.')+kpis([
      {t:'Cobrado en total',v:g.din(cash),sub:'Cash collected',c:'var(--ok)'},
      {t:'Facturado en total',v:g.din(fact),sub:'New Sales Revenue',c:'var(--p2)'},
      {t:'Ventas',v:g.nn(vent),sub:g.nn(bks)+' bookings',c:'var(--p1)'},
      {t:'Invertido en anuncios',v:g.din(ads),sub:'DM, HO y Booking funnel',c:'var(--p3)'},
      {t:'Profit',v:g.din(cash-(ads||0)),sub:(cash?g.pc((cash-(ads||0))/cash*100)+' del cash · ':'')+'cobrado − anuncios',c:cash-(ads||0)>=0?'var(--ok)':'var(--mal)'},
      (function(){var pp=cash?(cash-(ads||0))/cash*100:null;return {t:'% Profit sobre Cash Collected',v:g.pc(pp),sub:'BH 40 a 60%',c:pp==null?'var(--mid)':pp>=40?'var(--ok)':pp>=0?'var(--med)':'var(--mal)'}})(),
      {t:'Retorno sobre anuncios',v:X1(roas),sub:'Rango BH: +3x',c:roas>=3?'var(--ok)':roas>=1?'var(--med)':'var(--mal)'},
      {t:'Precio actual',v:g.din(precio),sub:'Offer Price',c:'var(--p4)'}]);
    // Hacia dónde va: últimos 3 meses cerrados contra los 3 anteriores
    var cer=M.filter(function(m){return m.id<hoyM}),u3=cer.slice(-3),a3=cer.slice(-6,-3);
    var prom=function(l,p){var x=l.map(function(m){return tot(m,p)}).filter(function(n){return n!=null});return x.length?x.reduce(function(a,b){return a+b},0)/x.length:null};
    var tasaL=function(l,a,b){var x=suma(l.map(function(m){return tot(m,a)})),y=suma(l.map(function(m){return tot(m,b)}));return div(x,y)};
    var vsP=function(a,b){if(a==null||!b)return null;var d=Math.round((a-b)/b*100);return {tx:(d>0?'▲ '+d:d<0?'▼ '+(-d):'▶ 0')+'% vs 3 anteriores',bien:d>0?true:d<0?false:null}};
    var vsT=function(a,b){if(a==null||b==null)return null;var d=Math.round((a-b)*10)/10;return {tx:(d>0?'▲ '+d:d<0?'▼ '+(-d):'▶ 0')+' pts vs 3 anteriores',bien:d>0?true:d<0?false:null}};
    var t3=function(a,b){return [tasaL(u3,a,b),tasaL(a3,a,b)]};
    var ofcL=function(l){return suma(l.map(ofcMes))},vrL=function(l){return suma(l.map(function(m){return (tot(m,'#Sales')||0)+(tot(m,'# Reservas')||0)}))};
    var sh3=t3('# Show Ups','# Today Bookings'),shL=function(l){return suma(l.map(function(m){return tot(m,'# Show Ups')}))},cm3=[div(vrL(u3),shL(u3)),div(vrL(a3),shL(a3))],cl3=[div(suma(u3.map(function(m){return tot(m,'#Sales')})),ofcL(u3)),div(suma(a3.map(function(m){return tot(m,'#Sales')})),ofcL(a3))];
    s+='<h2 class="sect">Hacia dónde va</h2><p class="nsub">Promedio al mes de los últimos 3 meses cerrados ('+g.esc(u3.map(function(m){return m.et}).join(', '))+') contra los 3 anteriores ('+g.esc(a3.map(function(m){return m.et}).join(', '))+').</p>';
    s+=kpis([
      {t:'Cobrado al mes',v:g.din(prom(u3,'$ Cash Collected')),c:'var(--ok)',d:vsP(prom(u3,'$ Cash Collected'),prom(a3,'$ Cash Collected'))},
      {t:'Facturado al mes',v:g.din(prom(u3,'$ New Sales Revenue')),c:'var(--p2)',d:vsP(prom(u3,'$ New Sales Revenue'),prom(a3,'$ New Sales Revenue'))},
      {t:'Ventas al mes',v:(prom(u3,'#Sales')||0).toFixed(1),c:'var(--p1)',d:vsP(prom(u3,'#Sales'),prom(a3,'#Sales'))},
      {t:'Bookings al mes',v:(prom(u3,'# Total Bookings')||0).toFixed(1),c:'var(--p1)',d:vsP(prom(u3,'# Total Bookings'),prom(a3,'# Total Bookings'))},
      {t:'Show up',v:g.pc(sh3[0]),c:colorRango(sh3[0],[65,75])||'var(--p2)',d:vsT(sh3[0],sh3[1])},
      {t:'Commitment',v:g.pc(cm3[0]),c:'var(--p4)',d:vsT(cm3[0],cm3[1])},
      {t:'Close rate calificados',v:g.pc(cl3[0]),c:colorRango(cl3[0],[25,30])||'var(--p3)',d:vsT(cl3[0],cl3[1])}]);
    // Diagnóstico Dominó: mes en curso si ya lleva 10 llamadas; si no, el pasado
    var cur=M.filter(function(m){return m.id===hoyM})[0],base=cur&&(tot(cur,'# Show Ups')||0)>=10?cur:cer[cer.length-1];
    s+='<h2 class="sect">Diagnóstico Dominó</h2>';
    if(base)s+=dominoPanel(base,'Con el mes de '+base.nombre.toLowerCase(),'La barra llena es estar en el rango Bluehackers; lo más lejos es tu palanca. Usa el mes en curso cuando ya lleva 10 llamadas.');
    s+=g.panel('Dominó mes por mes','Cada medida en cada mes, en su color. Así ves qué palanca se repite.',dominoMeses(M),'full');
    // Tasas mes con mes, con la acumulada a la fecha
    var acT=function(a,b){var x=0,y=0;return M.map(function(m){x+=tot(m,a)||0;y+=tot(m,b)||0;return y?x/y*100:null})};
    s+='<h2 class="sect">Tasas mes con mes</h2><p class="nsub">El punto es la tasa de cada mes; la línea punteada es la acumulada a la fecha (todo lo de abril a ese mes). Verde en rango BH, ámbar cerca, rojo lejos.</p><div class="grid two">';
    s+=g.panel('Show up','Asistieron entre confirmados.',tasa(et,[{n:'Del mes',c:'var(--p2)',v:v('%Show Up Rate')},{n:'Acumulado a la fecha',c:'var(--mid)',v:acT('# Show Ups','# Today Bookings'),dash:true}],{rango:[65,75],rangoTx:'BH 65-75%',max:100,alt:'Show up por mes'}));
    var acOfc=function(num){var x=0,y=0;return M.map(function(m){x+=num(m);y+=ofcMes(m)||0;return y?x/y*100:null})};
    s+=g.panel('Commitment','Ventas + reservas entre show ups.',tasa(et,[{n:'Del mes',c:'var(--p4)',v:v(COMMIT)},{n:'Acumulado a la fecha',c:'var(--mid)',v:(function(){var x=0,y=0;return M.map(function(m){x+=(tot(m,'#Sales')||0)+(tot(m,'# Reservas')||0);y+=tot(m,'# Show Ups')||0;return y?x/y*100:null})})(),dash:true}],{max:100,alt:'Commitment por mes'}));
    s+=g.panel('Close rate calificados','Ventas entre ofertas a calificados. El que se compara con el rango BH.',tasa(et,[{n:'Del mes',c:'var(--p3)',v:v(CR_CAL)},{n:'Acumulado a la fecha',c:'var(--mid)',v:acOfc(function(m){return tot(m,'#Sales')||0}),dash:true}],{rango:[25,30],rangoTx:'BH 25-30%',alt:'Close rate calificados por mes'}));
    s+=g.panel('Close rate total','Ventas entre show ups (todas las llamadas tomadas).',tasa(et,[{n:'Del mes',c:'var(--p2)',v:v(CR_TOT)},{n:'Acumulado a la fecha',c:'var(--mid)',v:acT('#Sales','# Show Ups'),dash:true}],{alt:'Close rate total por mes'}));
    s+=g.panel('Ofertas','Ofertas entre asistieron.',tasa(et,[{n:'Del mes',c:'var(--p1)',v:M.map(function(m){return div(tot(m,'# Offers'),tot(m,'# Show Ups'))})},{n:'Acumulado a la fecha',c:'var(--mid)',v:acT('# Offers','# Show Ups'),dash:true}],{rango:[90,100],rangoTx:'BH +90%',alt:'Ofertas por mes'}));
    s+=g.panel('Retorno sobre anuncios','Cash entre anuncios. La franja es el rango BH: 3 a 5x.',tasa(et,[{n:'Del mes',c:'var(--ok)',v:v('# Return on Ads (ROAS) Total CC')},{n:'Acumulado a la fecha',c:'var(--mid)',v:(function(){var x=0,y=0;return M.map(function(m){x+=tot(m,'$ Cash Collected')||0;y+=tot(m,'$ Investment ADS Total')||0;return y?x/y:null})})(),dash:true}],{fmt:X1,rango:[3,5],rangoTx:'BH 3 a 5x',alt:'Retorno por mes'}));
    s+=g.panel('De DM a booking','Bookings entre conversaciones de anuncios.',tasa(et,[{n:'Del mes',c:'var(--p1)',v:v('%DM to Booking')}],{rango:[5,10],rangoTx:'BH 5-10%',alt:'DM a booking'}));
    s+='</div>';
    // Dinero
    var gast=v('$ Total Spend'),cashM=v('$ Cash Collected'),factM=v('$ New Sales Revenue'),adsM=v('$ Investment ADS Total');
    s+='<h2 class="sect">Dinero mes con mes</h2><div class="grid two">';
    s+=g.panel('Cobrado por mes','Lo que de verdad entró, cuotas incluidas.',barrasT(et,[{n:'Cobrado',c:'var(--ok)',v:cashM}],{fmt:g.corto,alt:'Cobrado por mes'}));
    s+=g.panel('Lo que quedó cada mes','Cobrado menos el gasto total (Total Spend). En rojo, los meses en negativo.',barrasT(et,[{n:'Quedó',c:'var(--ok)',v:M.map(function(m,i){return cashM[i]==null?null:cashM[i]-(gast[i]||0)})}],{fmt:g.corto,alt:'Resultado por mes'}));
    s+=g.panel('Profit por mes','Cobrado menos lo invertido en anuncios (sin herramientas). En rojo, los meses en negativo.',barrasT(et,[{n:'Profit',c:'var(--ok)',v:M.map(function(m,i){return cashM[i]==null?null:cashM[i]-(adsM[i]||0)})}],{fmt:g.corto,alt:'Profit por mes'}));
    s+=g.panel('Facturado contra cobrado','Firmado no es cobrado.',g.grupos(et,[{n:'Facturado',c:'var(--p2)',v:factM,et:true},{n:'Cobrado',c:'var(--ok)',v:cashM,et:true}],{tipFmt:g.din}));
    s+=g.panel('Cobrado contra anuncios','Cuánto entró por lo que se invirtió.',g.grupos(et,[{n:'Anuncios',c:'var(--p3)',v:adsM,et:true},{n:'Cobrado',c:'var(--ok)',v:cashM,et:true}],{tipFmt:g.din}));
    s+=g.panel('Gastado en anuncios por campaña','DM y HO apilados, cada mes.',barrasT(et,conResto([{n:'DM (anuncios)',c:'var(--p1)',v:v('$ Investment ADS Total','DM')},{n:'Hiperorgánico',c:'var(--p2)',v:v('$ Investment ADS Total','HO')}],adsM),{fmt:g.corto,alt:'Inversión por mes'}));
    if(N&&N.fases){var ids=Object.keys(N.fases).sort(),lab=et.slice(),fv=factM.slice(),mt=M.map(function(m){var f=N.fases[m.id];return f?f.pesos:null});
      ids.forEach(function(k){if(!M.some(function(m){return m.id===k})){lab.push(MES[+k.slice(5)-1]);fv.push(null);mt.push(N.fases[k].pesos)}});
      s+=g.panel('Camino a la meta','Facturado de cada mes contra la meta de cada fase, en pesos.',g.grupos(lab,[{n:'Facturado',c:'var(--p2)',v:fv,et:true},{n:'Meta de la fase',c:'var(--mid)',v:mt,et:true}],{tipFmt:g.din}))}
    s+='</div>';
    // Volumen
    s+='<h2 class="sect">Del interés a la venta, mes con mes</h2><div class="grid two">';
    s+=g.panel('Bookings por mes y por fuente','Apilados por fuente.',barrasT(et,conResto(FUENTES.map(function(fu){return {n:fu[1],c:fu[2],v:v('# Total Bookings',fu[0])}}),v('# Total Bookings')),{alt:'Bookings por fuente'}));
    s+=g.panel('Ventas por mes','Cierres registrados.',barrasT(et,[{n:'Ventas',c:'var(--p1)',v:v('#Sales')}],{alt:'Ventas por mes'}));
    s+=g.panel('Bookings, asistencia, ofertas y ventas','Totales de cada mes, lado a lado.',g.grupos(et,[{n:'Confirmados',c:'var(--p1)',v:v('# Today Bookings'),et:true},{n:'Asistieron',c:'var(--p2)',v:v('# Show Ups'),et:true},{n:'Ofertas',c:'var(--p3)',v:v('# Offers'),et:true},{n:'Ventas',c:'var(--ok)',v:v('#Sales'),et:true}],{fmt:g.nn}));
    if(N&&N.clientes){var fines=Object.keys(N.clientes.fines).sort();
      s+=g.panel('Programas que terminan','Clientes por mes de cierre. Los de color aún se pueden renovar.',g.barras(fines.map(function(k){return {t:MES[+k.slice(5)-1],v:N.clientes.fines[k],c:k>=hoyM?'var(--p1)':'var(--viejo)'}}),{alt:'Programas que terminan'}));
      s+=g.panel('Duración de los programas','De los '+N.clientes.total+' clientes con formulario.',g.dona(N.clientes.duracion,String(N.clientes.total),'clientes'))}
    s+='</div>';
    // Cada fila del tracker mes con mes
    var ult=M[M.length-1],sec='',ab=false;
    s+='<h2 class="sect">Todo el Success Tracker, mes con mes</h2><p class="nsub">El total de cada fila en cada mes. Tasas en línea con su número; lo demás en barras, apiladas por fuente cuando cuadran.</p>';
    ult.filas.forEach(function(f){
      if(f.seccion!==sec){if(ab)s+='</div>';sec=f.seccion;s+='<h2 class="sect" style="margin-top:28px">'+g.esc(sec)+'</h2><div class="grid two">';ab=true}
      var de=function(m){return m.filas.filter(function(x){return x.et===f.et})[0]||F(m,f.et.slice(0,16))};
      var fx={et:f.et,pct:f.pct,meses:M.map(function(m){var x=de(m);return x?x.total:null}),sub:(f.sub||[]).map(function(sb){return {et:sb.et,fuente:sb.fuente,meses:M.map(function(m){var x=de(m);if(!x||!x.sub)return null;var y=x.sub.filter(function(z){return sb.fuente?z.fuente===sb.fuente:z.et===sb.et})[0];return y?y.total:null})}})};
      s+=g.panel(corta(f.et)||f.et,'Total de cada mes.',grafFila(fx,et,'meses',{}));
    });
    if(ab)s+='</div>';
    // Tabla mes por mes
    s+=g.panel('Mes por mes','Da clic en un mes arriba para ver su desglose.','<div class="tscroll"><table class="tt"><thead><tr><th>Mes</th><th>Bookings</th><th>Show up</th><th>Ofertas</th><th>Commitment</th><th>Close rate calificados</th><th>Close rate total</th><th>Ventas</th><th>Facturado</th><th class="hl">Cobrado</th><th>Anuncios</th><th>Quedó</th></tr></thead><tbody>'+M.map(function(m,i){var q=cashM[i]==null?null:cashM[i]-(gast[i]||0),cs=function(x,r){var c=colorRango(x,r);return c?' style="font-weight:600;color:'+c+'"':''};
      return '<tr><td class="n">'+g.esc(m.et)+'</td><td class="n">'+g.nn(tot(m,'# Total Bookings'))+'</td><td class="n"'+cs(tot(m,'%Show Up Rate'),[65,75])+'>'+g.pc(tot(m,'%Show Up Rate'))+'</td><td class="n">'+g.nn(tot(m,'# Offers'))+'</td><td class="n">'+g.pc(tot(m,COMMIT))+'</td><td class="n"'+cs(tot(m,CR_CAL),[25,30])+'>'+g.pc(tot(m,CR_CAL))+'</td><td class="n">'+g.pc(tot(m,CR_TOT))+'</td><td class="n">'+g.nn(tot(m,'#Sales'))+'</td><td class="n">'+g.din(factM[i])+'</td><td class="hl">'+g.din(cashM[i])+'</td><td class="n">'+g.din(adsM[i])+'</td><td class="n"'+(q!=null?' style="font-weight:600;color:'+(q<0?'var(--mal)':'var(--ok)')+'"':'')+'>'+g.din(q)+'</td></tr>'}).join('')+'</tbody></table></div>','full');
    var B=T.bookings;
    if(B){
      var t=function(l,tit,sub){return g.panel(tit,sub,'<div class="tscroll"><table class="tt"><thead><tr><th></th><th>Bookings</th><th>Asistieron</th><th>Show up</th><th>Ofertas</th><th>Ventas</th><th>Cierre</th><th class="hl">Cash</th></tr></thead><tbody>'+l.map(function(x){return '<tr><td class="n">'+g.esc(x.t)+'</td><td>'+x.bookings+'</td><td>'+x.asistio+'</td><td>'+g.pc(x.bookings?x.asistio/x.bookings*100:null)+'</td><td>'+x.oferta+'</td><td>'+x.compro+'</td><td>'+g.pc(x.asistio?x.compro/x.asistio*100:null)+'</td><td class="hl">'+g.din(x.cash)+'</td></tr>'}).join('')+'</tbody></table></div>')};
      s+='<h2 class="sect">Todas las agendas</h2><p class="nsub">Pestaña Bookings del tracker: '+B.total+' agendas desde abril.</p><div class="grid two">'+t(B.porFuente,'Por fuente','DM, HO, O o booking funnel.')+t(B.porCampana,'Por campaña','DM anterior, DM actual, HO.')+'</div>';
    }
    return s+'</div>';
  }

  window.ASFT={general:general,mes:mes,curva:curva,tasa:tasa,barras:barrasT};
})();
