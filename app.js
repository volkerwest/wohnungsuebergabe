'use strict';
/* Oberfläche. Text kommt immer als Text in die Seite, nie als HTML. */
const $app = document.getElementById('app');
function h(tag, props, ...kinder) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k in e && k !== 'list' && typeof v !== 'string') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kinder.flat(Infinity)) if (c != null && c !== false) e.append(c);
  return e;
}
const ICON = {
  zurueck: 'M15 5l-7 7 7 7', plus: 'M12 5v14M5 12h14', kamera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 17a3.5 3.5 0 100-7 3.5 3.5 0 000 7z',
  bild: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.5 9.5h.01', weg: 'M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12', teilen: 'M12 15V4M8 8l4-4 4 4M6 12v8h12v-8',
  weiter: 'M9 5l7 7-7 7', haken: 'M5 12.5l4.5 4.5L19 7.5', schloss: 'M6 11h12v9H6zM9 11V8a3 3 0 016 0v3', kreuz: 'M6 6l12 12M18 6L6 18', stift: 'M4 20l1-4L16 5l3 3L8 19z', haus: 'M3 10.5L12 3l9 7.5M5 9v12h14V9M10 21v-6h4v6', liste: 'M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01', mehr: 'M12 21a9 9 0 100-18 9 9 0 000 18zM8 12h.01M12 12h.01M16 12h.01', ordner: 'M3 6.5V19h18V8.5h-9l-2-2z', mikro: 'M12 4a2.5 2.5 0 00-2.5 2.5v5a2.5 2.5 0 005 0v-5A2.5 2.5 0 0012 4zM6 11a6 6 0 0012 0M12 17v3M9 20h6'
};
function icon(n) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ic'); s.setAttribute('aria-hidden', 'true');
  const d = document.createElementNS('http://www.w3.org/2000/svg', 'path'); d.setAttribute('d', ICON[n]); s.append(d); return s;
}
const knopf = (text, fn, kl, ic) => h('button', { type: 'button', class: 'btn ' + (kl || ''), onclick: fn }, ic && icon(ic), text);

/* ---------- Dialoge ---------- */
function dialog(titel, inhalt, aktionen, kl) {
  return new Promise(ok => {
    const vorher = document.activeElement;
    let offen = true;
    const zu = w => { if (!offen) return; offen = false; huelle.remove(); document.removeEventListener('keydown', taste); if (!document.querySelector('.huelle,.sig-huelle')) document.documentElement.classList.remove('fest'); if (vorher && vorher.focus) vorher.focus({ preventScroll: true }); ok(w); };
    const taste = e => { if (e.key === 'Escape') zu(null); };
    const box = h('div', { class: 'dlg ' + (kl || ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': titel, tabindex: '-1' }, h('div', { class: 'dlg-kopf' }, h('h2', {}, titel), h('button', { type: 'button', class: 'rund', 'aria-label': 'Schließen', onclick: () => zu(null) }, icon('kreuz'))), inhalt && h('div', { class: 'dlg-inh' }, inhalt),
      h('div', { class: 'dlg-akt' }, aktionen.map(a => h('button', { type: 'button', class: 'btn ' + (a.kl || ''), onclick: () => zu(a.wert) }, a.text))));
    const huelle = h('div', { class: 'huelle', onclick: e => { if (e.target === huelle) zu(null); } }, box);
    document.addEventListener('keydown', taste); document.documentElement.classList.add('fest'); document.body.append(huelle); box.focus({ preventScroll: true });
  });
}
const frage = (titel, text, ja, gefahr) => dialog(titel, h('p', {}, text), [{ text: 'Abbrechen', wert: false }, { text: ja, wert: true, kl: gefahr ? 'gefahr' : 'pri' }]);
const hinweis = (titel, text) => dialog(titel, h('p', {}, text), [{ text: 'OK', wert: true, kl: 'pri' }]);
let toastT;
function toast(t) {
  document.querySelectorAll('.toast').forEach(x => x.remove());
  const e = h('div', { class: 'toast', role: 'status' }, t); document.body.append(e); clearTimeout(toastT); toastT = setTimeout(() => e.remove(), 2600);
}
const fehler = (e, was) => { console.error(e); hinweis('Das hat nicht geklappt', `${was} ${e && e.message ? e.message : ''}`.trim()); };

/* ---------- Speichern ---------- */
let P = null, abschnitt = 'daten', speicherT = null, kette = Promise.resolve();
let stand = '';
function zeigeStand(t) { stand = t; const e = document.getElementById('stand'); if (e) e.textContent = t; }
function speichern(sofort) {
  if (!P) return kette;
  P.geaendert = new Date().toISOString(); zeigeStand('Speichert …'); clearTimeout(speicherT);
  const tu = () => {
    speicherT = null; const p = JSON.parse(JSON.stringify(P));
    kette = kette.then(() => DB.sichere(p)).then(() => zeigeStand('Gespeichert')).catch(e => { zeigeStand('Nicht gespeichert'); fehler(e, 'Die Eingabe konnte nicht gespeichert werden.'); });
    return kette;
  };
  if (sofort) return tu();
  speicherT = setTimeout(tu, 350); return kette;
}
const jetztSichern = () => { if (speicherT) speichern(true); return kette; };
document.addEventListener('visibilitychange', () => { if (document.hidden) jetztSichern(); });
window.addEventListener('pagehide', jetztSichern);

/* ---------- Eingabefelder ---------- */
let feldNr = 0;
function feld(label, obj, key, opt) {
  const o = opt || {}, id = 'f' + (++feldNr);
  const gemein = { id, oninput: e => { obj[key] = e.target.value; speichern(); if (o.nach) o.nach(e.target.value); }, placeholder: o.platz || null, disabled: P && gesperrt(o.dok) };
  let ein;
  if (o.typ === 'lang') { ein = h('textarea', { ...gemein, rows: String(o.zeilen || 3) }); ein.value = obj[key] || ''; }
  else if (o.auswahl) {
    const werte = obj[key] && !o.auswahl.includes(obj[key]) ? [obj[key], ...o.auswahl] : o.auswahl;
    ein = h('select', gemein, o.leer != null && h('option', { value: '' }, o.leer), werte.map(w => h('option', { value: w }, w))); ein.value = obj[key] || '';
  } else {
    ein = h('input', { ...gemein, type: o.typ || 'text', inputmode: o.modus || null, autocomplete: 'off', autocapitalize: o.typ === 'email' ? 'none' : (o.gross || 'sentences'), autocorrect: o.roh ? 'off' : null, spellcheck: o.roh ? 'false' : null }); ein.value = obj[key] || '';
  }
  const mik = o.typ === 'lang' && !gemein.disabled && h('button', { type: 'button', class: 'btn klein-b einsprech', 'aria-label': 'Einsprechen: ' + label, onclick: async () => {
    const text = await einsprechen(label, textartVon(key)); if (!text) return;
    const neu = [(obj[key] || '').trim(), text].filter(Boolean).join('\n'); obj[key] = neu; ein.value = neu; await speichern(true); toast('Text übernommen');
  } }, icon('mikro'), 'Einsprechen');
  return h('div', { class: 'feld ' + (o.kl || '') }, mik ? h('div', { class: 'feld-kopf' }, h('label', { for: id }, label), mik) : h('label', { for: id }, label), ein);
}
const reihe = (...k) => h('div', { class: 'reihe' }, k);
const karte = (...k) => h('section', { class: 'karte' }, k);
/* Beim gemeinsamen Termin sind Angaben nur für ein Schriftstück (dok) getrennt gesperrt. */
const gesperrt = dok => P && (dok === 'wgb' ? !!(P.wgb && P.wgb.unterschrift) : dok && P.art === 'beides' ? dokSigniert(P, dok) : istUnterschrieben(P));
const personDok = x => (x.rolle === 'Mieter (Einzug)' ? 'einzug' : x.rolle === 'Mieter (Auszug)' ? 'auszug' : null);
const DOKNAME = { auszug: 'Abnahmeprotokoll', einzug: 'Übergabeprotokoll', wgb: 'Wohnungsgeberbestätigung' };
const DOKFUER = { auszug: 'Auszug · bisheriger Mieter', einzug: 'Einzug · neuer Mieter', wgb: 'für die Anmeldung · neuer Mieter' };
const UNTERTITEL = { auszug: 'Abnahme beim Auszug', einzug: 'Übergabe beim Einzug', beides: 'Abnahme und Übergabe' };
/* Ansicht eines Schriftstücks für Vorschau, PDF und Versand. */
const sichtVon = (p, dok) => (dok === 'wgb' ? wgbSicht(p) : sicht(p, dok));
const unterzeichner = (p, dok) => p.personen.filter(x => x.name && personGehoert(p, x, dok));
const dokFertig = (p, dok) => { if (dok === 'wgb') return !!(p.wgb && p.wgb.unterschrift); const l = unterzeichner(p, dok); return dokSigniert(p, dok) && l.every(x => p.unterschriften[x.id + ':' + dok]); };

/* ---------- Fotos ---------- */
function fotoLeiste(ids, text, dok) {
  const wrap = h('div', { class: 'fotos' });
  const malen = () => {
    wrap.replaceChildren();
    ids.forEach(id => {
      const im = h('img', { alt: 'Foto ansehen' }); fotoUrl(id).then(u => { if (u) im.src = u; });
      wrap.append(h('button', { type: 'button', class: 'thumb', onclick: () => fotoZeigen(ids, id, malen, dok) }, im));
    });
    if (gesperrt(dok)) return;
    const wahl = (kam, ic, t) => {
      const ein = h('input', { type: 'file', accept: 'image/*', multiple: !kam, class: 'vh', 'aria-label': t, onchange: e => nehmen(e.target) });
      if (kam) ein.setAttribute('capture', 'environment');
      return h('label', { class: 'btn foto' }, icon(ic), t, ein);
    };
    wrap.append(wahl(true, 'kamera', text || 'Foto'), wahl(false, 'bild', 'Mediathek'));
  };
  const nehmen = async ein => {
    const p = P, dateien = [...ein.files]; ein.value = '';
    for (const d of dateien) {
      toast('Foto wird gespeichert …');
      try { const f = await fotoAufnehmen(d); ids.push(f.id); if (P === p) await speichern(true); else await DB.sichere(p); } catch (e) { fehler(e, 'Das Foto wurde nicht gespeichert.'); break; }
    }
    if (dateien.length) toast(dateien.length > 1 ? dateien.length + ' Fotos gespeichert' : 'Foto gespeichert');
    malen();
  };
  malen(); return wrap;
}
async function fotoZeigen(ids, id, danach, dok) {
  const f = await DB.foto(id), url = await fotoUrl(id); if (!f) return;
  const t = h('input', { type: 'text', placeholder: 'Beschriftung (freiwillig)', 'aria-label': 'Beschriftung', disabled: gesperrt(dok) }); t.value = f.text || '';
  const akt = [{ text: 'Fertig', wert: 'ok', kl: 'pri' }]; if (!gesperrt(dok)) akt.unshift({ text: 'Foto löschen', wert: 'weg', kl: 'gefahr' });
  const w = await dialog('Foto', [h('img', { class: 'gross', src: url, alt: '' }), h('p', { class: 'klein' }, 'Aufgenommen in der App: ' + zeitDe(f.zeit)), t], akt, 'breit');
  if (w === 'weg') {
    if (!await frage('Foto löschen?', 'Das Foto wird aus dem Protokoll entfernt. Das lässt sich nicht rückgängig machen.', 'Löschen', true)) return;
    ids.splice(ids.indexOf(id), 1); await speichern(true); await DB.fotoWeg(id); danach();
  } else if (!gesperrt(dok) && t.value !== (f.text || '')) await DB.fotoSichern({ ...f, text: t.value });
}
const fotosWeg = async ids => { for (const id of ids) await DB.fotoWeg(id); };

/* ---------- Hauptseiten mit unterer Leiste: Start, Protokolle, Neu, Mehr ---------- */
const TABS = [['start', 'Start', 'haus'], ['protokolle', 'Protokolle', 'liste'], ['neu', 'Neu', 'plus'], ['mehr', 'Mehr', 'mehr']];
let herkunft = 'start', filter = 'alle';
function seite(k) { const z = k === 'start' ? '#/' : '#/' + k; if (location.hash === z || (z === '#/' && !location.hash)) weg(); else location.hash = z; }
const zeigeListe = () => zeigeHaupt(herkunft);
function tabLeiste(aktiv) {
  return h('nav', { class: 'tabs', 'aria-label': 'Hauptnavigation' }, TABS.map(([k, t, ic]) => h('button', {
    type: 'button', class: 'tab' + (k === aktiv ? ' aktiv' : '') + (k === 'neu' ? ' tab-neu' : ''), 'aria-current': k === aktiv ? 'page' : null,
    onclick: () => (k === 'neu' ? neu() : seite(k))
  }, h('span', { class: 'tab-ic' }, icon(ic)), h('span', {}, t))));
}
const statusVon = p => (istUnterschrieben(p) ? (dokumente(p).every(d => dokFertig(p, d)) ? ['Unterschrieben', 'ok'] : ['Unterschrift fehlt noch', 'warn']) : ['In Arbeit', '']);
const eintragKnopf = p => {
  const st = statusVon(p);
  return h('button', { type: 'button', class: 'eintrag', onclick: () => gehe(p.id, 'verlauf') },
    h('span', { class: 'e-haupt' }, h('b', {}, p.objekt.strasse || 'Ohne Adresse'), h('span', { class: 'leise' }, [ARTEN[p.art], p.personen.filter(x => x.rolle.startsWith('Mieter')).map(x => x.name).filter(Boolean).join(', ')].filter(Boolean).join(' · '))),
    h('span', { class: 'e-neben' }, h('span', {}, datumDe(p.termin.datum)), h('span', { class: 'pille ' + st[1] }, st[0])), icon('weiter'));
};
const dateiOeffnen = (text, kl) => {
  const imp = h('input', { type: 'file', accept: '.json,application/json,text/plain,.txt', class: 'vh', 'aria-label': 'Datei öffnen', onchange: async e => { const d = e.target.files[0]; e.target.value = ''; if (d) await importieren(d); } });
  return h('label', { class: 'btn ' + (kl || '') }, icon('ordner'), text || 'Datei öffnen', imp);
};
const istInstalliert = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const installTipp = () => !istInstalliert() && /iPhone|iPad|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1 && h('div', { class: 'tipp' }, h('b', {}, 'Bitte zuerst installieren. '), 'In Safari auf Teilen tippen, dann „Zum Home-Bildschirm“. Nur so bleiben die Daten sicher gespeichert und die App läuft ohne Netz.');
const markenFuss = () => h('footer', { class: 'start-fuss' }, h('p', { class: 'fuss' }, `${MARKE.produkt} · Version 1.9.0 · ${PRO.stufe()}`), h('p', { class: 'fuss' }, `Ein Angebot von ${MARKE.dachmarke} · ${MARKE.botschaft}`));

async function zeigeHaupt(k) {
  await jetztSichern(); P = null; herkunft = k;
  let alle; try { alle = await DB.liste(); } catch (e) { $app.replaceChildren(h('main', { class: 'start' }, h('h1', {}, MARKE.produkt), h('p', {}, 'Der Speicher des Geräts ist nicht erreichbar. Bitte den privaten Modus ausschalten und die App neu öffnen.'))); return; }
  alle = alle.map(pruefeProtokoll).sort((a, b) => b.geaendert.localeCompare(a.geaendert));
  const inhalt = k === 'protokolle' ? seiteProtokolle(alle) : k === 'mehr' ? seiteMehr() : seiteStart(alle);
  $app.replaceChildren(h('main', { class: 'start haupt' }, inhalt), tabLeiste(k));
  scrollTo(0, 0);
}
function seiteStart(alle) {
  const offen = alle.filter(p => statusVon(p)[0] !== 'Unterschrieben'), fertigN = alle.length - offen.length;
  return [
    h('header', { class: 'start-kopf' }, markenZeichen('navigation'), h('h1', {}, MARKE.produkt), h('p', { class: 'slogan' }, MARKE.slogan), h('p', { class: 'klein' }, 'Alle Angaben und Fotos bleiben auf diesem Gerät.')),
    installTipp(),
    h('div', { class: 'start-akt' }, knopf('Neues Protokoll', neu, 'pri gross', 'plus')),
    alle.length > 0 && h('div', { class: 'kacheln' },
      h('button', { type: 'button', class: 'kachel', onclick: () => { filter = 'arbeit'; seite('protokolle'); } }, h('b', {}, String(offen.length)), h('span', {}, 'in Arbeit')),
      h('button', { type: 'button', class: 'kachel', onclick: () => { filter = 'fertig'; seite('protokolle'); } }, h('b', {}, String(fertigN)), h('span', {}, 'unterschrieben'))),
    h('section', { class: 'stapel-v' }, h('h2', {}, offen.length ? 'Weitermachen' : 'Zuletzt bearbeitet'),
      alle.length ? h('ul', { class: 'liste' }, (offen.length ? offen : alle).slice(0, 3).map(p => h('li', {}, eintragKnopf(p))))
        : h('p', { class: 'leer' }, 'Noch kein Protokoll angelegt. Tippe auf „Neues Protokoll“.'),
      alle.length > 3 && knopf('Alle Protokolle', () => { filter = 'alle'; seite('protokolle'); }, '', 'liste')),
    markenFuss()
  ];
}
function seiteProtokolle(alle) {
  const F = [['alle', 'Alle'], ['arbeit', 'In Arbeit'], ['fertig', 'Unterschrieben']];
  const passt = p => filter === 'alle' || (filter === 'fertig') === (statusVon(p)[0] === 'Unterschrieben');
  const liste = alle.filter(passt);
  return [
    h('header', { class: 'start-kopf' }, h('h1', {}, 'Protokolle')),
    alle.length > 0 && h('div', { class: 'wahl filter', role: 'group', 'aria-label': 'Anzeigen' }, F.map(([w, t]) => h('button', { type: 'button', class: filter === w ? 'an' : '', 'aria-pressed': String(filter === w), onclick: () => { filter = w; zeigeHaupt('protokolle'); } }, t))),
    liste.length ? h('ul', { class: 'liste' }, liste.map(p => wischbar(p, eintragKnopf(p))))
      : h('p', { class: 'leer' }, alle.length ? 'Hier ist gerade nichts.' : 'Noch kein Protokoll angelegt.'),
    liste.length > 0 && h('p', { class: 'klein' }, 'Zum Löschen einen Eintrag von rechts nach links wischen.'),
    h('div', { class: 'start-akt' }, knopf('Neues Protokoll', neu, 'pri', 'plus'), dateiOeffnen())
  ];
}
function seiteMehr() {
  const platz = h('p', { class: 'klein' });
  if (navigator.storage && navigator.storage.estimate) navigator.storage.estimate().then(e => { if (e.usage != null) platz.textContent = `Belegt auf diesem Gerät: ${(e.usage / 1048576).toFixed(1).replace('.', ',')} MB.`; }).catch(() => {});
  return [
    h('header', { class: 'start-kopf' }, h('h1', {}, 'Mehr')),
    installTipp(),
    karte(h('h2', {}, 'Daten und Sicherung'),
      h('p', {}, 'Alle Angaben, Fotos und Unterschriften bleiben auf diesem Gerät. Es gibt kein Konto und keine Cloud.'), platz,
      h('p', { class: 'klein' }, 'Eine Sicherungsdatei erstellst du im Protokoll unter „PDF und E-Mail“. Mit „Datei öffnen“ holst du sie z. B. auf dem iPad wieder herein.'),
      h('div', { class: 'knopfzeile' }, dateiOeffnen('Sicherungsdatei öffnen'))),
    karte(h('h2', {}, 'Einsprechen und Texte'), h('p', { class: 'klein' }, 'Bei Mängeln, Bemerkungen und Vereinbarungen kannst du Text einsprechen. „Ordentlichen Text machen“ ordnet ihn.'), h('details', { class: 'ki' }, h('summary', {}, 'KI einrichten'), kiFelder())),
    karte(h('h2', {}, 'Basis und Pro'), h('p', {}, `Du nutzt die ${PRO.stufe()}.`), h('p', { class: 'klein' }, 'Eine Pro-Freischaltung per einmaligem Kauf ist geplant. Bis dahin sind alle Funktionen frei nutzbar.')),
    karte(h('div', { class: 'ueber' }, markenZeichen('navigation'), h('div', { class: 'stapel-v' }, h('h2', {}, MARKE.produkt), h('p', { class: 'klein' }, `Version 1.9.0 · Ein Angebot von ${MARKE.dachmarke}`), h('p', { class: 'klein' }, MARKE.domain))),
      h('p', { class: 'slogan' }, MARKE.slogan2))
  ];
}
/* Von rechts nach links wischen legt „Löschen“ frei. Gelöscht wird erst nach einer Rückfrage. */
function wischbar(p, eintrag) {
  const W = 104, weg = h('button', { type: 'button', class: 'wisch-weg', tabindex: '-1', 'aria-label': `Löschen: ${p.objekt.strasse || 'Ohne Adresse'}`, onclick: () => loeschen() }, icon('weg'), 'Löschen');
  const li = h('li', { class: 'wisch' }, weg, eintrag);
  let x0 = 0, y0 = 0, basis = 0, lage = 0, art = '', id = null, gewischt = false;
  const setze = (v, weich) => { lage = v; eintrag.style.transition = weich ? 'transform .18s ease-out' : 'none'; eintrag.style.transform = v ? `translateX(${v}px)` : ''; li.classList.toggle('auf', v < 0); };
  li.zu = () => { if (lage) setze(0, true); };
  eintrag.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button !== 0) return; x0 = e.clientX; y0 = e.clientY; basis = lage; art = ''; id = e.pointerId; gewischt = false; document.querySelectorAll('.wisch').forEach(o => { if (o !== li && o.zu) o.zu(); }); });
  eintrag.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    if (!art) { if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; art = Math.abs(dx) > Math.abs(dy) ? 'quer' : 'hoch'; if (art === 'quer') { gewischt = true; try { eintrag.setPointerCapture(id); } catch (x) { /* ohne Belang */ } } }
    if (art === 'quer') setze(Math.max(-W - 40, Math.min(0, basis + dx)));
  });
  const ende = e => { if (e.pointerId !== id) return; id = null; if (art === 'quer') setze(lage < -W * 0.4 ? -W : 0, true); };
  eintrag.addEventListener('pointerup', ende); eintrag.addEventListener('pointercancel', ende);
  /* Nach dem Wischen nicht versehentlich öffnen; ein Tipp auf den offenen Eintrag schließt ihn nur. */
  li.addEventListener('click', e => { if (!eintrag.contains(e.target)) return; if (gewischt || lage) { e.stopPropagation(); e.preventDefault(); if (!gewischt) li.zu(); gewischt = false; } }, true);
  eintrag.addEventListener('dragstart', e => e.preventDefault());
  const loeschen = async () => {
    const name = p.objekt.strasse || 'Ohne Adresse';
    if (!await frage(`„${name}“ löschen?`, `${istUnterschrieben(p) ? 'Achtung: Dieses Protokoll ist schon unterschrieben. ' : ''}Alle Angaben, Fotos und Unterschriften werden von diesem Gerät gelöscht. Das lässt sich nicht rückgängig machen.`, 'Endgültig löschen', true)) { li.zu(); return; }
    try { const f = await DB.hole(p.id); await DB.weg(p.id); if (f) await fotosWeg(alleFotoIds(pruefeProtokoll(f))); toast('Gelöscht'); } catch (e) { fehler(e, 'Das Protokoll konnte nicht gelöscht werden.'); }
    zeigeListe();
  };
  return li;
}
async function neu() {
  const art = await dialog('Was soll protokolliert werden?', null, [{ text: 'Auszug: Wohnung zurücknehmen', wert: 'auszug', kl: 'pri' }, { text: 'Einzug: Wohnung übergeben', wert: 'einzug', kl: 'pri' }, { text: 'Beides in einem Termin', wert: 'beides', kl: 'pri' }, { text: 'Abbrechen', wert: null }], 'stapel');
  if (!art) return;
  const p = neuesProtokoll(art);
  try { await DB.sichere(p); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); gehe(p.id, 'verlauf'); } catch (e) { fehler(e, 'Das Protokoll konnte nicht angelegt werden.'); }
}
async function importieren(datei) {
  try {
    const { p, fotos } = await einlesen(datei); const alt = await DB.hole(p.id);
    if (alt) {
      const w = await dialog('Protokoll ist schon vorhanden', h('p', {}, `Auf diesem Gerät zuletzt geändert: ${zeitDe(alt.geaendert)}. In der Datei: ${zeitDe(p.geaendert)}.`), [{ text: 'Durch die Datei ersetzen', wert: 'neu', kl: 'gefahr' }, { text: 'Als Kopie anlegen', wert: 'kopie', kl: 'pri' }, { text: 'Abbrechen', wert: null }], 'stapel');
      if (!w) return;
      if (w === 'kopie') p.id = uid();
      else { for (const f of fotos) await DB.fotoSichern(f); await DB.sichere(p); await fotosWeg(alleFotoIds(alt)); toast('Ersetzt'); return zeigeListe(); }
    }
    for (const f of fotos) await DB.fotoSichern(f);
    await DB.sichere(p); toast('Protokoll geöffnet'); zeigeListe();
  } catch (e) { fehler(e, 'Die Datei konnte nicht geöffnet werden.'); }
}

/* ---------- Protokoll ---------- */
const ABSCHNITTE = [['verlauf', 'Verlauf'], ['daten', 'Wohnung und Termin'], ['personen', 'Beteiligte'], ['zaehler', 'Zählerstände'], ['raeume', 'Räume und Mängel'], ['schluessel', 'Schlüssel'], ['sonstiges', 'Feststellungen'], ['uebergabe', 'Übergabe an Nachmieter'], ['unterschrift', 'Unterschriften'], ['versand', 'PDF und E-Mail'], ['wgb', 'Wohnungsgeberbestätigung']];
const abschnitte = () => ABSCHNITTE.filter(a => (a[0] !== 'uebergabe' || P.art === 'beides') && (a[0] !== 'wgb' || hatWgb(P)));
function fertig(k) {
  const p = P;
  switch (k) {
    case 'verlauf': return p.verlauf.length > 0 && p.verlauf.every(schrittFertig);
    case 'uebergabe': return !!(p.mieteNeu.beginn && p.personen.some(x => x.rolle === 'Mieter (Einzug)' && x.name));
    case 'daten': return !!(p.objekt.strasse && p.objekt.ort && p.termin.datum);
    case 'personen': return p.personen.length > 1 && p.personen.every(x => x.name);
    case 'zaehler': return p.zaehler.length > 0 && p.zaehler.every(z => z.stand);
    case 'raeume': return p.raeume.length > 0 && p.raeume.every(r => r.punkte.every(x => x.status));
    case 'schluessel': return p.schluessel.length > 0 && p.schluessel.every(s => s.anzahl && (p.art !== 'beides' || s.anzahlNeu));
    case 'sonstiges': return p.feststellungen.every(f => f.wert);
    case 'unterschrift': return dokumente(p).every(d => dokFertig(p, d));
    case 'versand': return dokumente(p).every(d => p.pdfZeiten[d]);
    case 'wgb': return !!(p.wgb && p.wgb.unterschrift && p.pdfZeiten.wgb);
  }
}
function schrittFertig(s) {
  if (s.erledigt) return true;
  if (s.auto.startsWith('sig:')) return dokFertig(P, s.auto.slice(4));
  if (s.auto === 'schluesselAlt') return P.schluessel.length > 0 && P.schluessel.every(x => x.anzahl);
  if (s.auto === 'schluesselNeu') return P.schluessel.length > 0 && P.schluessel.every(x => (P.art === 'beides' ? x.anzahlNeu : x.anzahl));
  return !!s.auto && s.auto !== 'verlauf' && !!fertig(s.auto);
}
async function zeigeProtokoll(id, k) {
  if (!P || P.id !== id) { await jetztSichern(); P = await DB.hole(id); if (!P) return gehe(); P = pruefeProtokoll(P); stand = 'Gespeichert'; }
  abschnitt = abschnitte().some(a => a[0] === k) ? k : 'verlauf'; pdfs = {}; pdfDoks = {};
  malen(); scrollTo(0, 0);
}
function malen() {
  const ab = abschnitte(), i = ab.findIndex(a => a[0] === abschnitt), n = ab[i + 1];
  const nav = h('nav', { class: 'nav', 'aria-label': 'Abschnitte' }, h('div', { class: 'nav-marke' }, markenZeichen('symbol')), ab.map(([k, t]) => h('button', { type: 'button', class: k === abschnitt ? 'aktiv' : '', 'aria-current': k === abschnitt ? 'step' : null, onclick: () => gehe(P.id, k) }, h('span', { class: 'punkt' + (fertig(k) ? ' ok' : '') }, fertig(k) && icon('haken')), t)));
  const inhalt = ANSICHT[abschnitt]();
  $app.replaceChildren(
    h('header', { class: 'kopf' }, h('button', { type: 'button', class: 'rund', 'aria-label': 'Zurück', onclick: () => gehe() }, icon('zurueck')),
      h('div', { class: 'kopf-t' }, h('b', {}, P.objekt.strasse || ARTEN[P.art]), h('span', {}, UNTERTITEL[P.art])), h('span', { id: 'stand', class: 'stand' }, stand)),
    h('div', { class: 'rahmen' }, nav, h('main', { class: 'inhalt' }, h('h1', {}, ab[i][1]),
      !['verlauf', 'uebergabe', 'unterschrift', 'versand', 'wgb'].includes(abschnitt) && gesperrt() && h('div', { class: 'tipp' }, icon('schloss'), h('span', {}, 'Das Protokoll ist unterschrieben und gesperrt. '), knopf('Zum Ändern entsperren', () => entsperren(), 'klein-b')),
      inhalt, n && h('div', { class: 'weiter' }, h('button', { type: 'button', class: 'btn pri gross', onclick: () => gehe(P.id, n[0]) }, 'Weiter: ' + n[1], icon('weiter'))))));
  const a = nav.querySelector('.aktiv'); if (a) nav.scrollLeft = a.offsetLeft - 24;
}
async function entsperren(dok) {
  const nur = dok && P.art === 'beides';
  if (!await frage('Protokoll entsperren?', `${nur ? 'Die Unterschriften auf dem ' + DOKNAME[dok] : 'Alle vorhandenen Unterschriften'} werden gelöscht. Danach muss neu unterschrieben werden.${(nur ? P.versendet[dok] : dokumente(P).some(d => P.versendet[d])) ? ' Achtung: Das Protokoll wurde schon verschickt. Die Empfänger haben dann eine ältere Fassung.' : ''}`, 'Unterschriften löschen', true)) return;
  for (const k of Object.keys(P.unterschriften)) if (!nur || k.endsWith(':' + dok)) delete P.unterschriften[k];
  const wp = pdfs.wgb, wd = pdfDoks.wgb;
  if (nur) { delete P.pdfZeiten[dok]; delete P.versendet[dok]; } else for (const k of ['pdfZeiten', 'versendet']) P[k] = P[k].wgb ? { wgb: P[k].wgb } : {};
  pdfs = wp ? { wgb: wp } : {}; pdfDoks = wd ? { wgb: wd } : {}; await speichern(true); malen();
}
const wegKnopf = (was, fn, dok) => !gesperrt(dok) && h('button', { type: 'button', class: 'rund weg', 'aria-label': was + ' entfernen', onclick: fn }, icon('weg'));
async function entferne(liste, e, was, fotos) {
  if (!await frage(was + ' entfernen?', 'Eingaben und Fotos dazu werden gelöscht.', 'Entfernen', true)) return;
  liste.splice(liste.indexOf(e), 1); await speichern(true); await fotosWeg(fotos || []); malen();
}
const letzter = sel => { const a = document.querySelectorAll(sel), e = a[a.length - 1]; if (e) { e.scrollIntoView({ block: 'center' }); const f = e.querySelector('input:not([type=file]),textarea'); if (f) f.focus(); } };

const ANSICHT = {
  verlauf: () => {
    const gruppen = []; P.verlauf.forEach(s => { if (!gruppen.includes(s.gruppe)) gruppen.push(s.gruppe); });
    const weiter = P.verlauf.find(s => !schrittFertig(s)), n = P.verlauf.filter(schrittFertig).length;
    return [
      h('p', { class: 'leise' }, `${n} von ${P.verlauf.length} Schritten erledigt. Der Verlauf ist nur für dich und steht nicht im PDF.`),
      gruppen.map(g => karte(h('h2', {}, g || 'Weitere Schritte'), h('div', {}, P.verlauf.filter(s => s.gruppe === g).map(s => {
        const ok = schrittFertig(s), auto = ok && !s.erledigt;
        return h('div', { class: 'schritt' + (s === weiter ? ' dran' : '') },
          h('button', { type: 'button', class: 'haken' + (ok ? ' ok' : ''), 'aria-pressed': String(ok), 'aria-label': (ok ? 'Erledigt: ' : 'Abhaken: ') + s.text, disabled: auto, onclick: () => { s.erledigt = s.erledigt ? '' : new Date().toISOString(); speichern(); malenHier(); } }, ok && icon('haken')),
          h('div', { class: 'schritt-t' }, h('span', {}, s.text), ok && h('span', { class: 'klein' }, s.erledigt ? zeitDe(s.erledigt) : 'automatisch erkannt')),
          s.ziel && abschnitte().some(a => a[0] === s.ziel) && h('button', { type: 'button', class: 'rund', 'aria-label': 'Öffnen: ' + s.text, onclick: () => gehe(P.id, s.ziel) }, icon('weiter')),
          !s.auto && h('button', { type: 'button', class: 'rund weg', 'aria-label': 'Schritt entfernen: ' + s.text, onclick: async () => { if (!await frage('Schritt entfernen?', s.text, 'Entfernen', true)) return; P.verlauf.splice(P.verlauf.indexOf(s), 1); speichern(); malenHier(); } }, icon('weg')));
      })))),
      knopf('Eigenen Schritt hinzufügen', async () => {
        const t = h('input', { type: 'text', 'aria-label': 'Schritt' });
        if (await dialog('Neuer Schritt', t, [{ text: 'Abbrechen', wert: false }, { text: 'Hinzufügen', wert: true, kl: 'pri' }]) && t.value.trim()) { P.verlauf.push({ id: uid(), gruppe: 'Eigene Schritte', text: t.value.trim(), ziel: '', auto: '', erledigt: '' }); speichern(); malenHier(); }
      }, '', 'plus'),
      !gesperrt() && h('div', { class: 'knopfzeile' }, knopf('Daten einfügen', einfuegen)),
      P.art === 'auszug' && !gesperrt() && h('div', { class: 'tipp neutral' }, h('span', {}, 'Zieht im selben Termin jemand ein? '), knopf('Übergabe ergänzen', alsBeides, 'klein-b'))
    ];
  },
  uebergabe: () => [
    gesperrt('einzug') && h('div', { class: 'tipp' }, icon('schloss'), h('span', {}, 'Die Übergabe ist unterschrieben und gesperrt. '), knopf('Übergabe entsperren', () => entsperren('einzug'), 'klein-b')),
    h('p', { class: 'leise' }, 'Diese Angaben stehen nur im Übergabeprotokoll. Sie lassen sich auch dann noch ergänzen, wenn die Abnahme schon unterschrieben ist.'),
    karte(h('h2', {}, 'Neues Mietverhältnis'), reihe(feld('Mietbeginn', P.mieteNeu, 'beginn', { typ: 'date', dok: 'einzug' }), feld('Kaution', P.mieteNeu, 'kaution', { dok: 'einzug' }))),
    karte(h('h2', {}, 'Was der neue Mieter zusätzlich feststellt'), feld('Ergänzungen', P, 'ergaenzungen', { typ: 'lang', zeilen: 4, dok: 'einzug' }), fotoLeiste(P.fotosNeu, 'Foto', 'einzug')),
    karte(feld('Vereinbarungen mit dem neuen Mieter', P, 'vereinbarungenNeu', { typ: 'lang', zeilen: 5, dok: 'einzug' })),
    karte(feld('Hinweise am Ende des Übergabeprotokolls', P, 'schlusstextNeu', { typ: 'lang', zeilen: 5, dok: 'einzug' }))
  ],
  daten: () => [
    karte(h('h2', {}, 'Wohnung'), feld('Straße und Hausnummer', P.objekt, 'strasse', { gross: 'words' }),
      reihe(feld('PLZ', P.objekt, 'plz', { modus: 'numeric', kl: 'schmal' }), feld('Ort', P.objekt, 'ort', { gross: 'words' })),
      reihe(feld('Wohnungsnummer', P.objekt, 'wohnung'), feld('Lage', P.objekt, 'lage', { platz: 'z. B. 2. OG links' }))),
    karte(h('h2', {}, 'Termin'), reihe(feld('Datum', P.termin, 'datum', { typ: 'date' }), feld('Beginn', P.termin, 'beginn', { typ: 'time' }), feld('Ende', P.termin, 'ende', { typ: 'time' }))),
    karte(h('h2', {}, P.art === 'beides' ? 'Bisheriges Mietverhältnis' : 'Mietverhältnis'), reihe(feld('Mietbeginn', P.miete, 'beginn', { typ: 'date', dok: dokumente(P)[0] }), P.art !== 'einzug' && feld('Mietende', P.miete, 'ende', { typ: 'date', dok: 'auszug' })),
      feld('Kaution', P.miete, 'kaution', { platz: 'z. B. 900 €, Rückzahlung nach Abrechnung', dok: dokumente(P)[0] }),
      P.art !== 'einzug' && feld('Neue Anschrift des Mieters', P.miete, 'neueAnschrift', { gross: 'words', dok: 'auszug' }))
  ],
  personen: () => [
    P.personen.map(x => {
      const dok = personDok(x), o = { dok };
      return karte(h('div', { class: 'karte-kopf pers' }, h('h2', {}, x.name || x.rolle), wegKnopf('Person', () => entferne(P.personen, x, 'Person'), dok)),
        reihe(feld('Rolle', x, 'rolle', { auswahl: ROLLEN, nach: () => malenHier() }), feld('Name', x, 'name', { gross: 'words', roh: true, ...o })),
        reihe(feld('E-Mail', x, 'email', { typ: 'email', roh: true, ...o }), feld('Telefon', x, 'tel', { typ: 'tel', ...o })), feld('Anschrift', x, 'anschrift', { gross: 'words', ...o }));
    }),
    !gesperrt(P.art === 'beides' ? 'einzug' : null) && knopf('Person hinzufügen', () => { P.personen.push(neuePerson(P.art === 'auszug' ? 'Mieter (Auszug)' : 'Mieter (Einzug)')); speichern(); malen(); letzter('.karte'); }, '', 'plus'),
    !gesperrt() && knopf('Daten einfügen', einfuegen),
    h('p', { class: 'klein' }, P.art === 'beides' ? 'Der bisherige und der neue Mieter sehen im PDF nur ihre eigenen Angaben, nicht die des anderen.' : 'Alle Angaben hier stehen im PDF, das jeder Empfänger bekommt.')
  ],
  zaehler: () => [
    P.zaehler.map(z => karte(h('div', { class: 'karte-kopf' }, h('h2', {}, z.art), wegKnopf('Zähler', () => entferne(P.zaehler, z, 'Zähler', z.fotos))),
      reihe(feld('Stand', z, 'stand', { modus: 'decimal', kl: 'stark' }), feld('Einheit', z, 'einheit', { kl: 'schmal', roh: true, gross: 'none' })),
      reihe(feld('Zählernummer', z, 'nummer', { roh: true, gross: 'characters' }), feld('Wo', z, 'ort', { platz: 'z. B. Keller, Bad' })),
      feld('Bemerkung', z, 'bemerkung'), fotoLeiste(z.fotos, 'Zähler fotografieren'))),
    !gesperrt() && h('div', { class: 'knopfzeile' }, Object.keys(ZAEHLER).map(a => knopf(a, () => { P.zaehler.push(neuerZaehler(a)); speichern(); malen(); letzter('.karte'); }, '', 'plus')))
  ],
  raeume: () => {
    const raum = h('select', { 'aria-label': 'Art des Raums' }, Object.keys(RAUMTYPEN).map(t => h('option', { value: t }, t)));
    return [P.raeume.map(raumKarte), !gesperrt() && h('div', { class: 'knopfzeile' }, raum, knopf('Raum hinzufügen', () => { P.raeume.push(neuerRaum(raum.value, raum.value)); speichern(); malen(); letzter('.karte'); }, '', 'plus'))];
  },
  schluessel: () => [
    karte(P.schluessel.map(s => h('div', { class: 'schl' }, feld('Schlüssel', s, 'art'), feld(P.art === 'beides' ? 'Zurück' : 'Anzahl', s, 'anzahl', { modus: 'numeric', kl: 'mini', dok: dokumente(P)[0] }), P.art === 'beides' && feld('Übergeben', s, 'anzahlNeu', { modus: 'numeric', kl: 'mini', dok: 'einzug' }), feld('Nummer', s, 'nummer', { roh: true, gross: 'characters' }), feld('Bemerkung', s, 'bemerkung'), wegKnopf('Schlüssel', () => { P.schluessel.splice(P.schluessel.indexOf(s), 1); speichern(); malen(); }))),
      !gesperrt() && knopf('Schlüssel hinzufügen', () => { P.schluessel.push(neuerSchluessel('')); speichern(); malen(); letzter('.schl'); }, '', 'plus')),
    karte(h('h2', {}, 'Fotos der Schlüssel'), fotoLeiste(P.schluesselFotos, 'Foto'))
  ],
  sonstiges: () => {
    const gruppen = P.art === 'beides' ? [['auszug', 'Für die Abnahme'], ['einzug', 'Für die Übergabe'], ['beide', 'Für beide']] : [[P.art, '']];
    return [
      gruppen.map(([g, t]) => { const l = P.feststellungen.filter(f => P.art !== 'beides' || f.fuer === g), dok = g === 'beide' ? null : g;
        return karte(t && h('h2', {}, t), l.map(f => h('div', { class: 'fest' }, h('span', {}, f.text), wahl([['ja', 'Ja'], ['nein', 'Nein']], f, 'wert', f.text, dok), wegKnopf('Punkt', () => { P.feststellungen.splice(P.feststellungen.indexOf(f), 1); speichern(); malenHier(); }, dok))),
          !gesperrt(dok) && knopf('Punkt hinzufügen', async () => {
            const e = h('input', { type: 'text', 'aria-label': 'Text' });
            if (await dialog('Neuer Punkt', e, [{ text: 'Abbrechen', wert: false }, { text: 'Hinzufügen', wert: true, kl: 'pri' }]) && e.value.trim()) { P.feststellungen.push({ id: uid(), text: e.value.trim(), wert: '', fuer: g }); speichern(); malenHier(); }
          }, '', 'plus')); }),
      karte(feld(P.art === 'beides' ? 'Vereinbarungen mit dem bisherigen Mieter' : 'Vereinbarungen und Bemerkungen', P, 'vereinbarungen', { typ: 'lang', zeilen: 6, dok: dokumente(P)[0] })),
      karte(feld(P.art === 'beides' ? 'Hinweise am Ende des Abnahmeprotokolls' : 'Hinweise am Ende des Protokolls', P, 'schlusstext', { typ: 'lang', zeilen: 6, dok: dokumente(P)[0] }))
    ];
  },
  unterschrift: () => [
    offenes(),
    dokumente(P).map(dok => {
      const leute = P.personen.filter(x => personGehoert(P, x, dok) && (x.name || P.unterschriften[x.id + ':' + dok]));
      const raus = P.versendet[dok];
      return h('div', { class: 'dokblock' + (P.art === 'beides' ? ' ' + dok : '') },
        P.art === 'beides' && h('div', { class: 'doktitel-z' }, h('h2', { class: 'doktitel' }, DOKNAME[dok]), h('span', { class: 'leise' }, DOKFUER[dok])),
        h('div', { class: 'knopfzeile' }, knopf(P.art === 'beides' ? DOKNAME[dok] + ' gemeinsam durchlesen' : 'Protokoll gemeinsam durchlesen', () => vorschau(dok), 'gross')),
        leute.map(x => {
          const u = P.unterschriften[x.id + ':' + dok]; let bild = null;
          if (u && !u.verweigert) { const c = h('canvas', { class: 'sig-klein', width: 900, height: Math.round(900 * u.verh) }); zeichneStriche(c.getContext('2d'), u.striche, c.width, c.height); bild = c; }
          return karte(h('div', { class: 'karte-kopf' }, h('div', {}, h('h2', {}, x.name), h('span', { class: 'leise' }, x.rolle + (P.art === 'beides' ? ' · für das ' + DOKNAME[dok] : ''))), u && h('span', { class: 'pille ' + (u.verweigert ? 'warn' : 'ok') }, u.verweigert ? 'Verweigert' : 'Unterschrieben')),
            bild, u && h('p', { class: 'klein' }, [u.ort, zeitDe(u.zeit)].filter(Boolean).join(', ') + (u.grund ? ' · ' + u.grund : '')),
            u && !raus && h('div', { class: 'knopfzeile' }, knopf('Neu unterschreiben', () => unterschreiben(x, dok, true), '', 'stift'), knopf('Unterschrift löschen', () => unterschriftWeg(x, dok), 'gefahr')),
            !u && h('div', { class: 'knopfzeile' }, knopf('Unterschreiben', () => unterschreiben(x, dok), 'pri', 'stift'), knopf('Unterschrift verweigert', () => verweigert(x, dok))));
        }),
        !leute.length && h('p', { class: 'leer' }, 'Bitte zuerst unter „Beteiligte“ die Namen eintragen.'),
        raus && h('div', { class: 'tipp neutral' }, icon('schloss'), h('span', {}, `Schon verschickt am ${zeitDe(raus)}. Die Unterschriften lassen sich hier nicht mehr einzeln ändern.`)),
        dokSigniert(P, dok) && h('div', { class: 'tipp' }, icon('schloss'), h('span', {}, P.art === 'beides' ? `Das ${DOKNAME[dok]} ist gesperrt. ` : 'Das Protokoll ist gesperrt, damit nach der Unterschrift nichts mehr geändert wird. '), knopf('Zum Ändern entsperren', () => entsperren(dok), 'klein-b'))
      );
    }),
    !gesperrt() && h('p', { class: 'klein' }, P.art === 'beides' ? 'Mit der ersten Unterschrift werden Räume, Zähler und Mängel gesperrt. Angaben, die nur zur Übergabe gehören, bleiben offen, bis sie selbst unterschrieben ist.' : 'Mit der ersten Unterschrift wird das Protokoll gesperrt.'),
    h('p', { class: 'klein' }, 'Eine falsche Unterschrift lässt sich löschen oder neu setzen, solange das Protokoll noch nicht per E-Mail verschickt ist.')
  ],
  wgb: () => {
    const w = P.wgb, zu = gesperrt('wgb'), o = { dok: 'wgb' };
    if (!zu && wgbVorbelegen(P)) speichern();
    const x = { id: 'wgb', name: w.ausstellerName || w.geberName || 'Wohnungsgeber', rolle: w.aussteller }, u = w.unterschrift, raus = P.versendet.wgb;
    let bild = null;
    if (u) { const c = h('canvas', { class: 'sig-klein', width: 900, height: Math.round(900 * u.verh) }); zeichneStriche(c.getContext('2d'), u.striche, c.width, c.height); bild = c; }
    const eigen = wahl([['ja', 'Ja'], ['nein', 'Nein']], w, 'eigentuemer', 'Wohnungsgeber ist Eigentümer', 'wgb');
    eigen.addEventListener('gewaehlt', () => malenHier());
    return [
      h('p', { class: 'leise' }, 'Die Bestätigung braucht der neue Mieter für die Anmeldung beim Bürgeramt (§ 19 Bundesmeldegesetz). Sie enthält keine Angaben zum bisherigen Mieter.'),
      zu && h('div', { class: 'tipp' }, icon('schloss'), h('span', {}, 'Die Bestätigung ist unterschrieben und gesperrt. Zum Ändern unten die Unterschrift löschen.')),
      karte(h('h2', {}, 'Wohnungsgeber'), h('p', { class: 'klein' }, 'Wohnungsgeber ist, wer die Wohnung vermietet.'),
        feld('Name', w, 'geberName', { gross: 'words', roh: true, ...o }), feld('Anschrift', w, 'geberAnschrift', { gross: 'words', platz: 'Straße, PLZ Ort', ...o }),
        h('div', { class: 'fest' }, h('span', {}, 'Ist der Wohnungsgeber auch Eigentümer der Wohnung?'), eigen),
        w.eigentuemer === 'nein' && [feld('Name des Eigentümers', w, 'eigentuemerName', { gross: 'words', roh: true, ...o }), feld('Anschrift des Eigentümers', w, 'eigentuemerAnschrift', { gross: 'words', ...o })]),
      karte(h('h2', {}, 'Einzug'), feld('Einzugsdatum', w, 'einzug', { typ: 'date', ...o }),
        h('div', { class: 'feld' }, h('span', { class: 'klein' }, 'Anschrift der Wohnung'), h('b', {}, [adresse(P), [P.objekt.wohnung, P.objekt.lage].filter(Boolean).join(', ')].filter(Boolean).join(' · ') || 'Bitte unter „Wohnung und Termin“ eintragen.')),
        feld('Wer zieht ein? (eine Person pro Zeile, auch Kinder)', w, 'personen', { typ: 'lang', zeilen: 4, platz: 'Familienname, Vorname', ...o })),
      karte(h('h2', {}, 'Wer unterschreibt?'), reihe(feld('Unterschrift als', w, 'aussteller', { auswahl: ['Wohnungsgeber', 'Beauftragte Person (z. B. Verwaltung)'], nach: () => malenHier(), ...o }), feld('Name', w, 'ausstellerName', { gross: 'words', roh: true, ...o })),
        !zu && h('div', { class: 'knopfzeile' }, knopf('Aus dem Protokoll übernehmen', async () => { if (!await frage('Angaben übernehmen?', 'Vermieter, Einzugsdatum und neue Mieter werden aus dem Protokoll neu eingesetzt. Eigene Änderungen an diesen Feldern gehen verloren.', 'Übernehmen')) return; wgbVorbelegen(P, true); await speichern(true); malenHier(); toast('Übernommen'); }))),
      karte(h('div', { class: 'karte-kopf' }, h('div', {}, h('h2', {}, x.name), h('span', { class: 'leise' }, x.rolle)), u && h('span', { class: 'pille ok' }, 'Unterschrieben')),
        bild, u && h('p', { class: 'klein' }, [u.ort, zeitDe(u.zeit)].filter(Boolean).join(', ')),
        h('div', { class: 'knopfzeile' },
          knopf('Bestätigung durchlesen', () => vorschau('wgb')),
          !u && knopf('Unterschreiben', () => { if (!(w.ausstellerName || w.geberName)) return hinweis('Name fehlt', 'Bitte zuerst den Namen des Wohnungsgebers eintragen.'); unterschreiben(x, 'wgb'); }, 'pri', 'stift'),
          u && !raus && knopf('Neu unterschreiben', () => unterschreiben(x, 'wgb', true), '', 'stift'),
          u && !raus && knopf('Unterschrift löschen', () => unterschriftWeg(x, 'wgb'), 'gefahr')),
        raus && h('div', { class: 'tipp neutral' }, icon('schloss'), h('span', {}, `Schon verschickt am ${zeitDe(raus)}.`), knopf('Trotzdem ändern', async () => { if (!await frage('Bestätigung ändern?', 'Die Unterschrift wird gelöscht. Der neue Mieter hat dann eine ältere Fassung.', 'Unterschrift löschen', true)) return; P.wgb.unterschrift = null; delete P.pdfZeiten.wgb; delete P.versendet.wgb; delete pdfs.wgb; delete pdfDoks.wgb; await speichern(true); malenHier(); }, 'klein-b'))),
      dokKarte('wgb')
    ];
  },
  versand: () => [
    dokumente(P).map(dokKarte),
    karte(h('h2', {}, 'Weitergeben und sichern'), h('p', { class: 'klein' }, 'Die Sicherungsdatei enthält alles samt Fotos. Damit wechselt das Protokoll zum Beispiel per AirDrop vom iPhone aufs iPad: dort „Datei öffnen“ tippen.'),
      h('div', { class: 'knopfzeile' }, knopf('Sicherungsdatei erstellen', async e => {
        const b = e.currentTarget; b.disabled = true;
        try { await jetztSichern(); const blob = await exportieren(P); const f = new File([blob], dateiname(P, 'json'), { type: 'application/json' }); b.replaceWith(knopf('Sicherungsdatei teilen', () => teilen(f, 'Sicherung ' + adresse(P)), 'pri', 'teilen')); } catch (x) { b.disabled = false; fehler(x, 'Die Sicherung konnte nicht erstellt werden.'); }
      }), P.art === 'auszug' && knopf('Einzugsprotokoll daraus anlegen', einzugAnlegen))),
    karte(h('h2', {}, 'Löschen'), h('div', { class: 'knopfzeile' }, knopf('Protokoll löschen', async () => {
      if (!await frage('Protokoll endgültig löschen?', 'Alle Angaben, Fotos und Unterschriften werden von diesem Gerät gelöscht. Das lässt sich nicht rückgängig machen.', 'Endgültig löschen', true)) return;
      await jetztSichern(); const p = P; P = null; await DB.weg(p.id); await fotosWeg(alleFotoIds(p)); gehe();
    }, 'gefahr', 'weg')))
  ]
};
let pdfs = {}, pdfDoks = {};
/* Ein Schriftstück: PDF erstellen und nur an die verschicken, die es betrifft. */
function dokKarte(dok) {
  const box = h('div', {}), q = sichtVon(P, dok);
  const adr = q.personen.filter(x => /@/.test(x.email)).map(x => x.email.trim()).filter((e, i, a) => a.indexOf(e) === i);
  const ohne = q.personen.filter(x => x.name && !/@/.test(x.email)).map(x => x.name);
  const los = async () => {
    const kn = box.querySelector('button'); if (kn) kn.disabled = true; const p = P;
    const m = h('p', { class: 'leise', role: 'status' }, 'PDF wird erstellt …'); box.append(m);
    try {
      await jetztSichern(); const v = sichtVon(p, dok);
      const d = await bauPdfDok(v, t => { m.textContent = 'PDF wird erstellt: ' + t; }); if (P !== p || abschnitt !== (dok === 'wgb' ? 'wgb' : 'versand')) return;
      const blob = d.fertig(d.titel); pdfDoks[dok] = d;
      pdfs[dok] = new File([blob], dateiname(v, 'pdf'), { type: 'application/pdf' });
      P.pdfZeiten[dok] = new Date().toISOString(); await speichern(true); zeigePdf();
    } catch (e) { m.remove(); if (kn) kn.disabled = false; fehler(e, 'Das PDF konnte nicht erstellt werden.'); }
  };
  /* Übergabe: die unterschriebene Wohnungsgeberbestätigung kann in dieselbe Mail. Ihr PDF wird vorher gebaut,
     weil das Teilen-Menü direkt nach dem Fingertipp aufgehen muss. */
  const wgbMoeglich = dok === 'einzug' && hatWgb(P), wgbFertig = () => wgbMoeglich && !!P.wgb.unterschrift;
  const mitWgb = () => wgbFertig() && P.wgb.mitProtokoll !== 'nein';
  let wgbBaut = false;
  const wgbVorbereiten = async () => {
    if (!mitWgb() || pdfs.wgb || wgbBaut) return; wgbBaut = true; const p = P;
    try { const v = wgbSicht(p), d = await bauPdfDok(v); if (P !== p) return; pdfDoks.wgb = d; pdfs.wgb = new File([d.fertig(d.titel)], dateiname(v, 'pdf'), { type: 'application/pdf' }); P.pdfZeiten.wgb = new Date().toISOString(); await speichern(true); }
    catch (e) { console.error(e); } finally { wgbBaut = false; }
    if (box.isConnected && pdfs[dok]) zeigePdf();
  };
  const wgbZeile = () => {
    if (!wgbMoeglich) return null;
    if (!wgbFertig()) return h('li', {}, h('div', {}, h('span', {}, 'Die Wohnungsgeberbestätigung ist noch nicht unterschrieben und kann darum nicht mit in die Mail.'), knopf('Zur Bestätigung', () => gehe(P.id, 'wgb'), 'klein-b')));
    const kh = h('input', { type: 'checkbox', checked: mitWgb(), onchange: e => { P.wgb.mitProtokoll = e.target.checked ? '' : 'nein'; speichern(); zeigePdf(); } });
    return h('li', {}, h('label', { class: 'haekchen' }, kh, h('span', {}, 'Wohnungsgeberbestätigung in derselben Mail mitschicken')));
  };
  const senden = () => {
    const mit = mitWgb();
    if (mit && !pdfs.wgb) { wgbVorbereiten(); return h('p', { class: 'leise', role: 'status' }, 'Bestätigung wird angehängt …'); }
    const dateien = mit ? [pdfs[dok], pdfs.wgb] : [pdfs[dok]];
    return knopf('Per E-Mail senden', () => mitAdressen(adr, async () => {
      if (await teilen(dateien, betreff(q, mit), mailtext(q, mit)) === true && P) {
        const z = new Date().toISOString(); let neu = false;
        for (const d of mit ? [dok, 'wgb'] : [dok]) if (!P.versendet[d]) { P.versendet[d] = z; neu = true; }
        if (neu) await speichern(true);
      }
    }), 'pri gross', 'teilen');
  };
  const zeigePdf = () => {
    const f = pdfs[dok], mb = (f.size / 1048576).toFixed(1).replace('.', ',');
    box.replaceChildren(h('div', { class: 'stapel-v' }, h('p', {}, h('b', {}, f.name), h('span', { class: 'leise' }, ` · ${mb} MB`)),
      f.size > 18e6 && h('div', { class: 'tipp' }, 'Das PDF ist groß. Manche Postfächer nehmen nur bis 20 MB an. Apple Mail bietet dann „Mail Drop“ an.'),
      h('ol', { class: 'schritte' },
        h('li', {}, h('div', {}, adr.length ? [h('span', { class: 'adr' }, adr.join(', ')), knopf('Adressen kopieren', async () => { try { await navigator.clipboard.writeText(adr.join(', ')); toast('Adressen kopiert'); } catch (e) { hinweis('Bitte von Hand kopieren', adr.join(', ')); } })] : 'Keine E-Mail-Adresse eingetragen.')),
        wgbZeile(),
        h('li', {}, h('div', {}, h('span', {}, adr.length ? 'Tippe auf „Per E-Mail senden“. Die Adressen werden dabei automatisch kopiert. Mail auswählen, ins Feld „Kopie“ oder „An“ tippen, „Einsetzen“ wählen, senden.' : 'PDF teilen, Mail auswählen, Adresse eintragen, senden.'), senden()))),
      h('div', { class: 'knopfzeile' }, knopf('PDF ansehen', () => pdfAnsehen(dok)), knopf('PDF sichern', () => laden(f)), knopf('Neu erstellen', () => { delete pdfs[dok]; delete pdfDoks[dok]; malenHier(); }))));
  };
  if (pdfs[dok]) zeigePdf(); else box.append(knopf('PDF erstellen', los, 'pri gross'));
  return karte(h('h2', {}, dok === 'wgb' ? 'Bestätigung verschicken' : P.art === 'beides' ? DOKNAME[dok] + (dok === 'auszug' ? ' für den bisherigen Mieter' : ' für den neuen Mieter') : 'Protokoll verschicken'),
    !dokFertig(P, dok) && h('div', { class: 'tipp' }, dok === 'wgb' ? 'Die Unterschrift fehlt noch. Das PDF lässt sich trotzdem als Entwurf erstellen.' : 'Es fehlen noch Unterschriften. Das PDF lässt sich trotzdem als Entwurf erstellen.'),
    ohne.length > 0 && h('div', { class: 'tipp' }, 'Ohne E-Mail-Adresse: ' + ohne.join(', ')),
    box, h('div', { class: 'knopfzeile' }, knopf('Text-Vorschau', () => vorschau(dok))));
}
async function einfuegen() {
  if (gesperrt()) return hinweis('Gesperrt', 'Das Protokoll ist schon unterschrieben.');
  const t = h('textarea', { rows: '8', 'aria-label': 'Daten', placeholder: 'Hier den kopierten Text einfügen', autocapitalize: 'none', spellcheck: 'false' });
  if (!await dialog('Daten einfügen', [h('p', { class: 'klein' }, 'Lange ins Feld tippen und „Einsetzen“ wählen. Die Daten bleiben auf diesem Gerät.'), t], [{ text: 'Abbrechen', wert: false }, { text: 'Übernehmen', wert: true, kl: 'pri' }]) || !t.value.trim()) return;
  const { n, unklar } = datenEinfuegen(P, t.value); await speichern(true); malenHier();
  if (unklar.length) hinweis(`${n} Angaben übernommen`, `Nicht erkannt: ${unklar.slice(0, 4).join(' · ')}`); else toast(`${n} Angaben übernommen`);
}
async function alsBeides() {
  if (!await frage('Übergabe ergänzen?', 'Aus diesem Auszug wird ein gemeinsamer Termin mit Abnahme und Übergabe. Deine Eingaben bleiben erhalten.', 'Ergänzen')) return;
  const alt = P.verlauf; P.art = 'beides';
  P.feststellungen.push(...FESTSTELLUNGEN.einzug.map(t => ({ id: uid(), text: t, wert: '', fuer: 'einzug' })));
  if (!P.personen.some(x => x.rolle === 'Mieter (Einzug)')) P.personen.push(neuePerson('Mieter (Einzug)'));
  if (!P.wgb) P.wgb = neueWgb();
  P.verlauf = neuerVerlauf('beides'); P.verlauf.forEach(s => { const a = alt.find(x => x.text === s.text); if (a) s.erledigt = a.erledigt; });
  P.verlauf.push(...alt.filter(x => x.gruppe === 'Eigene Schritte')); P.pdfZeiten = {}; pdfs = {};
  await speichern(true); malen();
}
const betreff = (q, mitWgb) => `${DOKNAME[q.art]}${mitWgb ? ' und Wohnungsgeberbestätigung' : ''} ${adresse(q)}, ${datumDe(q.termin.datum)}`;
const mailtext = (q, mitWgb) => `Guten Tag,\n\nanbei ${q.art === 'wgb' ? 'die' : 'das'} ${DOKNAME[q.art]} der Wohnung ${adresse(q)} vom ${datumDe(q.termin.datum)}.${mitWgb ? '\n\nAußerdem im Anhang: die Wohnungsgeberbestätigung für die Anmeldung beim Bürgeramt. Bitte innerhalb von zwei Wochen nach dem Einzug anmelden.' : ''}${q.art === 'wgb' ? '\n\nBitte damit innerhalb von zwei Wochen nach dem Einzug beim Bürgeramt anmelden.' : ''}\n\nMit freundlichen Grüßen\n${q.personen.filter(x => x.rolle === 'Vermieter' && x.name).map(x => x.name).join(' und ')}`;

function wahl(werte, obj, key, name, dok) {
  const g = h('div', { class: 'wahl', role: 'group', 'aria-label': name });
  const mal = () => g.replaceChildren(...werte.map(([w, t]) => h('button', { type: 'button', class: 'w-' + w + (obj[key] === w ? ' an' : ''), 'aria-pressed': String(obj[key] === w), disabled: gesperrt(dok), onclick: () => { obj[key] = obj[key] === w ? '' : w; speichern(); mal(); g.dispatchEvent(new CustomEvent('gewaehlt', { detail: obj[key] })); } }, t)));
  mal(); return g;
}
const offen = new Set();
function raumKarte(r) {
  const z = h('span', { class: 'leise' });
  const zaehle = () => { const o = r.punkte.filter(x => !x.status).length; z.textContent = [r.maengel.length ? r.maengel.length + (r.maengel.length === 1 ? ' Mangel' : ' Mängel') : '', o ? o + ' offen' : 'geprüft'].filter(Boolean).join(' · '); };
  zaehle();
  if (!offen.has(r.id)) return h('button', { type: 'button', class: 'eintrag raum', onclick: () => { offen.add(r.id); malenHier(); } }, h('span', { class: 'e-haupt' }, h('b', {}, r.name || 'Raum')), h('span', { class: 'e-neben' }, z), icon('weiter'));
  return karte(h('div', { class: 'karte-kopf' }, h('button', { type: 'button', class: 'titel-kn', 'aria-expanded': 'true', onclick: () => { offen.delete(r.id); malenHier(); } }, h('h2', {}, r.name || 'Raum'), z), wegKnopf('Raum', () => entferne(P.raeume, r, 'Raum', [...r.fotos, ...r.maengel.flatMap(m => m.fotos)]))),
    feld('Bezeichnung', r, 'name'),
    !gesperrt() && r.punkte.some(x => !x.status) && knopf('Alle offenen Punkte ohne Mangel', () => { r.punkte.forEach(x => { if (!x.status) x.status = 'ok'; }); speichern(); malenHier(); }, '', 'haken'),
    h('div', { class: 'punkte' }, r.punkte.map(x => {
      const w = wahl([['ok', 'OK'], ['mangel', 'Mangel'], ['entfaellt', 'Entfällt']], x, 'status', x.name);
      w.addEventListener('gewaehlt', e => {
        if (e.detail === 'mangel' && !r.maengel.some(m => m.punkt === x.name)) { r.maengel.push({ id: uid(), punkt: x.name, text: '', wer: '', frist: '', kosten: '', fotos: [] }); speichern(); malenHier(); const m = document.getElementById('m' + r.maengel[r.maengel.length - 1].id); if (m) { m.scrollIntoView({ block: 'center' }); m.querySelector('textarea').focus(); } }
        else zaehle();
      });
      return h('div', { class: 'fest' }, h('span', {}, x.name), w);
    })),
    r.maengel.map(m => h('div', { class: 'mangel', id: 'm' + m.id }, h('div', { class: 'karte-kopf' }, h('h3', {}, 'Mangel' + (m.punkt ? ': ' + m.punkt : '')), wegKnopf('Mangel', async () => {
      if (!await frage('Mangel entfernen?', 'Beschreibung und Fotos dazu werden gelöscht.', 'Entfernen', true)) return;
      r.maengel.splice(r.maengel.indexOf(m), 1); const q = r.punkte.find(x => x.name === m.punkt); if (q && q.status === 'mangel' && !r.maengel.some(y => y.punkt === m.punkt)) q.status = '';
      await speichern(true); await fotosWeg(m.fotos); malenHier();
    })),
      feld('Beschreibung', m, 'text', { typ: 'lang', zeilen: 2 }),
      reihe(feld('Beseitigung durch', m, 'wer', { auswahl: ['Mieter', 'Vermieter', 'Nachmieter übernimmt'], leer: 'offen' }), feld('Frist', m, 'frist', { typ: 'date' }), feld('Kosten ca. (€)', m, 'kosten', { modus: 'decimal' })),
      fotoLeiste(m.fotos, 'Mangel fotografieren'))),
    !gesperrt() && knopf('Weiteren Mangel eintragen', () => { r.maengel.push({ id: uid(), punkt: '', text: '', wer: '', frist: '', kosten: '', fotos: [] }); speichern(); malenHier(); }, '', 'plus'),
    feld('Bemerkung zum Raum', r, 'bemerkung', { typ: 'lang', zeilen: 2 }),
    h('h3', {}, 'Fotos vom Raum'), fotoLeiste(r.fotos, 'Raum fotografieren'));
}
function malenHier() { const y = scrollY; malen(); scrollTo(0, y); }
function offenes() {
  const l = abschnitte().filter(([k]) => !['verlauf', 'unterschrift', 'versand', 'wgb'].includes(k) && !fertig(k));
  return !gesperrt() && l.length ? h('div', { class: 'tipp' }, h('span', {}, 'Noch nicht vollständig: '), l.map(([k, t]) => knopf(t, () => gehe(P.id, k), 'klein-b'))) : null;
}

/* ---------- Vorschau ---------- */
async function vorschau(dok) {
  await jetztSichern();
  const bl = await bauDokument(sichtVon(P, dok)), k = h('div', { class: 'blatt' });
  for (const b of bl) {
    if (b.t === 'titel') k.append(h('h1', {}, b.text), h('p', { class: 'leise' }, b.sub));
    else if (b.t === 'h') k.append(h('h2', {}, b.text));
    else if (b.t === 'h2') k.append(h('h3', {}, b.text));
    else if (b.t === 'p') k.append(h('p', { class: 'vt' }, b.text));
    else if (b.t === 'kv') k.append(h('dl', {}, b.rows.map(([a, w]) => [h('dt', {}, a), h('dd', {}, w)])));
    else if (b.t === 'table') k.append(h('div', { class: 'tab' }, h('table', {}, h('thead', {}, h('tr', {}, b.cols.map(c => h('th', {}, c[0])))), h('tbody', {}, b.rows.map(r => h('tr', {}, r.map((z, i) => h('td', { class: 'vt' + (z ? '' : ' leerzelle'), 'data-l': b.cols[i][0] }, h('span', {}, z)))))))));
    else if (b.t === 'sign') k.append(h('div', { class: 'vsig' }, b.items.map(it => {
      const c = h('canvas', { width: 600, height: it.u && !it.u.verweigert ? Math.round(600 * it.u.verh) : 120 }); if (it.u && !it.u.verweigert) zeichneStriche(c.getContext('2d'), it.u.striche, c.width, c.height);
      return h('div', {}, c, h('b', {}, it.name), h('span', { class: 'leise' }, it.rolle), h('span', { class: 'leise' }, it.u ? (it.u.verweigert ? 'Unterschrift verweigert. ' + it.u.grund : zeitDe(it.u.zeit)) : 'noch nicht unterschrieben'));
    })));
    else if (b.t === 'fotos') k.append(h('div', { class: 'vfotos' }, b.items.map(it => { const im = h('img', { alt: '', loading: 'lazy' }); fotoUrl(it.id).then(u => { im.src = u; }); return h('figure', {}, im, h('figcaption', {}, `Foto ${it.nr}: ${it.wo}` + (it.text ? ' · ' + it.text : ''))); })));
  }
  const w = await dialog(DOKNAME[dok], k, [{ text: 'PDF-Seiten ansehen', wert: 'pdf' }, { text: 'Schließen', wert: true, kl: 'pri' }], 'voll');
  if (w === 'pdf') await pdfAnsehen(dok);
}
/* Zeigt die fertigen PDF-Seiten in der App. Der Betrachter von iOS hätte in einer Home-Bildschirm-App keinen Weg zurück. */
async function pdfAnsehen(dok) {
  const p = P, seiten = h('div', { class: 'seiten' }), urls = [], m = h('p', { class: 'leise', role: 'status' }, 'Seiten werden aufgebaut …');
  let zoom = 1, weg = false;
  const inhalt = h('div', { class: 'pdfsicht' }, m, seiten), zahl = h('span', { class: 'zoomzahl' }, '100 %');
  const setze = z => {
    const alt = zoom, r = inhalt.parentElement; zoom = Math.min(3, Math.max(1, z)); seiten.style.width = zoom * 100 + '%'; zahl.textContent = Math.round(zoom * 100) + ' %';
    if (r) { r.scrollTop = r.scrollTop * zoom / alt; r.scrollLeft = (r.scrollLeft + r.clientWidth / 2) * zoom / alt - r.clientWidth / 2; }
  };
  const leiste = h('div', { class: 'zoom' }, h('button', { type: 'button', class: 'btn', 'aria-label': 'Kleiner', onclick: () => setze(zoom - 0.5) }, '−'), zahl, h('button', { type: 'button', class: 'btn', 'aria-label': 'Größer', onclick: () => setze(zoom + 0.5) }, '+'));
  const fertigD = dialog('PDF ' + DOKNAME[dok], inhalt, [{ text: 'Schließen', wert: true, kl: 'pri' }], 'voll seitig');
  document.querySelector('.dlg.seitig .dlg-akt').prepend(leiste);
  (async () => {
    try {
      const d = pdfDoks[dok] || await bauPdfDok(sichtVon(p, dok), t => { m.textContent = 'Wird aufgebaut: ' + t; });
      for (let i = 0; i < d.seiten.length && !weg; i++) {
        m.textContent = `Seite ${i + 1} von ${d.seiten.length} …`;
        const u = URL.createObjectURL(await d.seiteAlsBild(i, 1400)); urls.push(u);
        seiten.append(h('img', { src: u, alt: `Seite ${i + 1} von ${d.seiten.length}`, class: 'seite' }));
      }
      m.remove();
    } catch (e) { m.textContent = 'Die Seiten konnten nicht aufgebaut werden.'; console.error(e); }
  })();
  await fertigD; weg = true; urls.forEach(u => URL.revokeObjectURL(u));
}

/* ---------- Unterschrift ---------- */
function unterschreiben(x, dok, ersetzen) {
  const striche = []; let akt = null, stiftDa = false, aktivId = null;
  const c = h('canvas', { class: 'sig', 'aria-label': 'Unterschriftsfeld' }), k = c.getContext('2d');
  const ok = h('button', { type: 'button', class: 'btn pri gross', disabled: true }, 'Unterschrift übernehmen');
  const ort = h('input', { type: 'text', 'aria-label': 'Ort' }); ort.value = P.objekt.ort || '';
  const neu = () => { k.clearRect(0, 0, c.width, c.height); zeichneStriche(k, striche, c.width, c.height); };
  const groesse = () => { const r = c.getBoundingClientRect(), f = Math.min(3, devicePixelRatio || 1); if (!r.width) return; if (striche.length && Math.abs(r.height / r.width - verh) > 0.02) { striche.length = 0; akt = null; aktivId = null; ok.disabled = true; toast('Gerät gedreht, bitte neu unterschreiben'); } c.width = Math.round(r.width * f); c.height = Math.round(r.height * f); verh = r.height / r.width; neu(); };
  let verh = 0.4;
  const pkt = e => { const r = c.getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)), e.pointerType === 'pen' && e.pressure ? Math.min(1, e.pressure) : 0.45].map(v => Math.round(v * 1e4) / 1e4); };
  const laenge = () => striche.reduce((s, z) => s + z.reduce((a, q, i) => a + (i ? Math.hypot(q[0] - z[i - 1][0], (q[1] - z[i - 1][1]) * verh) : 0), 0), 0);
  c.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.pointerType === 'pen' && !stiftDa) {
      /* Stift erkannt: Handballen und Finger zählen ab jetzt nicht mehr, auch nicht ein gerade begonnener Fingerstrich. */
      stiftDa = true; if (akt) { striche.pop(); akt = null; aktivId = null; neu(); }
    }
    if ((e.pointerType === 'touch' && stiftDa) || aktivId !== null) return;
    aktivId = e.pointerId; try { c.setPointerCapture(e.pointerId); } catch (x) { /* ohne Belang */ }
    akt = [pkt(e)]; striche.push(akt);
  });
  c.addEventListener('pointermove', e => {
    if (e.pointerId !== aktivId || !akt) return; e.preventDefault();
    const l = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    for (const q of (l.length ? l : [e])) { akt.push(pkt(q)); zeichneStriche(k, [akt.slice(-2)], c.width, c.height); }
  });
  const ende = e => { if (e.pointerId !== aktivId) return; if (akt && akt.length === 1) neu(); akt = null; aktivId = null; ok.disabled = laenge() < 0.12; };
  c.addEventListener('pointerup', ende); c.addEventListener('pointercancel', ende);
  ['touchstart', 'touchmove', 'contextmenu', 'selectstart'].forEach(t => c.addEventListener(t, e => e.preventDefault(), { passive: false }));
  const zu = () => { huelle.remove(); ro.disconnect(); document.documentElement.classList.remove('fest'); };
  ok.addEventListener('click', async () => {
    ok.disabled = true;
    const u = { zeit: new Date().toISOString(), ort: ort.value.trim(), striche, verh, verweigert: false, grund: '' };
    if (dok === 'wgb') P.wgb.unterschrift = u; else P.unterschriften[x.id + ':' + dok] = u;
    delete P.pdfZeiten[dok]; delete pdfs[dok]; delete pdfDoks[dok]; await speichern(true); zu(); malenHier(); toast('Unterschrift gespeichert');
  });
  const huelle = h('div', { class: 'sig-huelle', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Unterschrift ' + x.name },
    h('div', { class: 'sig-kopf' }, h('div', {}, h('h2', {}, x.name), h('span', {}, `${x.rolle} · ${P.objekt.strasse}`)), h('button', { type: 'button', class: 'rund', 'aria-label': 'Schließen', onclick: async () => { if (!striche.length || await frage('Unterschrift verwerfen?', 'Die begonnene Unterschrift wird nicht gespeichert.', 'Verwerfen', true)) zu(); } }, icon('kreuz'))),
    h('p', { class: 'sig-dok' + (P.art === 'beides' || dok === 'wgb' ? ' ' + dok : '') }, h('b', {}, DOKNAME[dok]), P.art === 'beides' || dok === 'wgb' ? ' · ' + DOKFUER[dok] : '', ersetzen ? ' · ersetzt die bisherige Unterschrift' : ''),
    h('p', { class: 'sig-text' }, dok === 'wgb' ? 'Ich bestätige den Einzug der genannten Personen in diese Wohnung. Die Angaben sind richtig.' : `Ich habe das ${DOKNAME[dok]} gelesen. Es gibt den festgestellten Zustand richtig wieder.`),
    h('div', { class: 'sig-feld' }, c, h('div', { class: 'sig-linie' }, 'Hier unterschreiben')),
    h('div', { class: 'sig-fuss' }, h('label', { class: 'sig-ort' }, 'Ort', ort), knopf('Löschen', () => { striche.length = 0; akt = null; neu(); ok.disabled = true; }), ok));
  document.documentElement.classList.add('fest'); document.body.append(huelle);
  const ro = new ResizeObserver(groesse); ro.observe(c); groesse();
}
/* Solange noch nicht verschickt: eine einzelne Unterschrift zurücknehmen, z. B. wenn auf dem falschen Protokoll unterschrieben wurde. */
async function unterschriftWeg(x, dok) {
  if (P.versendet[dok]) return hinweis('Schon verschickt', 'Dieses Protokoll ist schon verschickt. Die Unterschrift lässt sich hier nicht mehr ändern.');
  if (!await frage('Unterschrift löschen?', `Die Unterschrift von ${x.name} auf ${dok === 'wgb' ? 'der' : 'dem'} ${DOKNAME[dok]} wird gelöscht. Danach kann ${dok === 'wgb' ? 'wieder geändert und ' : ''}neu unterschrieben werden.`, 'Löschen', true)) return;
  if (dok === 'wgb') P.wgb.unterschrift = null; else delete P.unterschriften[x.id + ':' + dok];
  delete P.pdfZeiten[dok]; delete pdfs[dok]; delete pdfDoks[dok]; await speichern(true); malenHier(); toast('Unterschrift gelöscht');
}
async function verweigert(x, dok) {
  const t = h('textarea', { rows: '3', 'aria-label': 'Grund', placeholder: 'Grund' });
  if (!await dialog('Unterschrift verweigert', [h('p', {}, `${x.name} unterschreibt nicht. Das wird im Protokoll vermerkt.`), t], [{ text: 'Abbrechen', wert: false }, { text: 'Vermerken', wert: true, kl: 'pri' }])) return;
  P.unterschriften[x.id + ':' + dok] = { zeit: new Date().toISOString(), ort: P.objekt.ort, striche: [], verh: 0.4, verweigert: true, grund: t.value.trim() };
  delete P.pdfZeiten[dok]; delete pdfs[dok]; delete pdfDoks[dok]; await speichern(true); malenHier();
}

/* ---------- Teilen ---------- */
/* Mail-Adressen lassen sich über das Teilen-Menü nicht vorbelegen. Darum werden sie beim Tippen auf „Per E-Mail senden“
   gleich mitkopiert und können in Mail bei „Kopie“ oder „An“ eingesetzt werden. Das Kopieren startet vor dem Teilen,
   noch im selben Fingertipp, sonst lässt das iPhone es nicht zu. */
function mitAdressen(adr, weiter) {
  let kopiert = null;
  if (adr.length && navigator.clipboard && navigator.clipboard.writeText) kopiert = navigator.clipboard.writeText(adr.join(', ')).then(() => true, () => false);
  const fertig = weiter();
  if (!adr.length) return fertig;
  return Promise.all([kopiert, fertig]).then(([ok]) => { if (ok) toast('Adressen kopiert: in Mail bei „Kopie“ einsetzen'); else hinweis('Adressen bitte von Hand eintragen', adr.join(', ')); });
}
const istIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
/* Auf iPhone und iPad immer über das Teilen-Menü („In Dateien sichern“): ein normaler Download öffnet dort eine Ansicht ohne Zurück. */
async function laden(f) {
  if (istIos()) return teilen(f);
  const u = URL.createObjectURL(f), a = h('a', { href: u, download: f.name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
}
async function teilen(f, titel, text) {
  const pruef = d => { try { return !!navigator.share && (!navigator.canShare || navigator.canShare(d)); } catch (e) { return false; } };
  if (Array.isArray(f)) { if (f.length === 1) f = f[0]; else { const d = { files: f, title: titel, text }; if (pruef(d)) { try { await navigator.share(d); return true; } catch (e) { if (e.name === 'AbortError') return; } } toast('Die Bestätigung bitte danach getrennt schicken'); return teilen(f[0], titel, text); } }
  let d = { files: [f] }; if (titel) d.title = titel; if (text) d.text = text;
  if (!pruef(d) && f.type === 'application/json') d = { files: [new File([f], f.name + '.txt', { type: 'text/plain' })] };
  if (!pruef(d)) { if (istIos()) return hinweis('Teilen nicht möglich', 'Bitte die App über das Symbol auf dem Home-Bildschirm öffnen und noch einmal versuchen.'); return laden(f); }
  try { await navigator.share(d); return true; } catch (e) {
    if (e.name === 'AbortError') return;
    if (istIos()) hinweis('Das Teilen-Menü ging nicht auf', 'Bitte noch einmal tippen.'); else laden(f);
  }
}
async function einzugAnlegen() {
  if (!await frage('Einzugsprotokoll anlegen?', 'Wohnung, Zähler, Räume, Mängel und Fotos werden übernommen. Mieterdaten, Anschriften und Unterschriften des bisherigen Mieters nicht.', 'Anlegen')) return;
  try {
    await jetztSichern();
    const a = pruefeProtokoll(JSON.parse(JSON.stringify(P))), n = neuesProtokoll('einzug');
    n.objekt = a.objekt; n.termin = { datum: a.termin.datum, beginn: '', ende: '' }; n.zaehler = a.zaehler; n.raeume = a.raeume; n.schluessel = a.schluessel.map(s => ({ ...s, id: uid(), anzahl: '', bemerkung: '' }));
    n.raeume.forEach(r => r.maengel.forEach(m => { m.kosten = ''; m.wer = werBeiEinzug(m.wer); }));
    n.personen = [...a.personen.filter(x => /Vermieter/.test(x.rolle)).map(x => ({ ...x, id: uid() })), neuePerson('Mieter (Einzug)')];
    await fotosKopieren(n); await DB.sichere(n); gehe(n.id, 'personen'); toast('Einzugsprotokoll angelegt');
  } catch (e) { fehler(e, 'Das Einzugsprotokoll konnte nicht angelegt werden.'); }
}

/* Dialoge rücken über die Bildschirmtastatur, damit ihre Knöpfe erreichbar bleiben. */
if (window.visualViewport) {
  const vv = window.visualViewport, setze = () => { const s = document.documentElement.style, gezoomt = vv.scale > 1.05; s.setProperty('--tast', (gezoomt ? 0 : Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop))) + 'px'); s.setProperty('--oben', (gezoomt ? 0 : Math.max(0, Math.round(vv.offsetTop))) + 'px'); };
  vv.addEventListener('resize', setze); vv.addEventListener('scroll', setze);
}
/* ---------- Wege ---------- */
function gehe(id, k) { if (!id) return seite(herkunft); const z = `#/${id}/${k}`; if (location.hash === z) weg(); else location.hash = z; }
function weg() {
  document.querySelectorAll('.huelle,.sig-huelle').forEach(e => e.remove()); document.documentElement.classList.remove('fest');
  const m = /^#\/([^/]+)\/(\w+)/.exec(location.hash), t = /^#\/(protokolle|mehr)$/.exec(location.hash);
  if (m) zeigeProtokoll(m[1], m[2]); else zeigeHaupt(t ? t[1] : 'start');
}
window.addEventListener('hashchange', weg);
vorbereiten().then(weg);
if ('serviceWorker' in navigator && isSecureContext) {
  const hatte = !!navigator.serviceWorker.controller; let neuGeladen = false;
  navigator.serviceWorker.register('sw.js').then(r => { document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); }); }).catch(e => console.warn(e));
  /* Neue Version: in der Übersicht sofort laden, beim Ausfüllen nicht stören. */
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!hatte || neuGeladen) return; if (!P && !document.querySelector('.huelle')) { neuGeladen = true; location.reload(); } else toast('Neue Version beim nächsten Start'); });
}
