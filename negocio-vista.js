/* Pestañas Hoy, Negocio, Ventas y Marketing. Los números llegan calculados de negocio.js; aquí solo se dibujan. */
(function(){
  var MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  var DIA=['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
  var esc=function(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')};
  var ent=function(n){return Math.round(n).toLocaleString('en-US')};
  var din=function(n){return n==null?'—':(n<0?'−':'')+'$'+ent(Math.abs(n))};
  var corto=function(n){if(n==null)return '—';var a=Math.abs(n),s=n<0?'−':'';return s+'$'+(a>=1000?(a/1000).toFixed(a>=10000?0:1)+'k':ent(a))};
  var pc=function(n){return n==null?'—':(Math.round(n*10)/10)+'%'};
  var nn=function(n){return n==null?'—':ent(n)};
  var dec=function(n){return n==null?'—':n.toFixed(1)};
  var dec1=function(n){return n==null?'—':String(Math.round(n*10)/10)};
  var fch=function(f){return +f.slice(8)+' '+MES[+f.slice(5,7)-1].slice(0,3)};
  var ESTADO={ok:'Al ritmo',medio:'Cerca',bajo:'Atrás'};
  var st=function(e){return e?'<span class="st '+e+'">'+ESTADO[e]+'</span>':''};
  var panel=function(t,s,c,cl){return '<div class="panel'+(cl?' '+cl:'')+'"><h2>'+esc(t)+'</h2><p class="sub">'+esc(s)+'</p>'+c+'</div>'};
  var leyenda=function(l){return '<div class="nley">'+l.map(function(x){return '<span><i style="background:'+x.c+'"></i>'+esc(x.n)+'</span>'}).join('')+'</div>'};
  var cab=function(k,t,p){return '<div class="nh"><p class="kick">'+esc(k)+'</p><h1>'+t+'</h1>'+(p?'<p class="nsub">'+esc(p)+'</p>':'')+'</div>'};
  var tiles=function(l){return '<div class="ntiles">'+l.map(function(x){return '<div class="nt"><span>'+esc(x[0])+'</span><b>'+esc(x[1])+'</b>'+(x[2]?'<small>'+esc(x[2])+'</small>':'')+'</div>'}).join('')+'</div>'};
  var sinDato='<div class="empty"><b>Sin datos todavía</b>Se llena en cuanto haya registros.</div>';

  /* Barras por periodo. Aguanta negativos: la línea base queda en cero. */
  function barras(l,o){
    o=o||{};var W=560,H=o.h||230,T=24,f=o.fmt||nn,vals=l.map(function(x){return x.v}).filter(function(v){return v!=null}),B=vals.some(function(v){return v<0})?44:26;
    if(!vals.length)return sinDato;
    var mx=Math.max.apply(null,vals.concat(o.meta||0,0)),mn=Math.min.apply(null,vals.concat(0));if(mx===mn)mx=mn+1;
    var y=function(v){return T+(H-T-B)*(mx-v)/(mx-mn)},paso=W/l.length,bw=Math.min(44,paso*.62),s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(o.alt||'Gráfica de barras')+'">';
    s+='<line class="gl" x1="0" x2="'+W+'" y1="'+y(0)+'" y2="'+y(0)+'"/>';
    l.forEach(function(x,i){
      var cx=paso*i+paso/2,tip='<b>'+esc(x.t)+'</b><br>'+f(x.v)+(x.tip?'<br>'+esc(x.tip):'');
      if(x.v!=null&&x.v!==0){var a=y(Math.max(x.v,0)),b=y(Math.min(x.v,0)),c=x.c||o.c||'var(--p1)';s+='<rect x="'+(cx-bw/2)+'" y="'+a+'" width="'+bw+'" height="'+Math.max(b-a,2)+'" rx="3" style="fill:'+(x.v<0?'var(--mal)':c)+'"/>'}
      if(!o.sinValor)s+='<text x="'+cx+'" y="'+(x.v<0?y(x.v)+14:y(Math.max(x.v||0,0))-7)+'" text-anchor="middle" class="fuerte">'+f(x.v)+'</text>';
      if(!o.cada||i%o.cada===0)s+='<text x="'+cx+'" y="'+(H-8)+'" text-anchor="middle">'+esc(x.t)+'</text>';
      s+='<rect class="hit" x="'+paso*i+'" y="0" width="'+paso+'" height="'+H+'" data-tip="'+esc(tip)+'"/>';
    });
    if(o.meta!=null)s+='<line class="meta" x1="0" x2="'+W+'" y1="'+y(o.meta)+'" y2="'+y(o.meta)+'"/><text x="'+W+'" y="'+(y(o.meta)-5)+'" text-anchor="end">'+esc(o.metaTx||'Meta')+'</text>';
    return s+'</svg>';
  }

  /* Dos o más medidas de la misma unidad, lado a lado. */
  function grupos(et,series,o){
    o=o||{};var W=560,H=o.h||240,T=20,B=26,f=o.fmt||corto,todos=[];series.forEach(function(s){todos=todos.concat(s.v.filter(function(v){return v!=null}))});
    if(!todos.length)return sinDato;
    var mx=Math.max.apply(null,todos.concat(1)),paso=W/et.length,gap=2,bw=Math.min(24,(paso*.74-gap*(series.length-1))/series.length),ancho=bw*series.length+gap*(series.length-1),base=H-B,s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(o.alt||'Comparación por periodo')+'">';
    var y=function(v){return base-(base-T)*v/mx};
    s+='<line class="gl" x1="0" x2="'+W+'" y1="'+base+'" y2="'+base+'"/>';
    et.forEach(function(t,i){
      var x0=paso*i+(paso-ancho)/2,tip='<b>'+esc(t)+'</b>';
      series.forEach(function(se,j){
        var v=se.v[i];tip+='<br>'+esc(se.n)+': '+(o.tipFmt||f)(v);
        if(v){s+='<rect x="'+(x0+j*(bw+gap))+'" y="'+y(v)+'" width="'+bw+'" height="'+Math.max(base-y(v),2)+'" rx="3" style="fill:'+se.c+'"/>';if(se.et)s+='<text x="'+(x0+j*(bw+gap)+bw/2)+'" y="'+(y(v)-6)+'" text-anchor="middle" class="fuerte">'+f(v)+'</text>'}
      });
      s+='<text x="'+(paso*i+paso/2)+'" y="'+(H-8)+'" text-anchor="middle">'+esc(t)+'</text><rect class="hit" x="'+paso*i+'" y="0" width="'+paso+'" height="'+H+'" data-tip="'+esc(tip)+'"/>';
    });
    return s+'</svg>'+leyenda(series);
  }

  /* Línea con banda de la meta Bluehackers. */
  function linea(l,o){
    o=o||{};var W=560,H=o.h||230,T=22,B=26,I=18,f=o.fmt||pc,v=l.filter(function(x){return x.v!=null});
    if(!v.length)return sinDato;
    var vs=v.map(function(x){return x.v}).concat(o.banda||[]),mx=o.max!=null?o.max:Math.max.apply(null,vs)*1.15||1,mn=o.min||0;
    var X=function(i){return I+(W-2*I)*(l.length>1?i/(l.length-1):.5)},Y=function(n){return T+(H-T-B)*(mx-n)/(mx-mn)},s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(o.alt||'Línea en el tiempo')+'">';
    s+='<line class="gl" x1="0" x2="'+W+'" y1="'+Y(mn)+'" y2="'+Y(mn)+'"/>';
    if(o.banda){s+='<rect class="ban" x="0" width="'+W+'" y="'+Y(Math.min(o.banda[1],mx))+'" height="'+(Y(o.banda[0])-Y(Math.min(o.banda[1],mx)))+'"/>'}
    var d='',pen=false;l.forEach(function(x,i){if(x.v==null){pen=false;return}d+=(pen?'L':'M')+X(i)+' '+Y(x.v);pen=true});
    s+='<path class="trazo" d="'+d+'"/>';
    var cada=l.length>12?Math.ceil(l.length/8):1;
    l.forEach(function(x,i){
      if(x.v!=null){s+='<circle cx="'+X(i)+'" cy="'+Y(x.v)+'" r="4" style="fill:var(--trazo);stroke:var(--s1);stroke-width:2"/>';if(i%cada===0||i===l.length-1)s+='<text x="'+X(i)+'" y="'+(Y(x.v)-9)+'" text-anchor="middle" class="fuerte">'+f(x.v)+'</text>'}
      if(i%cada===0||i===l.length-1)s+='<text x="'+X(i)+'" y="'+(H-8)+'" text-anchor="middle">'+esc(x.t)+'</text>';
      var w=(W-2*I)/Math.max(l.length-1,1);s+='<rect class="hit" x="'+(X(i)-w/2)+'" y="0" width="'+w+'" height="'+H+'" data-tip="'+esc('<b>'+esc(x.t)+'</b><br>'+f(x.v)+(x.tip?'<br>'+esc(x.tip):''))+'"/>';
    });
    return s+'</svg>';
  }

  /* Barras acostadas: comparar categorías con nombre largo. */
  function acostadas(l,o){
    o=o||{};if(!l.length)return sinDato;var mx=o.max||Math.max.apply(null,l.map(function(x){return x.v||0}).concat(1));
    return '<div class="nb">'+l.map(function(x){return '<div class="nr" data-tip="'+esc('<b>'+esc(x.t)+'</b><br>'+esc(x.tx))+'"><span>'+esc(x.t)+'</span><div><i style="width:'+Math.max((x.v||0)/mx*100,x.v?1.5:0)+'%;background:'+(x.c||o.c||'var(--p1)')+'"></i></div><b>'+esc(x.tx)+'</b></div>'}).join('')+'</div>';
  }

  function embudo(p){
    var mx=p[0].v||1;
    return '<div class="fn">'+p.map(function(x,i){var paso=i&&p[i-1].v?Math.round(x.v/p[i-1].v*1000)/10:null;return '<div class="fr" data-tip="'+esc('<b>'+esc(x.t)+'</b><br>'+nn(x.v)+(paso!=null?'<br>'+paso+'% del paso anterior':''))+'"><span>'+esc(x.t)+'</span><div><i style="width:'+Math.max(x.v/mx*100,1.5)+'%"></i></div><b>'+nn(x.v)+'</b><small>'+(paso!=null?paso+'%':'')+'</small></div>'}).join('')+'</div>';
  }

  function dona(l,centro,sub){
    var t=l.reduce(function(a,x){return a+x.n},0);if(!t)return sinDato;
    var C=['var(--p1)','var(--p2)','var(--p3)','var(--p4)'],ac=0,s='<div class="dn"><svg viewBox="0 0 120 120" role="img" aria-label="Reparto"><g transform="rotate(-90 60 60)">';
    l.forEach(function(x,i){var p=x.n/t*100;s+='<circle cx="60" cy="60" r="50" fill="none" stroke-width="15" pathLength="100" stroke-dasharray="'+Math.max(p-.8,.5)+' '+(100-Math.max(p-.8,.5))+'" stroke-dashoffset="'+(-ac)+'" style="stroke:'+C[i%4]+'" data-tip="'+esc('<b>'+esc(x.t)+'</b><br>'+x.n+' · '+Math.round(p)+'%')+'"/>';ac+=p});
    s+='</g><text class="fuerte" x="60" y="'+(sub?60:65)+'" text-anchor="middle" style="font-size:20px">'+esc(centro)+'</text>'+(sub?'<text x="60" y="76" text-anchor="middle">'+esc(sub)+'</text>':'')+'</svg><ul>';
    l.forEach(function(x,i){s+='<li><i style="background:'+C[i%4]+'"></i>'+esc(x.t)+'<b>'+x.n+' · '+Math.round(x.n/t*100)+'%</b></li>'});
    return s+'</ul></div>';
  }

  var M=function(N,k){return N.meses.map(function(m){return {t:m.et,v:m[k],tip:m.nota}})};

  /* ---------- HOY: el marcador ---------- */
  var FLECHA={ok:'▲',medio:'▶',bajo:'▼'};
  function juicio(x){
    if(x.diferencia==null)return '';
    var f=x.u==='$'?din:dec1,d=x.diferencia;
    return d>=0?'Vas '+f(d)+' arriba del ritmo':'Vas '+f(-d)+' abajo del ritmo';
  }
  function tarjeta(x,mp,grande){
    var f=x.u==='$'?din:nn,fd=x.u==='$'?din:dec1,comp='';
    if(x.antes!=null){var dif=x.lleva-x.antes;comp='<small>En '+esc(mp)+' a este día: <b>'+f(x.antes)+'</b>'+(dif===0?' · igual':dif>0?' · vas ganando':' · vas perdiendo')+'</small>'}
    return '<div class="sc '+(x.estado||'')+(grande?' grande':'')+'" data-tip="'+esc('<b>'+esc(x.t)+'</b><br>Llevas '+f(x.lleva)+'<br>A hoy deberías llevar '+fd(x.debe)+'<br>Meta del mes '+f(x.meta))+'">'+
      '<div class="sct"><span>'+esc(x.t)+'</span>'+(x.estado?'<em>'+FLECHA[x.estado]+' '+ESTADO[x.estado]+'</em>':'')+'</div>'+
      '<div class="scn"><b>'+f(x.lleva)+'</b><i>de '+f(x.meta)+'</i></div>'+
      '<div class="bar g"><i style="width:'+Math.min(x.avance||0,100)+'%"></i><u style="left:'+Math.min((x.debe||0)/(x.meta||1)*100,100)+'%"></u></div>'+
      '<p class="scj">'+esc(juicio(x))+'</p>'+
      '<small>Hoy: <b>'+f(x.hoy)+'</b> · Ayer: <b>'+f(x.ayer)+'</b></small>'+
      '<small>Para llegar a la meta: <b>'+fd(x.porDia)+'</b> al día</small>'+comp+'</div>';
  }
  function carrera(l,o){
    var W=560,H=250,T=16,B=26,R=8,f=o.fmt||nn,todos=[];l.forEach(function(x){[x.real,x.antes,x.ritmo].forEach(function(v){if(v!=null)todos.push(v)})});
    var mx=Math.max.apply(null,todos.concat(1)),X=function(n){return R+(W-2*R-46)*(n-1)/(l.length-1)},Y=function(v){return T+(H-T-B)*(mx-v)/mx};
    var traza=function(k){var d='',p=false;l.forEach(function(x){if(x[k]==null)return;d+=(p?'L':'M')+X(x.n)+' '+Y(x[k]);p=true});return d};
    var ult=l.filter(function(x){return x.real!=null}).slice(-1)[0],fin=l[l.length-1];
    var s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(o.alt)+'"><line class="gl" x1="0" x2="'+W+'" y1="'+Y(0)+'" y2="'+Y(0)+'"/>';
    s+='<path d="'+traza('antes')+'" fill="none" stroke-width="2" style="stroke:var(--p2)"/><path class="meta" fill="none" d="'+traza('ritmo')+'"/><path class="trazo" style="stroke-width:3.5" d="'+traza('real')+'"/>';
    if(ult)s+='<circle cx="'+X(ult.n)+'" cy="'+Y(ult.real)+'" r="6" style="fill:var(--p1);stroke:var(--s1);stroke-width:2"/><text class="fuerte" x="'+(X(ult.n)+10)+'" y="'+(Y(ult.real)-8)+'">'+f(ult.real)+'</text>';
    if(fin.ritmo!=null)s+='<text class="fuerte" x="'+(X(fin.n)+6)+'" y="'+(Y(fin.ritmo)+4)+'">'+f(fin.ritmo)+'</text>';
    if(fin.antes!=null&&(fin.ritmo==null||Math.abs(Y(fin.antes)-Y(fin.ritmo))>14))s+='<text x="'+(X(fin.n)+6)+'" y="'+(Y(fin.antes)+4)+'">'+f(fin.antes)+'</text>';
    [1,8,15,22,l.length].forEach(function(n){s+='<text x="'+X(n)+'" y="'+(H-8)+'" text-anchor="'+(n===1?'start':'middle')+'">Día '+n+'</text>'});
    l.forEach(function(x){var w=(W-2*R-46)/(l.length-1);s+='<rect class="hit" x="'+(X(x.n)-w/2)+'" y="0" width="'+w+'" height="'+H+'" data-tip="'+esc('<b>Día '+x.n+'</b>'+(x.real!=null?'<br>Llevabas '+f(x.real):'')+'<br>Ritmo '+f(x.ritmo)+(x.antes!=null?'<br>'+esc(o.mp)+': '+f(x.antes):''))+'"/>'});
    return s+'</svg>'+leyenda([{n:'Este mes',c:'var(--p1)'},{n:'Ritmo para la meta',c:'var(--mid)'},{n:o.mp,c:'var(--p2)'}]);
  }
  /* Bolitas: llenas las logradas, vacías las que faltan; lo que pasa de la meta se suma lleno */
  function bolitas(v,meta,cl){var n=Math.max(meta,v||0),s='';for(var i=0;i<n;i++)s+='<i class="'+(i<(v||0)?'on':'')+'"></i>';return '<span class="bo '+cl+'">'+s+'</span>'}
  var barraSem=function(t,v,m,c){return '<div class="wb"><div><span>'+t+'</span><b>'+nn(v)+' de '+nn(m)+'</b></div><div class="bar" style="--c:'+c+'"><i style="width:'+Math.min(m?v/m*100:0,100)+'%;background:var(--c)"></i></div></div>'};
  /* Calendario: cada día contra su objetivo; cada semana contra el objetivo de la semana */
  function calendario(h){
    var B=h.semanas.bookings.lista,P=h.semanas.propuestas.lista,mb=Math.ceil(h.principal[2].meta/h.diasMes),mq=Math.ceil(h.principal[3].meta/h.diasMes);
    var s='<div class="cl"><div class="clh">'+['Lun','Mar','Mié','Jue','Vie','Sáb','Dom','Objetivo de la semana'].map(function(t){return '<span>'+t+'</span>'}).join('')+'</div>';
    B.forEach(function(w,i){
      var q=P[i],cumple=w.v>=w.meta&&q.v>=q.meta;s+='<div class="clr">';
      w.dias.forEach(function(d,j){
        if(d.fuera){s+='<div class="cd fuera"></div>';return}
        var b=d.v,p=q.dias[j].v,fut=b==null,ok=(b>=mb?1:0)+(p>=mq?1:0);
        /* Con la semana ya cumplida, un día flojo no cuenta como falla */
        var cl=fut?'fut':ok===2?'ok':(d.hoy||cumple)&&!ok?'curso':ok===1?'medio':'bajo';
        s+='<div class="cd '+cl+(d.hoy?' hoy':'')+'" data-tip="'+esc('<b>'+fch(d.f)+'</b>'+(fut?'<br>Todavía no llega':'<br>Bookings '+b+' de '+mb+'<br>Propuestas '+p+' de '+mq))+'"><b>'+(+d.f.slice(8))+'</b>'+(fut?'':bolitas(b,mb,'bk')+bolitas(p,mq,'pr'))+'</div>';
      });
      var tx=w.futura?'Por venir':cumple?'Semana cumplida':w.pasada?'No se cumplió':'En curso',cl=w.futura?'fut':cumple?'ok':w.pasada?'bajo':'curso';
      s+='<div class="cw '+cl+'"><b>'+tx+'</b>'+(w.futura?'<small>Meta: '+w.meta+' bookings y '+q.meta+' propuestas</small>':barraSem('Bookings',w.v,w.meta,'var(--p1)')+barraSem('Propuestas',q.v,q.meta,'var(--p2)'))+'</div></div>';
    });
    return s+'</div><div class="nley"><span><i class="lg bk"></i>Bookings</span><span><i class="lg pr"></i>Propuestas</span><span>Bolita vacía: lo que faltó ese día</span><span><i style="background:var(--ok)"></i>Cumplió los dos</span><span><i style="background:var(--med)"></i>Cumplió uno</span><span><i style="background:var(--mal)"></i>Ninguno</span></div>';
  }
  /* Marcador en vivo: los bookings de hoy mandan en la página */
  var previoHoy=null;
  function anilloV(v,m,t){
    var p=m?Math.min(v/m*100,100):0;
    return '<div class="lv"><svg viewBox="0 0 120 120" role="img" aria-label="'+esc(t)+'"><g transform="rotate(-90 60 60)"><circle cx="60" cy="60" r="50" fill="none" stroke-width="12" style="stroke:var(--s2)"/>'+(p?'<circle cx="60" cy="60" r="50" fill="none" stroke-width="12" pathLength="100" stroke-dasharray="'+p+' 100" style="stroke:var(--lime)"/>':'')+'</g><text class="fuerte" x="60" y="66" text-anchor="middle" style="font-size:30px">'+nn(v)+'</text><text x="60" y="84" text-anchor="middle">de '+nn(m)+'</text></svg><span>'+esc(t)+'</span></div>';
  }
  function envivo(h){
    var b=h.principal[2],sem=h.semanas.bookings.actual,meta=Math.ceil(b.meta/h.diasMes),n=b.hoy,falta=Math.max(meta-n,0),v=h.vivo;
    var sube=previoHoy!=null&&n>previoHoy;previoHoy=n;
    var min=v.leido?Math.round((Date.now()-new Date(v.leido))/6e4):null;
    var frase=n>meta?'Vas '+(n-meta)+' arriba de tu meta de hoy':falta?'Te '+(falta===1?'falta 1 booking':'faltan '+falta+' bookings')+' para tu meta de hoy':'Meta de hoy cumplida';
    var est=!falta?['v-ok','Meta cumplida']:n?['v-medio','En camino']:['v-bajo','Sin bookings todavía'];
    var s='<section class="vivo '+est[0]+'"><div class="vvh"><p><i class="dot"></i>Bookings de hoy · En vivo<em>'+est[1]+'</em></p><div class="vn"><b class="'+(sube?'pop':'')+'">'+n+'</b><i>de '+meta+'</i></div>'+bolitas(n,meta,'gr')+'<h1>'+esc(frase)+'</h1>';
    s+='<small>'+(v.ultima?'Último booking a las '+esc(v.ultima)+' · ':'')+'Ayer: '+b.ayer+' · Tu récord de un día: '+v.record+(min!=null?' · Calendly leído '+(min<1?'hace un momento':'hace '+min+' min'):'')+'</small><div class="nley"><span><i style="background:var(--mal)"></i>0 bookings</span><span><i style="background:var(--med)"></i>En camino</span><span><i style="background:var(--ok)"></i>Meta cumplida</span></div></div>';
    s+='<div class="vvr">'+anilloV(sem?sem.v:0,sem?sem.meta:0,'Esta semana')+anilloV(b.lleva,b.meta,'Este mes')+'</div></section>';
    return s;
  }
  /* Agenda: lo que toca ahora sale del calendario real; si hay dos eventos a la vez gana el que trae link y luego el más corto (la llamada sobre su bloque) */
  var agendaActual=null;
  var horaA=function(t){return new Date(t).toLocaleTimeString('es-MX',{timeZone:'America/Mexico_City',hour:'numeric',minute:'2-digit',hour12:true}).replace(/\s+/g,' ')};
  var durA=function(m){return m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':'')};
  var msA=function(e){return new Date(e.fin)-new Date(e.ini)};
  function agendaHTML(A){
    var pie='<a class="agc" href="https://calendar.google.com/calendar/u/0/r/day" target="_blank" rel="noopener">Abrir Google Calendar</a>';
    if(!A||!A.eventos)return '<p class="agk">Ahora</p><h2>Falta conectar tu calendario</h2><p class="agt">En cuanto quede conectado, aquí sale lo que te toca.</p>'+pie;
    var now=Date.now(),E=A.eventos.filter(function(e){return !e.todo}).sort(function(a,b){return new Date(a.ini)-new Date(b.ini)});
    var cur=E.filter(function(e){return new Date(e.ini)<=now&&now<new Date(e.fin)}).sort(function(a,b){return (!!b.link-!!a.link)||msA(a)-msA(b)})[0];
    var sig=E.filter(function(e){return new Date(e.ini)>now})[0],s='<p class="agk">Ahora</p>';
    if(cur){
      var p=(now-new Date(cur.ini))/msA(cur)*100;
      s+='<h2>'+esc(cur.t)+'</h2><p class="agt">'+horaA(cur.ini)+' a '+horaA(cur.fin)+' · Quedan '+durA(Math.max(Math.ceil((new Date(cur.fin)-now)/6e4),1))+'</p><div class="bar agb"><i style="width:'+p+'%"></i></div>';
      if(cur.link)s+='<a class="age" href="'+esc(cur.link)+'" target="_blank" rel="noopener noreferrer">Entrar a la llamada</a>';
    }else s+='<h2>Nada agendado</h2>';
    if(sig)s+='<p class="ags">Sigue a las '+horaA(sig.ini)+': <b>'+esc(sig.t)+'</b>'+(sig.link?' · <a href="'+esc(sig.link)+'" target="_blank" rel="noopener noreferrer">Entrar</a>':'')+'</p>';
    s+='<div class="agl">'+E.map(function(e){
      var fin=new Date(e.fin)<=now,c=e===cur?'cur':fin?'pas':'';
      return '<div class="'+c+'"><span>'+horaA(e.ini)+'</span><b>'+esc(e.t)+'</b></div>';
    }).join('')+'</div>';
    var min=A.leido?Math.round((now-new Date(A.leido))/6e4):null;
    return s+'<div class="agp">'+pie+(min!=null?'<small>Leído '+(min<1?'hace un momento':'hace '+min+' min')+'</small>':'')+'</div>';
  }
  function ponAgenda(){
    var el=document.getElementById('agenda');if(!el)return;
    el.innerHTML=agendaHTML(agendaActual);
    var l=el.querySelector('.agl'),c=el.querySelector('.agl .cur')||el.querySelector('.agl div:not(.pas)');
    if(l&&c)l.scrollTop=c.offsetTop;
  }
  setInterval(ponAgenda,30000);
  function hoy(N){
    var h=N.hoy,d=new Date(h.fecha+'T12:00'),mp=h.mesPrevio||'mes pasado',b=h.principal[2],f=h.principal[0];
    if(!h.hayTab)return '<div class="wrap">'+cab('Hoy','Todavía no hay pestaña de este mes en el Tracker')+'</div>';
    var ritmo=b.diferencia>=0?'Vas al ritmo del mes en bookings. Sigue así.':'Métele punch: te faltan '+Math.ceil(-b.diferencia)+' '+(Math.ceil(-b.diferencia)===1?'booking':'bookings')+' para ir al ritmo del mes.';
    var s='<div class="wrap"><p class="kick nk">'+esc(DIA[d.getDay()]+' '+d.getDate()+' de '+MES[d.getMonth()]+' · Día '+h.dia+' de '+h.diasMes+' · Quedan '+h.restantes+' días')+'</p><div class="arriba">'+envivo(h)+'<section class="ag" id="agenda">'+agendaHTML(N.agenda)+'</section></div>';
    agendaActual=N.agenda;setTimeout(ponAgenda,0);
    s+='<h2 class="sect">El mes</h2><p class="nsub">'+esc(ritmo)+' La rayita de cada barra es lo que deberías llevar a hoy.</p><div class="scs" style="margin-top:12px">'+h.principal.map(function(x){return tarjeta(x,mp,true)}).join('')+'</div>';
    s+='<h2 class="sect">El calendario del mes</h2>'+panel('Día por día','Cada bolita llena es un booking o una propuesta del día. La columna derecha es el avance contra el objetivo de la semana.',calendario(h),'full');
    s+='<h2 class="sect">La carrera del mes</h2><div class="grid two">';
    s+=panel('Bookings acumulados','Contra el ritmo de la meta y contra '+esc(mp)+'.',carrera(h.carrera.bookings,{alt:'Bookings acumulados',mp:mp}));
    s+=panel('Facturado acumulado','Contra el ritmo de la meta y contra '+esc(mp)+'.',carrera(h.carrera.facturado,{alt:'Facturado acumulado',mp:mp,fmt:corto}));
    s+='</div><h2 class="sect">Todo lo demás del mes</h2><div class="scs tres">'+h.resto.map(function(x){return tarjeta(x,mp)}).join('')+'</div>';
    s+=panel('Tasas del mes','Target del Tracker.','<div class="tasas c4">'+h.tasas.map(function(x){return '<div><span>'+esc(x.t)+'</span><b>'+(x.v==null?'—':pc(x.v))+'</b><small>Meta '+(x.meta==null?'—':x.meta+'%')+'</small><small>En '+esc(mp)+': '+pc(x.antes)+'</small></div>'}).join('')+'</div>','full');
    return s+'</div>';
  }

  /* ---------- NEGOCIO ---------- */
  function negocio(N){
    var t=N.total,et=N.meses.map(function(m){return m.et}),g=N.meses,ult=g.filter(function(m){return m.id<N.hoy.fecha.slice(0,7)}).slice(-1)[0]||{};
    var s='<div class="wrap">'+cab('Todo el negocio','Desde <strong>abril</strong> hasta hoy','Pesos mexicanos. Los meses que el Tracker lleva en dólares (mayo a agosto) se pasan a '+N.tc+' por dólar.');
    s+=tiles([['Cobrado en total',din(t.cash)],['Facturado en total',din(t.facturado)],['Ventas',nn(t.ventas),nn(t.bookings)+' bookings'],['Invertido en anuncios',din(t.ads)],['Retorno sobre anuncios',t.ads?dec(t.cash/t.ads)+'x':'—','Rango BH: +3x'],['Precio actual',din(N.precio)]]);
    var cerrados=g.filter(function(m){return m.id<N.hoy.fecha.slice(0,7)}),u3=cerrados.slice(-3),a3=cerrados.slice(-6,-3);
    var prom=function(l,k){var x=l.map(function(m){return m[k]}).filter(function(n){return n!=null});return x.length?x.reduce(function(a,b){return a+b},0)/x.length:null};
    var tasaL=function(l,a,b){var x=l.reduce(function(r,m){return r+(m[a]||0)},0),y=l.reduce(function(r,m){return r+(m[b]||0)},0);return y?x/y*100:null};
    var vsP=function(a,b){if(a==null||!b)return 'Sin comparación';var d=Math.round((a-b)/b*100);return (d>0?'▲ '+d:d<0?'▼ '+(-d):'▶ 0')+'% contra los 3 anteriores'};
    var vsT=function(a,b){if(a==null||b==null)return 'Sin comparación';var d=Math.round((a-b)*10)/10;return (d>0?'▲ '+d:d<0?'▼ '+(-d):'▶ 0')+' puntos contra los 3 anteriores'};
    s+='<h2 class="sect">Hacia dónde va</h2><p class="nsub">Promedio al mes de los últimos 3 meses cerrados ('+esc(u3.map(function(m){return m.et}).join(', '))+') contra los 3 anteriores ('+esc(a3.map(function(m){return m.et}).join(', '))+').</p>';
    s+=tiles([['Cobrado al mes',din(prom(u3,'cash')),vsP(prom(u3,'cash'),prom(a3,'cash'))],['Facturado al mes',din(prom(u3,'facturado')),vsP(prom(u3,'facturado'),prom(a3,'facturado'))],['Ventas al mes',dec1(prom(u3,'ventas')),vsP(prom(u3,'ventas'),prom(a3,'ventas'))],['Bookings al mes',dec1(prom(u3,'bookings')),vsP(prom(u3,'bookings'),prom(a3,'bookings'))],['Asistencia',pc(tasaL(u3,'show','bookings')),vsT(tasaL(u3,'show','bookings'),tasaL(a3,'show','bookings'))],['Cierre',pc(tasaL(u3,'ventas','show')),vsT(tasaL(u3,'ventas','show'),tasaL(a3,'ventas','show'))]]);
    s+='<h2 class="sect">Mes con mes</h2><p class="nsub">El último mes va en curso. Para ver todo el desglose, entra a su pestaña arriba.</p><div class="grid two">';
    s+=panel('Bookings por mes','Agendas conseguidas.',barras(M(N,'bookings'),{alt:'Bookings por mes'}));
    s+=panel('Ventas por mes','Cierres registrados.',barras(M(N,'ventas'),{alt:'Ventas por mes'}));
    s+=panel('Asistencia','Asistieron entre agendados. La franja es el rango BH: 65 a 75%.',linea(M(N,'pctShow'),{banda:[65,75],max:100,alt:'Asistencia por mes'}));
    s+=panel('Cierre','Ventas entre llamadas tomadas. La franja es el rango BH: 25 a 30%.',linea(M(N,'pctCierre'),{banda:[25,30],alt:'Cierre por mes'}));
    s+=panel('Cobrado por mes','Lo que de verdad entró, cuotas incluidas.',barras(M(N,'cash'),{fmt:corto,tipFmt:din,alt:'Cobrado por mes'}));
    s+=panel('Facturado contra cobrado','Firmado no es cobrado.',grupos(et,[{n:'Facturado',c:'var(--p2)',v:g.map(function(m){return m.facturado})},{n:'Cobrado',c:'var(--p1)',v:g.map(function(m){return m.cash})}],{tipFmt:din}));
    s+=panel('Cobrado contra anuncios','Cuánto entró por lo que se invirtió.',grupos(et,[{n:'Anuncios',c:'var(--p3)',v:g.map(function(m){return m.ads})},{n:'Cobrado',c:'var(--p1)',v:g.map(function(m){return m.cash})}],{tipFmt:din}));
    s+=panel('Lo que quedó cada mes','Cobrado menos anuncios y gastos, antes de impuestos.',barras(M(N,'resultado'),{fmt:corto,alt:'Resultado por mes'}));
    s+=panel('Retorno sobre anuncios','Cobrado entre anuncios. La franja es el rango BH: 3 a 5.',linea(M(N,'roas'),{fmt:function(n){return n==null?'—':n.toFixed(1)+'x'},banda:[3,5],bandaTx:'Rango BH 3 a 5',alt:'Retorno por mes'}));
    var cam=N.meses.map(function(m){return m}),ids=Object.keys(N.fases),labels=cam.map(function(m){return m.et}),cash=cam.map(function(m){return m.facturado}),meta=cam.map(function(m){var f=N.fases[m.id];return f?f.pesos:null});
    ids.forEach(function(i){if(!cam.some(function(m){return m.id===i})){labels.push(MES[+i.slice(5)-1].slice(0,3));cash.push(null);meta.push(N.fases[i].pesos)}});
    s+=panel('Camino a la meta','Facturado de cada mes contra la meta de cada fase, en pesos.',grupos(labels,[{n:'Facturado',c:'var(--p1)',v:cash},{n:'Meta de la fase',c:'var(--p2)',v:meta,et:true}],{tipFmt:din}));
    var fines=Object.keys(N.clientes.fines).sort(),hoyM=N.hoy.fecha.slice(0,7);
    s+=panel('Programas que terminan','Clientes por mes de cierre, según su fecha de fin. Los de color aún se pueden renovar.',barras(fines.map(function(k){return {t:MES[+k.slice(5)-1].slice(0,3),v:N.clientes.fines[k],c:k>=hoyM?'var(--p1)':'var(--viejo)'}}),{alt:'Programas que terminan por mes'}));
    s+=panel('Duración de los programas','De los '+N.clientes.total+' clientes con formulario.',dona(N.clientes.duracion,String(N.clientes.total),'clientes'));
    s+='</div>';
    var p=N.domino.palanca;
    s+=panel('Diagnóstico Dominó','Con el mes de '+esc(N.domino.mes||'—')+'. La barra llena es estar en el rango Bluehackers; lo más lejos es tu palanca.',acostadas(N.domino.lista.map(function(x){return {t:x.k,v:x.avance,tx:pc(x.v)+' · meta '+(x.inverso?'máx ':'')+x.meta+'%',c:p&&x.k===p.k?'var(--mal)':'var(--p1)'}}),{max:100})+(p?'<p class="prev"><b>'+esc(p.palanca)+'</b></p><ul class="ticks">'+p.hacer.map(function(t){return '<li>'+esc(t)+'</li>'}).join('')+'</ul>':''),'full');
    s+=panel('Mes por mes','Da clic en un mes para ver su desglose.','<div class="tscroll"><table class="tt"><thead><tr><th>Mes</th><th>Bookings</th><th>Asistencia</th><th>Ofertas</th><th>Cierre</th><th>Ventas</th><th>Facturado</th><th class="hl">Cobrado</th><th>Anuncios</th><th>Quedó</th></tr></thead><tbody>'+g.map(function(m){return '<tr class="go" data-id="mes-'+m.id+'"><td class="n">'+esc(m.et)+'</td><td class="n">'+nn(m.bookings)+'</td><td class="n">'+pc(m.pctShow)+'</td><td class="n">'+nn(m.ofertas)+'</td><td class="n">'+pc(m.pctCierre)+'</td><td class="n">'+nn(m.ventas)+'</td><td class="n">'+din(m.facturado)+'</td><td class="hl">'+din(m.cash)+'</td><td class="n">'+din(m.ads)+'</td><td class="n">'+din(m.resultado)+'</td></tr>'}).join('')+'</tbody></table></div>','full');
    return s+'</div>';
  }

  /* ---------- UN MES: todo el desglose ---------- */
  var NOMBRES=[['Del interés a la venta',[['conv','Conversaciones','n'],['propuestas','Propuestas de llamada','n'],['bookings','Bookings','n'],['confirmados','Confirmados','n'],['show','Asistieron','n'],['qb','Calificados que asistieron','n'],['ofertas','Ofertas','n'],['ventas','Ventas','n']]],
    ['Dinero',[['facturado','Facturado','$'],['cash','Cobrado','$'],['cashNuevo','Cobrado de ventas nuevas','$'],['ads','Anuncios','$'],['gastos','Otros gastos','$'],['resultado','Lo que quedó','$']]],
    ['Tasas',[['pctBooking','Conversación a booking','%'],['pctShow','Asistencia','%'],['pctOferta','Ofertas','%'],['pctCierre','Cierre','%'],['pctCash','Cobrado al firmar','%']]],
    ['Costos y retorno',[['cpb','Costo por booking','$'],['cpc','Costo por conversación','$'],['cac','Costo por venta','$'],['roas','Retorno sobre anuncios','x']]]];
  var fmtU=function(v,u){return v==null?'—':u==='$'?din(v):u==='%'?pc(v):u==='x'?v.toFixed(1)+'x':nn(v)};
  function cambioU(a,b,u){
    if(a==null||b==null)return '—';
    if(u==='%'){var d=Math.round((a-b)*10)/10;return (d>0?'▲ '+d:d<0?'▼ '+(-d):'▶ 0')+' pts'}
    if(!b)return a?'▲':'▶ 0%';
    var p=Math.round((a-b)/Math.abs(b)*100);return (p>0?'▲ '+p:p<0?'▼ '+(-p):'▶ 0')+'%';
  }
  function mes(N,id){
    var g=N.meses,i=g.map(function(m){return m.id}).indexOf(id),m=g[i],p=g[i-1]||null,d=m.detalle,hoyM=N.hoy.fecha.slice(0,7),curso=id===hoyM;
    var nombre=MES[+id.slice(5)-1],Nm=nombre[0].toUpperCase()+nombre.slice(1),an=p?p.et:'';
    var falta=[];NOMBRES.slice(0,2).forEach(function(gr){gr[1].forEach(function(r){if(m[r[0]]==null)falta.push(r[1].toLowerCase())})});
    var pie=(curso?'Va en curso: día '+N.hoy.dia+' de '+N.hoy.diasMes+'.':'Mes cerrado.')+(m.nota?' '+m.nota+'.':'')+(id<'2026-09'&&id>'2026-04'?' En el Tracker va en dólares; aquí a '+N.tc+' por dólar.':'')+(falta.length?' El Tracker no trae: '+falta.join(', ')+'.':'')+(d.registros!==m.bookings?' El detalle de llamadas sale de '+d.registros+' registros en Bookings, contra '+nn(m.bookings)+' bookings del mes.':'');
    var s='<div class="wrap">'+cab('Mes por mes','<strong>'+esc(Nm)+'</strong> '+id.slice(0,4),pie);
    var t=function(k,u,tx){return [tx,fmtU(m[k],u),curso||!p?'':cambioU(m[k],p[k],u)+' contra '+an]};
    s+=tiles([t('cash','$','Cobrado'),t('facturado','$','Facturado'),t('ventas','n','Ventas'),t('bookings','n','Bookings'),t('ads','$','Anuncios'),t('resultado','$','Lo que quedó')]);
    var pasos=[['Propuestas','propuestas'],['Bookings','bookings'],['Confirmados','confirmados'],['Asistieron','show'],['Ofertas','ofertas'],['Ventas','ventas']].filter(function(x){return m[x[1]]!=null}).map(function(x){return {t:x[0],v:m[x[1]]}});
    if(pasos.length&&pasos[0].v)s+=panel('El embudo del mes','El porcentaje compara con el paso anterior.',embudo(pasos),'full');
    var hayMeta=Object.keys(d.metas).length>0,tb='<div class="tscroll"><table class="tt"><thead><tr><th>Medida</th><th class="hl">'+esc(Nm)+'</th><th>'+(p?esc(p.et):'Mes anterior')+'</th><th>Cambio</th>'+(hayMeta?'<th>Meta</th>':'')+'</tr></thead><tbody>';
    NOMBRES.forEach(function(gr){
      tb+='<tr><td class="n grp" colspan="'+(hayMeta?5:4)+'">'+esc(gr[0])+'</td></tr>';
      gr[1].forEach(function(r){var k=r[0],u=r[2];tb+='<tr><td class="n">'+esc(r[1])+'</td><td class="hl">'+fmtU(m[k],u)+'</td><td class="n">'+fmtU(p&&p[k],u)+'</td><td class="n">'+(curso||!p?'—':cambioU(m[k],p[k],u))+'</td>'+(hayMeta?'<td class="n">'+(d.metas[k]==null?'—':fmtU(d.metas[k],u))+'</td>':'')+'</tr>'});
    });
    s+=panel('Todos los números',curso?'El cambio contra el mes anterior sale cuando el mes cierre.':'Comparado con el mes anterior.',tb+'</tbody></table></div>','full');
    s+='<div class="grid two">';
    if(d.domino.lista.length){var pl=d.domino.palanca;s+=panel('Contra los rangos Bluehackers','La barra llena es estar en el rango. Lo más lejos es la palanca del mes.',acostadas(d.domino.lista.map(function(x){return {t:x.k,v:x.avance,tx:pc(x.v)+' · meta '+(x.inverso?'máx ':'')+x.meta+'%',c:pl&&x.k===pl.k?'var(--mal)':'var(--p1)'}}),{max:100})+(pl?'<p class="prev"><b>'+esc(pl.palanca)+'</b></p>':''))}
    if(d.fuentes.length)s+=panel('De dónde vinieron los bookings','Según el Tracker.',dona(d.fuentes,String(d.fuentes.reduce(function(a,x){return a+x.n},0)),'bookings'));
    if(d.dias.length){
      s+=panel('Bookings día por día','La línea es la meta de '+N.diaria.bookings+' al día.',barras(d.dias.map(function(x){return {t:String(+x.f.slice(8)),v:x.bookings}}),{sinValor:true,cada:3,meta:N.diaria.bookings,metaTx:'Meta',alt:'Bookings por día'}));
      s+=panel('Propuestas día por día','La línea es la meta de '+N.diaria.propuestas+' al día.',barras(d.dias.map(function(x){return {t:String(+x.f.slice(8)),v:x.propuestas}}),{sinValor:true,cada:3,meta:N.diaria.propuestas,metaTx:'Meta',c:'var(--p2)',alt:'Propuestas por día'}));
    }
    var a=d.analisis,conMarca=a.confirmacion.concat(a.reagendo).filter(function(x){return x.total});
    if(a.objeciones.length)s+=panel('Por qué no compraron','Razones anotadas en Bookings.',acostadas(a.objeciones.map(function(x){return {t:x.t,v:x.n,tx:String(x.n)}})));
    if(a.pago.some(function(x){return x.n}))s+=panel('Contado o cuotas','Ventas con forma de pago anotada.',dona(a.pago,String(a.pago.reduce(function(r,x){return r+x.n},0)),'ventas'));
    if(conMarca.length)s+=panel('Confirmar y reagendar','Asistencia según si confirmó o movió su llamada.',acostadas(conMarca.map(function(x){return {t:x.t,v:x.pct,tx:pc(x.pct)+' · '+x.asistieron+' de '+x.total}}),{max:100}));
    var esp=a.espera.filter(function(x){return x.total});
    if(esp.length)s+=panel('Asistencia según la espera','Días entre agendar y la llamada; entre paréntesis, cuántas llamadas.',barras(esp.map(function(x){return {t:x.t+' ('+x.total+')',v:x.pct,tip:x.asistieron+' de '+x.total}}),{fmt:pc,alt:'Asistencia según la espera'}));
    s+='</div>';
    if(d.semanas.length)s+=panel('Semana por semana','Como la lleva el Tracker, de lunes a domingo.','<div class="tscroll"><table class="tt"><thead><tr><th>Semana</th><th>Propuestas</th><th>Bookings</th><th>Asistieron</th><th>Ofertas</th><th>Ventas</th><th class="hl">Cobrado</th><th>Anuncios</th></tr></thead><tbody>'+d.semanas.map(function(w){return '<tr><td class="n">'+(w.ini?esc(fch(w.ini)+' al '+fch(w.fin)):esc(w.t))+'</td><td class="n">'+nn(w.propuestas)+'</td><td class="n">'+nn(w.bookings)+'</td><td class="n">'+nn(w.show)+'</td><td class="n">'+nn(w.ofertas)+'</td><td class="n">'+nn(w.ventas)+'</td><td class="hl">'+din(w.cash)+'</td><td class="n">'+din(w.ads)+'</td></tr>'}).join('')+'</tbody></table></div>','full');
    else s+='<p class="nsub" style="margin-top:16px">Este mes el Tracker no trae semanas ni días: se registró por bloques.</p>';
    return s+'</div>';
  }

  /* ---------- VENTAS ---------- */
  function ventas(N){
    var t=N.total,b=N.bookings,g=N.meses.filter(function(m){return m.show}),sem=N.semanas,et=sem.map(function(x){return x.t});
    var P=function(k){return g.map(function(m){return {t:m.et,v:m[k],tip:m.nota}})};
    var s='<div class="wrap">'+cab('Ventas','De la <strong>agenda</strong> al cobro','Rangos de Bluehackers: asistencia 65 a 75%, ofertas +90%, cierre 25 a 30%.');
    s+=tiles([['Bookings',nn(t.bookings)],['Asistencia',pc(t.bookings?t.show/t.bookings*100:null),nn(t.show)+' llamadas tomadas'],['Ofertas',pc(t.show?t.ofertas/t.show*100:null),nn(t.ofertas)+' hechas'],['Cierre',pc(t.show?t.ventas/t.show*100:null),nn(t.ventas)+' ventas'],['Valor por venta',t.ventas?din(t.facturado/t.ventas):'—','Facturado entre ventas']]);
    s+=panel('El embudo completo','Todo el historial. El porcentaje compara con el paso anterior.',embudo([{t:'Bookings',v:t.bookings},{t:'Asistieron',v:t.show},{t:'Ofertas',v:t.ofertas},{t:'Ventas',v:t.ventas}]),'full');
    s+='<div class="grid two">';
    s+=panel('Bookings por mes','Agendas conseguidas.',barras(M(N,'bookings'),{alt:'Bookings por mes'}));
    s+=panel('Ventas por mes','Cierres registrados.',barras(M(N,'ventas'),{alt:'Ventas por mes'}));
    s+=panel('Asistencia','Asistieron entre agendados. La franja es el rango BH: 65 a 75%.',linea(P('pctShow'),{banda:[65,75],bandaTx:'BH 65 a 75%',max:100,alt:'Asistencia por mes'}));
    s+=panel('Cierre','Ventas entre llamadas tomadas. La franja es el rango BH: 25 a 30%.',linea(P('pctCierre'),{banda:[25,30],bandaTx:'BH 25 a 30%',alt:'Cierre por mes'}));
    s+=panel('Ofertas','Ofertas entre llamadas tomadas. La franja es el rango BH: +90%.',linea(P('pctOferta'),{banda:[90,100],bandaTx:'BH +90%',max:110,alt:'Ofertas por mes'}));
    s+=panel('Calificados','Calificados entre llamadas tomadas.',linea(P('pctQb'),{max:110,alt:'Calificados por mes'}));
    s+=panel('Confirmar lo cambia todo','Asistencia según si confirmó o movió su llamada.',acostadas(b.confirmacion.concat(b.reagendo).map(function(x){return {t:x.t,v:x.pct,tx:pc(x.pct)+' · '+x.asistieron+' de '+x.total}}),{max:100}));
    s+=panel('Asistencia según la espera','Días entre agendar y la llamada; entre paréntesis, cuántas llamadas hay.',barras(b.espera.map(function(x){return {t:x.t+' ('+x.total+')',v:x.pct,tip:x.asistieron+' de '+x.total}}),{fmt:pc,alt:'Asistencia según días de espera'}));
    s+=panel('Por qué no compran','Razones anotadas en Bookings de quienes no compraron.',acostadas(b.objeciones.map(function(x){return {t:x.t,v:x.n,tx:String(x.n)}})));
    s+=panel('Contado o cuotas','Ventas con forma de pago anotada.',dona(b.pago,String(b.pago.reduce(function(a,x){return a+x.n},0)),'ventas'));
    s+='</div>'+panel('Semana a semana','Desde octubre, que el Tracker va por día.',grupos(et,[{n:'Bookings',c:'var(--p1)',v:sem.map(function(x){return x.bookings})},{n:'Asistieron',c:'var(--p2)',v:sem.map(function(x){return x.show})},{n:'Ofertas',c:'var(--p3)',v:sem.map(function(x){return x.ofertas})}],{fmt:nn,h:200}),'full');
    return s+'</div>';
  }

  /* ---------- MARKETING ---------- */
  function marketing(N){
    var t=N.total,sem=N.semanas,et=sem.map(function(x){return x.t}),seg=N.seguidores,c=N.clientes,g=N.meses.filter(function(m){return m.ads});
    var P=function(k){return g.map(function(m){return {t:m.et,v:m[k]}})},seg1=seg.length?seg[seg.length-1].v:null;
    var s='<div class="wrap">'+cab('Marketing','De la <strong>atención</strong> a la agenda','Solo lo que está en el Tracker. Los reels y alcance de Metricool todavía no entran aquí.');
    s+=tiles([['Seguidores',seg1==null?'—':seg1+' mil'],['Invertido en anuncios',din(t.ads)],['Conversaciones',nn(t.conv)],['Costo por booking',t.bookings&&t.ads?din(t.ads/t.bookings):'—','Máximo 5% del precio: '+din(N.precio*.05)],['Costo por venta',t.ventas&&t.ads?din(t.ads/t.ventas):'—','Rango BH: máximo 25% del precio']]);
    s+='<div class="grid two">';
    s+=panel('Inversión en anuncios','Por mes.',barras(M(N,'ads').filter(function(x){return x.v!=null}),{fmt:corto,alt:'Inversión por mes'}));
    s+=panel('Conversaciones','Por mes. Desde octubre suman los nuevos seguidores de HO.',barras(M(N,'conv').filter(function(x){return x.v!=null}),{alt:'Conversaciones por mes'}));
    s+=panel('Costo por booking','Anuncios entre bookings.',barras(P('cpb'),{fmt:corto,meta:N.precio*.05,metaTx:'Máximo: 5% del precio',alt:'Costo por booking'}));
    s+=panel('Costo por conversación','Anuncios entre conversaciones. Meta menos de $50.',barras(P('cpc'),{fmt:function(n){return n==null?'—':'$'+n.toFixed(0)},meta:50,metaTx:'Meta $50',alt:'Costo por conversación'}));
    s+=panel('De conversación a booking','La franja es el rango BH: 5 a 10%.',linea(P('pctBooking'),{banda:[5,10],bandaTx:'BH 5 a 10%',alt:'Conversación a booking'}));
    s+=panel('Costo por venta','Anuncios entre ventas.',barras(P('cac').filter(function(x){return x.v!=null}),{fmt:corto,meta:N.precio*.25,metaTx:'Máximo: 25% del precio',alt:'Costo por venta'}));
    s+=panel('Propuestas de llamada','Por semana. Fase 1 pide mínimo 5 al día.',barras(sem.map(function(x){return {t:x.t,v:x.propuestas}}),{meta:35,metaTx:'35 por semana',alt:'Propuestas por semana'}));
    s+=panel('Propuestas contra bookings','Por semana.',grupos(et,[{n:'Propuestas',c:'var(--p2)',v:sem.map(function(x){return x.propuestas})},{n:'Bookings',c:'var(--p1)',v:sem.map(function(x){return x.bookings})}],{fmt:nn}));
    s+=panel('Inversión DM y HO','Por semana.',grupos(et,[{n:'DM',c:'var(--p3)',v:sem.map(function(x){return x.adsDM})},{n:'HO',c:'var(--p1)',v:sem.map(function(x){return x.adsHO})}],{tipFmt:din}));
    if(seg.length>1){var mn=Math.min.apply(null,seg.map(function(x){return x.v})),mx=Math.max.apply(null,seg.map(function(x){return x.v}));s+=panel('Seguidores de Instagram','En miles, desde octubre.',linea(seg.map(function(x){return {t:fch(x.f),v:x.v}}),{fmt:function(n){return n==null?'—':n.toFixed(1)},min:Math.floor(mn*10-2)/10,max:Math.ceil(mx*10+2)/10,alt:'Seguidores por día'}))}
    s+='</div><h2 class="sect">Quién te compra</h2><p class="sub" style="margin-top:6px">De los '+c.total+' clientes con formulario. Sin nombres.</p><div class="grid three">';
    s+=panel('Edad','Años.',acostadas(c.edad.map(function(x){return {t:x.t,v:x.n,tx:String(x.n)}})));
    s+=panel('Horas de trabajo','Al día.',acostadas(c.horas.map(function(x){return {t:x.t,v:x.n,tx:String(x.n)}})));
    s+=panel('Viajes','Qué tanto viajan.',acostadas(c.viajes.map(function(x){return {t:x.t,v:x.n,tx:String(x.n)}})));
    return s+'</div></div>';
  }

  window.ASFN={hoy:hoy,negocio:negocio,mes:mes,ventas:ventas,marketing:marketing,
    // Para tracker-vista.js (pestaña Success Tracker): las mismas gráficas
    graf:{barras:barras,grupos:grupos,linea:linea,acostadas:acostadas,embudo:embudo,dona:dona,panel:panel,tiles:tiles,cab:cab,leyenda:leyenda,esc:esc,din:din,corto:corto,pc:pc,nn:nn,sinDato:sinDato}};
})();
