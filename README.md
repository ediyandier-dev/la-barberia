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

## Agenda real con Google Calendar (0 €)
1. Con la cuenta de Google de la barbería, entra en https://script.google.com y crea un proyecto nuevo.
2. Borra lo que haya y pega el contenido de `reservas/Code.gs`. Guarda.
3. En la barra de arriba elige la función `autorizar` y pulsa **Ejecutar**. Acepta los permisos.
4. **Implementar → Nueva implementación → Aplicación web**. "Ejecutar como": Yo. "Quién tiene acceso": Cualquier usuario. **Implementar**.
5. Copia la URL que acaba en `/exec` y pégala en `config.js` → `reservasApi`.

Cada reserva aparece en el calendario de la barbería y llega un email. Un evento puesto a mano bloquea esa hora (a un barbero si lleva su nombre en el título, a todos si no).
