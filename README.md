# La Barbería · Web con reservas

Web estática (HTML + CSS + JS, sin dependencias) lista para GitHub Pages.

## Cambiar datos
Todo está en `config.js`: nombre, dirección, teléfono, WhatsApp, horario, servicios, precios, barberos y reseñas.
Lo marcado `[verificar dato]` está pendiente de confirmar.

## Cómo funcionan las reservas
1. El cliente elige servicio → barbero → día y hora → deja nombre y teléfono.
2. Se abre WhatsApp con la reserva escrita, dirigida al número del negocio.
3. El cliente puede añadir la cita a su calendario (.ics con aviso 2 h antes).

Los huecos salen del horario de `config.js` (cada 15 min, mínimo 2 h de antelación, 21 días vista).

## Publicar en GitHub Pages
Settings → Pages → Source: "Deploy from a branch" → Branch `main` / `(root)` → Save.
