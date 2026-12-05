"use strict";

const config = window.INVITACION ?? {};
const elemento = (id) => document.getElementById(id);
const valor = (campo) => typeof config[campo] === "string" ? config[campo].trim() : "";
const firma = valor("nombre") || elemento("nombre").textContent;
elemento("firma-despedida").textContent = firma;
elemento("iniciales").textContent = firma.split(/\s+/u).slice(0, 3).map(parte => parte[0]).join("").toLocaleUpperCase("es");
const numero = valor("whatsapp");
const whatsapp = /^[1-9][0-9]{6,14}$/.test(numero);
for (const campo of ["nombre", "carrera", "mensaje", "dedicatoria", "fecha", "lugar", "hora", "direccion", "plazo"]) {
  if (valor(campo)) {
    elemento(campo).textContent = valor(campo);
    elemento(campo).hidden = false;
  }
}
try {
  const mapa = new URL(valor("mapa"));
  if (mapa.protocol === "https:") {
    elemento("mapa").href = mapa.href;
    elemento("mapa").hidden = false;
  }
} catch { /* El mapa es opcional. */ }

const formulario = elemento("formulario");
elemento("rsvp").hidden = !whatsapp;
formulario.hidden = !whatsapp;
const notaPersonal = elemento("nota-personal");
notaPersonal.addEventListener("input", () => {
  elemento("longitud-nota").textContent = notaPersonal.value.length + " / " + notaPersonal.maxLength;
});
formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();
  if (!whatsapp) return;
  const nota = notaPersonal.value.trim();
  const nombre = elemento("invitado").value.trim();
  const asistencia = new FormData(formulario).get("asistencia");
  const destinataria = firma.split(/\s+/u)[0];
  const saludo = "¡Hola, " + destinataria + "! Vi tu invitación";
  const respuesta = {
    si: saludo + " y sí, asistiré a tu graduación. ¡Gracias por invitarme!",
    no: saludo + ". Esta vez no podré asistir, pero te deseo una hermosa celebración.",
    "": saludo + ". ¡Felicidades por tu graduación!"
  }[asistencia];
  const destino = new URL("https://wa.me/" + numero);
  destino.searchParams.set("text", [respuesta, nota, nombre].filter(Boolean).join("\n\n"));
  window.location.assign(destino.href);
});

const compartir = elemento("compartir");
const estadoCompartir = elemento("estado-compartir");
compartir.hidden = false;
compartir.addEventListener("click", async () => {
  const url = new URL(window.location.href);
  url.hash = "";
  estadoCompartir.textContent = "";
  elemento("alternativa").hidden = true;
  if (url.protocol === "file:") {
    estadoCompartir.textContent = "La opción de compartir estará disponible desde la dirección web publicada.";
    return;
  }
  if (navigator.share) {
    try {
      await navigator.share({ title: document.title, url: url.href });
      estadoCompartir.textContent = "Invitación compartida.";
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(url.href);
    estadoCompartir.textContent = "Enlace copiado.";
  } catch {
    elemento("enlace").value = url.href;
    elemento("alternativa").hidden = false;
    elemento("enlace").focus();
    elemento("enlace").select();
  }
});

const brindis = elemento("brindar");
const copas = document.querySelector(".copas");
const deseos = {
  logro: "¡Por tu graduación, Gabriela! Hoy celebramos todo lo que te trajo hasta aquí.",
  amistad: "¡Por la familia, las amistades y las manos que te sostuvieron en el camino!",
  futuro: "¡Por los planos, los puentes y los proyectos que llevan tu firma de aquí en adelante!"
};
brindis.hidden = false;
brindis.addEventListener("click", () => {
  copas.classList.remove("chocar");
  copas.getBoundingClientRect();
  copas.classList.add("chocar");
  elemento("estado-brindis").textContent = deseos[elemento("motivo").value];
});

const umbral = elemento("umbral");
const carta = elemento("carta");
const abrirSobre = elemento("abrir-sobre");
const musica = elemento("musica");
const archivoMusica = archivoMultimedia(config.musica?.archivo);
const controlMusica = elemento("control-musica");
if (archivoMusica) {
  musica.src = archivoMusica;
  elemento("bloque-musica").hidden = false;
  const actualizarControl = () => {
    const sonando = !musica.paused && !musica.ended;
    elemento("accion-musica").textContent = sonando ? "Pausar música" : "Reproducir música";
    controlMusica.classList.toggle("sonando", sonando);
  };
  for (const evento of ["play", "pause", "ended"]) musica.addEventListener(evento, actualizarControl);
  controlMusica.addEventListener("click", async () => {
    if (!musica.paused) {
      musica.pause();
      return;
    }
    try {
      await musica.play();
      elemento("aviso-musica").textContent = "";
    } catch {
      elemento("aviso-musica").textContent = "No se pudo reproducir el audio. Inténtalo de nuevo.";
    }
  });
}
const salto = document.querySelector(".salto");
elemento("modo-sobre").textContent = elemento("modo").textContent;

if (!window.location.hash) {
  carta.hidden = true;
  umbral.hidden = false;
  salto.href = "#abrir-sobre";
}

abrirSobre.addEventListener("click", () => {
  if (abrirSobre.getAttribute("aria-expanded") === "true") return;
  abrirSobre.setAttribute("aria-expanded", "true");
  // El toque habilita el audio. Durante la animación el sobre permanece en silencio.
  if (archivoMusica) {
    musica.muted = true;
    musica.play().catch(() => {});
  }
  const mostrarCarta = () => {
    carta.hidden = false;
    umbral.hidden = true;
    soltarPetalos();
    if (archivoMusica) {
      if (musica.currentTime > 0) musica.currentTime = 0;
      musica.muted = false;
      musica.play().catch(() => {
        elemento("aviso-musica").textContent = "Toca «Reproducir música» para escucharla.";
      });
    }
    salto.href = "#contenido";
    elemento("titulo").focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    mostrarCarta();
  } else {
    const papel = abrirSobre.querySelector(".sobre-carta");
    const respaldo = window.setTimeout(mostrarCarta, 2150);
    papel.addEventListener("animationend", () => {
      window.clearTimeout(respaldo);
      if (!umbral.hidden) mostrarCarta();
    }, { once: true });
  }
});

function soltarPetalos() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const lluvia = document.createElement("div");
  lluvia.className = "lluvia-petalos";
  lluvia.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 16; i++) {
    const petalo = document.createElement("i");
    petalo.style.left = ((i + Math.random()) * 100 / 16) + "%";
    petalo.style.setProperty("--viento", (Math.random() * 140 - 70) + "px");
    petalo.style.setProperty("--giro", (Math.random() * 200 + 60) + "deg");
    petalo.style.animationDelay = Math.round(Math.random() * 350) + "ms";
    lluvia.append(petalo);
  }
  document.body.append(lluvia);
  window.setTimeout(() => lluvia.remove(), 2800);
}

function archivoMultimedia(archivo) {
  if (typeof archivo !== "string" || !archivo.trim()) return "";
  try {
    const texto = archivo.trim();
    const url = new URL(texto, document.baseURI);
    const relativo = !/^(?:[a-z][a-z\d+.-]*:|[/\\])/i.test(texto);
    return url.protocol === "https:" || (relativo && ["file:", "http:"].includes(url.protocol))
      ? url.href
      : "";
  } catch {
    return "";
  }
}

const galeria = elemento("galeria");
for (const foto of Array.isArray(config.fotos) ? config.fotos : []) {
  const archivo = archivoMultimedia(foto?.archivo);
  if (!archivo || typeof foto.alt !== "string" || !foto.alt.trim()) continue;
  const marco = document.createElement("figure");
  const imagen = document.createElement("img");
  imagen.src = archivo;
  imagen.alt = foto.alt.trim();
  imagen.loading = "lazy";
  marco.append(imagen);
  if (typeof foto.pie === "string" && foto.pie.trim()) {
    const pie = document.createElement("figcaption");
    pie.textContent = foto.pie.trim();
    marco.append(pie);
  }
  galeria.append(marco);
}

const video = elemento("video");
const archivoVideo = archivoMultimedia(config.video?.archivo);
if (archivoVideo) {
  video.src = archivoVideo;
  if (config.video.titulo?.trim()) elemento("titulo-video").textContent = config.video.titulo.trim();
  const poster = archivoMultimedia(config.video.poster);
  if (poster) video.poster = poster;
  const subtitulos = archivoMultimedia(config.video.subtitulos);
  if (subtitulos) {
    const pista = document.createElement("track");
    pista.kind = "captions";
    pista.srclang = "es";
    pista.label = "Español";
    pista.src = subtitulos;
    video.append(pista);
  }
  const enlace = archivoMultimedia(config.video.transcripcion);
  if (enlace) {
    elemento("transcripcion").href = enlace;
    elemento("transcripcion").hidden = false;
  }
  elemento("bloque-video").hidden = false;
}
elemento("recuerdos").hidden = !archivoVideo && !galeria.childElementCount;

for (const [id, foto] of [["retrato", config.retrato], ["foto-recepcion", config.fotoRecepcion], ["foto-grupo", config.fotoGrupo]]) {
  const url = archivoMultimedia(foto?.archivo);
  if (!url || !foto.alt?.trim()) continue;
  const imagen = elemento(id);
  imagen.src = url;
  imagen.alt = foto.alt.trim();
  imagen.hidden = false;
}
if (valor("agrupacion")) elemento("grupo").textContent = valor("agrupacion");
const itinerario = elemento("itinerario");
for (const entrada of Array.isArray(config.itinerario) ? config.itinerario : []) {
  if (!entrada?.actividad?.trim()) continue;
  const fila = document.createElement("li");
  const hora = document.createElement("strong");
  const [reloj, fechaActividad] = (entrada.hora || "").split(" · ");
  hora.textContent = reloj;
  if (fechaActividad) {
    const fecha = document.createElement("small");
    fecha.textContent = fechaActividad;
    hora.append(fecha);
  }
  const actividad = document.createElement("span");
  actividad.textContent = entrada.actividad;
  fila.dataset.tramo = entrada.tramo || "";
  const ns = "http://www.w3.org/2000/svg";
  const icono = document.createElementNS(ns, "svg");
  icono.setAttribute("viewBox", "0 0 24 24");
  icono.setAttribute("aria-hidden", "true");
  const trazo = document.createElementNS(ns, "use");
  const simbolo = elemento("icono-" + entrada.icono);
  trazo.setAttribute("href", "#" + (simbolo?.id || "icono-reloj"));
  icono.append(trazo);
  fila.append(hora, icono, actividad);
  itinerario.append(fila);
}
itinerario.hidden = !itinerario.childElementCount;
elemento("programa-nota").hidden = !itinerario.hidden;

function mostrarFecha(inicio) {
  const partes = /^(\d{4})-(\d{2})-(\d{2})T\d{2}:\d{2}(?::\d{2})?(?:Z|[+-]\d{2}:\d{2})$/.exec(inicio);
  const instante = Date.parse(inicio);
  if (!partes || !Number.isFinite(instante)) return;
  const [ano, mes, dia] = partes.slice(1).map(Number);
  const local = new Date(Date.UTC(ano, mes - 1, dia));
  if (local.getUTCMonth() !== mes - 1 || local.getUTCDate() !== dia) return;
  const formato = (opciones) => local.toLocaleDateString("es", { ...opciones, timeZone: "UTC" });
  if (!valor("fecha")) elemento("fecha").textContent = formato({ dateStyle: "full" });
  const tabla = elemento("calendario");
  tabla.caption.textContent = formato({ month: "long", year: "numeric" });
  const margen = (new Date(Date.UTC(ano, mes - 1, 1)).getUTCDay() + 6) % 7;
  const total = new Date(Date.UTC(ano, mes, 0)).getUTCDate();
  let fila;
  for (let i = 0; i < Math.ceil((margen + total) / 7) * 7; i++) {
    if (i % 7 === 0) fila = tabla.tBodies[0].insertRow();
    const celda = fila.insertCell();
    const numeroDia = i - margen + 1;
    if (numeroDia < 1 || numeroDia > total) continue;
    celda.textContent = numeroDia;
    if (numeroDia === dia) {
      celda.className = "fecha-elegida";
      celda.setAttribute("aria-label", numeroDia + ", día de la graduación");
    }
  }
  tabla.hidden = false;
  prepararCalendario(instante);
  const reloj = elemento("reloj");
  const cifras = reloj.querySelectorAll("b");
  const cambiar = elemento("cambiar-reloj");
  let soloHoras = false;
  function pintar(segundos) {
    cifras[0].parentElement.hidden = soloHoras;
    const horas = Math.floor(segundos / 3600);
    const unidades = [Math.floor(horas / 24), soloHoras ? horas : horas % 24, Math.floor(segundos / 60) % 60, segundos % 60];
    cifras.forEach((cifra, i) => {
      const texto = i ? String(unidades[i]).padStart(2, "0") : String(unidades[i]);
      if (cifra.textContent !== texto) {
        cifra.textContent = texto;
        if (!document.hidden && !cifra.parentElement.hidden && !window.matchMedia("(prefers-reduced-motion: reduce)").matches && cifra.animate) {
          cifra.animate([{ opacity: .6, transform: "translateY(-.08em)" }, { opacity: 1, transform: "none" }], { duration: 220 });
        }
      }
    });
  }
  const restantes = () => Math.max(0, Math.ceil((instante - Date.now()) / 1000));
  cambiar.addEventListener("click", () => {
    soloHoras = !soloHoras;
    cambiar.setAttribute("aria-pressed", String(soloHoras));
    pintar(restantes());
  });
  const actualizar = () => {
    const segundos = restantes();
    reloj.hidden = cambiar.hidden = !segundos;
    elemento("reloj-nota").hidden = !!segundos;
    if (!segundos) {
      elemento("reloj-nota").textContent = "¡Llegó el día de la graduación!";
      return;
    }
    pintar(segundos);
    window.setTimeout(actualizar, 1000);
  };
  actualizar();
}
mostrarFecha(valor("inicio"));

// Descarga local que los calendarios de teléfono y escritorio pueden importar.
function prepararCalendario(inicio) {
  const utc = (tiempo) => new Date(tiempo).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const escapar = (texto) => texto.replace(/\\/g, "\\\\").replace(/\r\n?|\n/g, "\\n").replace(/([,;])/g, "\\$1");
  const fin = Date.parse(valor("fin"));
  const lineas = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Invitacion//Graduacion//ES",
    "BEGIN:VEVENT", "UID:graduacion-" + utc(inicio) + "@invitacion.local",
    "DTSTAMP:" + utc(Date.now()), "DTSTART:" + utc(inicio),
    "SUMMARY:" + escapar("Graduación de " + valor("nombre")),
    "LOCATION:" + escapar([valor("lugar"), valor("direccion")].filter(Boolean).join(", ")),
  ];
  if (fin > inicio) lineas.push("DTEND:" + utc(fin));
  if (!elemento("mapa").hidden) lineas.push("URL:" + elemento("mapa").href);
  lineas.push("END:VEVENT", "END:VCALENDAR");
  // iCalendar admite un máximo de 75 octetos por línea física.
  const codificador = new TextEncoder();
  const fisicas = [];
  for (const linea of lineas) {
    let fragmento = "";
    let longitud = 0;
    for (const caracter of linea) {
      const bytes = codificador.encode(caracter).length;
      if (longitud + bytes > 75) {
        fisicas.push(fragmento);
        fragmento = " ";
        longitud = 1;
      }
      fragmento += caracter;
      longitud += bytes;
    }
    fisicas.push(fragmento);
  }
  const enlace = elemento("guardar-fecha");
  enlace.href = URL.createObjectURL(new Blob([fisicas.join("\r\n") + "\r\n"], { type: "text/calendar;charset=utf-8" }));
  enlace.hidden = false;
}


const filas = Array.from(itinerario.children);
const tramos = [...new Set(filas.map((fila) => fila.dataset.tramo).filter(Boolean))];
const filtros = elemento("filtros-programa");
if (tramos.length > 1) {
  for (const tramo of ["", ...tramos]) {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.textContent = tramo || "Toda la fiesta";
    boton.setAttribute("aria-controls", "itinerario");
    boton.setAttribute("aria-pressed", String(!tramo));
    boton.addEventListener("click", () => {
      for (const control of filtros.children) control.setAttribute("aria-pressed", String(control === boton));
      for (const fila of filas) fila.hidden = Boolean(tramo && fila.dataset.tramo !== tramo);
      elemento("resultado-filtro").textContent = filas.filter((fila) => !fila.hidden).length + " actividades visibles.";
    });
    filtros.append(boton);
  }
  filtros.hidden = false;
}

const carteles = elemento("carteles-invitados");
for (const grupo of Array.isArray(config.gruposInvitados) ? config.gruposInvitados : []) {
  if (!grupo?.nombre) continue;
  const ficha = document.createElement("figure");
  const archivo = archivoMultimedia(grupo.archivo);
  if (archivo) {
    const foto = document.createElement("img");
    foto.src = archivo;
    foto.alt = grupo.alt || grupo.nombre;
    foto.loading = "lazy";
    ficha.append(foto);
  }
  const pie = document.createElement("figcaption");
  pie.textContent = grupo.nombre;
  ficha.append(pie);
  carteles.append(ficha);
}
const show = (Array.isArray(config.itinerario) ? config.itinerario : []).find(entrada =>
  valor("agrupacion") && entrada?.actividad?.includes(valor("agrupacion")));
if (show?.hora) {
  elemento("horario-show").textContent = show.hora;
  elemento("horario-show").hidden = false;
}

const lanzar = elemento("lanzar");
const vuelo = elemento("vuelo");
lanzar.hidden = false;
lanzar.addEventListener("click", () => {
  vuelo.replaceChildren();
  elemento("saludo-birrete").textContent = "¡Felicidades, " + (valor("nombre").split(" ")[0] || "por la graduación") + "!";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i = 0; i < 9; i++) {
    const gorro = document.createElement("img");
    gorro.src = "./adornos/birrete.svg";
    gorro.alt = "";
    gorro.style.setProperty("--origen", (8 + i * 10.5) + "%");
    gorro.style.setProperty("--altura", -(105 + Math.random() * 125) + "px");
    gorro.style.setProperty("--deriva", (Math.random() * 56 - 28) + "px");
    gorro.style.setProperty("--giro", (Math.random() * 100 - 50) + "deg");
    gorro.style.animationDelay = Math.round(Math.random() * 230) + "ms";
    gorro.addEventListener("animationend", () => gorro.remove(), { once: true });
    vuelo.append(gorro);
  }
});

const album = elemento("album");
const recuerdos = Array.from(document.querySelectorAll("#retrato, #galeria img, #foto-recepcion, .foto-compartida img"));
const afiches = Array.from(document.querySelectorAll("#carteles-invitados img, #foto-grupo:not([hidden])"));
let coleccion = recuerdos;
let posicion = 0;
function verFoto(indice) {
  const desplazamiento = indice >= posicion ? 1 : -1;
  posicion = (indice + coleccion.length) % coleccion.length;
  const original = coleccion[posicion];
  elemento("imagen-album").src = original.currentSrc || original.src;
  const imagen = elemento("imagen-album");
  imagen.alt = original.alt;
  if (album.open && !window.matchMedia("(prefers-reduced-motion: reduce)").matches && imagen.animate) {
    imagen.getAnimations().forEach((animacion) => animacion.cancel());
    imagen.animate([{ opacity: .65, transform: "translateX(" + desplazamiento * 16 + "px)" }, { opacity: 1, transform: "none" }], { duration: 240, easing: "ease-out" });
  }
  elemento("contador-album").textContent = "Foto " + (posicion + 1) + " de " + coleccion.length;
  elemento("pie-album").textContent = original.closest("figure")?.querySelector("figcaption")?.textContent || original.alt;
}

if (typeof album.showModal === "function") {
  for (const fotos of [recuerdos, afiches]) {
    fotos.forEach((imagen, indice) => {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "ampliar-foto";
    boton.setAttribute("aria-label", "Ampliar foto. " + imagen.alt);
    boton.setAttribute("aria-haspopup", "dialog");
    imagen.replaceWith(boton);
    boton.append(imagen);
    boton.addEventListener("click", () => {
      coleccion = fotos;
      verFoto(indice);
      album.showModal();
    });
  });
  }
  elemento("cerrar-album").addEventListener("click", () => album.close());
  elemento("foto-anterior").addEventListener("click", () => verFoto(posicion - 1));
  elemento("foto-siguiente").addEventListener("click", () => verFoto(posicion + 1));
  album.addEventListener("keydown", (evento) => {
    if (!["ArrowRight", "ArrowLeft"].includes(evento.key)) return;
    evento.preventDefault();
    verFoto(posicion + (evento.key === "ArrowRight" ? 1 : -1));
  });
}

// En una pantalla táctil se puede hojear el álbum sin soltar la foto para buscar los botones.
const superficieFoto = elemento("imagen-album");
let comienzoGesto = null;
superficieFoto.addEventListener("pointerdown", (evento) => {
  if (!evento.isPrimary || evento.button !== 0) {
    comienzoGesto = null;
    return;
  }
  comienzoGesto = { x: evento.clientX, y: evento.clientY, id: evento.pointerId };
  superficieFoto.setPointerCapture(evento.pointerId);
});
superficieFoto.addEventListener("pointercancel", () => { comienzoGesto = null; });
superficieFoto.addEventListener("pointerup", (evento) => {
  if (!comienzoGesto || comienzoGesto.id !== evento.pointerId) return;
  const dx = evento.clientX - comienzoGesto.x;
  const dy = evento.clientY - comienzoGesto.y;
  comienzoGesto = null;
  if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.5) verFoto(posicion + (dx < 0 ? 1 : -1));
});
superficieFoto.draggable = false;

if ("IntersectionObserver" in window) {
  const entrada = new IntersectionObserver((cambios) => {
    for (const cambio of cambios) {
      if (!cambio.isIntersecting) continue;
      cambio.target.classList.add("en-escena");
      entrada.unobserve(cambio.target);
    }
  }, { threshold: .06 });
  document.querySelectorAll(".puente, .galeria figure, .recepcion > div, .carteles-invitados figure, #itinerario li, .foto-compartida figcaption, .membrete, .arte, .dia, .espera, .show-invitado, .cabecera-postal, .despedida").forEach((nodo) => entrada.observe(nodo));
}
