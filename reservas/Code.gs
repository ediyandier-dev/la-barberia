/**
 * LA BARBERÍA · Agenda de reservas con Google Calendar
 * ----------------------------------------------------
 * Pega este archivo en https://script.google.com con la cuenta de Google
 * de la barbería. Usa el calendario principal de esa cuenta.
 *
 * - La web pide los huecos ocupados (GET) y crea citas (POST).
 * - Una cita de la web se guarda como "Corte · Juan [carlos]".
 * - Cualquier evento que pongas a mano bloquea esa hora:
 *     · si el título lleva el nombre de un barbero (ej. "Comida Carlos"), solo bloquea a ese barbero;
 *     · si no lleva nombre, bloquea a todos (ej. "Cerrado por reforma").
 */

// ===== AJUSTES =====
const CALENDAR_ID = 'primary';          // o el ID de un calendario concreto
const AVISO_EMAIL = true;               // manda un email a la barbería con cada reserva nueva
const MAX_DIAS = 45;                    // no se aceptan reservas más allá de estos días

function doGet(e) {
  try {
    const p = e.parameter || {};
    if (p.action !== 'busy') return json_({ ok: true, msg: 'API de reservas activa' });
    const from = new Date(Number(p.from));
    const to = new Date(Number(p.to));
    if (isNaN(from) || isNaN(to) || to - from > MAX_DIAS * 864e5) return json_({ ok: false, error: 'rango' });
    const barbers = String(p.barbers || '').split(',').filter(Boolean);
    return json_({ ok: true, events: busy_(from, to, barbers) });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.web) return json_({ ok: false, error: 'spam' });            // campo trampa
    const start = new Date(Number(d.start));
    const min = Math.max(10, Math.min(240, Number(d.min) || 30));
    const end = new Date(start.getTime() + min * 60000);
    const barbers = (d.barbers || []).map(String);
    const nombre = clean_(d.nombre, 60), tel = clean_(d.tel, 20), nota = clean_(d.nota, 140), servicio = clean_(d.servicio, 60);
    if (isNaN(start) || start < new Date() || start - new Date() > MAX_DIAS * 864e5) return json_({ ok: false, error: 'fecha' });
    if (nombre.length < 2 || !/^[+\d][\d\s]{8,14}$/.test(tel)) return json_({ ok: false, error: 'datos' });

    lock.waitLock(15000);
    // Comprobar otra vez que el hueco sigue libre (evita dobles reservas)
    const ev = busy_(new Date(start.getTime() - 864e5), new Date(end.getTime() + 864e5), barbers)
      .filter(x => x.s < end.getTime() && x.e > start.getTime());
    const libres = barbers.filter(b => !ev.some(x => x.b === b || x.b === null));
    let barber = d.barber;
    if (barber === 'cualquiera') barber = libres[0];
    if (!barber || libres.indexOf(barber) === -1) return json_({ ok: false, error: 'ocupado' });

    const cal = CALENDAR_ID === 'primary' ? CalendarApp.getDefaultCalendar() : CalendarApp.getCalendarById(CALENDAR_ID);
    const titulo = servicio + ' · ' + nombre + ' [' + barber + ']';
    const desc = 'Reserva web\nCliente: ' + nombre + '\nTeléfono: ' + tel + (nota ? '\nNota: ' + nota : '') + '\nBarbero: ' + barber;
    const event = cal.createEvent(titulo, start, end, { description: desc });
    event.addPopupReminder(30);
    lock.releaseLock();

    if (AVISO_EMAIL) {
      try {
        MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'Nueva reserva: ' + titulo,
          desc + '\nCuándo: ' + Utilities.formatDate(start, Session.getScriptTimeZone(), 'EEEE d/MM/yyyy HH:mm'));
      } catch (mailErr) { /* si falla el email, la cita ya está guardada */ }
    }
    return json_({ ok: true, barber: barber });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}

function busy_(from, to, barbers) {
  const cal = CALENDAR_ID === 'primary' ? CalendarApp.getDefaultCalendar() : CalendarApp.getCalendarById(CALENDAR_ID);
  return cal.getEvents(from, to)
    .filter(ev => ev.getTransparency ? String(ev.getTransparency()) !== 'TRANSPARENT' : true)
    .map(ev => {
      const t = norm_(ev.getTitle());
      const tag = (t.match(/\[([a-z0-9_-]+)\]/) || [])[1];
      let b = null;
      if (tag && barbers.indexOf(tag) > -1) b = tag;
      else { for (const id of barbers) if (t.indexOf(id) > -1) { b = id; break; } }
      return { s: ev.getStartTime().getTime(), e: ev.getEndTime().getTime(), b: b };
    });
}

function norm_(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
function clean_(s, n) { return String(s || '').replace(/[\r\n<>]/g, ' ').trim().slice(0, n); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/** Ejecuta esta función una vez desde el editor para dar los permisos. */
function autorizar() {
  CalendarApp.getDefaultCalendar().getName();
  MailApp.getRemainingDailyQuota();
  Logger.log('Permisos OK. Ahora: Implementar > Nueva implementación > Aplicación web.');
}
