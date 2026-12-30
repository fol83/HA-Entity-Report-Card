/*
 * HA Entity Report Card: zeigt Berichte der App „HA Entity Report“ auf dem Dashboard.
 * https://github.com/fol83/HA-Entity-Report-Card
 * Lizenz: GNU AGPL-3.0
 */
const VERSION = '1.1.0';
const NAME = 'ha-entity-report-card', HAUS = 'ha-entity-report-home-card', ZUHAUSE = 'std-zuhause', ABSENDER = 'ha-entity-report';
// Installiert über das GitHub-Projekt oder als lokale App
const APPS = ['822c351a_ha_entity_report', 'local_ha_entity_report'];
const ZEIT = { today: 'heute', yesterday: 'gestern', last_7_days: '7tage', last_30_days: '30tage', last_365_days: '365tage', this_month: 'monat', last_month: 'vormonat', this_year: 'jahr', last_year: 'vorjahr' };

const TEXTE = {
  de: {
    beschreibung: 'Zeigt einen Bericht aus der App „HA Entity Report“.', haus: 'Mein Zuhause', h_haus: 'Dein gezeichnetes Haus mit Kosten, Verbrauch und Balkendiagrammen aus der App „HA Entity Report“.', keinHaus: 'Beantworte in der App „HA Entity Report“ (ab Version 1.23) die Fragen unter „Mein Zuhause“, dann erscheint hier dein Haus.', gesperrt: '„Mein Zuhause“ ist für dich nicht freigegeben. Ein Administrator kann das in der App unter „Berichte, Entity Report Card“ ändern.', laden: 'Bericht wird geladen', nochmal: 'Noch einmal versuchen', oeffnen: 'App öffnen',
    keineApp: 'Die App „HA Entity Report“ wurde nicht gefunden. Installiere und starte sie, dann erscheint hier dein Bericht.', aus: 'Die App „HA Entity Report“ läuft nicht. Starte sie unter Einstellungen, Apps.', alt: 'Die App „HA Entity Report“ ist zu alt für diese Karte. Aktualisiere sie auf Version 1.12 oder neuer.', keiner: 'Wähl in den Einstellungen der Karte einen Bericht aus.', stumm: 'Der Bericht antwortet nicht. Prüfe, ob die App läuft.', keinHaos: 'Diese Karte braucht Home Assistant OS oder eine überwachte Installation.',
    report: 'Bericht', period: 'Zeitraum', blocks: 'Nur diese Teile zeigen', title: 'Überschrift', show_header: 'Überschrift zeigen', time_controls: 'Zeitraum auf der Karte umschalten', height: 'Feste Höhe in Pixel', refresh: 'Neu laden alle … Minuten',
    h_blocks: 'Ohne Auswahl erscheint der ganze Bericht.', h_title: 'Leer lassen für den Namen des Berichts.', h_height: 'Leer lassen, dann passt sich die Karte dem Inhalt an.', standard: 'Standardseite',
    today: 'Heute', yesterday: 'Gestern', last_7_days: 'Letzte 7 Tage', last_30_days: 'Letzte 30 Tage', last_365_days: 'Letzte 365 Tage', this_month: 'Dieser Monat', last_month: 'Letzter Monat', this_year: 'Dieses Jahr', last_year: 'Letztes Jahr',
  },
  en: {
    beschreibung: 'Shows a report from the app “HA Entity Report”.', haus: 'My home', h_haus: 'Your drawn house with costs, consumption and bar charts from the app “HA Entity Report”.', keinHaus: 'Answer the questions under “My home” in the app “HA Entity Report” (version 1.23 or later) to see your house here.', gesperrt: '“My home” is not released for you. An administrator can change this in the app under “Reports, Entity Report Card”.', laden: 'Loading report', nochmal: 'Try again', oeffnen: 'Open app',
    keineApp: 'The app “HA Entity Report” was not found. Install and start it to see your report here.', aus: 'The app “HA Entity Report” is not running. Start it under Settings, Apps.', alt: 'The app “HA Entity Report” is too old for this card. Update it to version 1.12 or later.', keiner: 'Choose a report in the card settings.', stumm: 'The report does not respond. Check that the app is running.', keinHaos: 'This card needs Home Assistant OS or a supervised installation.',
    report: 'Report', period: 'Period', blocks: 'Show only these parts', title: 'Title', show_header: 'Show title', time_controls: 'Switch the period on the card', height: 'Fixed height in pixels', refresh: 'Reload every … minutes',
    h_blocks: 'With no selection the whole report is shown.', h_title: 'Leave empty to use the name of the report.', h_height: 'Leave empty and the card adapts to its content.', standard: 'Standard page',
    today: 'Today', yesterday: 'Yesterday', last_7_days: 'Last 7 days', last_30_days: 'Last 30 days', last_365_days: 'Last 365 days', this_month: 'This month', last_month: 'Last month', this_year: 'This year', last_year: 'Last year',
  },
};
const texte = (hass) => TEXTE[(hass?.locale?.language || hass?.language || navigator.language).startsWith('de') ? 'de' : 'en'];
class Hinweis extends Error {}

/* ---------- Verbindung zur App, von allen Karten gemeinsam benutzt ---------- */
const frage = (hass, endpoint, method = 'get', data) => hass.callWS({ type: 'supervisor/api', endpoint, method, ...(data ? { data } : {}) });
let sitzung = null, wache = 0, letzter = null;
/** Home Assistant öffnet die Tür zur App nur mit einer Sitzung. Sie gilt für alle Karten und wird jede Minute verlängert. */
function oeffne(hass, neu = false) {
  letzter = hass; if (neu) sitzung = null;
  sitzung ||= frage(hass, '/ingress/session', 'post').then(({ session }) => {
    document.cookie = `ingress_session=${session};path=/api/hassio_ingress/;SameSite=Strict${location.protocol === 'https:' ? ';Secure' : ''}`;
    clearInterval(wache); wache = setInterval(() => { if (!document.hidden) frage(letzter, '/ingress/validate_session', 'post', { session }).catch(() => { sitzung = null; oeffne(letzter).catch(() => {}); }); }, 60000);
    return session;
  }).catch((e) => { sitzung = null; throw e; });
  return sitzung;
}
let gefunden = null;
async function app(hass, wunsch) {
  const t = texte(hass);
  if (!hass.config.components.includes('hassio')) throw new Hinweis(t.keinHaos);
  if (gefunden && (!wunsch || gefunden.slug === wunsch) && Date.now() - gefunden.am < 60000) return gefunden;
  const menue = Object.values(hass.panels || {}).filter((p) => p.title === 'HA Entity Report').flatMap((p) => [p.config?.ingress, p.config?.addon, p.config?.app, p.url_path]);
  for (const slug of [...new Set([wunsch, ...menue, ...APPS])].filter((s) => typeof s === 'string' && /^[a-z0-9_]+$/.test(s))) {
    let i; try { i = await frage(hass, `/addons/${slug}/info`); } catch { continue; }
    const url = i.ingress_url || (i.ingress_entry && `${i.ingress_entry}/`); if (!url?.startsWith('/api/hassio_ingress/')) continue;
    if (i.state !== 'started') throw new Hinweis(t.aus);
    return (gefunden = { slug, url, am: Date.now() });
  }
  throw new Hinweis(t.keineApp);
}
async function lies(hass, a, pfad) {
  await oeffne(hass); let r = await fetch(a.url + pfad);
  if (r.status === 401) { await oeffne(hass, true); r = await fetch(a.url + pfad); }
  if (r.status === 404) throw new Hinweis(texte(hass).alt);
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

/* ---------- Karte ---------- */
const STIL = `:host{display:block;height:100%}ha-card{height:100%;box-sizing:border-box;overflow:hidden;display:flex;flex-direction:column}
.kopf{display:flex;align-items:center;gap:12px;padding:14px 16px 0;color:var(--primary-text-color)}.kopf>div{flex:1;min-width:0}
.kopf h2{margin:0;font-size:var(--ha-font-size-l,16px);line-height:1.3;font-weight:var(--ha-font-weight-medium,500);overflow-wrap:anywhere}.kopf small{color:var(--secondary-text-color);font-size:var(--ha-font-size-s,12px)}
.auf{background:none;border:0;padding:8px;margin:-8px -8px -8px 0;border-radius:50%;color:var(--secondary-text-color);cursor:pointer;line-height:0}.auf:focus-visible{outline:2px solid var(--primary-color)}
.rolle{padding:14px 16px 16px;flex:1;min-height:0}.rolle.fest{overflow:auto}iframe{display:block;width:100%;height:0;border:0;background:transparent}
.info{padding:16px;display:grid;gap:12px;justify-items:start;color:var(--secondary-text-color)}.info[hidden],.kopf[hidden],.auf[hidden]{display:none}.info button{font:inherit;padding:8px 16px;border:0;border-radius:18px;background:var(--primary-color);color:var(--text-primary-color,#fff);cursor:pointer}`;
let nummer = 0;

class HaEntityReportCard extends HTMLElement {
  #c; #hass; #ist = null; #uid = ''; #takt = 0; #warte = 0; #auge; #dunkel = ''; #slug = '';
  constructor() {
    super(); this.attachShadow({ mode: 'open' }).innerHTML = `<style>${STIL}</style><ha-card><div class="kopf" hidden><div><h2></h2><small></small></div><button class="auf" type="button" hidden><ha-icon icon="mdi:open-in-new"></ha-icon></button></div><div class="info" hidden><span></span><button type="button" hidden></button></div><div class="rolle"></div></ha-card>`;
    this.$ = (s) => this.shadowRoot.querySelector(s); this.$('.auf').onclick = () => { history.pushState(null, '', `/${this.#pfad()}`); dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } })); };
    this.$('.info button').onclick = () => { gefunden = null; this.#starte(true); };
    this.hoere = (e) => this.#post(e);
  }
  static getStubConfig() { return { report: '', period: 'this_month' }; }
  static getConfigElement() { return document.createElement(`${NAME}-editor`); }
  getCardSize() { return Math.max(3, Math.round((this.offsetHeight || 300) / 50)); }
  getGridOptions() { return { columns: 12, min_columns: 6, rows: 'auto' }; }
  setConfig(c) {
    if (c.period && !ZEIT[c.period]) throw new Error(`period: ${Object.keys(ZEIT).join(', ')}`);
    const alt = JSON.stringify(this.#c); this.#c = { period: 'this_month', show_header: true, time_controls: false, refresh: 15, ...c };
    if (alt !== JSON.stringify(this.#c)) { this.#ist = null; if (this.isConnected) this.#starte(); }
  }
  set hass(h) {
    const erst = !this.#hass; this.#hass = h; letzter = h;
    if (erst && this.isConnected) this.#starte();
    const d = `${h.themes?.darkMode}${h.themes?.theme}${h.selectedTheme?.theme || ''}`; if (d !== this.#dunkel) { this.#dunkel = d; setTimeout(() => this.#aussehen(), 60); }
  }
  connectedCallback() { addEventListener('message', this.hoere); this.#ist = null; this.#starte(); }
  disconnectedCallback() { removeEventListener('message', this.hoere); clearInterval(this.#takt); clearTimeout(this.#warte); this.#auge?.disconnect(); this.$('iframe')?.remove(); this.#ist = null; }

  #pfad() { return Object.values(this.#hass?.panels || {}).find((p) => p.title === 'HA Entity Report' || p.url_path === this.#slug)?.url_path; }
  #sage(text, knopf) { const i = this.$('.info'); i.hidden = !text; i.querySelector('span').textContent = text || ''; const b = i.querySelector('button'); b.hidden = !knopf; b.textContent = knopf || ''; }
  #ueber(titel, zeit) {
    const c = this.#c, k = this.$('.kopf'); k.hidden = c.show_header === false; this.$('h2').textContent = c.title || titel || ''; this.$('small').textContent = zeit || '';
    const a = this.$('.auf'); a.hidden = !this.#pfad(); a.title = texte(this.#hass).oeffnen; a.setAttribute('aria-label', a.title);
  }
  /** Erst laden, wenn die Karte wirklich zu sehen ist */
  #starte(neu) {
    if (!this.#hass || !this.#c || this.#ist && !neu) return;
    this.#ist = 'wartet'; this.#auge?.disconnect(); this.#sage(texte(this.#hass).laden);
    this.#auge = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { this.#auge.disconnect(); this.#lade(neu); } }, { rootMargin: '300px' }); this.#auge.observe(this);
  }
  async #lade(neu, zweiter) {
    const c = this.#c, t = texte(this.#hass), uid = this.#uid = `k${++nummer}`, rolle = this.$('.rolle'); clearInterval(this.#takt); clearTimeout(this.#warte); rolle.replaceChildren(); this.#ueber('');
    try {
      const a = await app(this.#hass, c.app); this.#slug = a.slug; await oeffne(this.#hass, neu);
      const l = await lies(this.#hass, a, 'api/karte'); if (uid !== this.#uid) return;
      if (!c.report) throw new Hinweis(t.keiner);
      if (c.report === ZUHAUSE && !l.berichte.some((x) => x.id === ZUHAUSE)) throw new Hinweis(l.admin ? t.keinHaus : t.gesperrt);
      const q = new URLSearchParams({ karte: uid, bericht: c.report, zeitraum: ZEIT[c.period], zeitwahl: c.time_controls ? '1' : '', nur: (c.blocks || []).join(',') }), f = document.createElement('iframe');
      f.src = `${a.url}?${q}`; f.title = c.title || l.berichte.find((x) => x.id === c.report)?.name || NAME; f.style.colorScheme = this.#hass.themes?.darkMode ? 'dark' : 'light';
      rolle.classList.toggle('fest', Boolean(c.height)); rolle.style.height = c.height ? `${Number(c.height)}px` : ''; rolle.style.flex = c.height ? 'none' : '';
      rolle.append(f); this.#ist = 'da';
      this.#warte = setTimeout(() => { if (uid === this.#uid) { if (zweiter) this.#sage(t.stumm, t.nochmal); else this.#lade(true, true); } }, 25000);
      if (c.refresh > 0) this.#takt = setInterval(() => { if (!document.hidden) f.contentWindow?.postMessage({ an: ABSENDER, neu: true }, location.origin); }, Math.max(1, c.refresh) * 60000);
    } catch (e) { if (uid !== this.#uid) return; this.#ist = 'fehler'; this.#sage(e instanceof Hinweis ? e.message : t.stumm, e instanceof Hinweis && e.message === t.keiner ? '' : t.nochmal); }
  }
  #post(e) {
    const f = this.$('iframe'), m = e.data; if (!f || e.source !== f.contentWindow || e.origin !== location.origin || m?.von !== ABSENDER || m.karte !== this.#uid) return;
    if (m.bereit) { clearTimeout(this.#warte); this.#aussehen(); }
    if (m.hoehe !== undefined) f.style.height = `${Math.min(20000, Math.max(0, Number(m.hoehe) || 0))}px`;
    if (m.titel) this.#ueber(m.titel, m.zeitraum);
    if (m.fertig) this.#sage('');
  }
  /** Farben und Schrift des Designs an den Bericht weitergeben */
  #aussehen() {
    const f = this.$('iframe'); if (!f || !this.#hass) return;
    const s = getComputedStyle(this), v = (n) => s.getPropertyValue(n).trim(), dunkel = Boolean(this.#hass.themes?.darkMode);
    f.style.colorScheme = dunkel ? 'dark' : 'light';
    f.contentWindow?.postMessage({ an: ABSENDER, dunkel, schrift: s.fontFamily, farben: { ink: v('--primary-text-color'), soft: v('--secondary-text-color'), line: v('--divider-color'), card: v('--ha-card-background') || v('--card-background-color'), paper: v('--ha-card-background') || v('--card-background-color') } }, location.origin);
  }
}

/** Dieselbe Karte, in der Auswahl gleich mit dem gezeichneten Haus */
class HaEntityReportHomeCard extends HaEntityReportCard {
  static getStubConfig() { return { report: ZUHAUSE, period: 'this_year', blocks: ['haus', 'werte', 'monate'] }; }
  setConfig(c) { super.setConfig({ report: ZUHAUSE, ...c }); }
}

/* ---------- Einstellungen ---------- */
class HaEntityReportCardEditor extends HTMLElement {
  #c = {}; #hass; #form; #l = null; #b = {}; #fehler = '';
  set hass(h) { this.#hass = h; if (!this.#l) { this.#l = []; this.#lade(); } if (this.#form) this.#form.hass = h; else this.#male(); }
  setConfig(c) { this.#c = c; this.#teile(); this.#male(); }
  async #lade() {
    try { const a = await app(this.#hass, this.#c.app), r = await lies(this.#hass, a, 'api/karte'); this.#l = r.berichte; this.app = a; this.#teile(); if (!this.#c.report && r.berichte.length) this.#sende({ ...this.#c, report: r.berichte[0].id }); } catch (e) { this.#fehler = e instanceof Hinweis ? e.message : texte(this.#hass).stumm; }
    this.#male();
  }
  async #teile() {
    const i = this.#c.report; if (!i || !this.app || this.#b[i]) return; this.#b[i] = [];
    try { const e = await lies(this.#hass, this.app, `api/entwurf/${encodeURIComponent(i)}`); this.#b[i] = e.bausteine.map((b, n) => ({ value: b.id, label: `${n + 1}. ${b.titel || b.text?.split('\n')[0].slice(0, 40) || { analyse: 'Auswertung', fest: b.teil, kennzahl: 'Kennzahlen', tabelle: 'Tabelle' }[b.typ] || b.typ}` })); this.#male(); } catch { /* dann ohne Auswahl einzelner Teile */ }
  }
  #sende(c) {
    // Andere Benutzer sehen die App nicht im Menü. Damit die Karte sie auch dann findet, steht ein ungewohnter Name in den Einstellungen.
    if (this.app && !APPS.includes(this.app.slug)) c = { ...c, app: this.app.slug };
    this.#c = c; this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: c }, bubbles: true, composed: true })); this.#teile(); this.#male(); }
  #male() {
    if (!this.#hass) return; const t = texte(this.#hass), wahl = (l, m) => ({ select: { mode: m || 'dropdown', options: l } });
    if (!this.#form) {
      this.#form = document.createElement('ha-form'); this.not = document.createElement('p'); this.append(this.not, this.#form);
      this.#form.computeLabel = (s) => t[s.name] || s.name; this.#form.computeHelper = (s) => t[`h_${s.name}`];
      this.#form.addEventListener('value-changed', (e) => {
        e.stopPropagation(); const c = { ...this.#c, ...e.detail.value }; if (c.report !== this.#c.report) delete c.blocks;
        for (const k of ['title', 'height', 'blocks']) if (c[k] === '' || c[k] === undefined || c[k] === null || c[k]?.length === 0) delete c[k]; this.#sende(c);
      });
    }
    this.not.textContent = this.#fehler; this.not.hidden = !this.#fehler; this.#form.hass = this.#hass;
    const l = (this.#l || []).map((x) => ({ value: x.id, label: x.std ? `${x.name} (${t.standard})` : x.name })), b = this.#b[this.#c.report] || []; if (this.#c.report && !l.some((x) => x.value === this.#c.report)) l.push({ value: this.#c.report, label: this.#c.report });
    this.#form.schema = [{ name: 'report', required: true, selector: wahl(l) }, { name: 'period', selector: wahl(Object.keys(ZEIT).map((k) => ({ value: k, label: t[k] }))) }, { name: 'time_controls', selector: { boolean: {} } }, { name: 'show_header', selector: { boolean: {} } }, { name: 'title', selector: { text: {} } }, ...(b.length > 1 ? [{ name: 'blocks', selector: { select: { multiple: true, mode: 'list', options: b } } }] : []),
      { type: 'grid', name: '', schema: [{ name: 'height', selector: { number: { min: 100, max: 3000, mode: 'box' } } }, { name: 'refresh', selector: { number: { min: 0, max: 1440, mode: 'box' } } }] }];
    this.#form.data = { period: 'this_month', show_header: true, time_controls: false, refresh: 15, ...this.#c };
  }
}

if (!customElements.get(NAME)) {
  customElements.define(NAME, HaEntityReportCard); customElements.define(HAUS, HaEntityReportHomeCard); customElements.define(`${NAME}-editor`, HaEntityReportCardEditor);
  window.customCards = window.customCards || []; window.customCards.push({ type: NAME, name: 'HA Entity Report', description: texte().beschreibung, preview: true, documentationURL: 'https://github.com/fol83/HA-Entity-Report-Card' }, { type: HAUS, name: `HA Entity Report: ${texte().haus}`, description: texte().h_haus, preview: true, documentationURL: 'https://github.com/fol83/HA-Entity-Report-Card' });
  console.info(`%c HA Entity Report Card %c ${VERSION} `, 'background:#1c1c1e;color:#fff', 'background:#257de0;color:#fff');
}
