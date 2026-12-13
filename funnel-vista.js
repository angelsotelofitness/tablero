/* Pestaña "Booking funnel" (15 nov 2026; simplificada el 17 nov 2026, pedido de Angel).
   Arriba los números en vivo de la campaña y el embudo; luego UNA sola tabla, fila por fila, con tres columnas:
   Ideal (los cortes "bien" del benchmark), Tus supuestos (editables) y Real (en vivo, a la fecha).
   Lo único que se edita arriba de la tabla es la inversión al día. Ideal y supuestos se miden en un mes (30 días).
   Datos: /api/funnel (funnel-bf.js: gasto de Meta + pipeline "0BH | Closers" de Funnel Center). Solo dibuja.
   Benchmarks dictados por Angel (17 nov 2026): MQB → SQB bien 72% / medio 68-72% / mal <68%; show up (de confirmados)
   70 / 50-70 / <50; ofertas (de los que asisten) 90 / 80-90 / <80; cierre (de las ofertas hechas, desde el 25 nov 2026; antes de los que asisten) 25 / 20-25 / <20;
   costo por MQB hasta 5% del precio / hasta +20% / más; CAC 35% del precio o menos.
   Por semana (25 nov 2026, pedido de Angel): botones arriba (toda la campaña / semana 1, 2...), "Qué revisar", semana contra semana y día por día.
   Igual que el Success Tracker: inversión, MQB y SQB por el día en que agendaron; show up, ofertas, ventas por el día de su llamada.
   Los valores editables se guardan solo en este navegador (localStorage). */
(function(){
  var G=function(){return window.ASFN.graf};
  var din=function(n){return n==null||!isFinite(n)?'—':'$'+Math.round(n).toLocaleString('en-US')};
  var pc=function(n){return n==null||!isFinite(n)?'—':(Math.round(n*10)/10)+'%'};
  var rx=function(n){return n==null||!isFinite(n)?'—':x1(n)+'x'};
  var x1=function(n){return n==null||!isFinite(n)?'—':(Math.round(n*10)/10).toLocaleString('en-US')};
  var div=function(a,b){return b?a/b:null};
  var dn=function(n){return n==null||!isFinite(n)?'—':(n<0?'−':'')+'$'+Math.abs(Math.round(n)).toLocaleString('en-US')}; // dinero con signo (profit)
  var DIAS=30;

  // Benchmarks: tipo min = de ahí para arriba está bien; max = de ahí para abajo
  function bench(C){
    var precio=C.precioContado||23200;
    return {
      cpmqb:{tipo:'max',bien:precio*.05,medio:precio*.05*1.2,txt:'bien hasta '+din(precio*.05)+' · medio hasta '+din(precio*.05*1.2)},
      conf:{tipo:'min',bien:72,medio:68,txt:'bien 72%+ · medio 68 a 72%'},
      asis:{tipo:'min',bien:70,medio:50,txt:'bien 70%+ · medio 50 a 70%'},
      oferta:{tipo:'min',bien:90,medio:80,txt:'bien 90%+ · medio 80 a 90%'},
      cierre:{tipo:'min',bien:25,medio:20,txt:'bien 25%+ · medio 20 a 25%'},
      cac:{tipo:'max',bien:precio*.35,medio:precio*.35*1.25,txt:'bien hasta '+din(precio*.35)+' (35% del precio)'}};
  }
  function estado(b,v){if(!b||v==null||!isFinite(v))return '';var ok=b.tipo==='max'?v<=b.bien:v>=b.bien,med=b.tipo==='max'?v<=b.medio:v>=b.medio;return ok?'ok':med?'w':'bad'}
  function chip(e){return e?' <span class="chip '+(e==='ok'?'ok':e==='w'?'w':'bad')+'">'+(e==='ok'?'Bien':e==='w'?'Medio':'Mal')+'</span>':''}

  // Cadena: inversión → MQB → SQB (confirman) → asisten → ofertas → ventas = ofertas × cierre (Angel, 25 nov 2026)
  function cadena(p,C){
    var gasto=p.pres*(p.dias||DIAS),mqb=div(gasto,p.cpmqb)||0,sqb=mqb*p.conf/100,show=sqb*p.asis/100,of=show*p.oferta/100,v=of*p.cierre/100;
    var pctC=p.contado/100,cash1=v*(pctC*C.precioContado+(1-pctC)*C.primerPagoCuotas),fact=v*(pctC*C.precioContado+(1-pctC)*C.precioCuotas);
    return {fact:fact,cpshow:div(gasto,show),gasto:gasto,cpmqb:p.cpmqb,mqb:mqb,conf:p.conf,sqb:sqb,cpsqb:div(gasto,sqb),asis:p.asis,show:show,oferta:p.oferta,ofertas:of,cierre:p.cierre,ventas:v,cac:div(gasto,v),contado:p.contado,cash1:cash1,roiCash:div(cash1,gasto),roas:div(fact,gasto),profit:cash1-gasto,pctProfit:cash1?(cash1-gasto)/cash1*100:null};
  }

  // Por anuncio con datos reales (1 dic 2026, Angel): cada anuncio + conjunto con su gasto de Meta y lo que pasó con sus
  // leads en el CRM (utm_content y utm_medium de la primera visita = nombre del anuncio y del conjunto en Meta). Mismo criterio
  // que arriba (reales): agendas por su día, llamadas por el día de su llamada. Los leads sin anuncio salen en sus propias filas.
  var MESES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
  var fcorta=function(d){return d?(+d.slice(8))+' '+MESES[+d.slice(5,7)-1]:''};
  var SIN={whatsapp:'Llegó por WhatsApp',instagram:'Instagram (DM)',manual:'Agendado a mano',sinUtm:'Página sin anuncio (sin UTM)'};
  var ABIERTOS={};
  window.fbGrupo=function(tr){
    var k=tr.getAttribute('data-g');ABIERTOS[k]=!ABIERTOS[k];
    var f=tr.querySelector('.fbflecha');if(f)f.textContent=ABIERTOS[k]?'▾':'▸';
    document.querySelectorAll('tr[data-p="'+k+'"]').forEach(function(x){x.hidden=!ABIERTOS[k]});
  };
  // Costo por MQB acumulado y semana a semana (2 dic 2026, Angel: es la señal que más importa). La tabla es siempre de toda
  // la campaña: acumulado desde que corre cada anuncio y una columna por semana; la semana elegida arriba se resalta.
  var COLOR={ok:'var(--ok)',w:'#e0a800',bad:'#ff6b6b'};
  function porAnuncio(F,W,T,g,S){
    var C=F.config||{},AD=(F.meta&&F.meta.anunciosDia)||[],B=bench(C),grupos={};
    var grupo=function(k,n,c){return grupos[k]=grupos[k]||{k:k,nombre:n,conjunto:c,dias:{},clics:0,desde:null,crm:[]}};
    AD.forEach(function(a){
      var o=grupo((a.nombre||'')+'|'+(a.conjunto||''),a.nombre,a.conjunto),d=o.dias[a.dia]=o.dias[a.dia]||{gasto:0};
      d.gasto+=a.gasto;if(a.gasto>0&&(!o.desde||a.dia<o.desde))o.desde=a.dia;o.clics+=a.clics||0;
    });
    (F.crm||[]).forEach(function(o){
      if(!delModo(F,o))return;
      var k=o.anuncio?o.anuncio+'|'+(o.conjunto||''):'sin|'+(o.origen||'manual');
      var x=grupos[k]||grupo(k,o.anuncio||SIN[o.origen]||'Sin dato',o.anuncio?o.conjunto:null);
      if(!o.anuncio)x.sin=true;x.crm.push(o);
    });
    var Cfg=Object.assign({},C,{inicio:T.inicio});
    var calc=function(o){var base={config:Cfg,meta:{dias:o.dias},crm:o.crm,modo:F.modo},r=reales(base);r.o=o;r.sem=S.map(function(s){return reales(base,s)});return r};
    var filas=Object.keys(grupos).map(function(k){return calc(grupos[k])})
      .filter(function(r){return r.gasto>0||r.agendas||r.show||r.ofertas||r.ventas})
      .sort(function(a,b){return (a.o.sin?1:0)-(b.o.sin?1:0)||b.gasto-a.gasto||b.agendas-a.agendas});
    if(!filas.length)return '';
    var conAnuncio=filas.filter(function(r){return !r.o.sin}).reduce(function(t,r){return t+r.agendas},0);
    var senal=function(r){
      if(r.o.sin)return '<span class="sub">sin gasto</span>';
      if(!r.mqb&&r.gasto>=2*B.cpmqb.bien)return '<span class="chip bad">0 MQB con '+din(r.gasto)+'</span>';
      if(!r.mqb)return '<span class="sub">poco gasto aún</span>';
      return chip(estado(B.cpmqb,r.cpmqb));
    };
    // Costo por MQB en color (bien / medio / mal contra el benchmark)
    var costo=function(r,grande){
      if(!r.gasto)return r.mqb?'<span class="sub">'+r.mqb+' MQB sin gasto</span>':'<span class="sub">—</span>';
      if(!r.mqb)return '<b style="color:'+(r.gasto>=2*B.cpmqb.bien?COLOR.bad:'inherit')+'">0 MQB</b><br><span class="sub">'+din(r.gasto)+' gastado</span>';
      var e=estado(B.cpmqb,r.cpmqb);
      return '<b style="color:'+(COLOR[e]||'inherit')+(grande?';font-size:1.1em':'')+'">'+din(r.cpmqb)+'</b><br><span class="sub">'+r.mqb+' MQB · '+din(r.gasto)+'</span>';
    };
    // Semana contra la anterior: ▲ más caro, ▼ más barato
    var flecha=function(a,b){
      if(!a||!b||!a.mqb||!b.mqb||!a.gasto||!b.gasto)return '';
      var c=(a.cpmqb-b.cpmqb)/b.cpmqb*100;if(Math.abs(c)<5)return ' <span class="sub">=</span>';
      return ' <span style="color:'+(c>0?COLOR.bad:COLOR.ok)+';font-size:.85em">'+(c>0?'▲':'▼')+Math.round(Math.abs(c))+'%</span>';
    };
    var semanasCeldas=function(r){return r.sem.map(function(x,i){return '<td'+(W&&W.n===S[i].n?' class="hl"':'')+'>'+costo(x)+(i?flecha(x,r.sem[i-1]):'')+'</td>'}).join('')};
    var despues=function(r){return '<span class="sub">'+r.sqb+' SQB · '+r.show+' show · '+r.ofertas+' ofertas · '+r.ventas+(r.ventas===1?' venta':' ventas')+(r.cash1?' · '+din(r.cash1):'')+'</span>'};
    var celdas=function(r){return '<td>'+din(r.gasto)+'</td><td>'+(r.o?r.o.clics:'')+'</td><td>'+r.agendas+'</td><td class="hl">'+costo(r,true)+'</td>'+semanasCeldas(r)+'<td>'+despues(r)+'</td>'};
    // Desplegables (1 dic 2026, Angel): primero el conjunto con sus totales; al tocarlo se abren sus anuncios.
    var orden=[],porConj={};
    filas.forEach(function(r){var c=r.o.sin?'Sin anuncio':(r.o.conjunto||'Sin conjunto');if(!porConj[c]){porConj[c]=[];orden.push(c)}porConj[c].push(r)});
    // Totales de cada conjunto (adset): los usan la tabla por conjunto y las filas de grupo de la tabla por anuncio
    var CONJ={};
    orden.forEach(function(c){
      var hijos=porConj[c],sin=c==='Sin anuncio',dias={},crm=[],clics=0,desde=null;
      hijos.forEach(function(r){var o=r.o;Object.keys(o.dias).forEach(function(d){(dias[d]=dias[d]||{gasto:0}).gasto+=o.dias[d].gasto});crm=crm.concat(o.crm);clics+=o.clics;if(o.desde&&(!desde||o.desde<desde))desde=o.desde});
      CONJ[c]={t:calc({dias:dias,crm:crm,clics:clics,sin:sin}),desde:desde,sin:sin,n:hijos.length};
    });
    var subConj=function(c){var x=CONJ[c];return x.n+(x.sin?(x.n>1?' orígenes':' origen'):(x.n>1?' anuncios':' anuncio'))+(x.desde?' · corre desde el '+fcorta(x.desde):'')};
    var cuerpo=orden.map(function(c){
      var hijos=porConj[c],k=encodeURIComponent(c),abierto=!!ABIERTOS[k],t=CONJ[c].t;
      var cab='<tr class="fbgrupo" data-g="'+k+'" onclick="window.fbGrupo(this)" style="cursor:pointer"><td class="n"><span class="fbflecha">'+(abierto?'▾':'▸')+'</span> <b>'+g.esc(c)+'</b><br><span class="sub">'+subConj(c)+'</span></td>'+celdas(t)+'<td>'+senal(t)+'</td></tr>';
      return cab+hijos.map(function(r){
        var o=r.o,nom='<span style="padding-left:18px;display:inline-block">'+g.esc(o.nombre||'')+(o.desde?'<br><span class="sub">desde el '+fcorta(o.desde)+'</span>':'')+'</span>';
        return '<tr data-p="'+k+'"'+(abierto?'':' hidden')+'><td class="n">'+nom+'</td>'+celdas(r)+'<td>'+senal(r)+'</td></tr>';
      }).join('');
    }).join('');
    var tt=Object.assign({},T,{o:{clics:filas.reduce(function(t,r){return t+r.o.clics},0)},sem:S.map(function(s){return reales(F,s)})});
    var tot='<tr><td class="n"><b>Total</b></td>'+celdas(tt)+'<td></td></tr>';
    var cabSem=S.map(function(s){return '<th'+(W&&W.n===s.n?' class="hl"':'')+'>'+s.t+(s.curso?' · en curso':'')+'<br><span class="sub">'+s.r+'</span></th>'}).join('');
    return g.panel('Por anuncio · costo por MQB acumulado y semana a semana',
      'Datos reales del CRM, no lo que reporta Meta. El acumulado es desde que corre cada anuncio; cada semana es lo que gastó y los MQB que agendaron esa semana (▲ más caro / ▼ más barato que la semana anterior). Color: bien hasta '+din(B.cpmqb.bien)+', medio hasta '+din(B.cpmqb.medio)+'. '+conAnuncio+' de '+T.agendas+' agendas traen su anuncio. No apagues uno con menos de '+din(2*B.cpmqb.bien)+' gastado (2 veces el costo objetivo).',
      '<p class="sub" style="margin:0 0 8px">Toca un conjunto para ver sus anuncios.</p><div class="tscroll"><table class="tt"><thead><tr><th>Conjunto / anuncio</th><th>Invertido</th><th>Clics</th><th>Agendas</th><th class="hl">$ por MQB acumulado</th>'+cabSem+'<th>Después (de toda la campaña)</th><th>Señal</th></tr></thead><tbody>'+cuerpo+tot+'</tbody></table></div>','full');
  }

  // De dónde salen los MQB (10 dic 2026, Angel): % por ruta, semana a semana, para saber si un cambio en el funnel ayuda o no.
  // Rutas: 'solo' = agendó él mismo en la página; 'rescatado' = llenó el formulario, dijo menos de $10,000 o que no contaba con
  // dinero, y Angel lo calificó y agendó; 'termino' = su respuesta sí alcanzaba pero no agendó solo; 'wa' = escribió por WhatsApp;
  // 'mano' = a mano sin dato (antes del 25 nov no se registraba quién escribía por WhatsApp). Sin formulario = inversion vacía.
  // Tablero, no reporte (Angel, 10 dic 2026): números grandes por ruta y una barra por semana; el conjunto, plegado.
  var RUTAS=[['solo','Agendó en la página','#a8ff3e'],['rescatado','Dijo "sin dinero" y sí calificó','#f5a623'],['termino','Formulario, tú lo agendaste','#c79bff'],['wa','WhatsApp','#4db8ff'],['mano','Sin medir','#9a9a9a']];
  var sinDinero=function(o){return /menos de|no cuento/i.test(o.inversion||'')};
  function rutaDe(o){
    if(!o.manual)return 'solo';
    if(o.inversion)return sinDinero(o)?'rescatado':'termino';
    return o.origen==='whatsapp'||o.origen==='anuncio'?'wa':'mano';
  }
  function procedencia(F,T,S,g){
    if(!T.Q.length)return '';
    var cuenta=function(l){var c={};l.forEach(function(o){var r=rutaDe(o);c[r]=(c[r]||0)+1});return c};
    var tot=cuenta(T.Q),R=RUTAS.filter(function(r){return tot[r[0]]}),pct=function(n,de){return Math.round(n/de*100)};
    var cuadros='<div class="ntiles" style="margin:14px 0 24px">'+R.map(function(r){var n=tot[r[0]];return '<div class="nt" style="border-left:4px solid '+r[2]+'"><span>'+r[1]+'</span><b style="font-size:2.2em;line-height:1.15">'+pct(n,T.Q.length)+'%</b><small>'+n+' de '+T.Q.length+' MQB</small></div>'}).join('')+'</div>';
    // Una barra al 100%: cada color es una ruta
    var barra=function(t,sub,l){
      var c=cuenta(l),n=l.length;
      return '<div style="display:flex;align-items:center;gap:14px;margin:10px 0"><div style="flex:0 0 112px;min-width:0;overflow-wrap:anywhere"><b>'+t+'</b><br><span class="sub">'+sub+'</span></div><div style="flex:1;display:flex;gap:2px;height:38px">'+
        (n?R.filter(function(r){return c[r[0]]}).map(function(r){var v=c[r[0]],x=pct(v,n);return '<div title="'+g.esc(r[1])+': '+v+' de '+n+'" style="flex:'+v+';background:'+r[2]+';color:#111;border-radius:5px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:15px;min-width:0">'+x+'%</div>'}).join(''):'<span class="sub" style="align-self:center">Sin MQB</span>')+
        '</div><div style="flex:0 0 62px;text-align:right"><b>'+n+'</b> <span class="sub">MQB</span></div></div>'};
    var sem=S.map(function(s){return barra(s.t,s.curso?'en curso':s.r,T.Q.filter(function(o){return o.dia>=s.d&&o.dia<=s.h}))}).join('');
    // Por conjunto: el que trae el lead o, si no se sabe, el único que tenía gasto ese día
    var dia={};((F.meta&&F.meta.anunciosDia)||[]).forEach(function(a){if(a.gasto>0&&a.conjunto)(dia[a.dia]=dia[a.dia]||{})[a.conjunto]=1});
    var conj=function(o){if(o.conjunto)return o.conjunto;var k=Object.keys(dia[o.dia]||{});return k.length===1?k[0]:'No se sabe'};
    var G2={};T.Q.forEach(function(o){var k=conj(o);(G2[k]=G2[k]||[]).push(o)});
    var fc=Object.keys(G2).sort(function(a,b){return (a==='No se sabe')-(b==='No se sabe')||G2[b].length-G2[a].length}).map(function(k){return barra(g.esc(k),'',G2[k])}).join('');
    return g.panel('De dónde salen tus MQB','',cuadros+'<b>Semana a semana</b>'+sem+'<details style="margin-top:16px"><summary style="cursor:pointer"><b>Por conjunto</b></summary>'+fc+'</details>','full');
  }

  // Recorrido en la página (10 dic 2026, Angel): por anuncio, cuántos entran y en qué paso se van; abajo, el de cada lead
  var PASO={visita:'entró a la página',calendario:'llegó al calendario',whatsapp:'tocó WhatsApp'};
  function recorridoVista(F,g){
    var X=F.recorrido;if(F.modo==='dm'||!X||!X.desde)return '';
    var pct=function(a,b){return b?' <span class="sub">'+Math.round(a/b*100)+'%</span>':''};
    var crm=(F.crm||[]).filter(function(o){return delModo(F,o)&&o.origen!=='dmAnuncio'&&o.creada>=X.desde});
    var filas=X.anuncios.slice().sort(function(a,b){return b.entro-a.entro}).map(function(a){
      var ag=crm.filter(function(o){return !o.sinAgenda&&(o.anuncio||null)===a.anuncio&&(!a.anuncio||(o.conjunto||null)===a.conjunto)}).length;
      return '<tr><td class="n">'+g.esc(a.anuncio||'Sin anuncio en el link')+(a.conjunto?'<br><span class="sub">'+g.esc(a.conjunto)+'</span>':'')+'</td><td>'+a.entro+'</td><td>'+a.calendario+pct(a.calendario,a.entro)+'</td><td>'+a.whatsapp+pct(a.whatsapp,a.entro)+'</td><td>'+(a.anuncio?ag:'—')+'</td></tr>';
    }).join('');
    var hora=function(i){return new Date(i).toLocaleTimeString('es-MX',{hour:'numeric',minute:'2-digit'})};
    var gente=crm.filter(function(o){return o.recorrido}).sort(function(a,b){return a.creada<b.creada?1:-1}).map(function(o){
      return '<p style="margin:8px 0"><b>'+g.esc(o.nombre)+'</b> <span class="sub">'+g.esc(o.anuncio||'sin anuncio')+' · '+g.esc(fecha(o.recorrido[0][0]))+'</span><br>'+o.recorrido.map(function(p){return hora(p[0])+' '+(PASO[p[1]]||g.esc(p[1]))}).join(' → ')+'</p>';
    }).join('');
    return g.panel('Recorrido en la página','Desde el '+g.esc(fecha(X.desde,true))+', siempre de toda la campaña. Personas distintas por anuncio y cuántas llegaron a cada paso; agendas según el CRM.',
      '<div class="tscroll"><table class="tt"><thead><tr><th>Anuncio</th><th>Entraron</th><th>Llegaron al calendario</th><th>Tocaron WhatsApp</th><th>Agendaron</th></tr></thead><tbody>'+filas+'</tbody></table></div>'+(gente?'<details style="margin-top:10px"><summary>Recorrido de cada lead</summary>'+gente+'</details>':''),'full');
  }

  // Qué oportunidades cuenta cada vista (Angel, 8 dic 2026: General, Booking funnel y Ads a DM, sin mezclar):
  // bf = todo menos DM · dm = Ads a DM (origen dmAnuncio) · general = booking funnel + Ads a DM (sin DM orgánico).
  // soloDM 'org' = solo DM orgánico; soloDM true = cualquier DM (lo usa reporte-bf.js)
  function delModo(F,o){
    var a=o.origen==='dmAnuncio',i=o.origen==='instagram';
    if(F.soloDM==='org')return i;
    if(F.soloDM)return a||i;
    return F.modo==='dm'?a:F.modo==='general'?!i:!(a||i);
  }
  // Datos de cada vista a partir de lo que manda funnel-bf.js (meta = booking funnel, metaDM = campaña de DM)
  var MODOS=[['general','General','booking funnel + Ads a DM'],['bf','Booking funnel','formulario y agenda'],['dm','Ads a DM','IA de setting']];
  var LLMODO='asf-funnel-modo';
  function modoSel(){var m='bf';try{m=localStorage.getItem(LLMODO)||'bf'}catch(e){}if(window.ASFF&&window.ASFF._modo)m=window.ASFF._modo;return MODOS.some(function(x){return x[0]===m})?m:'bf'}
  function derivar(F,modo){
    var C=F.config||{},D=C.dm||{},vacia={dias:{},anuncios:[],anunciosDia:[],campanas:[]};
    if(modo==='dm')return {modo:'dm',errores:F.errores,crm:F.crm,meta:F.metaDM||vacia,
      config:Object.assign({},C,{inicio:D.inicio||null,presupuestoDia:D.presupuestoDia||C.presupuestoDia,notas:[]})};
    if(modo==='general'){
      var a=F.meta||vacia,b=F.metaDM||vacia,dias={};
      // Del booking funnel solo desde su arranque (C.inicio o su primer gasto); la de DM ya viene desde dm.inicio
      var ini=C.inicio||Object.keys(a.dias||{}).filter(function(d){return a.dias[d].gasto>0}).sort()[0]||null;
      [[a,ini],[b,null]].forEach(function(p){Object.keys(p[0].dias||{}).forEach(function(d){if(p[1]&&d<p[1])return;var x=dias[d]=dias[d]||{gasto:0,impresiones:0,clics:0};x.gasto+=p[0].dias[d].gasto||0;x.impresiones+=p[0].dias[d].impresiones||0;x.clics+=p[0].dias[d].clics||0})});
      return {modo:'general',errores:F.errores,crm:F.crm,recorrido:F.recorrido,
        meta:{dias:dias,campanas:(a.campanas||[]).concat(b.campanas||[]),anuncios:(a.anuncios||[]).concat(b.anuncios||[]),anunciosDia:(a.anunciosDia||[]).concat(b.anunciosDia||[])},
        config:Object.assign({},C,{inicio:ini,presupuestoDia:(C.presupuestoDia||0)+(D.presupuestoDia||0),notas:[]})};
    }
    return Object.assign({},F,{modo:'bf'});
  }
  var TEXTOS={
    bf:{t:'Booking <strong>funnel</strong>',s:'La campaña de agendas, en vivo: gasto de Meta y el pipeline "0BH | Closers" de Funnel Center. Todo se mueve en el CRM; aquí solo se cuenta. Se lee cada 10 min.',sin:'Aún no hay campaña en Meta con "Booking", "BF" o "Agenda" en el nombre.'},
    dm:{t:'Ads a <strong>DM</strong>',s:'La campaña de anuncios a DM ("Campaña Ads DM" en Meta), en vivo: su gasto y las agendas que hace la IA de setting en el calendario de DM. MQB = agendas de la IA (ya las calificó); SQB = confirmadas. El anuncio sale de la palabra que escribió por DM. Se lee cada 10 min.',sin:'Aún no hay gasto en Meta en una campaña "Campaña Ads DM" desde el arranque.'},
    general:{t:'Anuncios · <strong>general</strong>',s:'Booking funnel y Ads a DM juntos: toda la inversión en anuncios y todas sus agendas. El DM orgánico no entra (sale aparte abajo). Para decidir, usa la vista de cada campaña.',sin:'Aún no hay gasto en ninguna campaña.'}};
  function selModo(m){return '<div class="fbsems" role="group" aria-label="Campaña" style="margin-bottom:4px">'+MODOS.map(function(x){return '<button class="fbsem" data-fbmodo="'+x[0]+'" aria-pressed="'+(x[0]===m)+'"><b>'+x[1]+'</b><small>'+x[2]+'</small></button>'}).join('')+'</div>'}

  // Lead que no llegó a MQB, por su etapa en el CRM (Angel, 12 dic 2026):
  // 'noReal' = No Aplica (bot o basura) · 'desc' = hablaste con él y no calificó (downsell, sin dinero, tuvo llamada) ·
  // 'sin' = no ha contestado (Lead, WhatsApp Inbound, En Outbound, Nutrición, No Responde y lo demás)
  var DESCALIFICADO=['downsell','noCerroDownsell','noDinero','perdida','tenida','pendienteOferta','reembolso'];
  function contactoDe(o){return o.desc?'desc':o.etapa==='noAplica'?'noReal':DESCALIFICADO.indexOf(o.etapa)>=0?'desc':'sin'}
  // Del lead al SQB (Angel, 12 dic 2026): tablero, números grandes y una barra por paso
  function leadASqb(R,g){
    if(!R.leads)return '';
    var pct=function(n,de){return de?Math.round(n/de*100):0};
    var barra=function(partes,total){return '<div style="display:flex;gap:2px;height:38px;margin:8px 0 4px">'+partes.filter(function(p){return p[1]}).map(function(p){
      return '<div title="'+g.esc(p[0])+': '+p[1]+' de '+total+'" style="flex:'+p[1]+';background:'+p[2]+';color:#111;border-radius:5px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px;min-width:0;padding:0 4px;overflow:hidden;white-space:nowrap">'+pct(p[1],total)+'%</div>'}).join('')+'</div>'+
      '<div style="display:flex;flex-wrap:wrap;gap:4px 14px;font-size:13px">'+partes.map(function(p){return '<span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:'+p[2]+';margin-right:5px"></i>'+g.esc(p[0])+' <b>'+p[1]+'</b></span>'}).join('')+'</div>'};
    var paso=function(t,n,costo,sub,partes,total){return '<div style="flex:1 1 260px;min-width:0;padding:14px 16px;border:1px solid var(--line,#333);border-radius:12px">'+
      '<span class="sub">'+t+'</span><div><b style="font-size:2.2em;line-height:1.15">'+n+'</b> <span style="font-size:1.1em">'+costo+'</span></div><small class="sub">'+sub+'</small>'+(partes?barra(partes,total):'')+'</div>'};
    var h='<div style="display:flex;flex-wrap:wrap;gap:12px;margin:12px 0 4px">'+
      paso('Leads reales',R.leads,din(R.cpl)+' c/u','costo por lead'+(R.noReales?' · '+R.noReales+' no reales (No Aplica) fuera':''),[['Llegaron a MQB',R.mqb,'#a8ff3e'],['Descalificados',R.desc,'#f5a623'],['Sin contacto',R.sinCont,'#9a9a9a']],R.leads)+
      paso('MQB',R.mqb,din(R.cpmqb)+' c/u',pct(R.mqb,R.leads)+'% de los leads',[['Agendó solo',R.mqbSolo,'#a8ff3e'],['Rescatado (tú o WhatsApp)',R.mqbRescate,'#c79bff']],R.mqb)+
      paso('SQB',R.sqb,din(R.cpsqb)+' c/u',pct(R.sqb,R.mqb)+'% de los MQB: contestó o tomó la llamada y confirmó',null)+
      '</div>';
    return g.panel('Del lead al SQB','',h,'full');
  }

  // Conjuntos y anuncios en una sola pantalla (Angel, 12 dic 2026): siempre acumulado de toda la campaña.
  // Cada conjunto con leads, costo por lead, a quién se contactó, MQB, SQB, show y ventas; al tocarlo se abren sus anuncios
  // y con "personas" se ve quién es cada lead (nombre, etapa y hasta dónde llegó).
  var ABRE={};
  window.fbAbre=function(k,ev){if(ev)ev.stopPropagation();ABRE[k]=!ABRE[k];
    document.querySelectorAll('[data-pk="'+k+'"]').forEach(function(x){x.hidden=!ABRE[k]});
    document.querySelectorAll('[data-fk="'+k+'"]').forEach(function(f){f.textContent=ABRE[k]?'▾':'▸'});
    // Las personas de cada anuncio se esconden también cuando se cierra su conjunto
    document.querySelectorAll('[data-pc="'+k+'"]').forEach(function(x){x.hidden=!ABRE[k]||!ABRE[x.getAttribute('data-pk')]})};
  var COLC={mqb:'#a8ff3e',desc:'#f5a623',sin:'#9a9a9a',noReal:'#555'};
  var RUTA_TXT={solo:'agendó solo',rescatado:'rescatado',termino:'tú lo agendaste',wa:'WhatsApp',mano:'a mano'};
  // Por dónde llegó cada lead (Angel, 13 dic 2026), como fondo sutil en 👥: pasó el formulario, el formulario lo descalificó
  // (puso menos de $10,000 o que no contaba), WhatsApp, o sin dato.
  // Invertido el mismo día (Angel): la barra de la izquierda es el origen y el fondo de la tarjeta es el estatus
  var PROC={form:['Pasó el formulario','#c79bff'],formNo:['Formulario lo descalificó','#ff6b6b'],wa:['WhatsApp','#4db8ff'],otro:['Sin dato','#777']};
  var FONDO={mqb:'rgba(168,255,62,.16)',desc:'rgba(245,166,35,.18)',sin:'rgba(255,255,255,.05)',noReal:'rgba(0,0,0,.25)'};
  function procDe(o){
    if(o.inversion)return sinDinero(o)?'formNo':'form';
    if(o.origen==='whatsapp'||rutaDe(o)==='wa')return 'wa';
    return 'otro';
  }
  function explorador(F,T,g,W){
    var C=F.config||{},B=bench(C),AD=(F.meta&&F.meta.anunciosDia)||[],Cfg=Object.assign({},C,{inicio:T.inicio}),esc=g.esc;
    if(!T.inicio)return '';
    var conj={};
    var ad=function(c,n){var x=conj[c]=conj[c]||{ads:{}};return x.ads[n]=x.ads[n]||{dias:{},crm:[]}};
    AD.forEach(function(a){if(!a.gasto)return;var o=ad(a.conjunto||'Sin conjunto',a.nombre||'Sin nombre');(o.dias[a.dia]=o.dias[a.dia]||{gasto:0}).gasto+=a.gasto});
    // Sin anuncio: si ese día solo un conjunto tenía gasto, va a ese conjunto en su propia fila (Angel, 12 dic 2026: es supuesto por
    // fecha, no dato seguro). Si corrían dos o más, se queda en "Sin anuncio".
    var conGasto={};AD.forEach(function(a){if(a.gasto>0&&a.conjunto)(conGasto[a.dia]=conGasto[a.dia]||{})[a.conjunto]=1});
    (F.crm||[]).forEach(function(o){if(!delModo(F,o)||o.dia<T.inicio)return;
      if(o.anuncio)return ad(o.conjunto||'Sin conjunto',o.anuncio).crm.push(o);
      var k=Object.keys(conGasto[o.dia]||{});
      if(k.length===1)return ad(k[0],'Sin anuncio identificado (por fecha)').crm.push(o);
      ad('Sin anuncio',SIN[o.origen]||'Sin dato').crm.push(o)});
    // Con un periodo elegido arriba (año, trimestre o semana), todo es de ese periodo; las personas, las que llegaron en él
    var enP=function(o){return !W||(o.dia>=W.d&&o.dia<=W.h)||(o.diaLlamada&&o.diaLlamada>=W.d&&o.diaLlamada<=W.h)};
    var calc=function(dias,crm){var r=reales({config:Cfg,meta:{dias:dias},crm:crm,modo:F.modo},W||undefined);r.crm=crm.filter(enP);return r};
    var mini=function(r){var t=r.leads;if(!t)return '<span class="sub">—</span>';
      return '<div style="display:flex;gap:1px;height:14px;width:120px;border-radius:4px;overflow:hidden">'+[['mqb',r.mqb],['desc',r.desc],['sin',r.sinCont]].filter(function(p){return p[1]}).map(function(p){return '<div style="flex:'+p[1]+';background:'+COLC[p[0]]+'"></div>'}).join('')+'</div>'+
      '<span class="sub" style="font-size:12px">'+r.mqb+' MQB · '+r.desc+' desc. · '+r.sinCont+' sin contacto</span>'};
    var din0=function(r,v){return r.gasto?din(v):'sin gasto'};
    var cmqb=function(r){if(!r.gasto)return '<b style="font-size:1.15em">'+r.mqb+'</b>';if(!r.mqb)return r.gasto>=2*B.cpmqb.bien?'<b style="color:'+COLOR.bad+'">0</b>':'<b>0</b>';var e=estado(B.cpmqb,r.cpmqb);return '<b style="font-size:1.15em">'+r.mqb+'</b> <span style="color:'+(COLOR[e]||'inherit')+';font-weight:700">'+din(r.cpmqb)+'</span>'};
    var celdas=function(r){return '<td>'+din0(r,r.gasto)+'</td><td><b style="font-size:1.15em">'+r.leads+'</b> <span class="sub">'+(r.gasto?din(r.cpl):'')+'</span></td><td>'+mini(r)+'</td><td>'+cmqb(r)+'</td>'+
      '<td><b>'+r.sqb+'</b> <span class="sub">'+(r.mqb?Math.round(r.sqb/r.mqb*100)+'%':'')+(r.gasto&&r.sqb?' · '+din(r.cpsqb):'')+'</span></td><td><b>'+r.show+'</b></td><td><b>'+r.ventas+'</b>'+(r.cash1?' <span class="sub">'+din(r.cash1)+'</span>':'')+'</td>'};
    var persona=function(o){var c=o.calificado?'mqb':contactoDe(o),pr=PROC[procDe(o)];
      var m=o.calificado?['MQB · '+RUTA_TXT[rutaDe(o)],o.confirmada&&'SQB',o.asistio&&'Show',o.oferta&&'Oferta',o.venta&&'Venta'].filter(Boolean):[{desc:'Descalificado',sin:'Sin contacto',noReal:'No real'}[c]];
      // Barra = por dónde llegó; fondo = hasta dónde llegó (Angel, 13 dic 2026)
      return '<div style="border-left:5px solid '+pr[1]+';background:'+FONDO[c]+';border-radius:6px;padding:6px 10px;min-width:180px;flex:1 1 200px;max-width:320px">'+
        '<b>'+esc(o.nombre||'Sin nombre')+'</b><br><span class="sub" style="font-size:12px">'+fcorta(o.dia)+' · '+esc(ETAPA[o.etapa]||o.etapa)+' · '+pr[0]+'</span><br><span style="font-size:12px">'+m.join(' · ')+'</span></div>'};
    var gente=function(crm,k,cols,padre){var l=crm.slice().sort(function(a,b){return a.creada<b.creada?1:-1});
      var ver=ABRE[k]&&(!padre||ABRE[padre]);
      return '<tr data-pk="'+k+'"'+(padre?' data-pc="'+padre+'"':'')+(ver?'':' hidden')+'><td colspan="'+cols+'"><div style="display:flex;flex-wrap:wrap;gap:8px;padding:4px 0 8px">'+(l.length?l.map(persona).join(''):'<span class="sub">Sin leads todavía</span>')+'</div></td></tr>'};
    var btn=function(k,n){return n?' <a href="javascript:void 0" onclick="window.fbAbre(\''+k+'\',event)" style="font-size:12px;white-space:nowrap">👥 <span data-fk="'+k+'">'+(ABRE[k]?'▾':'▸')+'</span> '+n+'</a>':''};
    var gas=function(x){return Object.keys(x.dias).reduce(function(t,d){return t+x.dias[d].gasto},0)};
    var lista=Object.keys(conj).map(function(c){
      var ads=Object.keys(conj[c].ads).map(function(n){var x=conj[c].ads[n];return {n:n,r:calc(x.dias,x.crm)}}).filter(function(a){return a.r.gasto||a.r.crm.length}).sort(function(a,b){return b.r.gasto-a.r.gasto||b.r.leads-a.r.leads});
      var dias={},crm=[];Object.keys(conj[c].ads).forEach(function(n){var x=conj[c].ads[n];Object.keys(x.dias).forEach(function(d){(dias[d]=dias[d]||{gasto:0}).gasto+=x.dias[d].gasto});crm=crm.concat(x.crm)});
      var desde=Object.keys(dias).filter(function(d){return dias[d].gasto>0}).sort()[0]||'';
      return {c:c,r:calc(dias,crm),ads:ads,desde:desde};
    // Del conjunto más reciente al más viejo, como los tests (Angel, 12 dic 2026): por el primer día con gasto
    }).filter(function(x){return x.r.gasto||x.r.crm.length}).sort(function(a,b){return (a.c==='Sin anuncio')-(b.c==='Sin anuncio')||(a.desde<b.desde?1:a.desde>b.desde?-1:b.c.localeCompare(a.c))});
    var COLS=8,cuerpo=lista.map(function(x){
      var k='c'+encodeURIComponent(x.c).replace(/%/g,''),kp=k+'p';
      // Conjunto: fondo lima suave y borde lima; anuncios: más oscuros, con borde gris y sangría (Angel, 12 dic 2026)
      var cab='<tr class="fbgrupo" style="cursor:pointer;background:rgba(168,255,62,.07);border-top:2px solid rgba(168,255,62,.35)" onclick="window.fbAbre(\''+k+'\')"><td class="n" style="border-left:4px solid #a8ff3e"><span data-fk="'+k+'">'+(ABRE[k]?'▾':'▸')+'</span> <b>'+esc(x.c)+'</b><br><span class="sub">'+x.ads.length+(x.c==='Sin anuncio'?' orígenes':' anuncios')+(x.desde?' · desde el '+fcorta(x.desde):'')+'</span>'+btn(kp,x.r.crm.length)+'</td>'+celdas(x.r)+'</tr>'+gente(x.r.crm,kp,COLS);
      return cab+x.ads.map(function(a,i){var ka=k+'a'+i;
        return '<tr data-pk="'+k+'"'+(ABRE[k]?'':' hidden')+' style="background:rgba(0,0,0,.25);font-size:.94em"><td class="n" style="border-left:4px solid #555"><span style="padding-left:18px;display:inline-block;color:#cfcfcf">↳ '+esc(a.n)+btn(ka,a.r.crm.length)+'</span></td>'+celdas(a.r)+'</tr>'+
          gente(a.r.crm,ka,COLS,k);
      }).join('');
    }).join('');
    var tot='<tr><td class="n"><b>Total</b></td>'+celdas(W?reales(F,W):T)+'</tr>';
    var ley='<div style="display:flex;flex-wrap:wrap;gap:4px 14px;font-size:13px;margin:0 0 8px">'+[['mqb','MQB'],['desc','Descalificado'],['sin','Sin contacto']].map(function(p){return '<span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:'+COLC[p[0]]+';margin-right:5px"></i>'+p[1]+'</span>'}).join('')+'<span class="sub">· En 👥 el fondo es el estatus y la barra, por dónde llegó:</span>'+['form','formNo','wa','otro'].map(function(k){return '<span><i style="display:inline-block;width:4px;height:12px;background:'+PROC[k][1]+';margin-right:5px;vertical-align:-1px"></i>'+PROC[k][0]+'</span>'}).join('')+'<span class="sub">· Toca un conjunto para ver sus anuncios; 👥 abre quién es cada lead. Costo por MQB en color contra tu benchmark ('+din(B.cpmqb.bien)+').</span></div>';
    return g.panel('Conjuntos y anuncios · '+(W?W.t+(W.tipo==='sem'?' ('+W.r+')':''):'toda la campaña'),'',ley+'<div class="tscroll"><table class="tt"><thead><tr><th>Conjunto / anuncio</th><th>Invertido</th><th>Leads · $ c/u</th><th>Contacto</th><th>MQB · $ c/u</th><th>SQB · % · $ c/u</th><th>Show</th><th>Ventas</th></tr></thead><tbody>'+cuerpo+tot+'</tbody></table></div>','full');
  }

  // Números reales de la campaña desde el CRM y Meta
  // W = {d,h} (una semana o un día): agendas por su día, llamadas por el día de su llamada; sin W, toda la campaña
  function reales(F,W){
    var en=function(d){return !W||(!!d&&d>=W.d&&d<=W.h)};
    var C=F.config||{},M=F.meta||{},dias=M.dias||{};
    var conGasto=Object.keys(dias).filter(function(d){return dias[d].gasto>0}).sort();
    var inicio=C.inicio||conGasto[0]||null;
    var hoy=new Date().toLocaleDateString('sv');
    var gasto=0;Object.keys(dias).forEach(function(d){if(inicio&&d>=inicio&&en(d))gasto+=dias[d].gasto});
    // Los que llegan por DM de Instagram son otra campaña: no cuentan en el booking funnel (ni MQB ni costo por MQB);
    // salen aparte con F.soloDM (Angel, 2 dic 2026). Desde el 8 dic, cada vista (F.modo) toma los suyos: delModo
    var todas=(F.crm||[]).filter(function(o){return inicio&&o.dia>=inicio&&!o.sinAgenda&&delModo(F,o)});
    var L=todas.filter(function(o){return en(o.dia)});
    var Q=L.filter(function(o){return o.calificado});
    var K=W?todas.filter(function(o){return o.calificado&&o.confirmada&&en(o.diaLlamada)}):Q; // llamadas
    var n=function(l,k){return l.filter(function(o){return o[k]}).length};
    var R={inicio:inicio,hoy:hoy,gasto:gasto,agendas:L.length,mqb:Q.length,noCalif:L.length-Q.length,sqb:n(Q,'confirmada'),show:n(K,'asistio'),ofertas:n(K,'oferta'),ventas:n(K,'venta'),contado:n(K,'contado'),reservas:n(K,'reserva'),L:L,Q:Q,K:K};
    // Leads reales (Angel, 12 dic 2026): todos los que llegaron (formulario o WhatsApp, con o sin agenda) menos los No Aplica
    // (bots o basura) que no son MQB. Los que no llegan a MQB se parten en descalificados y sin contacto (contactoDe).
    var sinMqb=(F.crm||[]).filter(function(o){return inicio&&o.dia>=inicio&&en(o.dia)&&delModo(F,o)&&!o.calificado});
    R.noReales=sinMqb.filter(function(o){return contactoDe(o)==='noReal'}).length;
    R.desc=sinMqb.filter(function(o){return contactoDe(o)==='desc'}).length;
    R.sinCont=sinMqb.filter(function(o){return contactoDe(o)==='sin'}).length;
    R.leads=R.mqb+R.desc+R.sinCont;R.cpl=div(gasto,R.leads);
    R.mqbSolo=Q.filter(function(o){return !o.manual}).length;R.mqbRescate=R.mqb-R.mqbSolo;
    R.dia=inicio?Math.floor((Date.parse(hoy)-Date.parse(inicio))/864e5)+1:0;
    // Reservas (sin venta todavía): su valor entra al cash upfront, no a la facturación (Angel, 28 nov 2026)
    // Cash upfront = campo "Cobrado en la llamada" de la oportunidad (ventas y reservas); vacío = sin monto, no se supone.
    // Facturado = valor de la oportunidad, solo ventas; las reservas nunca (Angel, 3 dic 2026)
    R.cash1=0;R.fact=0;R.cashRes=0;R.nRes=0;R.cashPend=0;R.factPend=0;K.forEach(function(o){
      var cob=o.cobrado!=null&&isFinite(o.cobrado)?+o.cobrado:null;
      if(!o.venta){if(o.reserva){R.nRes++;if(cob!=null){R.cashRes+=cob;R.cash1+=cob}else R.cashPend++}return}
      if(cob!=null)R.cash1+=cob;else R.cashPend++;
      if(o.valor>0)R.fact+=o.valor;else R.factPend++});
    var P=function(a,b){var d=div(a,b);return d==null?null:d*100};
    R.cpmqb=div(gasto,R.mqb);R.cpsqb=div(gasto,R.sqb);R.cpshow=div(gasto,R.show);
    // Asistencia solo sobre confirmadas cuya llamada ya tiene resultado (asistió o no asiste): las de mañana no cuentan como faltas
    R.asisBase=K.filter(function(o){return o.confirmada&&(o.asistio||o.noAsiste)}).length;
    R.noShow=K.filter(function(o){return o.confirmada&&o.noAsiste}).length;
    // Lo que sigue abierto: por confirmar, por tener su llamada, oferta pendiente y en seguimiento; sinMarcar = ya pasó y no está marcada en el CRM
    var abiertas=K.filter(function(o){return o.confirmada&&!o.asistio&&!o.noAsiste&&!o.cancelada}),ah=Date.now();
    R.porTener=abiertas.length;R.sinMarcar=abiertas.filter(function(o){return o.llamada&&Date.parse(o.llamada)<ah-36e5}).length;
    R.porConf=Q.filter(function(o){return !o.confirmada&&(o.etapa==='qb'||o.etapa==='reagendado')}).length;
    R.ofPend=K.filter(function(o){return o.asistio&&!o.oferta&&o.etapa==='pendienteOferta'}).length;
    R.enSeg=K.filter(function(o){return o.oferta&&!o.venta&&['segAgendado','segResponde','segNoRta','segDinero','segPago','reserva'].indexOf(o.etapa)>=0}).length;
    R.base={cpmqb:R.mqb,conf:R.mqb,asis:R.asisBase,oferta:R.show,cierre:R.ofertas,cac:R.ventas};
    R.conf=P(R.sqb,R.mqb);R.asis=P(R.show,R.asisBase);R.oferta=P(R.ofertas,R.show);R.cierre=P(R.ventas,R.ofertas);R.cierreShow=P(R.ventas,R.show);R.pctContado=P(R.contado,R.ventas);
    R.cac=div(gasto,R.ventas);R.roiCash=div(R.cash1,gasto);R.roas=div(R.fact,gasto);R.profit=R.cash1-gasto;R.pctProfit=R.cash1?R.profit/R.cash1*100:null; // Profit = cash upfront − inversión (Angel, 3 dic 2026)
    // ROAS = facturado ÷ inversión (Angel, 25 nov 2026)
    return R;
  }

  // Valores editables: guardados en este navegador (si falla, usa los ideales)
  var LLAVE='asf-funnel-tabla';
  function ideal(C){var b=bench(C);return {pres:C.presupuestoDia||1500,dias:DIAS,cpmqb:Math.round(b.cpmqb.bien),conf:72,asis:70,oferta:90,cierre:25,contado:C.pctContado==null?50:C.pctContado}}
  // Supuestos aparte para cada vista (el booking funnel conserva su llave de siempre)
  function llave(){var m=window.ASFF&&window.ASFF._Fm&&window.ASFF._Fm.modo;return m&&m!=='bf'?LLAVE+'-'+m:LLAVE}
  function leer(C){var d=ideal(C);try{var s=JSON.parse(localStorage.getItem(llave())||'null');if(s)Object.keys(d).forEach(function(k){if(typeof s[k]==='number'&&isFinite(s[k]))d[k]=s[k]})}catch(e){}return d}
  function guardar(p){try{localStorage.setItem(llave(),JSON.stringify(p))}catch(e){}}

  var CSS='<style id="fbcss">.fbin{font:inherit;font-size:15px;padding:6px 8px;border-radius:8px;border:1px solid var(--line,#333);background:var(--card2,transparent);color:inherit;width:90px;box-sizing:border-box}.fbpres{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:4px 0 14px;font-size:14px}.fbpres .fbin{width:120px;font-size:17px}.fbbtn{font:inherit;font-size:13px;padding:7px 12px;border-radius:999px;border:1px solid var(--line,#333);background:transparent;color:inherit;cursor:pointer}.fbbtn:hover{border-color:var(--p1)}.chip.bad{background:rgba(255,80,80,.15);color:var(--mal,#f55)}.fbnota{font-size:12px;opacity:.75;margin-top:8px}.tt tr.fbsec td{font-size:11px;letter-spacing:.06em;text-transform:uppercase;opacity:.6;padding-top:14px}.tt td small{opacity:.6}.fbpasos li{margin:6px 0}'+
    '.fbboard{display:flex;gap:10px;overflow-x:auto;padding-bottom:8px;align-items:flex-start}.fbcol{flex:0 0 190px;width:190px;min-width:0;max-width:190px;overflow:hidden;box-sizing:border-box;background:var(--card2,rgba(127,127,127,.06));border:1px solid var(--line,#333);border-radius:12px;padding:8px;min-height:60px}.fbcol.vacia{flex-basis:110px;width:110px;max-width:110px;opacity:.5}'+
    '.fbcolh{display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:12px;font-weight:600;margin-bottom:6px}.fbcolh b{font-size:15px}.fbcols{display:block;font-size:11px;opacity:.65;margin:-2px 0 6px}'+
    '.fbcard{background:var(--card,rgba(127,127,127,.08));border:1px solid var(--line,#333);border-radius:10px;padding:8px;margin-bottom:6px;font-size:13px;min-width:0;overflow:hidden}.fbcard b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fbcard small{display:block;font-size:11px;opacity:.7;margin-top:2px}.fbcard.nocal{opacity:.55}'+
    '.fbaviso{border-left:3px solid var(--p1,#8f8);background:var(--card2,rgba(127,127,127,.1));border-radius:8px;padding:10px 14px;margin:0 0 14px;font-size:13px;line-height:1.5}.fbaviso b{display:block;margin-bottom:2px}.fbsems{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 14px}.fbsem{font:inherit;text-align:left;padding:8px 14px;border:1px solid var(--line,#333);border-radius:10px;background:transparent;color:inherit;cursor:pointer}.fbsem b{display:block;font-size:14px}.fbsem small{font-size:11px;opacity:.7}.fbsem:hover{border-color:var(--p1)}.fbsem[aria-pressed=true]{border-color:var(--lime);box-shadow:inset 0 -2px 0 var(--lime)}.fbpd{opacity:.65;font-size:11px;white-space:nowrap}'+
    '.fbrev{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px}.fbr{border:1px solid var(--line,#333);border-left:4px solid var(--line,#555);border-radius:10px;padding:12px;min-width:0}.fbr.ok{border-left-color:var(--ok,#3c3)}.fbr.w{border-left-color:var(--warn,#fa0)}.fbr.bad{border-left-color:var(--mal,#f55)}.fbr.pri{outline:2px solid var(--mal,#f55);outline-offset:-1px}.fbr.w.pri{outline-color:var(--warn,#fa0)}.fbr.pri.tem{outline-style:dashed;outline-width:1px}.fbrh{display:flex;justify-content:space-between;gap:8px;font-size:12px;opacity:.9}.fbrh em{font-style:normal;font-weight:600;white-space:nowrap}.fbr>b{font-size:22px}.fbr>small{display:block;font-size:12px;opacity:.75;margin-top:2px}.fbr p{font-size:12.5px;margin:6px 0 0}.fbr p.fba{opacity:.85}.fbr>small.fbpd{display:inline}.fbhoy td{background:var(--card2,rgba(127,127,127,.1))}.fbdd td,.fbdd th{padding-left:6px;padding-right:6px}'+
    '.fbms{display:flex;flex-wrap:wrap;gap:3px;margin-top:6px}.fbm{font-style:normal;font-size:10px;padding:2px 6px;border-radius:999px;border:1px solid var(--line,#444);opacity:.45}.fbm.si{opacity:1;background:var(--ok,#3c3);border-color:var(--ok,#3c3);color:#111;font-weight:600}</style>';

  // Filas de la tabla: k = clave; ed = se edita en "Tus supuestos"; fm = formato; b = benchmark
  // Nombres cortos (Angel, 17 nov 2026): # = número, % = porcentaje, $ = dinero
  var FILAS=[
    {t:'Inversión',k:'gasto',fm:din,nota:'en tus días en benchmark y supuestos · a la fecha en real'},
    {t:'$CP-MQB',k:'cpmqb',fm:din,ed:1,b:'cpmqb',paso:50},
    {t:'#MQB',k:'mqb',fm:x1},
    {t:'%MQB → SQB',k:'conf',fm:pc,ed:1,b:'conf'},
    {t:'#SQB',k:'sqb',fm:x1},
    {t:'$CP-SQB',k:'cpsqb',fm:din},
    {t:'%Show up',k:'asis',fm:pc,ed:1,b:'asis'},
    {t:'#Show up',k:'show',fm:x1},
    {t:'$CP-Show up',k:'cpshow',fm:din,nota:'inversión ÷ asistencias'},
    {t:'%Offer rate',k:'oferta',fm:pc,ed:1,b:'oferta'},
    {t:'#Offers',k:'ofertas',fm:x1},
    {t:'%Close rate',k:'cierre',fm:pc,ed:1,b:'cierre'},
    {t:'#Ventas',k:'ventas',fm:x1},
    {t:'$Facturación',k:'fact',fm:din,nota:'ventas × precio de contado o de cuotas'},
    {t:'$CAC',k:'cac',fm:din,b:'cac'},
    {t:'% que paga de contado',k:'contado',fm:pc,ed:1,rk:'pctContado'},
    {t:'Cash collected upfront',k:'cash1',fm:din,nota:'contado completo, el primer pago de cuotas y las reservas'},
    {t:'ROAS',k:'roas',fm:rx,nota:'facturado ÷ inversión'},
    {t:'ROAS cash upfront',k:'roiCash',fm:rx,nota:'cash upfront (con reservas) ÷ inversión · escala con 2 o más'},
    {t:'$Profit',k:'profit',fm:dn,nota:'cash upfront − inversión'},
    {t:'% Profit',k:'pctProfit',fm:pc,nota:'profit ÷ cash upfront'}];

  var MUESTRA=5; // con menos de 5 en la base, el real no se califica todavía
  function celda(f,v,B){return f.fm(v)+(f.b?chip(estado(B[f.b],v)):'')}
  // Columna Benchmark: los tres rangos (bien, medio, mal); en las filas sin rango, el ideal del mes
  function rangos(f,B){
    var b=B[f.b],m=f.fm,s=function(c,t,r){return '<div style="white-space:nowrap"><span class="chip '+c+'" style="min-width:46px;text-align:center">'+t+'</span> <small style="opacity:.85">'+r+'</small></div>'};
    return b.tipo==='min'?s('ok','Bien',m(b.bien)+' o más')+s('w','Medio',m(b.medio)+' a '+m(b.bien))+s('bad','Mal','menos de '+m(b.medio))
      :s('ok','Bien','hasta '+m(b.bien))+s('w','Medio',m(b.bien)+' a '+m(b.medio))+s('bad','Mal','más de '+m(b.medio));
  }
  function celdaReal(f,R,B){var v=R[f.rk||f.k];if(!f.b)return f.fm(v);var n=R.base[f.b];return f.fm(v)+(v==null?'':n>=MUESTRA?chip(estado(B[f.b],v)):' <small>(pocos datos: '+n+')</small>')}
  function tabla(p,C,R){
    var B=bench(C),I=cadena(Object.assign(ideal(C),{pres:p.pres,dias:p.dias}),C),S=cadena(p,C),hay=!!R.inicio;
    var filas=FILAS.map(function(f){
      if(f.sec)return '<tr class="fbsec"><td colspan="5">'+f.sec+'</td></tr>';
      var sup=f.ed?'<input class="fbin" type="number" min="0" step="'+(f.paso||1)+'" data-fbt="'+f.k+'" value="'+p[f.k]+'">'+(f.b?'<span data-fbe="'+f.k+'">'+chip(estado(B[f.b],p[f.k]))+'</span>':''):'<span data-fbc="'+f.k+'">'+celda(f,S[f.k],B)+'</span>';
      return '<tr><td class="n">'+f.t+(f.nota?'<br><small>'+f.nota+'</small>':'')+'</td><td>'+(f.b?rangos(f,B):'<small style="opacity:.6">ideal</small> <span data-fbi="'+f.k+'">'+f.fm(I[f.k])+'</span>')+'</td>'+
        '<td class="hl">'+sup+'</td><td>'+(hay?celdaReal(f,R,B):'—')+'</td></tr>';
    }).join('');
    return '<div class="tscroll"><table class="tt"><thead><tr><th>KPI</th><th>Benchmark</th><th class="hl">Tus supuestos</th><th>Real (en vivo)</th></tr></thead><tbody>'+filas+'</tbody></table></div>';
  }

  // Tablero de prospectos (Angel, 20 nov 2026): columnas por grupo de etapas del CRM, una tarjeta por prospecto
  // con las marcas MQB / SQB / Show / Oferta / Venta, para revisar de un vistazo que todo se esté contando bien.
  // Nombres del CRM renombrados por Angel el 30 nov 2026 (los códigos no cambiaron)
  var ETAPA={lead:'Lead',qb:'MQB (Confirmar)',noResponde:'No Responde',confirmada:'SQB (Confirmada)',agendadaCloser:'Agendada Closer',reagendado:'Re Agendado',noAsiste:'No Show (día 1-4)',noAsiste57:'No Show (día 5-7)',cancela57:'Cancelada (día 5-7)',nutricion:'Nutrición a Largo Plazo',
    tenida:'Llamada Tenida',pendienteOferta:'Pendiente de Oferta',segAgendado:'Seguimiento Agendado',segResponde:'Seguimiento (Responde)',segNoRta:'Seguimiento (No RTA 72 hs.)',
    segDinero:'Seguimiento de Dinero',segPago:'Seguimiento de Pago',reserva:'Reserva / Deposito',pagando:'Pagando a Cuotas',atrasada:'Cuota Atrasada',contado:'Cerrada (Pago De Contado)',
    cuotasPagas:'Cerrada (Cuotas Pagas)',renovar:'Renovar',cancela:'Cancelada (día 1-4)',noAplica:'No Aplica',noDinero:'No Dinero',perdida:'Perdida',
    whatsappInbound:'WhatsApp Inbound',enOutbound:'En Outbound',downsell:'DownSell',noCerroDownsell:'No cerró Downsell',reembolso:'Reembolso',otra:'Otra etapa'};
  var COLS=[
    {t:'Sin agenda',sub:'formulario sin capacidad: márcale',e:['lead']},
    {t:'Por confirmar',e:['qb']},
    {t:'Confirmada',e:['confirmada','agendadaCloser']},
    {t:'Re agendado',e:['reagendado']},
    {t:'No llegó',e:['noAsiste','noAsiste57','noResponde']},
    {t:'Asistió sin oferta',e:['pendienteOferta']},
    {t:'Oferta / seguimiento',e:['tenida','segAgendado','segResponde','segNoRta','segDinero','segPago','noDinero']},
    {t:'Reserva',e:['reserva']},
    {t:'Venta',e:['pagando','atrasada','contado','cuotasPagas','renovar']},
    {t:'Descartado',e:['noAplica','cancela','cancela57','nutricion','perdida','enOutbound','whatsappInbound','downsell','noCerroDownsell','reembolso','otra']}];
  var MESES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
  function fecha(iso,hora){if(!iso)return '';var d=new Date(iso);if(!isFinite(d))return '';var s=d.getDate()+' '+MESES[d.getMonth()];return hora?s+' '+d.getHours()+':'+String(d.getMinutes()).padStart(2,'0'):s}
  function tablero(lista){
    var g=G(),esc=g.esc;
    var col=function(o){if(o.sinAgenda&&o.etapa!=='noAplica')return COLS[0];for(var i=1;i<COLS.length;i++)if(COLS[i].e.indexOf(o.etapa)>=0)return COLS[i];return COLS[COLS.length-1]};
    var marca=function(si,t){return '<i class="fbm'+(si?' si':'')+'">'+t+'</i>'};
    var cols=COLS.map(function(c){
      var l=lista.filter(function(o){return col(o)===c}).sort(function(a,b){return String(b.llamada||b.creada).localeCompare(String(a.llamada||a.creada))});
      var tarjetas=l.map(function(o){
        return '<div class="fbcard'+(o.calificado?'':' nocal')+'"><b title="'+esc(o.nombre||'')+'">'+esc(o.nombre||'Sin nombre')+'</b>'+
          '<small>'+esc(ETAPA[o.etapa]||o.etapa)+(o.manual&&!o.sinAgenda?' · agenda tuya':'')+'</small>'+
          '<small>agendó '+esc(fecha(o.creada))+(o.llamada?' · llamada '+esc(fecha(o.llamada,1)):'')+'</small>'+
          (o.sinAgenda?'':'<div class="fbms">'+marca(o.calificado,'MQB')+marca(o.confirmada,'SQB')+marca(o.asistio,'Show')+marca(o.oferta,'Oferta')+marca(o.venta,o.venta&&o.contado?'Contado':'Venta')+'</div>')+'</div>';
      }).join('');
      return '<div class="fbcol'+(l.length?'':' vacia')+'"><div class="fbcolh"><span>'+esc(c.t)+'</span><b>'+l.length+'</b></div>'+(c.sub&&l.length?'<small class="fbcols">'+esc(c.sub)+'</small>':'')+tarjetas+'</div>';
    }).join('');
    return '<div class="fbboard">'+cols+'</div><p class="fbnota">Marca llena = cuenta. Tarjeta tenue = no es MQB. "Sin agenda" no entra en los números hasta que lo agendes.</p>';
  }

  // ---- Por semana (25 nov 2026) ----
  var MES3=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'],DSEM=['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'];
  var mas=function(d,n){return new Date(Date.parse(d)+n*864e5).toISOString().slice(0,10)};
  var corta=function(d){return +d.slice(8)+' '+MES3[+d.slice(5,7)-1]};
  function semanas(R){
    if(!R.inicio)return [];
    var dow=(new Date(R.inicio+'T00:00:00Z').getUTCDay()+6)%7,l=[];
    for(var d=mas(R.inicio,-dow),i=1;d<=R.hoy;d=mas(d,7),i++)l.push({n:i,d:d,h:mas(d,6),curso:R.hoy<=mas(d,6),t:'Semana '+i,r:corta(d)+' al '+corta(mas(d,6))});
    return l;
  }
  var LLSEM='asf-funnel-semana';
  // Periodos (Angel, 12 dic 2026: "por año, por cuartos Q1 a Q4 y luego por semanas", cambiando la vista):
  // 'todo', 'aAAAA' (año), 'qAAAA-N' (trimestre), 'curso' (semana en curso) o el número de una semana.
  // Cada periodo es {d,h,t,r,de}; las semanas además traen n y curso.
  function anios(T){var l=[];if(!T.inicio)return l;for(var y=+T.inicio.slice(0,4);y<=+T.hoy.slice(0,4);y++)l.push(y);return l}
  function periodoAnio(y,T){return {k:'a'+y,tipo:'anio',d:y+'-01-01',h:y+'-12-31',t:'Año '+y,r:'ene a dic',de:'del año '+y,curso:T.hoy.slice(0,4)==String(y)}}
  function periodoQ(y,q,T){var m1=(q-1)*3+1,d=y+'-'+(m1<10?'0':'')+m1+'-01',fin=new Date(Date.UTC(y,q*3,0)).toISOString().slice(0,10);
    return {k:'q'+y+'-'+q,tipo:'q',d:d,h:fin,t:'Q'+q+' '+y,r:MES3[m1-1]+' a '+MES3[m1+1],de:'del Q'+q+' '+y,curso:T.hoy>=d&&T.hoy<=fin,vacio:fin<T.inicio||d>T.hoy}}
  // Por mes (Angel, 12 dic 2026): 'mAAAA-MM'
  var MESL=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  function periodoMes(y,m,T){var mm=(m<10?'0':'')+m,d=y+'-'+mm+'-01',fin=new Date(Date.UTC(y,m,0)).toISOString().slice(0,10);
    return {k:'m'+y+'-'+mm,tipo:'mes',d:d,h:fin,t:MESL[m-1]+' '+y,r:'1 al '+(+fin.slice(8))+' '+MES3[m-1],de:'de '+MESL[m-1].toLowerCase()+' '+y,curso:T.hoy>=d&&T.hoy<=fin}}
  function meses(T){var l=[];if(!T.inicio)return l;for(var y=+T.inicio.slice(0,4),m=+T.inicio.slice(5,7);y*12+m<=+T.hoy.slice(0,4)*12+ +T.hoy.slice(5,7);m++){if(m>12){m=1;y++}l.push(periodoMes(y,m,T))}return l}
  // Guarda 'todo', 'curso' (la semana en curso, aunque cambie), el número de una semana cerrada, un año, un trimestre o un mes
  function semSel(S,T){
    var v='curso';try{v=localStorage.getItem(LLSEM)||'curso'}catch(e){}
    if(window.ASFF&&window.ASFF._sem)v=window.ASFF._sem;
    if(v==='todo')return null;
    var m=/^a(\d{4})$/.exec(v);if(m&&T)return periodoAnio(+m[1],T);
    m=/^q(\d{4})-([1-4])$/.exec(v);if(m&&T)return periodoQ(+m[1],+m[2],T);
    m=/^m(\d{4})-(\d{2})$/.exec(v);if(m&&T)return periodoMes(+m[1],+m[2],T);
    var w=S.filter(function(s){return v==='curso'?s.curso:String(s.n)===v})[0]||S[S.length-1]||null;
    if(w){w.tipo='sem';w.de='de la '+w.t.toLowerCase();w.k=w.curso?'curso':String(w.n)}
    return w;
  }
  function botones(S,W,T){
    var b=function(k,t,sub,on,off){return '<button class="fbsem" data-fbsem="'+k+'" aria-pressed="'+on+'"'+(off?' disabled style="opacity:.35"':'')+'><b>'+t+'</b><small>'+sub+'</small></button>'};
    var tipo=W?W.tipo:'todo',ys=anios(T),y=W&&W.d?+W.d.slice(0,4):+T.hoy.slice(0,4),qHoy=Math.floor((+T.hoy.slice(5,7)-1)/3)+1;
    // Primera fila: cómo quieres verlo; segunda: cuál
    var tabs=[['todo','Toda la campaña','todo'],['anio','Por año','a'+T.hoy.slice(0,4)],['q','Por trimestre','q'+T.hoy.slice(0,4)+'-'+qHoy],['mes','Por mes','m'+T.hoy.slice(0,7)],['sem','Por semana','curso']];
    var fila1='<div class="fbsems" role="group" aria-label="Cómo verlo" style="margin-bottom:6px">'+tabs.map(function(x){return '<button class="fbsem" data-fbsem="'+x[2]+'" aria-pressed="'+(tipo===x[0])+'" style="min-width:0;padding:6px 14px"><b>'+x[1]+'</b></button>'}).join('')+'</div>';
    var fila2='';
    if(tipo==='anio')fila2=ys.map(function(a){var p=periodoAnio(a,T);return b(p.k,p.t+(p.curso?' · en curso':''),p.r,W.k===p.k)}).join('');
    if(tipo==='q')fila2=(ys.length>1?ys:[y]).map(function(a){return [1,2,3,4].map(function(q){var p=periodoQ(a,q,T);return b(p.k,p.t+(p.curso?' · en curso':''),p.r,W.k===p.k,p.vacio)}).join('')}).join('');
    if(tipo==='mes')fila2=meses(T).map(function(p){return b(p.k,p.t+(p.curso?' · en curso':''),p.r,W.k===p.k)}).join('');
    if(tipo==='sem')fila2=S.map(function(s){return b(s.curso?'curso':s.n,s.t+(s.curso?' · en curso':''),s.r,!!W&&W.n===s.n)}).join('');
    return fila1+(fila2?'<div class="fbsems" role="group" aria-label="Periodo">'+fila2+'</div>':'');
  }
  var conMuestra=function(e,n){return chip(e)+(e&&n<MUESTRA?' <small class="fbpd">pocos datos ('+n+')</small>':'')};

  // Qué revisar: cada tasa en orden de la cadena, con lo que todavía se puede mover y la primera acción de booking-funnel-kpis.md
  function revisar(R,B,W){
    var vivo=W?W.curso:true,per=W?(W.tipo==='anio'?'el año':W.tipo==='q'?'el trimestre':W.tipo==='mes'?'el mes':'la semana'):'la campaña',s1=function(n,a,b){return n+' '+(n===1?a:b)};
    // cuántos faltan de los que siguen abiertos para quedar en "bien"
    var faltan=function(b,hechos,base,abiertos,uno,varios,verbo){
      if(!abiertos)return '';
      var nec=Math.ceil(b.bien/100*(base+abiertos)-hechos-1e-9);
      return nec<=0?'Con '+s1(abiertos,uno,varios)+', ya quedas en '+pc(b.bien)+' o más.':nec<=abiertos?'Para quedar en '+pc(b.bien)+', '+verbo+' '+nec+' de '+abiertos+' '+varios+'.':'Aunque todo salga bien, ya no llega a '+pc(b.bien)+' ('+s1(abiertos,uno,varios)+').';
    };
    var falMqb=Math.max(0,Math.ceil(R.gasto/B.cpmqb.bien-1e-9)-R.mqb),falVen=Math.max(0,Math.ceil(R.gasto/B.cac.bien-1e-9)-R.ventas);
    var l=[
      {k:'cpmqb',t:'Costo por MQB',v:din(R.cpmqb),s:R.mqb+' MQB con '+din(R.gasto),n:R.mqb,meta:'hasta '+din(B.cpmqb.bien),nota:falMqb?'Con lo ya gastado, faltan '+falMqb+' MQB para quedar en '+din(B.cpmqb.bien)+'.':'',a:'Creativos nuevos; apagar el anuncio que gastó 2 veces el costo objetivo sin agendas.'},
      {k:'conf',t:'Confirmación',v:pc(R.conf),s:R.sqb+' de '+R.mqb+' MQB',n:R.mqb,meta:pc(B.conf.bien)+' o más',nota:faltan(B.conf,R.sqb,R.mqb-R.porConf,R.porConf,'por confirmar','por confirmar','confirma'),a:'Seguimiento: contacto en menos de 5 min y recordatorios.'},
      {k:'asis',t:'Asistencia (show up)',v:pc(R.asis),s:R.show+' de '+R.asisBase+' con llamada hecha',n:R.asisBase,meta:pc(B.asis.bien)+' o más',nota:faltan(B.asis,R.show,R.asisBase,R.porTener,'llamada por tener','llamadas por tener','tienen que llegar'),a:'Dividir los no shows (cancelan, no contestan, falsos, reagendan) y arreglar el más grande.'},
      {k:'oferta',t:'Ofertas',v:pc(R.oferta),s:R.ofertas+' de '+R.show+' que asistieron',n:R.show,meta:pc(B.oferta.bien)+' o más',nota:R.ofPend?s1(R.ofPend,'oferta pendiente','ofertas pendientes')+' de segunda sesión: si '+(R.ofPend===1?'la haces':'las haces')+', quedas en '+pc((R.ofertas+R.ofPend)/R.show*100)+'.':'',a:'Revisar grabaciones: se corta antes o se decide por el prospecto.'},
      {k:'cierre',t:'Cierre · sobre ofertas',ext:'<div style="border-top:1px solid var(--line,#333);margin-top:10px;padding-top:8px"><div class="fbrh"><span>Cierre · sobre show ups</span></div><b>'+pc(R.cierreShow)+'</b><small style="display:block;font-size:12px;opacity:.75;margin-top:2px">'+s1(R.ventas,'venta','ventas')+' de '+R.show+' show ups</small></div>',v:pc(R.cierre),s:s1(R.ventas,'venta','ventas')+' de '+s1(R.ofertas,'oferta hecha','ofertas hechas'),n:R.ofertas,meta:pc(B.cierre.bien)+' o más',nota:R.ofertas?(function(){var nec=Math.ceil(B.cierre.bien/100*R.ofertas-1e-9)-R.ventas;return (nec>0?'Con estas ofertas, '+s1(nec,'venta más','ventas más')+' para quedar en '+pc(B.cierre.bien)+'. ':'')+(R.enSeg?s1(R.enSeg,'prospecto','prospectos')+' en seguimiento.':'')})():'',a:'Revisar oferta y llamada antes que los anuncios (se concluye con 30 llamadas).'},
      {k:'cac',t:'CAC',v:R.ventas?din(R.cac):'Sin ventas',s:din(R.gasto)+' invertidos',n:R.ventas,meta:'hasta '+din(B.cac.bien),nota:falVen?'Con lo ya gastado, '+s1(falVen,'venta más','ventas más')+' para quedar en '+din(B.cac.bien)+'.':'',a:'Es el resultado de lo anterior: arreglar la primera en rojo.'}];
    // Todos los indicadores en un solo tablero (Angel, 9 dic 2026): los que no tienen benchmark van como info, sin color
    var inf=function(t,v,s,ext){return {info:1,t:t,v:v,s:s,ext:ext||''}};
    var pos=function(k){for(var i=0;i<l.length;i++)if(l[i].k===k)return i;return l.length};
    l.unshift(inf('Invertido',din(R.gasto),(W?W.r:'a la fecha')+' · '+R.mqb+' MQB · '+R.sqb+' SQB'),
      inf('Costo por lead',din(R.cpl),R.leads+' leads reales · '+R.desc+' descalificados · '+R.sinCont+' sin contacto'));
    l.splice(pos('conf')+1,0,inf('Costo por SQB',din(R.cpsqb),'inversión ÷ '+R.sqb+' confirmadas'));
    l.splice(pos('asis')+1,0,inf('Show ups',String(R.show),R.noShow+' no llegaron · '+R.porTener+' por tener su llamada'),inf('Costo por show up',din(R.cpshow),'inversión ÷ asistencias'));
    l.splice(pos('cierre')+1,0,
      inf('Facturado',din(R.fact),s1(R.ventas,'venta','ventas')+(R.factPend?' · '+R.factPend+' sin valor en el CRM':'')),
      inf('Cash upfront',din(R.cash1),(R.nRes?'incluye '+din(R.cashRes)+' de '+s1(R.nRes,'reserva','reservas'):'contado, primer pago y reservas')+(R.cashPend?' · '+R.cashPend+' sin monto en el CRM':'')));
    // El ROAS salió a su propio panel "¿Puedo escalar?" (Angel, 12 dic 2026)
    l.push(inf('Profit','<span style="color:'+(R.profit<0?'var(--mal)':'var(--ok)')+'">'+dn(R.profit)+'</span>',(R.cash1?pc(R.pctProfit)+' del cash upfront · ':'')+'cash upfront − inversión'));
    // Primero lo que ya tiene muestra; con pocos datos solo se marca como señal temprana (Ojo)
    l.forEach(function(x){if(!x.info)x.e=estado(B[x.k],R[x.k])});
    var tas=l.filter(function(x){return !x.info&&x.k!=='cac'}),f1=function(e,con){return tas.filter(function(x){return x.e===e&&(x.n>=MUESTRA)===con})[0]};
    var primero=f1('bad',true)||f1('bad',false)||f1('w',true)||null;
    var h='<div class="fbrev">'+l.map(function(x){
      if(x.info)return '<div class="fbr nada"><div class="fbrh"><span>'+x.t+'</span></div><b>'+x.v+'</b><small>'+x.s+'</small>'+x.ext+'</div>';
      return '<div class="fbr '+(x.e||'nada')+(x===primero?(x.n>=MUESTRA?' pri':' pri tem'):'')+'"><div class="fbrh"><span>'+x.t+'</span>'+(x===primero?'<em>'+(x.n>=MUESTRA?'Empieza aquí':'Señal temprana')+'</em>':'')+'</div><b>'+x.v+'</b> '+(x.e?conMuestra(x.e,x.n):'<small class="fbpd">sin datos todavía</small>')+
        '<small>'+x.s+' · bien '+x.meta+'</small>'+(vivo&&x.nota?'<p>'+x.nota+'</p>':'')+((x.e==='bad'||x.e==='w')?'<p class="fba">→ '+x.a+'</p>':'')+(x.ext||'')+'</div>'}).join('')+'</div>';
    if(R.sinMarcar)h='<div class="empty" style="margin-bottom:10px"><b>'+s1(R.sinMarcar,'llamada ya pasó y sigue','llamadas ya pasaron y siguen')+' en Llamada Confirmada</b>Márcalas en el CRM para que la asistencia salga bien.</div>'+h;
    return G().panel('Qué revisar '+(W?(W.tipo==='sem'&&W.curso?'esta semana':W.de):'de la campaña'),'En el orden de la cadena: se arregla la primera que está mal, una cosa a la vez. El color compara contra tu benchmark'+(vivo?' y la nota dice cuánto falta para corregirlo':'')+'. Con menos de '+MUESTRA+' datos es solo una señal temprana.',h,'full');
  }

  // ¿Puedo escalar? (Angel, 12 dic 2026: "eso es lo que me va a decir si puedo escalar o no"): ROAS de facturación,
  // ROAS de cash upfront, AOV (facturado ÷ ventas) y % cobrado (cash de las ventas ÷ facturado; tiene que ser más de 50%).
  // El % cobrado no cuenta las reservas sin venta (no tienen facturado).
  function escalar(R,g,W){
    var cashV=R.cash1-(R.cashRes||0),cob=R.fact?cashV/R.fact*100:null,aov=R.ventas?R.fact/R.ventas:null;
    var col=function(ok){return ok==null?'inherit':ok?'var(--ok)':'#ff6b6b'};
    var tile=function(t,v,s,c,chipT){return '<div class="fbr nada" style="flex:1 1 200px"><div class="fbrh"><span>'+t+'</span></div><b style="font-size:2em;color:'+c+'">'+v+'</b>'+(chipT||'')+'<small>'+s+'</small></div>'};
    // Solo métricas del Success Tracker v2 con su benchmark Bluehackers (Angel, 12 dic 2026: "no me quiero inventar métricas"):
    // ROAS Revenue (BH 5 a 10), ROAS FECC-UF (BH 2 a 5), $ AOV-UF (primer cobro promedio por venta) y % Cash Collected sin reservas (+50%).
    var chipB=function(ok){return ok==null?'':' <span class="chip '+(ok?'ok':'bad')+'">'+(ok?'Bien':'Mal')+'</span>'};
    var aovUF=R.ventas?cashV/R.ventas:null;
    var h='<div class="fbrev">'+
      tile('ROAS Revenue',rx(R.roas),din(R.fact)+' facturado ÷ '+din(R.gasto)+' en anuncios · BH 5 a 10x',col(R.roas==null?null:R.roas>=5),chipB(R.roas==null?null:R.roas>=5))+
      tile('ROAS FECC-UF (cash upfront)',rx(R.roiCash),din(R.cash1)+' cobrado ÷ '+din(R.gasto)+' en anuncios · BH 2 a 5x',col(R.roiCash==null?null:R.roiCash>=2),chipB(R.roiCash==null?null:R.roiCash>=2))+
      tile('$ AOV-UF · primer cobro por venta',R.ventas?din(aovUF):'Sin ventas',R.ventas?din(cashV)+' cobrado en la llamada ÷ '+s1n(R.ventas,'venta','ventas'):'cobrado en la llamada ÷ ventas','inherit')+
      tile('% Cash Collected sin reservas',cob==null?'—':pc(cob),(R.fact?din(cashV)+' de '+din(R.fact)+' facturado · ':'')+'BH más de 50%',col(cob==null?null:cob>50),chipB(cob==null?null:cob>50))+
      // % Profit sobre Cash Collected (fila del Success Tracker v2; Angel, 13 dic 2026), %Profit BH 40 a 60%
      tile('% Profit sobre Cash Collected',R.pctProfit==null?'—':pc(R.pctProfit),(R.cash1?dn(R.profit)+' de profit ('+din(R.cash1)+' cobrado − '+din(R.gasto)+' en anuncios) · ':'')+'BH 40 a 60%',col(R.pctProfit==null?null:R.pctProfit>=40),chipB(R.pctProfit==null?null:R.pctProfit>=40))+
      '</div>';
    return g.panel('¿Puedo escalar? '+(W?W.de:'de la campaña'),'',h,'full');
  }
  var s1n=function(n,a,b){return n+' '+(n===1?a:b)};

  function semanaContra(F,S,T,B,W){
    var cols=S.map(function(s){var no=((F.config||{}).notas||[]).filter(function(x){return s.d>=x.desde}).pop();return {t:s.t+(s.curso?' · en curso':''),r:s.r+(no?'<br>'+G().esc(no.corta):''),R:reales(F,s),on:!!W&&W.n===s.n}}).concat([{t:'Campaña',r:'desde el arranque',R:T}]);
    var de=function(a,b){return ' <small>'+a+' de '+b+'</small>'};
    var filas=[['Inversión',function(R){return din(R.gasto)}],['#MQB',function(R){return R.mqb}],['$CP-MQB',function(R){return din(R.cpmqb)},'cpmqb'],
      ['%MQB → SQB',function(R){return pc(R.conf)+(R.mqb?de(R.sqb,R.mqb):'')},'conf'],['$CP-SQB',function(R){return din(R.cpsqb)}],
      ['%Show up',function(R){return pc(R.asis)+(R.asisBase?de(R.show,R.asisBase):'')},'asis'],['$CP-Show up',function(R){return din(R.cpshow)}],
      ['%Offer rate',function(R){return pc(R.oferta)+(R.show?de(R.ofertas,R.show):'')},'oferta'],['%Close rate · ofertas',function(R){return pc(R.cierre)+(R.ofertas?de(R.ventas,R.ofertas):'')},'cierre'],['%Close rate · show ups',function(R){return pc(R.cierreShow)+(R.show?de(R.ventas,R.show):'')}],
      ['#Ventas',function(R){return R.ventas}],['$Cash upfront',function(R){return din(R.cash1)+(R.nRes?' <small>incluye '+din(R.cashRes)+' de '+R.nRes+(R.nRes>1?' reservas':' reserva')+'</small>':'')+(R.cashPend?' <small style="color:var(--mal)">'+R.cashPend+' sin monto en el CRM</small>':'')}],['$Facturación',function(R){return din(R.fact)+(R.factPend?' <small style="color:var(--mal)">'+R.factPend+' venta sin valor en el CRM</small>':'')}],['$CAC',function(R){return din(R.cac)},'cac'],['ROAS',function(R){return rx(R.roas)}],['ROAS cash upfront',function(R){return rx(R.roiCash)}],['$Profit',function(R){return '<span style="color:'+(R.profit<0?'var(--mal)':'var(--ok)')+'">'+dn(R.profit)+'</span>'+(R.cash1?' <small>'+pc(R.pctProfit)+' del cash upfront</small>':'')}]];
    return G().panel('Semana contra semana','Inversión, MQB y SQB por el día en que agendaron; show up, ofertas y ventas por el día de su llamada (igual que el Success Tracker).',
      '<div class="tscroll"><table class="tt"><thead><tr><th>KPI</th>'+cols.map(function(c){return '<th'+(c.on?' class="hl"':'')+'>'+c.t+'<br><small>'+c.r+'</small></th>'}).join('')+'</tr></thead><tbody>'+
      filas.map(function(f){return '<tr><td class="n">'+f[0]+'</td>'+cols.map(function(c){var k=f[2];return '<td'+(c.on?' class="hl"':'')+' style="white-space:nowrap">'+f[1](c.R)+(k?' '+(c.R[k]==null?'':conMuestra(estado(B[k],c.R[k]),c.R.base[k])):'')+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>','full');
  }

  function diaPorDia(F,W,B,hoy,inicio){
    var h='',i;
    for(i=0;i<7;i++){
      var d=mas(W.d,i),fut=d>hoy,D=reales(F,{d:d,h:d}),A=reales(F,{d:W.d,h:d});
      var c=function(v){return fut?'<td></td>':'<td>'+v+'</td>'},ac=function(k,v){return fut?'<td></td>':'<td style="white-space:nowrap">'+(A[k]==null?'—':v+' '+chip(estado(B[k],A[k]))+(A.base[k]<MUESTRA?' <small class="fbpd">('+A.base[k]+')</small>':''))+'</td>'};
      if(d<inicio)continue;
      var lla=D.asisBase+D.porTener;
      h+='<tr'+(d===hoy?' class="fbhoy"':'')+'><td class="n">'+DSEM[i]+' '+corta(d)+(d===hoy?' <span class="chip">hoy</span>':'')+'</td>'+c(din(D.gasto))+c(D.mqb)+c(D.sqb)+ac('cpmqb',din(A.cpmqb))+ac('conf',pc(A.conf))+
        '<td>'+(lla?lla+(D.porTener?'<br><small class="fbpd">'+D.porTener+' por tener</small>':''):fut?'':'0')+'</td>'+c(D.asisBase?D.show+' de '+D.asisBase:'0')+c(D.ofertas)+c(D.ventas)+ac('asis',pc(A.asis))+ac('oferta',pc(A.oferta))+ac('cierre',pc(A.cierre))+'</tr>';
    }
    return G().panel('Día por día','Las columnas "acum." van sumando desde el lunes: ahí ves si una tasa se está cayendo antes de que termine la semana. El número entre paréntesis avisa que son pocos datos. Las llamadas de los próximos días ya aparecen en su día.',
      '<div class="tscroll"><table class="tt fbdd"><thead><tr><th>Día</th><th>Inversión</th><th>MQB</th><th>SQB</th><th class="hl">CP-MQB<br>acum.</th><th class="hl">Confirmación<br>acum.</th><th>Llamadas</th><th>Show up</th><th>Ofertas</th><th>Ventas</th><th class="hl">Asistencia<br>acum.</th><th class="hl">Ofertas<br>acum.</th><th class="hl">Cierre<br>acum.</th></tr></thead><tbody>'+h+'</tbody></table></div>','full');
  }

  function vista(F0,err){
    var g=G(),curva=window.ASFT&&window.ASFT.curva;
    if(!F0)return '<div class="wrap"><div class="empty"><b>El booking funnel todavía no llega a la página</b>'+g.esc(err||'Se lee cada 10 min.')+'</div></div>';
    var modo=modoSel(),F=derivar(F0,modo),TX=TEXTOS[modo];
    window.ASFF._Fm=F;
    var C=F.config||{},T=reales(F),S=semanas(T),W=semSel(S,T),R=W?reales(F,W):T,p=leer(C),B=bench(C);
    var s=CSS+'<div class="wrap">'+g.cab('Ventas',TX.t,TX.s)+selModo(modo);
    if(F.errores&&F.errores.length)s+='<div class="empty" style="margin-bottom:12px"><b>No se pudo leer todo</b>'+g.esc(F.errores.join(' · '))+' (se muestran los últimos datos buenos)</div>';

    var camp=(F.meta&&F.meta.campanas)||[];
    if(!R.inicio){
      s+='<div class="empty"><b>La campaña todavía no corre</b>'+(camp.length?'Ya existe en Meta ('+g.esc(camp.map(function(c){return c.nombre+' · '+c.estado}).join(', '))+') pero sin gasto'+(modo==='dm'&&C.inicio?' desde el '+g.esc(C.inicio):'')+'.':TX.sin)+' La tabla de abajo ya funciona con el ideal y tus supuestos.</div>';
    }else{
      s+='<p class="nsub">Arrancó el '+g.esc(R.inicio)+' · día <b>'+T.dia+'</b> · <b>'+T.show+'</b> de '+(C.llamadasCierre||30)+' llamadas para concluir sobre el cierre · '+T.noCalif+' agendas no calificadas fuera de la cuenta'+(camp.length?' · '+g.esc(camp.map(function(c){return c.nombre+' ('+c.estado.toLowerCase()+')'}).join(', ')):'')+'</p>';
      // Como g.tiles pero con el chip de color (g.tiles escapa el HTML)
      var t=function(tit,v,sub,b,val){return [tit,v,sub,b&&val!=null?(W?conMuestra(estado(B[b],val),R.base[b]):R.base[b]>=MUESTRA?chip(estado(B[b],val)):' · pocos datos'):'']};
      var tiles=function(l){return '<div class="ntiles">'+l.map(function(x){return '<div class="nt"><span>'+g.esc(x[0])+'</span><b>'+g.esc(x[1])+'</b>'+(x[2]?'<small>'+g.esc(x[2])+(x[3]||'')+'</small>':'')+(x[4]||'')+'</div>'}).join('')+'</div>'};
      // Orden (Angel, 12 dic 2026): periodo, indicadores, del lead al SQB y después conjuntos y anuncios (del mismo periodo)
      s+=botones(S,W,T)+(C.notas||[]).map(function(x){return '<div class="fbaviso"><b>'+G().esc(x.titulo)+'</b>'+G().esc(x.texto)+'</div>'}).join('')+revisar(R,B,W)+escalar(R,g,W)+(modo!=='dm'?leadASqb(R,g)+explorador(F,T,g,W):'');
      // Los cuadros de abajo se quitaron (Angel, 9 dic 2026): todo va en el tablero de arriba (revisar)
      // El DM orgánico, aparte (no es de ninguna campaña de anuncios; Ads a DM tiene su propia vista desde el 8 dic 2026)
      var DM=reales({config:Object.assign({},C,{inicio:T.inicio}),meta:{dias:{}},crm:F.crm,soloDM:'org'},W);
      if(DM.agendas||DM.show)s+='<p class="fbaviso">Aparte, orgánico de Instagram (DM y link del perfil, sin anuncio, no cuentan en estos números'+(W?', '+W.de:'')+'): '+DM.agendas+(DM.agendas===1?' agenda':' agendas')+', '+DM.mqb+' MQB, '+DM.show+' show, '+DM.ofertas+(DM.ofertas===1?' oferta':' ofertas')+', '+DM.ventas+(DM.ventas===1?' venta':' ventas')+(DM.cash1?', '+din(DM.cash1)+' de cash':'')+'.</p>';
      if(W&&W.tipo==='sem')s+=diaPorDia(F,W,B,T.hoy,T.inicio);
      // Semana contra semana se quitó (Angel, 9 dic 2026): la semana se ve con los botones de arriba. La función semanaContra sigue en el archivo.
      var cu=function(k){return R.Q.filter(function(o){return o[k]}).length};
      s+=g.panel(W?'En qué van los MQB '+W.de:'Embudo de la campaña',W?'Los que agendaron en ese periodo y hasta dónde han llegado hoy, aunque su llamada haya sido después. Cada % es contra la etapa anterior.':'Solo agendas calificadas (MQB). Cada % es contra la etapa anterior.',g.embudo([{t:'Agendas calificadas',v:R.mqb},{t:'Confirmaron',v:cu('confirmada')},{t:'Asistieron',v:cu('asistio')},{t:'Oferta',v:cu('oferta')},{t:'Ventas',v:cu('venta')}]),'full');
      if(modo!=='dm')s+=procedencia(F,T,S,g);
      // Prospectos por etapa se quitó (Angel, 9 dic 2026). La función tablero sigue en el archivo.
    }

    // La tabla única
    s+=g.panel('Benchmark, tus supuestos y real','Benchmark = bien, medio y mal de cada KPI; en los números, lo que da el periodo si todo queda en "bien". Tus supuestos = mueve los % y el costo por MQB. Benchmark y supuestos usan tu inversión al día por los días que pongas; real es lo que lleva la campaña a la fecha, se actualiza solo. Con menos de 30 llamadas el cierre real todavía no dice nada.',
      '<div class="fbpres"><label>Inversión al día (MXN) <input class="fbin" type="number" min="0" step="100" data-fbt="pres" value="'+p.pres+'"></label><label>Días <input class="fbin" type="number" min="1" step="1" data-fbt="dias" value="'+p.dias+'"></label><span data-fbmes>= '+din(p.pres*p.dias)+' en '+p.dias+' días</span>'+
      '<button class="fbbtn" data-fbaccion="ideal">Supuestos = benchmark</button><button class="fbbtn" data-fbaccion="reales"'+(T.inicio?'':' disabled')+'>Supuestos = mis números reales</button></div>'+
      '<div id="fbtabla">'+tabla(p,C,T)+'</div><p class="fbnota">Ventas = ofertas × % de cierre (el cierre se mide sobre las ofertas hechas). Cash upfront: contado '+din(C.precioContado)+' o primer pago de '+din(C.primerPagoCuotas)+' a cuotas. Las ofertas se muestran aparte: no cambian las ventas.</p>','full');

    if(R.inicio){
      // Día por día
      var dias=(F.meta&&F.meta.dias)||{},lista=[];
      for(var d=W?(W.d<T.inicio?T.inicio:W.d):T.inicio;d<=T.hoy&&(!W||d<=W.h);d=mas(d,1))lista.push(d);
      if(curva&&lista.length>1){
        s+='<div class="grid two">'+g.panel('Inversión por día','Contra el presupuesto diario.',curva(lista.map(function(d){return String(+d.slice(8))}),[{n:'Invertido',c:'var(--p1)',v:lista.map(function(d){return dias[d]?Math.round(dias[d].gasto):0})}],{fechas:lista,enCurso:!W||W.curso,w:560,meta:{v:C.presupuestoDia,nombre:'Presupuesto',tx:'Presupuesto'},alt:'Inversión por día'}))+
          g.panel('Agendas calificadas por día','MQB por el día en que agendaron.',curva(lista.map(function(d){return String(+d.slice(8))}),[{n:'MQB',c:'var(--ok)',v:lista.map(function(d){return R.Q.filter(function(o){return o.dia===d}).length})},{n:'Agendas totales',c:'var(--p3)',v:lista.map(function(d){return R.L.filter(function(o){return o.dia===d}).length})}],{fechas:lista,enCurso:!W||W.curso,w:560,alt:'MQB por día'}))+'</div>';
      }
      s+=porAnuncio(F,W,T,g,S);
      s+=recorridoVista(F,g);
    }
    return s+'</div>';
  }

  // Edición en vivo: recalcula solo las celdas, sin repintar (no se pierde el cursor)
  function leerCampos(C){var p=leer(C);document.querySelectorAll('[data-fbt]').forEach(function(i){var v=parseFloat(i.value);p[i.getAttribute('data-fbt')]=isFinite(v)?v:0});return p}
  function refrescar(p,C){
    var B=bench(C),I=cadena(Object.assign(ideal(C),{pres:p.pres,dias:p.dias}),C),S=cadena(p,C);
    FILAS.forEach(function(f){
      if(f.sec)return;
      var i=document.querySelector('[data-fbi="'+f.k+'"]');if(i)i.innerHTML=f.fm(I[f.k]);
      var c=document.querySelector('[data-fbc="'+f.k+'"]');if(c)c.innerHTML=celda(f,S[f.k],B);
      var e=document.querySelector('[data-fbe="'+f.k+'"]');if(e)e.innerHTML=chip(estado(B[f.b],p[f.k]));
    });
    var m=document.querySelector('[data-fbmes]');if(m)m.textContent='= '+din(p.pres*p.dias)+' en '+p.dias+' días';
  }
  document.addEventListener('input',function(e){
    if(!e.target.matches||!e.target.matches('[data-fbt]')||!window.ASFF._Fm)return;
    var C=window.ASFF._Fm.config||{},p=leerCampos(C);guardar(p);refrescar(p,C);
  });
  document.addEventListener('click',function(e){
    var md=e.target.closest&&e.target.closest('[data-fbmodo]');
    if(md&&window.ASFF._F){window.ASFF._modo=md.getAttribute('data-fbmodo');try{localStorage.setItem(LLMODO,window.ASFF._modo)}catch(x){}document.getElementById('vista').innerHTML=vista(window.ASFF._F);return}
    var w=e.target.closest&&e.target.closest('[data-fbsem]');
    if(w&&window.ASFF._F){window.ASFF._sem=w.getAttribute('data-fbsem');try{localStorage.setItem(LLSEM,window.ASFF._sem)}catch(x){}document.getElementById('vista').innerHTML=vista(window.ASFF._F);return}
    var b=e.target.closest&&e.target.closest('[data-fbaccion]');if(!b||!window.ASFF._Fm)return;
    var F=window.ASFF._Fm,C=F.config||{},p=leerCampos(C),I=ideal(C);
    ['cpmqb','conf','asis','oferta','cierre','contado'].forEach(function(k){p[k]=I[k]});
    if(b.getAttribute('data-fbaccion')==='reales'){var R=reales(F),m={cpmqb:R.cpmqb,conf:R.conf,asis:R.asis,oferta:R.oferta,cierre:R.cierre,contado:R.pctContado};Object.keys(m).forEach(function(k){if(m[k]!=null&&isFinite(m[k]))p[k]=Math.round(m[k]*10)/10})}
    guardar(p);document.querySelectorAll('[data-fbt]').forEach(function(i){i.value=p[i.getAttribute('data-fbt')]});refrescar(p,C);
  });

  window.ASFF={vista:function(F,err){window.ASFF._F=F;return vista(F,err)},_F:null,_Fm:null};
})();
