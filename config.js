/* =========================================================
   CONFIGURACIÓN DEL NEGOCIO
   Edita SOLO este archivo para cambiar datos, precios,
   barberos y horarios. Todo lo marcado [verificar dato]
   está pendiente de confirmar con la barbería.
   ========================================================= */
window.BARBERIA = {
  nombre: "La Barbería",                 // [verificar dato]
  eslogan: "Cortes con oficio. Sin esperas.",
  ciudad: "[verificar dato]",
  direccion: "[verificar dato]",
  mapsUrl: "https://maps.app.goo.gl/VqxHqGjTdiki2CXw5",
  telefono: "+34 600 000 000",           // [verificar dato] formato visible
  whatsapp: "34600000000",               // [verificar dato] solo números, con prefijo 34
  instagram: "",                         // [verificar dato] ej: "labarberia"
  valoracion: null,                      // [verificar dato] ej: 4.9
  numResenas: null,                      // [verificar dato] ej: 312

  // Horario: 0 = domingo ... 6 = sábado. Tramos "HH:MM-HH:MM". Vacío = cerrado.
  horario: {                             // [verificar dato]
    1: ["10:00-14:00", "16:30-20:30"],
    2: ["10:00-14:00", "16:30-20:30"],
    3: ["10:00-14:00", "16:30-20:30"],
    4: ["10:00-14:00", "16:30-20:30"],
    5: ["10:00-20:30"],
    6: ["09:30-14:30"],
    0: []
  },
  intervaloMin: 15,        // cada cuántos minutos se ofrece un hueco
  antelacionMinHoras: 2,   // no se puede reservar con menos antelación
  diasVista: 21,           // cuántos días hacia delante se puede reservar

  servicios: [             // [verificar dato] precios y duraciones de ejemplo
    { id: "corte",   nombre: "Corte de pelo",        desc: "Lavado, corte a tijera o máquina y peinado.", precio: 15, min: 30 },
    { id: "fade",    nombre: "Degradado (fade)",     desc: "Skin, low, mid o high fade con acabado a navaja.", precio: 17, min: 40 },
    { id: "barba",   nombre: "Arreglo de barba",     desc: "Perfilado, navaja y toalla caliente.", precio: 10, min: 20 },
    { id: "combo",   nombre: "Corte + barba",        desc: "El completo. Sales nuevo.", precio: 23, min: 50, destacado: true },
    { id: "nino",    nombre: "Corte niño (-12)",     desc: "Paciencia incluida.", precio: 12, min: 25 },
    { id: "ritual",  nombre: "Afeitado clásico",     desc: "Afeitado a navaja con toallas calientes y aceites.", precio: 15, min: 30 }
  ],

  barberos: [              // [verificar dato] nombres de ejemplo
    { id: "cualquiera", nombre: "Sin preferencia", rol: "El primero libre", inicial: "★" },
    { id: "barbero1", nombre: "Barbero 1", rol: "Fades y diseños", inicial: "B1" },
    { id: "barbero2", nombre: "Barbero 2", rol: "Clásicos y barba", inicial: "B2" }
  ],

  resenas: [               // Pon aquí reseñas REALES copiadas de Google. Vacío = no se muestra la sección.
    // { autor: "Nombre", texto: "Texto literal de la reseña", estrellas: 5 }
  ]
};
