/* =========================================================
   CONFIGURACIÓN DEL NEGOCIO
   Edita SOLO este archivo para cambiar datos, precios,
   barberos y horarios. Todo lo marcado [verificar dato]
   está pendiente de confirmar con la barbería.
   ========================================================= */
window.BARBERIA = {
  nombre: "La Barbería",
  eslogan: "Cortes con oficio. Sin esperas.",
  ciudad: "[verificar dato]",            // la ficha no indica ciudad
  direccion: "Calle Maravall, 31",
  mapsUrl: "https://maps.app.goo.gl/VqxHqGjTdiki2CXw5",
  telefono: "+34 672 85 37 44",
  whatsapp: "34672853744",               // [verificar dato] confirmar que este número tiene WhatsApp
  instagram: "",                         // [verificar dato] ej: "labarberia"
  valoracion: null,                      // [verificar dato] ej: 4.9
  numResenas: null,                      // [verificar dato] ej: 312

  // Horario: 0 = domingo ... 6 = sábado. Tramos "HH:MM-HH:MM". Vacío = cerrado.
  horario: {
    1: ["10:00-14:00", "17:00-21:00"],
    2: ["10:00-14:00", "17:00-21:00"],
    3: ["10:00-14:00", "17:00-21:00"],
    4: ["10:00-14:00", "17:00-21:00"],
    5: ["10:00-14:00", "17:00-21:00"],
    6: ["10:00-18:00"],
    0: []
  },
  intervaloMin: 15,        // cada cuántos minutos se ofrece un hueco
  antelacionMinHoras: 2,   // no se puede reservar con menos antelación
  diasVista: 21,           // cuántos días hacia delante se puede reservar

  servicios: [             // precio: null = se muestra "Consultar" hasta tener el dato
    { id: "corte",    nombre: "Corte",            desc: "Corte a tijera o máquina y peinado.", precio: null, min: 30 },   // [verificar dato] precio y duración
    { id: "afeitado", nombre: "Afeitado",         desc: "Afeitado a navaja con toalla caliente.", precio: null, min: 30 }, // [verificar dato] precio y duración
    { id: "combo",    nombre: "Corte + afeitado", desc: "El completo. Sales nuevo.", precio: null, min: 60, destacado: true } // [verificar dato] ¿existe como pack?
  ],

  barberos: [              // [verificar dato] nombres provisionales
    { id: "cualquiera", nombre: "Sin preferencia", rol: "El primero libre", inicial: "★" },
    { id: "barbero1", nombre: "Barbero 1", rol: "Corte y afeitado", inicial: "B1" },
    { id: "barbero2", nombre: "Barbero 2", rol: "Corte y afeitado", inicial: "B2" }
  ],

  resenas: [               // Pon aquí reseñas REALES copiadas de Google. Vacío = no se muestra la sección.
    // { autor: "Nombre", texto: "Texto literal de la reseña", estrellas: 5 }
  ]
};
