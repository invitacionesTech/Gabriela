# Todo un futuro por construir

Invitación digital de graduación con una portada ilustrada en CSS, un brindis interactivo, detalles del evento y confirmación de asistencia. Abre `index.html` para probarla en tu equipo.

## Personalizar

Edita los campos de `config.js`. Cada dato aparece en cuanto se completa.

- **Presentación:** nombre, carrera, mensaje y dedicatoria. Usa `retrato` y `fotoRecepcion` para colocar tus dos fotografías. Ambas admiten `{ archivo: "./media/foto.jpg", alt: "Descripción" }`.
- **Calendario y cuenta regresiva:** en `inicio` escribe la fecha y hora ISO con el desfase del lugar (formato AAAA-MM-DDTHH:mm:ss-04:00). El calendario marca el día local de la graduación y el contador termina en el mismo instante para todos. Puedes personalizar el texto de la fecha con `fecha`.
- **Recepción:** completa `hora`, `lugar`, `direccion` y el enlace HTTPS de `mapa`. Añade al `itinerario` las actividades en orden con sus campos `hora` y `actividad`.
- **Agrupación:** indica su nombre en `agrupacion` y su imagen en `fotoGrupo`.
- **Confirmación:** escribe la fecha límite en `plazo` y el número público autorizado en `whatsapp`, con código de país y solo dígitos. El formulario abre WhatsApp cuando hay un número válido. Cada invitado envía allí su mensaje.
- **Música:** al abrir el sobre, el audio comienza a sonar cuando aparece la carta. El botón permite pausarlo o iniciar la reproducción si el navegador lo requiere. Puedes cambiar el archivo en `musica.archivo` o asignar `null` a `musica` para ocultar el control.

## Publicar en GitHub Pages

1. Sube `index.html`, `estilos.css`, `config.js` e `invitacion.js` a la raíz del repositorio. Incluye también la carpeta `adornos`. Puedes incluir este README.
2. En el repositorio, abre **Settings → Pages**. Selecciona **Deploy from a branch**, elige la rama que contiene los archivos y la carpeta **/ (root)**. Guarda los cambios.
3. Cuando aparezca la URL de Pages, ábrela desde el móvil y comprueba los detalles, **Compartir** y el RSVP. Comparte esa URL con tus invitados.

### Foto al compartir por WhatsApp

La vista previa está en las etiquetas Open Graph del encabezado de `index.html`. La foto elegida es `adornos/img4.jpeg`. Al conocer la dirección pública definitiva, usa esa dirección completa en `og:url` y la URL HTTPS completa de la foto en `og:image`, incluida la carpeta del repositorio si corresponde. Para comprobarla, pega el enlace publicado en el campo de mensaje de WhatsApp y espera a que cargue la tarjeta.

## Añadir fotos, video y música

Crea una carpeta `media` dentro del proyecto, coloca allí tus archivos y súbela junto con la invitación. En `config.js` puedes usar rutas como estas:

```js
fotos: [{ archivo: "./media/retrato.jpg", alt: "Describe aquí lo que aparece en la foto", pie: "" }],
video: {
  archivo: "./media/recuerdo.mp4",
  titulo: "Video de graduación",
  poster: "./media/portada.jpg",
  subtitulos: "./media/subtitulos.vtt",
  transcripcion: "./media/transcripcion.txt",
},
musica: { archivo: "./media/musica.mp3" },
```

Deja en blanco los campos opcionales que no uses. Cada foto necesita una descripción en `alt`. Si el video contiene diálogo u otros sonidos relevantes, añade subtítulos WebVTT y una transcripción. Los controles de audio y video permiten iniciar o pausar la reproducción. Con `fotos: []`, `video: null` y `musica: null`, la invitación oculta los bloques correspondientes.

La carpeta `adornos` contiene las ilustraciones de la portada. Súbela junto con los archivos principales y conserva sus nombres y ubicación.

