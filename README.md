# La Barbería · Benidorm · Web con reservas

Web estática (HTML + CSS + JS) para GitHub Pages. Sin dependencias externas: GSAP, ScrollTrigger, Lenis y las fuentes están en `vendor/` y `fonts/`.

## Cambiar datos
Todo está en `config.js`: dirección, teléfono, WhatsApp, horario, servicios, precios, barberos, reseñas y fotos.
Lo marcado `[verificar dato]` está pendiente de confirmar.

## Fotos
Sube las fotos reales a `fotos/` y ponlas en `config.js` → `fotos.portada` y `fotos.galeria`. La galería solo aparece si hay fotos.

## Reservas
Servicio → barbero → día y hora → datos. Se abre WhatsApp con la reserva escrita al número del negocio, y se puede añadir al calendario (.ics).

## Archivos
- `app.js`: datos y sistema de reservas.
- `fx.js`: animaciones (carga, scroll, cursor, botones magnéticos, 3D). Si falla, la web sigue funcionando.
