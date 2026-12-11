/* =========================================================
   CONFIGURACIÓN DEL NEGOCIO
   Edita SOLO este archivo para cambiar datos, precios,
   barberos, fotos y horarios. Lo marcado [verificar dato]
   está pendiente de confirmar con la barbería.
   ========================================================= */
window.BARBERIA = {
  nombre: "La Barbería",
  ciudad: "Benidorm",
  direccion: "C/ Maravall, 31",
  cp: "03501",
  provincia: "Alicante",
  mapsUrl: "https://maps.app.goo.gl/VqxHqGjTdiki2CXw5",
  mapsEmbed: "https://www.google.com/maps?q=C%2F%20Maravall%2031%2C%2003501%20Benidorm&output=embed",
  telefono: "+34 966 54 39 43",
  whatsapp: "34966543943",               // fijo con WhatsApp Business (confirmado por Edi)
  instagram: "",                         // [verificar dato] ej: "labarberia"
  facebook: "https://www.facebook.com/p/La-Barberia-De-Benidorm-100047033749049/",
  valoracion: 4.9,                       // Google, según ficha pública (oct 2026)
  numResenas: null,                      // [verificar dato]

  // FOTOS REALES: súbelas a la carpeta /fotos y pon aquí el nombre.
  // Mientras estén vacías, la web usa un fondo gráfico propio (no fotos inventadas).
  fotos: {
    portada: "",           // ej: "fotos/portada.jpg" (horizontal, 2000 px)
    galeria: []            // ej: ["fotos/1.jpg", "fotos/2.jpg", "fotos/3.jpg"]
  },

  // Horario: 0 = domingo ... 6 = sábado. Tramos "HH:MM-HH:MM". Vacío = cerrado.
  // Confirmado por Edi (11-12-2026): L-V 10:00-19:00 seguido, sábado 10:00-18:00.
  horario: {
    1: ["10:00-19:00"],
    2: ["10:00-19:00"],
    3: ["10:00-19:00"],
    4: ["10:00-19:00"],
    5: ["10:00-19:00"],
    6: ["10:00-18:00"],
    0: []
  },
  // AGENDA REAL: pega aquí la URL de la aplicación web de Google Apps Script (reservas/Code.gs).
  // Vacío = las reservas van por WhatsApp sin bloquear huecos.
  reservasApi: "https://script.google.com/macros/s/AKfycbyKNx_NjtM4LzP4K4FzxbQi0TWpekox-WFDh2S6-GGossND8gTqy0enRV90hRB1CfaQpg/exec",

  intervaloMin: 15,        // cada cuántos minutos se ofrece un hueco
  antelacionMinHoras: 2,   // no se puede reservar con menos antelación
  diasVista: 21,           // cuántos días hacia delante se puede reservar

  // precio: null = se muestra "Consultar" hasta tener el dato
  servicios: [
    { id: "corte",    nombre: "Corte",            desc: "Tijera o máquina, sin prisa y con atención a cada detalle.", precio: null, min: 30 },   // [verificar dato] precio y duración
    { id: "afeitado", nombre: "Afeitado",         desc: "Navaja, toalla caliente y acabado limpio.", precio: null, min: 30 },                  // [verificar dato] precio y duración
    { id: "combo",    nombre: "Corte + afeitado", desc: "El completo. Entras de una forma y sales de otra.", precio: null, min: 60, destacado: true }, // [verificar dato] ¿existe como pack?
    { id: "nino",     nombre: "Corte niño",       desc: "Los peques también salen con un corte detallado.", precio: null, min: 30 }            // [verificar dato] precio
  ],

  // Confirmados por Edi
  barberos: [
    { id: "cualquiera", nombre: "Sin preferencia", rol: "El primero libre", inicial: "★" },
    { id: "carlos", nombre: "Carlos", rol: "Barbero", inicial: "C" },
    { id: "jose",   nombre: "José",   rol: "Barbero", inicial: "J" }
  ],

  // Reseñas públicas de Google (texto literal). Autor no visible en la fuente.
  resenas: [
    { autor: "Cliente en Google", texto: "Carlos y Jose son excelentes profesionales, realizan un trabajo meticuloso, sin prisa.", estrellas: 5 },
    { autor: "Cliente en Google", texto: "El corte se realiza sin prisas, con atención a los detalles, y el resultado fue excelente.", estrellas: 5 },
    { autor: "Cliente en Google", texto: "Nunca habíamos tenido un corte tan detallado para niños como este.", estrellas: 5 },
    { autor: "Cliente en Google", texto: "Muy buen servicio, dos chicos cubanos muy profesionales.", estrellas: 5 },
    { autor: "Google review", texto: "Very happy with my haircut. The barber was professional, friendly and paid attention to detail.", estrellas: 5 }
  ]
};
