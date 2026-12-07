(function(){
  "use strict";

  var EXAMS = {
    serigrafia: {
      titulo: "Insumo y/o Materia Prima — Serigrafía",
      q1Items: ["Tinta","Trapo","Toalla","Malla","Papel","Rasero","Regla","Xilol"],
      q1Correctas: ["Tinta","Malla","Rasero","Xilol","Trapo"],
      q2Items: [
        {termino:"Rasero", img:"img/rasero.png"},
        {termino:"Varsol", img:"img/varsol.png"},
        {termino:"Malla", img:"img/malla.png"},
        {termino:"Tinta", img:"img/tinta.png"},
        {termino:"Película transfer", img:"img/pelicula-transfer-serigrafia.png"},
        {termino:"Xilol", img:"img/xilol.png"},
        {termino:"Palita", img:"img/palita.png"}
      ]
    },
    rotograbado: {
      titulo: "Insumo y/o Materia Prima — Rotograbado",
      q1Items: ["Tinta","Trapo","Toalla","Rodillo","Papel","Rasqueta","Regla","Xilol"],
      q1Correctas: ["Tinta","Rodillo","Rasqueta","Xilol","Trapo"],
      q2Items: [
        {termino:"Rasqueta", img:"img/rasqueta.png"},
        {termino:"Varsol", img:"img/varsol.png"},
        {termino:"Rodillo", img:"img/rodillo.jpg"},
        {termino:"Tinta", img:"img/tinta.png"},
        {termino:"Película transfer", img:"img/pelicula-transfer-rotograbado.png"},
        {termino:"Xilol", img:"img/xilol.png"},
        {termino:"Palita", img:"img/palita.png"}
      ]
    }
  };

  var state = {
    nombre:"", fecha:"",
    cola:[], indice:0,
    resultados:{}
  };

  var $ = function(id){ return document.getElementById(id); };
  function mostrar(pantalla){
    ["screen-home","screen-exam","screen-results","screen-summary"].forEach(function(id){
      $(id).hidden = (id !== pantalla);
    });
    window.scrollTo({top:0, behavior:"instant"});
  }
  function barajar(arr){
    var a = arr.slice();
    for (var i=a.length-1; i>0; i--){
      var j = Math.floor(Math.random()*(i+1));
      var t=a[i]; a[i]=a[j]; a[j]=t;
    }
    return a;
  }
  // Fecha de hoy en hora local (AAAA-MM-DD). toISOString() usa UTC y por la noche
  // adelantaba un día la fecha.
  function fechaLocalISO(){
    var d = new Date();
    var mm = ("0" + (d.getMonth() + 1)).slice(-2);
    var dd = ("0" + d.getDate()).slice(-2);
    return d.getFullYear() + "-" + mm + "-" + dd;
  }

  function formatoFechaLegible(iso){
    if(!iso) return "—";
    var p = iso.split("-");
    if(p.length!==3) return iso;
    var meses=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
    return p[2]+" "+meses[parseInt(p[1],10)-1]+" "+p[0];
  }

  // ---------- HOME ----------
  $("in-fecha").value = fechaLocalISO();

  document.querySelectorAll(".opcion-examen").forEach(function(el){
    el.addEventListener("click", function(){
      var nombre = $("in-nombre").value.trim();
      if(!nombre){
        $("home-error").hidden = false;
        $("in-nombre").focus();
        return;
      }
      $("home-error").hidden = true;
      state.nombre = nombre;
      state.fecha = $("in-fecha").value || fechaLocalISO();
      var modo = el.getAttribute("data-modo");
      state.cola = (modo==="ambos") ? ["serigrafia","rotograbado"] : [modo];
      state.indice = 0;
      state.resultados = {};
      iniciarExamen();
    });
  });

  // ---------- EXAM RENDER ----------
  function iniciarExamen(){
    var clave = state.cola[state.indice];
    var ex = EXAMS[clave];

    $("prog-texto").textContent = "Examen " + (state.indice+1) + " de " + state.cola.length + " — " + ex.titulo.split("—")[1].trim();
    $("prog-fill").style.width = Math.round(((state.indice)/state.cola.length)*100 + (100/state.cola.length)*0.15) + "%";

    $("ex-titulo").textContent = ex.titulo;
    $("ex-nombre").textContent = state.nombre;
    $("ex-fecha").textContent = formatoFechaLegible(state.fecha);
    $("exam-error").hidden = true;

    // Q1
    var listaQ1 = $("q1-lista");
    listaQ1.innerHTML = "";
    ex.q1Items.forEach(function(item, i){
      var row = document.createElement("label");
      row.className = "item-check";
      row.innerHTML =
        '<input type="checkbox" value="'+item+'">'+
        '<span class="num">'+(i+1)+'</span>'+
        '<span class="txt">'+item+'</span>';
      var cb = row.querySelector("input");
      cb.addEventListener("change", function(){
        row.classList.toggle("marcado", cb.checked);
        actualizarContadorQ1();
      });
      listaQ1.appendChild(row);
    });
    actualizarContadorQ1();

    // Q2 (orden aleatorio de tarjetas cada intento)
    var grid = $("q2-grid");
    grid.innerHTML = "";
    var opciones = ex.q2Items.map(function(o){return o.termino;});
    var orden = barajar(ex.q2Items.map(function(_,i){return i;}));
    var letras = "ABCDEFG";
    orden.forEach(function(idxOriginal, pos){
      var it = ex.q2Items[idxOriginal];
      var card = document.createElement("div");
      card.className = "tarjeta-img";
      var selHtml = '<option value="">Selecciona...</option>' +
        opciones.slice().sort(function(a,b){return a.localeCompare(b,'es');}).map(function(op){
          return '<option value="'+op+'">'+op+'</option>';
        }).join("");
      card.innerHTML =
        '<div class="foto-wrap"><img src="'+it.img+'" alt="Insumo '+letras[pos]+'"></div>'+
        '<div class="letra">Imagen '+letras[pos]+'</div>'+
        '<div class="sel-wrap"><select class="sel-termino">'+selHtml+'</select></div>';
      card.setAttribute("data-correcta", it.termino);
      card.setAttribute("data-letra", letras[pos]);
      grid.appendChild(card);
    });

    mostrar("screen-exam");
  }

  function actualizarContadorQ1(){
    var marcados = document.querySelectorAll("#q1-lista input:checked").length;
    var badge = $("q1-contador");
    badge.textContent = marcados + " / 5 seleccionados";
    badge.classList.toggle("completo", marcados===5);
    document.querySelectorAll("#q1-lista .item-check").forEach(function(row){
      var cb = row.querySelector("input");
      var deshabilitar = (marcados>=5 && !cb.checked);
      row.classList.toggle("deshabilitado", deshabilitar);
      cb.disabled = deshabilitar;
    });
  }

  function calificarExamen(){
    var clave = state.cola[state.indice];
    var ex = EXAMS[clave];

    var seleccionQ1 = Array.prototype.slice.call(document.querySelectorAll("#q1-lista input:checked")).map(function(cb){return cb.value;});
    if(seleccionQ1.length !== 5){
      $("exam-error").textContent = "Debes seleccionar exactamente 5 insumos en la pregunta 1.";
      $("exam-error").hidden = false;
      $("exam-error").scrollIntoView({behavior:"smooth", block:"center"});
      return;
    }

    var tarjetas = document.querySelectorAll("#q2-grid .tarjeta-img");
    var respuestasQ2 = [];
    var faltan = false;
    tarjetas.forEach(function(card){
      var val = card.querySelector("select").value;
      if(!val) faltan = true;
      respuestasQ2.push({
        letra: card.getAttribute("data-letra"),
        img: card.querySelector("img").getAttribute("src"),
        correcta: card.getAttribute("data-correcta"),
        respuesta: val
      });
    });
    if(faltan){
      $("exam-error").textContent = "Responde todas las imágenes de la pregunta 2 antes de finalizar.";
      $("exam-error").hidden = false;
      $("exam-error").scrollIntoView({behavior:"smooth", block:"center"});
      return;
    }
    $("exam-error").hidden = true;

    var aciertosQ1 = seleccionQ1.filter(function(v){return ex.q1Correctas.indexOf(v)!==-1;}).length;
    var aciertosQ2 = respuestasQ2.filter(function(r){return r.respuesta===r.correcta;}).length;

    var resultado = {
      clave: clave,
      titulo: ex.titulo,
      seleccionQ1: seleccionQ1,
      q1Items: ex.q1Items,
      q1Correctas: ex.q1Correctas,
      aciertosQ1: aciertosQ1,
      respuestasQ2: respuestasQ2,
      aciertosQ2: aciertosQ2,
      totalAciertos: aciertosQ1 + aciertosQ2,
      totalPreguntas: 5 + ex.q2Items.length,
    };
    resultado.nota10 = (resultado.totalAciertos / resultado.totalPreguntas * 10);
    state.resultados[clave] = resultado;

    renderResultados(resultado);
  }

  // ---------- REPORTE PDF (misma línea visual que Examen1 y Examen2) ----------
  function feedbackQ1(marcado, correcto){
    if(marcado && correcto) return {ok:true, texto:"Marcado — sí se requiere."};
    if(marcado && !correcto) return {ok:false, texto:"Marcado — no se requiere."};
    if(!marcado && correcto) return {ok:false, texto:"No marcado — sí se requiere."};
    return {ok:true, texto:"No marcado — no se requiere."};
  }
  function feedbackQ2(resp){
    if(resp.respuesta === resp.correcta) return {ok:true, texto:"Tu respuesta: "+resp.respuesta+"."};
    return {ok:false, texto:"Tu respuesta: "+resp.respuesta+" — Correcta: "+resp.correcta+"."};
  }

  // Dibuja una fila compacta de resultado (barra de color + [miniatura opcional] + etiqueta + detalle + marca OK/X)
  function dibujarFilaPDF(doc, x, y, w, ok, etiqueta, detalle, palette, imgPath){
    var img = (imgPath && typeof MATERIAL_IMAGES !== "undefined") ? MATERIAL_IMAGES[imgPath] : null;
    var thumbW = 20, thumbH = 15;
    var textIndent = img ? (7 + thumbW + 4) : 7;

    doc.setFont("helvetica","normal");
    doc.setFontSize(8.7);
    var lineasDet = doc.splitTextToSize(detalle, w - textIndent - 14);

    var altoTexto = 7.5 + lineasDet.length*4.3 + 3.5;
    var alto = img ? Math.max(altoTexto, thumbH + 5) : altoTexto;

    var bg = ok ? palette.successBg : palette.dangerBg;
    var accent = ok ? palette.success : palette.danger;

    doc.setFillColor.apply(doc, bg);
    doc.roundedRect(x, y, w, alto, 2, 2, "F");
    doc.setFillColor.apply(doc, accent);
    doc.rect(x, y+1, 2, alto-2, "F");

    if(img){
      var boxX = x + 5, boxY = y + (alto - thumbH)/2;
      doc.setFillColor(255,255,255);
      doc.roundedRect(boxX, boxY, thumbW, thumbH, 1.5, 1.5, "F");
      doc.setDrawColor(220,220,220);
      doc.setLineWidth(0.2);
      doc.roundedRect(boxX, boxY, thumbW, thumbH, 1.5, 1.5, "S");

      var pad = 1;
      var availW = thumbW - pad*2, availH = thumbH - pad*2;
      var ratio = img.width/img.height;
      var iw = availW, ih = iw/ratio;
      if(ih > availH){ ih = availH; iw = ih*ratio; }
      var ix = boxX + (thumbW-iw)/2, iy = boxY + (thumbH-ih)/2;
      doc.addImage(img.dataUrl, "JPEG", ix, iy, iw, ih);
    }

    // Marca circular OK/X (texto plano: los símbolos ✓/✕ no son fiables con las fuentes estándar de jsPDF)
    var r = 3.6;
    doc.setFillColor.apply(doc, accent);
    doc.circle(x + w - r - 4, y + alto/2, r, "F");
    doc.setTextColor(255,255,255);
    doc.setFont("helvetica","bold");
    doc.setFontSize(6);
    doc.text(ok ? "OK" : "X", x + w - r - 4, y + alto/2 + 1, {align:"center"});

    var textX = x + textIndent;
    var textY = alto > (altoTexto) ? y + alto/2 - (lineasDet.length*4.3)/2 : y + 5.5;

    doc.setTextColor.apply(doc, palette.dark);
    doc.setFont("helvetica","bold");
    doc.setFontSize(9.5);
    doc.text(etiqueta, textX, textY, {maxWidth: w - textIndent - 15});

    doc.setFont("helvetica","normal");
    doc.setFontSize(8.7);
    doc.setTextColor.apply(doc, palette.muted);
    doc.text(lineasDet, textX, textY + 4.3);

    return alto;
  }

  function generarPDF(claves){
    var jsPDFCtor = window.jspdf.jsPDF;
    var doc = new jsPDFCtor({unit:"mm", format:"a4"});

    var pageWidth = doc.internal.pageSize.getWidth();
    var pageHeight = doc.internal.pageSize.getHeight();
    var margin = 15;
    var contentWidth = pageWidth - margin*2;
    var headerHeight = 34;

    var palette = {
      primaryDark: [10,79,122],
      dark: [20,33,61],
      muted: [107,114,128],
      success: [22,163,74],
      successBg: [220,252,231],
      warning: [180,83,9],
      warningBg: [254,243,199],
      danger: [220,38,38],
      dangerBg: [254,226,226],
      lightGray: [243,244,246],
      white: [255,255,255]
    };

    var esCombinado = claves.length > 1;
    // La fecha bajo el logo es la misma que eligió el alumno al inicio
    var today = formatoFechaLegible(state.fecha);

    var totalAciertos = 0, totalPreguntas = 0;
    claves.forEach(function(clave){
      var r = state.resultados[clave];
      totalAciertos += r.totalAciertos;
      totalPreguntas += r.totalPreguntas;
    });
    var nota10 = totalAciertos/totalPreguntas*10;
    var porcentaje = Math.round(nota10*10);

    var logo = (typeof LOGO_DATA_URL !== "undefined")
      ? {dataUrl:LOGO_DATA_URL, width:LOGO_WIDTH, height:LOGO_HEIGHT}
      : null;

    function drawHeader(){
      doc.setFillColor.apply(doc, palette.primaryDark);
      doc.rect(0,0,pageWidth,headerHeight,"F");
      doc.setTextColor.apply(doc, palette.white);
      doc.setFont("helvetica","bold");
      doc.setFontSize(18);
      doc.text("Reporte de Examen", margin, 15);
      doc.setFont("helvetica","normal");
      doc.setFontSize(10.5);
      doc.text("Conocimiento en Insumos y/o Materia Prima" + (esCombinado ? " — Serigrafía y Rotograbado" : " — " + state.resultados[claves[0]].titulo.split("—")[1].trim()), margin, 23);

      if(logo){
        var boxW=34, boxH=15, pad=2;
        var boxX = pageWidth - margin - boxW, boxY = 5;
        doc.setFillColor.apply(doc, palette.white);
        doc.roundedRect(boxX, boxY, boxW, boxH, 2, 2, "F");
        var availW = boxW - pad*2, availH = boxH - pad*2;
        var ratio = logo.width/logo.height;
        var imgW = availW, imgH = imgW/ratio;
        if(imgH > availH){ imgH = availH; imgW = imgH*ratio; }
        var imgX = boxX + (boxW-imgW)/2, imgY = boxY + (boxH-imgH)/2;
        doc.addImage(logo.dataUrl, "JPEG", imgX, imgY, imgW, imgH);
        doc.setFontSize(8);
        doc.setTextColor.apply(doc, palette.white);
        doc.text(today, boxX+boxW, boxY+boxH+5, {align:"right"});
      } else {
        doc.setFontSize(9);
        doc.text(today, pageWidth-margin, 15, {align:"right"});
      }
    }

    function drawFooter(i, total){
      doc.setDrawColor.apply(doc, palette.lightGray);
      doc.setLineWidth(0.3);
      doc.line(margin, pageHeight-15, pageWidth-margin, pageHeight-15);
      doc.setFont("helvetica","normal");
      doc.setFontSize(8.5);
      doc.setTextColor.apply(doc, palette.muted);
      doc.text("Transfergraphic · Vulcanizable Labels", margin, pageHeight-9);
      doc.text("Página " + i + " de " + total, pageWidth-margin, pageHeight-9, {align:"right"});
    }

    drawHeader();
    var yPos = headerHeight + 12;

    // Tarjeta de resumen (alumno + calificación)
    doc.setFillColor.apply(doc, palette.lightGray);
    doc.roundedRect(margin, yPos, contentWidth, 26, 3, 3, "F");
    doc.setTextColor.apply(doc, palette.dark);
    doc.setFont("helvetica","bold");
    doc.setFontSize(12.5);
    doc.text(state.nombre, margin+6, yPos+11);
    doc.setFont("helvetica","normal");
    doc.setFontSize(9);
    doc.setTextColor.apply(doc, palette.muted);
    doc.text("Alumno · Fecha del examen: " + formatoFechaLegible(state.fecha), margin+6, yPos+18);

    var tono = porcentaje>=70 ? "success" : (porcentaje>=50 ? "warning" : "danger");
    var badgeColor = palette[tono];
    var badgeBg = palette[tono+"Bg"];
    var badgeW = 48;
    var badgeX = margin + contentWidth - 6 - badgeW;
    doc.setFillColor.apply(doc, badgeBg);
    doc.roundedRect(badgeX, yPos+4, badgeW, 18, 3, 3, "F");
    doc.setTextColor.apply(doc, badgeColor);
    doc.setFont("helvetica","bold");
    doc.setFontSize(14);
    doc.text(nota10.toFixed(1)+" / 10", badgeX+badgeW/2, yPos+12, {align:"center"});
    doc.setFont("helvetica","normal");
    doc.setFontSize(8.5);
    doc.text(totalAciertos+" de "+totalPreguntas+" aciertos", badgeX+badgeW/2, yPos+18, {align:"center"});

    yPos += 36;

    claves.forEach(function(clave){
      var r = state.resultados[clave];
      var nombreProceso = r.titulo.split("—")[1].trim();

      if(yPos + 14 > pageHeight - 20){ doc.addPage(); drawHeader(); yPos = headerHeight+12; }
      doc.setTextColor.apply(doc, palette.primaryDark);
      doc.setFont("helvetica","bold");
      doc.setFontSize(13);
      doc.text(nombreProceso + " — " + r.nota10.toFixed(1) + "/10 (" + r.totalAciertos + "/" + r.totalPreguntas + ")", margin, yPos);
      yPos += 3;
      doc.setDrawColor.apply(doc, palette.primaryDark);
      doc.setLineWidth(0.6);
      doc.line(margin, yPos, margin+34, yPos);
      yPos += 8;

      doc.setTextColor.apply(doc, palette.dark);
      doc.setFont("helvetica","bold");
      doc.setFontSize(10.5);
      if(yPos + 10 > pageHeight-20){ doc.addPage(); drawHeader(); yPos = headerHeight+12; }
      doc.text("Pregunta 1 — Selección de insumos y/o materia prima", margin, yPos);
      yPos += 6;

      r.q1Items.forEach(function(item){
        var marcado = r.seleccionQ1.indexOf(item)!==-1;
        var correcto = r.q1Correctas.indexOf(item)!==-1;
        var fb = feedbackQ1(marcado, correcto);
        var altoEstimado = 15;
        if(yPos + altoEstimado > pageHeight-20){ doc.addPage(); drawHeader(); yPos = headerHeight+12; }
        var alto = dibujarFilaPDF(doc, margin, yPos, contentWidth, fb.ok, item, fb.texto, palette);
        yPos += alto + 3;
      });

      yPos += 3;
      if(yPos + 10 > pageHeight-20){ doc.addPage(); drawHeader(); yPos = headerHeight+12; }
      doc.setTextColor.apply(doc, palette.dark);
      doc.setFont("helvetica","bold");
      doc.setFontSize(10.5);
      doc.text("Pregunta 2 — Relación imagen-insumo", margin, yPos);
      yPos += 6;

      r.respuestasQ2.forEach(function(resp){
        var fb = feedbackQ2(resp);
        var altoEstimado = 22;
        if(yPos + altoEstimado > pageHeight-20){ doc.addPage(); drawHeader(); yPos = headerHeight+12; }
        var alto = dibujarFilaPDF(doc, margin, yPos, contentWidth, fb.ok, "Imagen " + resp.letra, fb.texto, palette, resp.img);
        yPos += alto + 3;
      });

      yPos += 4;
    });

    var totalPaginas = doc.internal.getNumberOfPages();
    for(var i=1; i<=totalPaginas; i++){
      doc.setPage(i);
      drawFooter(i, totalPaginas);
    }

    var sufijo = esCombinado ? "Completo" : state.resultados[claves[0]].titulo.split("—")[1].trim();
    doc.save("Examen_Insumos_"+sufijo.replace(/\s+/g,"_")+"_"+state.nombre.replace(/\s+/g,"_")+".pdf");
  }

  // ---------- RESULTS ----------
  function renderResultados(r){
    $("res-titulo").textContent = r.titulo;
    $("res-nota10").textContent = r.nota10.toFixed(1);
    $("res-detalle").textContent = r.totalAciertos + " de " + r.totalPreguntas + " aciertos";
    $("res-score-ring").style.setProperty("--progress", 0);
    setTimeout(function(){ $("res-score-ring").style.setProperty("--progress", r.nota10*10); }, 100);

    var chip1 = $("res-chip-q1");
    chip1.textContent = "Pregunta 1: " + r.aciertosQ1 + "/5";
    chip1.className = "chip " + (r.aciertosQ1===5?"ok":"warn");
    var chip2 = $("res-chip-q2");
    chip2.textContent = "Pregunta 2: " + r.aciertosQ2 + "/" + r.respuestasQ2.length;
    chip2.className = "chip " + (r.aciertosQ2===r.respuestasQ2.length?"ok":"warn");

    var tb1 = $("res-tabla-q1");
    tb1.innerHTML = "";
    r.q1Items.forEach(function(item){
      var marcado = r.seleccionQ1.indexOf(item)!==-1;
      var correcto = r.q1Correctas.indexOf(item)!==-1;
      var icono, texto;
      if(marcado && correcto){ icono='<span class="marca si">✓</span>'; texto='Marcado — correcto'; }
      else if(marcado && !correcto){ icono='<span class="marca no">✕</span>'; texto='Marcado — no correspondía'; }
      else if(!marcado && correcto){ icono='<span class="marca falto">!</span>'; texto='No marcado — era necesario'; }
      else { icono=''; texto='No aplica'; }
      var tr = document.createElement("tr");
      tr.innerHTML = '<td>'+item+'</td><td>'+texto+'</td><td>'+icono+'</td>';
      tb1.appendChild(tr);
    });

    var tb2 = $("res-tabla-q2");
    tb2.innerHTML = "";
    r.respuestasQ2.forEach(function(resp){
      var ok = resp.respuesta === resp.correcta;
      var tr = document.createElement("tr");
      tr.innerHTML =
        '<td>Imagen '+resp.letra+' <img src="'+resp.img+'" alt="" style="height:34px;width:34px;object-fit:contain;vertical-align:middle;margin-left:.4rem;border:1px solid var(--borde);border-radius:6px;background:#fff;"></td>'+
        '<td>'+resp.respuesta+'</td>'+
        '<td>'+resp.correcta+'</td>'+
        '<td>'+(ok?'<span class="marca si">✓</span>':'<span class="marca no">✕</span>')+'</td>';
      tb2.appendChild(tr);
    });

    var esUltimo = (state.indice >= state.cola.length - 1);
    $("btn-siguiente").textContent = esUltimo ? (state.cola.length>1 ? "Ver resultado final" : "Regresar al inicio") : "Continuar con el siguiente examen →";

    mostrar("screen-results");
  }

  $("btn-imprimir").addEventListener("click", function(){ generarPDF([state.cola[state.indice]]); });
  $("btn-siguiente").addEventListener("click", function(){
    var esUltimo = (state.indice >= state.cola.length - 1);
    if(!esUltimo){
      state.indice++;
      iniciarExamen();
    } else if(state.cola.length > 1){
      renderResumenFinal();
    } else {
      reiniciar();
    }
  });

  // Botón finalizar dentro del examen: se agrega dinámicamente a la barra sticky
  var barraAccionExamen = document.createElement("div");
  barraAccionExamen.className = "barra-accion no-print";
  barraAccionExamen.innerHTML = '<button class="btn btn-primario" id="btn-finalizar-examen">Finalizar y calificar</button>';
  $("screen-exam").appendChild(barraAccionExamen);
  $("btn-finalizar-examen").addEventListener("click", calificarExamen);

  // ---------- SUMMARY ----------
  function renderResumenFinal(){
    var claves = state.cola;
    var totalAciertos=0, totalPreguntas=0;
    var tbody = $("sum-tabla");
    tbody.innerHTML = "";
    claves.forEach(function(clave){
      var r = state.resultados[clave];
      totalAciertos += r.totalAciertos;
      totalPreguntas += r.totalPreguntas;
      var tr = document.createElement("tr");
      tr.innerHTML = '<td>'+r.titulo.split("—")[1].trim()+'</td><td>'+r.totalAciertos+'/'+r.totalPreguntas+'</td><td>'+r.nota10.toFixed(1)+'/10</td>';
      tbody.appendChild(tr);
    });
    var nota10 = totalAciertos/totalPreguntas*10;
    $("sum-nota10").textContent = nota10.toFixed(1);
    $("sum-detalle").textContent = totalAciertos + " de " + totalPreguntas + " aciertos totales";
    $("sum-score-ring").style.setProperty("--progress", 0);
    setTimeout(function(){ $("sum-score-ring").style.setProperty("--progress", nota10*10); }, 100);

    mostrar("screen-summary");
  }
  $("sum-btn-imprimir").addEventListener("click", function(){ generarPDF(state.cola); });
  $("sum-btn-reiniciar").addEventListener("click", reiniciar);

  function reiniciar(){
    state = {nombre:"", fecha:"", cola:[], indice:0, resultados:{}};
    $("in-nombre").value = "";
    $("in-fecha").value = fechaLocalISO();
    mostrar("screen-home");
  }

})();
