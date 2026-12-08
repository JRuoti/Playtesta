/* ==========================================================================
   PLAYTESTA — calendario eventi (automatico)

   ✏️ È L'UNICO POSTO DOVE SCRIVERE LE DATE.
   Il sito fa tutto da solo, ogni giorno, senza che tu debba toccare altro:
     - la hero della home mostra il PROSSIMO evento
     - la hero della pagina Beyblade X mostra il PROSSIMO torneo
     - "Prossimi eventi" mostra le date future (3 alla volta + "Carica di più")
     - un evento sparisce da solo il giorno dopo la data
   Italiano e inglese vengono scritti in automatico.

   Come aggiungere una data: copia una riga e cambia la data (anno-mese-giorno).
     stato:    'confermato'  oppure  'wip'  (Work in progress)
     beyblade: false  se quella sera NON c'è il torneo di Beyblade X
               (se non lo scrivi, il torneo c'è)
   ========================================================================== */
const PLAYTESTA_EVENTI = [
  { data: '2026-12-10', stato: 'confermato' },
  { data: '2027-02-11', stato: 'confermato' },
  { data: '2027-03-11', stato: 'confermato' },
  { data: '2027-04-08', stato: 'confermato' },
  { data: '2027-05-13', stato: 'confermato' },
  { data: '2027-06-10', stato: 'confermato' },
  { data: '2027-07-08', stato: 'confermato' }
];

const PLAYTESTA_LUOGO = 'NAMA';
const PLAYTESTA_LUOGO_LINK = 'https://nuovoanfiteatromartesana.org/';   // dove porta il nome del luogo
const PLAYTESTA_EVENTI_VISIBILI = 3;   // quanti eventi mostrare prima di "Carica di più"

/* --------------------------------------------------------------------------
   Logica (non serve toccarla)
   -------------------------------------------------------------------------- */
(function () {
  'use strict';

  var en = window.PLAYTESTA_LANG === 'en';
  var MESI = en
    ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    : ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  var T = en
    ? { confermato: 'Confirmed', wip: 'Work in progress', more: 'Load more', soon: 'New dates<br>coming soon', soonShort: 'New dates coming soon', bey: 'Beyblade X Tournament' }
    : { confermato: 'Confermato', wip: 'Work in progress', more: 'Carica di più', soon: 'Nuove date<br>in arrivo', soonShort: 'Nuove date in arrivo', bey: 'Torneo di Beyblade X' };

  function parse(s) {
    var p = s.split('-');
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }
  var PIN = '<svg class="pixel-icon next-place-icon" viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M12 2h8v2h-8ZM8 4h4v2h-4ZM20 4h4v2h-4ZM6 6h2v2h-2ZM24 6h2v2h-2ZM4 8h2v2h-2ZM12 8h8v2h-8ZM26 8h2v2h-2ZM4 10h2v2h-2ZM10 10h2v2h-2ZM20 10h2v2h-2ZM26 10h2v2h-2ZM4 12h2v2h-2ZM10 12h2v2h-2ZM20 12h2v2h-2ZM26 12h2v2h-2ZM4 14h2v2h-2ZM12 14h8v2h-8ZM26 14h2v2h-2ZM6 16h2v2h-2ZM24 16h2v2h-2ZM6 18h2v2h-2ZM24 18h2v2h-2ZM8 20h2v2h-2ZM22 20h2v2h-2ZM10 22h2v2h-2ZM20 22h2v2h-2ZM12 24h2v2h-2ZM18 24h2v2h-2ZM14 26h4v2h-4ZM6 30h20v2h-20Z"/></svg>';
  function luogo() {
    return '<a class="next-place" href="' + PLAYTESTA_LUOGO_LINK + '" target="_blank" rel="noopener">' + PIN + '<span>' + PLAYTESTA_LUOGO + '</span></a>';
  }
  function label(d) {
    return en ? MESI[d.getMonth()] + ' ' + d.getDate() : d.getDate() + ' ' + MESI[d.getMonth()];
  }

  // Solo eventi da oggi in poi (l'evento resta visibile per tutto il suo giorno), in ordine di data
  var oggi = new Date(); oggi.setHours(0, 0, 0, 0);
  var futuri = PLAYTESTA_EVENTI
    .map(function (e) { return { d: parse(e.data), stato: e.stato === 'wip' ? 'wip' : 'confermato', beyblade: e.beyblade !== false }; })
    .filter(function (e) { return e.d >= oggi; })
    .sort(function (a, b) { return a.d - b.d; });

  var prossimo = futuri[0];
  var prossimoBey = futuri.filter(function (e) { return e.beyblade; })[0];

  // Hero home
  var heroHome = document.querySelector('[data-hero-evento]');
  if (heroHome) heroHome.innerHTML = prossimo ? label(prossimo.d) + '<br>' + PLAYTESTA_LUOGO : T.soon;

  // Hero Beyblade X
  var heroBey = document.querySelector('[data-hero-beyblade]');
  if (heroBey) heroBey.innerHTML = prossimoBey ? T.bey + '<br>' + label(prossimoBey.d) : T.bey + '<br>' + T.soonShort;

  // Lista "Prossimi eventi"
  var list = document.querySelector('[data-lista-eventi]');
  if (!list) return;
  list.innerHTML = '';

  if (!futuri.length) {
    var empty = document.createElement('li');
    empty.className = 'next-event';
    empty.setAttribute('data-reveal', '');
    empty.innerHTML = '<span class="next-date">' + T.soonShort + '</span>';
    list.appendChild(empty);
    return;
  }

  futuri.forEach(function (e, i) {
    var li = document.createElement('li');
    li.className = 'next-event';
    if (i < PLAYTESTA_EVENTI_VISIBILI) li.setAttribute('data-reveal', '');
    else li.hidden = true;
    li.innerHTML =
      '<span class="next-date">' + label(e.d) + '</span>' +
      luogo() +
      '<span class="next-status ' + (e.stato === 'wip' ? 'is-wip' : 'is-confirmed') + '">' + T[e.stato] + '</span>';
    list.appendChild(li);
  });

  if (futuri.length <= PLAYTESTA_EVENTI_VISIBILI) return;

  // Bottone "Carica di più": mostra altri eventi a gruppi di 3
  var more = document.createElement('button');
  more.type = 'button';
  more.className = 'btn btn-secondary next-more';
  more.textContent = T.more;
  if (!list.id) list.id = 'lista-eventi';
  more.setAttribute('aria-controls', list.id);
  list.insertAdjacentElement('afterend', more);

  more.addEventListener('click', function () {
    var nascosti = Array.prototype.slice.call(list.querySelectorAll('.next-event[hidden]'), 0, PLAYTESTA_EVENTI_VISIBILI);
    nascosti.forEach(function (li) { li.hidden = false; li.style.visibility = 'visible'; });
    var anim = window.gsap && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (anim) gsap.fromTo(nascosti, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: .6, ease: 'power3.out', stagger: .08 });
    if (window.ScrollTrigger) ScrollTrigger.refresh();
    if (nascosti[0]) { nascosti[0].setAttribute('tabindex', '-1'); nascosti[0].focus({ preventScroll: true }); }
    if (!list.querySelector('.next-event[hidden]')) more.remove();
  });
})();
