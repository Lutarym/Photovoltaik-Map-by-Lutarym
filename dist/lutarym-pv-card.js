/**
 * Photovoltaik Map by Lutarym
 *
 * Photovoltaik-Anlagenschema mit gezeichneten Geraeten:
 * Dachanlage, Wechselrichter, Batterieturm, Wallbox mit Fahrzeug,
 * Waermepumpe, Nebenhaus, Netzanschluss.
 *
 * Version: 2.1.0
 */

const PV_CARD_VERSION = "2.1.0";

/* ====================================================================== */
/*  PALETTE                                                               */
/* ====================================================================== */

const P = {
  ink: "#E8EDF4",
  muted: "#7E8CA0",
  line: "#26303F",
  panel: "#131A24",
  deep: "#0D1219",
  body: "#1B2431",
  bodyDark: "#161D28",
  edge: "#33415A",
  edgeSoft: "#3A4757",
  edgeFaint: "#2C3646",
  sun: "#E0762E",
  blue: "#5A9BD8",
  green: "#46C07A",
  red: "#D6534A",
  amber: "#B07B2E",
  steel: "#55637A",
  glass: "#3A4658",
};

// ---------- Sprachen ----------
// Die deutschen Texte stehen im Code und sind zugleich die Schlüssel in TEXTS.
// Reihenfolge der Übersetzungen: Englisch, Französisch, Japanisch.
// Maßgeblich ist die Sprache in Home Assistant, für alle übrigen gilt Englisch.
const TEXT_LANGS = ['en', 'fr', 'ja'];
const TEXTS = {
  'Photovoltaik': ['Photovoltaics', 'Photovoltaïque', '太陽光発電'],
  'Keine Konfiguration vorhanden.': ['No configuration available.', 'Aucune configuration disponible.', '設定がありません。'],
  'Anlagenschema Photovoltaik': ['Photovoltaic system diagram', 'Schéma de l’installation photovoltaïque', '太陽光発電システム図'],
  'Dachanlage': ['Roof system', 'Toiture PV', '屋根設備'],
  'Wechselrichter': ['Inverter', 'Onduleur', 'インバーター'],
  'Standby': ['Standby', 'En veille', '待機中'],
  'in Betrieb': ['running', 'en service', '運転中'],
  'Bereit': ['Ready', 'Prêt', '待機中'],
  'Batteriespeicher': ['Battery storage', 'Batterie', '蓄電池'],
  'Wallbox': ['Wallbox', 'Borne', '充電器'],
  'Waermepumpe': ['Heat pump', 'Pompe à chaleur', 'ヒートポンプ'],
  'Hausverbrauch gesamt': ['Total house consumption', 'Consommation totale', '家全体の消費'],
  'Uebrige': ['Other', 'Autres', 'その他'],
  'Zaehler': ['Meter', 'Compteur', 'メーター'],
  'Netzanschluss': ['Grid connection', 'Réseau', '系統接続'],
  'Nebenhaus': ['Annex', 'Annexe', '離れ'],
  'PV-Erzeugung': ['PV generation', 'Production PV', 'PV発電'],
  'Leistung der Dachanlage in W': ['Power of the roof system in W', 'Puissance de l’installation en toiture en W', '屋根設備の電力(W)'],
  'Ausgangsleistung in W': ['Output power in W', 'Puissance de sortie en W', '出力電力(W)'],
  'Batterie Ladestand': ['Battery state of charge', 'Niveau de la batterie', '蓄電池の残量'],
  'Ladestand in Prozent': ['State of charge in percent', 'Niveau de charge en pourcentage', '残量(%)'],
  'Batterie Leistung': ['Battery power', 'Puissance de la batterie', '蓄電池の電力'],
  'positiv laedt, negativ entlaedt': ['positive charges, negative discharges', 'positif = charge, négatif = décharge', '正の値は充電、負の値は放電'],
  'Netzbezug': ['Grid draw', 'Soutirage du réseau', '買電'],
  'Bezug aus dem Netz in W': ['Power drawn from the grid in W', 'Puissance soutirée du réseau en W', '系統からの買電電力(W)'],
  'Netzeinspeisung': ['Grid feed-in', 'Injection réseau', '売電'],
  'Einspeisung in W': ['Feed-in in W', 'Injection en W', '売電電力(W)'],
  'Zaehlerstand': ['Meter reading', 'Relevé du compteur', 'メーター指示値'],
  'Imsys Zaehlerstand in kWh': ['Smart meter reading in kWh', 'Relevé du compteur intelligent en kWh', 'スマートメーターの指示値(kWh)'],
  'Shelly PM Leistung in W': ['Shelly PM power in W', 'Puissance Shelly PM en W', 'Shelly PMの電力(W)'],
  'Ladeleistung in W': ['Charging power in W', 'Puissance de charge en W', '充電電力(W)'],
  'Fahrzeug verbunden': ['Car connected', 'Véhicule connecté', '車両接続'],
  'optional, binary_sensor': ['optional, binary_sensor', 'facultatif, binary_sensor', '任意、binary_sensor'],
  'Summe aller Verbraucher im Haus in W': ['Sum of all consumers in the house in W', 'Somme de tous les consommateurs de la maison en W', '家の全消費機器の合計(W)'],
  'Uebrige Verbraucher': ['Other consumers', 'Autres consommateurs', 'その他の消費機器'],
  'optional, sonst wird der Rest berechnet': ['optional, otherwise the remainder is calculated', 'facultatif, sinon le reste est calculé', '任意、未設定の場合は残りを計算'],
  'Bezug {w}': ['Draw {w}', 'Soutirage {w}', '買電 {w}'],
  'Einspeisung {w}': ['Feed-in {w}', 'Injection {w}', '売電 {w}'],
  'Netzbezug {w}': ['Grid draw {w}', 'Soutirage {w}', '買電 {w}'],
  'Verbrauch {w}': ['Consumption {w}', 'Consommation {w}', '消費 {w}'],
  'laedt {w}': ['charging {w}', 'charge {w}', '充電 {w}'],
  'entlaedt {w}': ['discharging {w}', 'décharge {w}', '放電 {w}'],
  'ausgeglichen': ['balanced', 'équilibré', '均衡'],
  'Darstellung': ['Display', 'Affichage', '表示'],
  'Titel': ['Title', 'Titre', 'タイトル'],
  'Ueberschrift der Karte': ['Heading of the card', 'Titre de la carte', 'カードの見出し'],
  'Schwelle': ['Threshold', 'Seuil', 'しきい値'],
  'ab wieviel Watt gilt etwas als aktiv': ['from how many watts something counts as active', 'puissance à partir de laquelle un élément est actif', '何W以上で動作中とみなすか'],
  'Wallbox maximal': ['Wallbox maximum', 'Maximum de la borne', '充電器の最大値'],
  'fuer den Ladebalken am Fahrzeug, in W': ['for the charging bar on the car, in W', 'pour la barre de charge du véhicule, en W', '車両の充電バー用(W)'],
  'Im Hausverbrauch enthalten': ['Included in the house consumption', 'Inclus dans la consommation de la maison', '家の消費に含まれるもの'],
  'Angekreuztes wird vom Hausverbrauch abgezogen.\n          Was uebrig bleibt, steht im Unterverteiler.': ['Checked items are subtracted from the house consumption. What remains is shown in the sub-distribution.', 'Les éléments cochés sont déduits de la consommation de la maison. Le reste est affiché dans le tableau divisionnaire.', 'チェックした項目は家の消費から差し引かれます。残りは分電盤に表示されます。'],
  'Entitaeten': ['Entities', 'Entités', 'エンティティ'],
  'Leere Felder bleiben in der Karte auf zwei Strichen stehen.\n        Ein roter Rahmen bedeutet, dass es diese Entitaet nicht gibt.': ['Empty fields show two dashes in the card. A red border means that this entity does not exist.', 'Les champs vides affichent deux tirets dans la carte. Un cadre rouge signifie que cette entité n’existe pas.', '空の欄はカードで2本のダッシュとして表示されます。赤い枠はそのエンティティが存在しないことを示します。'],
  'Anlagenschema der Photovoltaik mit Dachanlage, Wechselrichter, Batterieturm, Wallbox mit Fahrzeug und Netzanschluss.': ['Photovoltaic system diagram with roof system, inverter, battery tower, wallbox with car and grid connection.', 'Schéma photovoltaïque avec toiture, onduleur, batterie, borne avec véhicule et raccordement au réseau.', '屋根設備、インバーター、蓄電池、車両付き充電器、系統接続を示す太陽光発電システム図。'],
};
let uiHass = null;
function uiLang() {
  const hass = uiHass || document.querySelector('home-assistant')?.hass;
  const raw = hass?.locale?.language || hass?.language || navigator.language || 'en';
  const short = String(raw).slice(0, 2).toLowerCase();
  return short === 'de' || TEXT_LANGS.includes(short) ? short : 'en';
}
function T(text, vars) {
  const i = TEXT_LANGS.indexOf(uiLang());
  let out = (i >= 0 && TEXTS[text]?.[i]) || text;
  for (const key in vars) out = out.split(`{${key}}`).join(vars[key]);
  return out;
}

const FELDER = [
  ["pv_power", "PV-Erzeugung", "Leistung der Dachanlage in W"],
  ["inverter_power", "Wechselrichter", "Ausgangsleistung in W"],
  ["battery_soc", "Batterie Ladestand", "Ladestand in Prozent"],
  ["battery_power", "Batterie Leistung", "positiv laedt, negativ entlaedt"],
  ["grid_import", "Netzbezug", "Bezug aus dem Netz in W"],
  ["grid_export", "Netzeinspeisung", "Einspeisung in W"],
  ["meter_total", "Zaehlerstand", "Imsys Zaehlerstand in kWh"],
  ["heatpump_power", "Waermepumpe", "Shelly PM Leistung in W"],
  ["wattpilot_power", "Wattpilot", "Ladeleistung in W"],
  ["wattpilot_car", "Fahrzeug verbunden", "optional, binary_sensor"],
  ["house_power", "Hausverbrauch gesamt", "Summe aller Verbraucher im Haus in W"],
  ["secondary_power", "Nebenhaus", "Shelly PM Leistung in W"],
  ["other_power", "Uebrige Verbraucher", "optional, sonst wird der Rest berechnet"],
];

/* ====================================================================== */
/*  HILFSFUNKTIONEN                                                       */
/* ====================================================================== */

function zahl(hass, id) {
  if (!hass || !id) return null;
  const s = hass.states[id];
  if (!s) return null;
  const v = parseFloat(s.state);
  return Number.isNaN(v) ? null : v;
}

function anIstAn(hass, id) {
  if (!hass || !id) return null;
  const s = hass.states[id];
  if (!s) return null;
  if (s.state === "on" || s.state === "true") return true;
  if (s.state === "off" || s.state === "false") return false;
  const v = parseFloat(s.state);
  return Number.isNaN(v) ? null : v > 0;
}

function watt(v) {
  if (v === null) return "--";
  const a = Math.abs(v);
  if (a >= 1000) return (a / 1000).toFixed(2).replace(".", ["de", "fr"].includes(uiLang()) ? "," : ".") + " kW";
  return Math.round(a) + " W";
}

function escHtml(t) {
  return String(t === undefined || t === null ? "" : t).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
}

/* ====================================================================== */
/*  ZEICHENBAUSTEINE                                                      */
/* ====================================================================== */

/** Dachanlage mit Modulfeld auf geneigtem Dach. */
function zeichneDach(x, y) {
  const zellen = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 6; c++) {
      zellen.push(
        `<rect x="${34 + c * 30}" y="${16 + r * 26}" width="26" height="22" rx="2"
           fill="#1D3550" stroke="#4A6E96" stroke-width="1"/>`
      );
    }
  }
  return `
    <g transform="translate(${x},${y})" id="g-dach">
      <path d="M8 104 L100 8 L226 8 L214 104 Z" fill="#1A2230" stroke="${P.edge}" stroke-width="2"/>
      <g transform="translate(6,4) skewX(-8)" opacity="0.95">
        <rect x="28" y="10" width="190" height="84" rx="4" fill="#16283C" stroke="${P.edge}" stroke-width="1.5"/>
        ${zellen.join("")}
        <rect x="28" y="10" width="190" height="84" rx="4" fill="url(#glanz)" opacity="0.5"/>
      </g>
      <rect x="6" y="102" width="212" height="10" rx="3" fill="${P.bodyDark}" stroke="${P.edge}" stroke-width="1.5"/>
      <circle cx="196" cy="-6" r="15" fill="none" stroke="${P.sun}" stroke-width="2" opacity="0.55" id="sonne"/>
      <circle cx="196" cy="-6" r="8" fill="${P.sun}" opacity="0.8" id="sonne-kern"/>
    </g>`;
}

/** Wandwechselrichter, hochformatiges Gehaeuse mit Display und Luftschlitzen. */
function zeichneWechselrichter(x, y) {
  const schlitze = [];
  for (let i = 0; i < 7; i++) {
    schlitze.push(
      `<rect x="${22 + i * 12}" y="150" width="6" height="26" rx="3" fill="${P.deep}" opacity="0.85"/>`
    );
  }
  return `
    <g transform="translate(${x},${y})" id="g-wr">
      <rect x="6" y="8" width="116" height="196" rx="14" fill="${P.deep}" opacity="0.5"/>
      <rect x="0" y="0" width="118" height="198" rx="13" fill="${P.body}" stroke="${P.edge}" stroke-width="2"/>
      <path d="M0 13 A13 13 0 0 1 13 0 L105 0 A13 13 0 0 1 118 13 L118 62 L0 62 Z"
            fill="#202B3B" stroke="${P.edgeFaint}" stroke-width="1"/>
      <rect x="16" y="16" width="86" height="32" rx="6" fill="${P.deep}" stroke="${P.edgeFaint}" stroke-width="1"/>
      <rect x="22" y="22" width="50" height="6" rx="3" fill="${P.steel}" opacity="0.7"/>
      <rect x="22" y="34" width="34" height="6" rx="3" fill="${P.steel}" opacity="0.45"/>
      <circle cx="92" cy="32" r="7" fill="${P.deep}" stroke="${P.edge}" stroke-width="1.5"/>
      <circle cx="92" cy="32" r="4" fill="${P.muted}" id="wr-led"/>
      <rect x="14" y="76" width="90" height="58" rx="8" fill="#0F1723" stroke="${P.edgeFaint}" stroke-width="1"/>
      <text x="59" y="100" text-anchor="middle" class="wert" fill="${P.sun}" id="t-wr">--</text>
      <text x="59" y="120" text-anchor="middle" class="klein" fill="${P.muted}" id="t-wr-eff">${T('Standby')}</text>
      ${schlitze.join("")}
      <rect x="30" y="186" width="58" height="10" rx="5" fill="${P.deep}" stroke="${P.edgeFaint}" stroke-width="1"/>
      <text x="59" y="-12" text-anchor="middle" class="titel">${T('Wechselrichter')}</text>
    </g>`;
}

/** Batterieturm aus gestapelten Modulen mit Steuerkopf. */
function zeichneBatterie(x, y) {
  const module = [];
  for (let i = 0; i < 4; i++) {
    const my = 54 + i * 40;
    module.push(`
      <rect x="4" y="${my}" width="112" height="36" rx="5"
            fill="${P.body}" stroke="${P.edge}" stroke-width="1.5"/>
      <rect x="12" y="${my + 8}" width="70" height="4" rx="2" fill="${P.edgeSoft}" opacity="0.6"/>
      <rect x="12" y="${my + 18}" width="46" height="4" rx="2" fill="${P.edgeSoft}" opacity="0.35"/>
      <rect x="92" y="${my + 10}" width="14" height="14" rx="3" fill="${P.deep}" stroke="${P.edgeFaint}" stroke-width="1"/>
      <rect class="modul" data-stufe="${3 - i}" x="92" y="${my + 10}" width="14" height="14" rx="3"
            fill="${P.green}" opacity="0.15"/>`);
  }
  return `
    <g transform="translate(${x},${y})" id="g-bat">
      <rect x="10" y="12" width="112" height="212" rx="8" fill="${P.deep}" opacity="0.5"/>
      <rect x="0" y="0" width="120" height="46" rx="7" fill="#202B3B" stroke="${P.edge}" stroke-width="2"/>
      <rect x="12" y="12" width="60" height="8" rx="4" fill="${P.steel}" opacity="0.6"/>
      <rect x="12" y="26" width="40" height="6" rx="3" fill="${P.steel}" opacity="0.35"/>
      <circle cx="98" cy="23" r="6" fill="${P.deep}" stroke="${P.edge}" stroke-width="1.5"/>
      <circle cx="98" cy="23" r="3" fill="${P.blue}" id="bat-led"/>
      ${module.join("")}
      <rect x="0" y="216" width="120" height="12" rx="4" fill="${P.bodyDark}" stroke="${P.edge}" stroke-width="1.5"/>
      <text x="60" y="252" text-anchor="middle" class="wert" fill="${P.ink}" id="t-bat">--</text>
      <text x="60" y="270" text-anchor="middle" class="klein" fill="${P.muted}" id="t-bat-mod">${T('Bereit')}</text>
      <text x="60" y="-12" text-anchor="middle" class="titel">${T('Batteriespeicher')}</text>
    </g>`;
}

/** Wallbox mit Ladekabel, Fahrzeug erscheint bei Bedarf. */
function zeichneWallbox(x, y) {
  return `
    <g transform="translate(${x},${y})" id="g-wb">
      <g id="auto" opacity="0">
        <path d="M64 74 L78 50 L142 50 L158 74 Z" fill="#22304A" stroke="${P.edge}" stroke-width="1.5"/>
        <rect x="52" y="72" width="118" height="30" rx="11" fill="#2A3A56" stroke="${P.edge}" stroke-width="2"/>
        <path d="M84 72 L92 56 L134 56 L142 72 Z" fill="${P.glass}" opacity="0.85"/>
        <circle cx="78" cy="103" r="11" fill="${P.deep}" stroke="${P.edgeSoft}" stroke-width="2"/>
        <circle cx="146" cy="103" r="11" fill="${P.deep}" stroke="${P.edgeSoft}" stroke-width="2"/>
        <circle cx="78" cy="103" r="4" fill="${P.steel}"/>
        <circle cx="146" cy="103" r="4" fill="${P.steel}"/>
        <rect x="160" y="80" width="8" height="6" rx="2" fill="${P.amber}" opacity="0.8"/>
        <rect x="96" y="82" width="34" height="7" rx="3" fill="${P.deep}" stroke="${P.edgeFaint}" stroke-width="1"/>
        <rect class="ladebalken" x="97" y="83" width="0" height="5" rx="2" fill="${P.green}"/>
      </g>
      <rect x="4" y="10" width="46" height="88" rx="10" fill="${P.deep}" opacity="0.5"/>
      <rect x="0" y="4" width="46" height="90" rx="9" fill="${P.body}" stroke="${P.edge}" stroke-width="2"/>
      <rect x="9" y="14" width="28" height="20" rx="4" fill="#0F1723" stroke="${P.edgeFaint}" stroke-width="1"/>
      <circle cx="23" cy="52" r="10" fill="${P.deep}" stroke="${P.edge}" stroke-width="1.5"/>
      <circle cx="23" cy="52" r="5.5" fill="${P.muted}" id="wb-led"/>
      <rect x="12" y="72" width="22" height="5" rx="2" fill="${P.edgeSoft}" opacity="0.5"/>
      <path id="kabel" d="M46 60 C 66 60, 60 96, 84 92" fill="none"
            stroke="${P.edgeSoft}" stroke-width="4" stroke-linecap="round" opacity="0.9"/>
      <text x="23" y="118" text-anchor="middle" class="wert" fill="${P.blue}" id="t-wb">--</text>
      <text x="23" y="138" text-anchor="middle" class="titel">${T('Wallbox')}</text>
    </g>`;
}

/** Waermepumpen-Aussengeraet mit drehendem Luefter. */
function zeichneWaermepumpe(x, y) {
  return `
    <g transform="translate(${x},${y})" id="g-wp">
      <rect x="4" y="8" width="118" height="82" rx="8" fill="${P.deep}" opacity="0.5"/>
      <rect x="0" y="0" width="118" height="84" rx="7" fill="${P.body}" stroke="${P.edge}" stroke-width="2"/>
      <circle cx="44" cy="42" r="30" fill="#0F1723" stroke="${P.edgeFaint}" stroke-width="1.5"/>
      <g id="luefter" style="transform-origin:44px 42px">
        <path d="M44 42 L44 16 A26 26 0 0 1 66 30 Z" fill="${P.steel}" opacity="0.75"/>
        <path d="M44 42 L66 55 A26 26 0 0 1 40 68 Z" fill="${P.steel}" opacity="0.75"/>
        <path d="M44 42 L22 55 A26 26 0 0 1 22 29 Z" fill="${P.steel}" opacity="0.75"/>
      </g>
      <circle cx="44" cy="42" r="5" fill="${P.edge}"/>
      <rect x="84" y="16" width="22" height="52" rx="4" fill="${P.deep}" stroke="${P.edgeFaint}" stroke-width="1"/>
      <rect x="88" y="22" width="14" height="4" rx="2" fill="${P.edgeSoft}" opacity="0.5"/>
      <rect x="88" y="32" width="14" height="4" rx="2" fill="${P.edgeSoft}" opacity="0.35"/>
      <text x="59" y="108" text-anchor="middle" class="wert" fill="${P.sun}" id="t-wp">--</text>
      <text x="59" y="128" text-anchor="middle" class="titel">${T('Waermepumpe')}</text>
    </g>`;
}

/** Haus mit Satteldach, Fenstern und Tuer. */
function zeichneHaus(x, y, id, titel) {
  return `
    <g transform="translate(${x},${y})" id="g-${id}">
      <path d="M0 44 L60 0 L120 44 Z" fill="#202B3B" stroke="${P.edge}" stroke-width="2"/>
      <rect x="10" y="44" width="100" height="54" rx="3" fill="${P.body}" stroke="${P.edge}" stroke-width="2"/>
      <rect x="88" y="10" width="12" height="20" rx="2" fill="${P.bodyDark}" stroke="${P.edge}" stroke-width="1.5"/>
      <rect x="22" y="56" width="22" height="20" rx="2" fill="#0F1723" stroke="${P.edgeFaint}" stroke-width="1"/>
      <rect class="fenster" data-haus="${id}" x="23" y="57" width="20" height="18" rx="2" fill="${P.amber}" opacity="0.12"/>
      <rect x="76" y="56" width="22" height="20" rx="2" fill="#0F1723" stroke="${P.edgeFaint}" stroke-width="1"/>
      <rect class="fenster" data-haus="${id}" x="77" y="57" width="20" height="18" rx="2" fill="${P.amber}" opacity="0.12"/>
      <rect x="52" y="66" width="18" height="32" rx="2" fill="${P.bodyDark}" stroke="${P.edgeFaint}" stroke-width="1"/>
      <circle cx="66" cy="83" r="1.6" fill="${P.steel}"/>
      <text x="60" y="120" text-anchor="middle" class="wert" fill="${P.ink}" id="t-${id}">--</text>
      <text x="60" y="140" text-anchor="middle" class="titel">${titel}</text>
    </g>`;
}

/** Haupthaus als uebergeordnete Ebene. */
function zeichneHaupthaus(x, y) {
  const fenster = [];
  for (let i = 0; i < 3; i++) {
    fenster.push(`
      <rect x="${34 + i * 50}" y="92" width="30" height="24" rx="2"
            fill="#0F1723" stroke="${P.edgeFaint}" stroke-width="1"/>
      <rect class="fenster" data-haus="haus" x="${35 + i * 50}" y="93" width="28" height="22" rx="2"
            fill="${P.amber}" opacity="0.12"/>`);
  }
  return `
    <g transform="translate(${x},${y})" id="g-haupthaus">
      <path d="M0 72 L100 0 L200 72 Z" fill="#202B3B" stroke="${P.edge}" stroke-width="2"/>
      <rect x="18" y="72" width="164" height="98" rx="4" fill="${P.body}" stroke="${P.edge}" stroke-width="2"/>
      <rect x="150" y="14" width="16" height="26" rx="2" fill="${P.bodyDark}" stroke="${P.edge}" stroke-width="1.5"/>
      ${fenster.join("")}
      <text x="100" y="140" text-anchor="middle" class="wert" fill="${P.ink}" id="t-haus">--</text>
      <text x="100" y="157" text-anchor="middle" class="klein" fill="${P.muted}">${T('Hausverbrauch gesamt')}</text>
    </g>`;
}

/** Unterverteiler fuer die uebrigen Verbraucher. */
function zeichneVerteiler(x, y) {
  const schalter = [];
  for (let i = 0; i < 5; i++) {
    schalter.push(`
      <rect x="${16 + i * 18}" y="22" width="12" height="30" rx="2"
            fill="${P.deep}" stroke="${P.edgeFaint}" stroke-width="1"/>
      <rect x="${18 + i * 18}" y="26" width="8" height="10" rx="1" fill="${P.steel}" opacity="0.6"/>`);
  }
  return `
    <g transform="translate(${x},${y})" id="g-rest">
      <rect x="0" y="0" width="118" height="84" rx="6" fill="${P.body}" stroke="${P.edge}" stroke-width="2"/>
      <rect x="8" y="12" width="102" height="50" rx="4" fill="#0F1723" stroke="${P.edgeFaint}" stroke-width="1"/>
      ${schalter.join("")}
      <rect x="16" y="66" width="86" height="6" rx="3" fill="${P.edgeSoft}" opacity="0.45"/>
      <text x="59" y="108" text-anchor="middle" class="wert" fill="${P.ink}" id="t-rest">--</text>
      <text x="59" y="128" text-anchor="middle" class="titel">${T('Uebrige')}</text>
    </g>`;
}

/** Netzanschluss als Strommast mit Zaehlerkasten. */
function zeichneNetz(x, y) {
  return `
    <g transform="translate(${x},${y})" id="g-netz">
      <path d="M44 4 L64 4 L84 108 L24 108 Z" fill="none" stroke="${P.edge}" stroke-width="2.5"/>
      <path d="M30 88 L78 88 M34 68 L74 68 M38 48 L70 48 M42 28 L66 28"
            stroke="${P.edge}" stroke-width="2"/>
      <path d="M30 88 L74 68 M34 68 L70 48 M38 48 L66 28 M78 88 L38 68 M74 68 L42 48 M70 48 L46 28"
            stroke="${P.edgeFaint}" stroke-width="1.2" opacity="0.7"/>
      <path d="M10 22 L98 22" stroke="${P.edge}" stroke-width="2.5"/>
      <path d="M10 12 L98 12" stroke="${P.edge}" stroke-width="2.5"/>
      <circle cx="10" cy="22" r="3" fill="${P.steel}"/>
      <circle cx="98" cy="22" r="3" fill="${P.steel}"/>
      <rect x="112" y="44" width="62" height="72" rx="6" fill="${P.body}" stroke="${P.edge}" stroke-width="2"/>
      <rect x="120" y="54" width="46" height="26" rx="4" fill="#0F1723" stroke="${P.edgeFaint}" stroke-width="1"/>
      <text x="143" y="72" text-anchor="middle" class="klein" fill="${P.green}" id="t-zaehler">--</text>
      <circle cx="126" cy="94" r="4" fill="${P.deep}" stroke="${P.edgeFaint}" stroke-width="1"/>
      <circle cx="126" cy="94" r="2" fill="${P.red}" id="netz-led"/>
      <text x="152" y="98" text-anchor="middle" class="klein" fill="${P.muted}">${T('Zaehler')}</text>
      <text x="182" y="60" class="wert" fill="${P.red}" id="t-bezug">--</text>
      <text x="182" y="84" class="wert" fill="${P.green}" id="t-einsp">--</text>
      <text x="88" y="-20" text-anchor="middle" class="titel">${T('Netzanschluss')}</text>
    </g>`;
}

/* ====================================================================== */
/*  KARTE                                                                 */
/* ====================================================================== */

class LutarymPvCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._gebaut = false;
    this._hass = null;
    this._config = {};
  }

  static getConfigElement() {
    return document.createElement("lutarym-pv-card-editor");
  }

  static getStubConfig() {
    const e = {};
    FELDER.forEach(([k]) => (e[k] = ""));
    return { type: "custom:lutarym-pv-card", title: T('Photovoltaik'), entities: e };
  }

  setConfig(config) {
    if (!config) throw new Error(T('Keine Konfiguration vorhanden.'));
    this._config = { title: T('Photovoltaik'), entities: {}, ...config };
    this._gebaut = false;
    this.shadowRoot.innerHTML = "";
    if (this._hass) {
      this._bauen();
      this._gebaut = true;
      this._aktualisieren();
    }
  }

  set hass(hass) {
    this._hass = hass;
    uiHass = hass;
    /* Andere Sprache: die Karte neu aufbauen */
    if (this._sprache !== uiLang()) this._gebaut = false;
    if (!this._gebaut) {
      this._bauen();
      this._gebaut = true;
    }
    this._aktualisieren();
  }

  get hass() {
    return this._hass;
  }

  getCardSize() {
    return 8;
  }

  /* -------------------- Aufbau -------------------- */

  _bauen() {
    this._sprache = uiLang();
    this.shadowRoot.innerHTML = `
      <style>${this._css()}</style>
      <ha-card>
        <div class="lpv">
          <div class="lpv-kopf">
            <span class="lpv-titel">${escHtml(this._config.title || T('Photovoltaik'))}</span>
            <span class="lpv-bilanz" id="bilanz">--</span>
          </div>
          <svg viewBox="0 0 1000 800" role="img" aria-label="${T('Anlagenschema Photovoltaik')}">
            <defs>
              <linearGradient id="glanz" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#8FB6DE" stop-opacity="0.30"/>
                <stop offset="45%" stop-color="#8FB6DE" stop-opacity="0.04"/>
                <stop offset="100%" stop-color="#8FB6DE" stop-opacity="0.16"/>
              </linearGradient>
            </defs>

            ${zeichneDach(60, 76)}
            ${zeichneWechselrichter(441, 60)}
            ${zeichneBatterie(790, 80)}
            ${zeichneNetz(60, 392)}
            ${zeichneHaupthaus(400, 330)}
            ${zeichneWaermepumpe(74, 606)}
            ${zeichneWallbox(300, 606)}
            ${zeichneVerteiler(561, 606)}
            ${zeichneHaus(800, 606, "neben", T('Nebenhaus'))}

            <path class="leitung" d="M286 158 L441 158"/>
            <path class="leitung" d="M559 158 L790 158"/>
            <path class="leitung" d="M470 258 L470 306 L203 306 L203 416"/>
            <path class="leitung" d="M500 258 L500 330"/>
            <path class="leitung" d="M500 500 L500 552 M133 552 L860 552"/>
            <path class="leitung" d="M133 552 L133 606"/>
            <path class="leitung" d="M323 552 L323 610"/>
            <path class="leitung" d="M620 552 L620 606"/>
            <path class="leitung" d="M860 552 L860 606"/>

            <path class="fluss" id="f-pv"   d="M286 158 L441 158"/>
            <path class="fluss" id="f-bat"  d="M559 158 L790 158"/>
            <path class="fluss" id="f-netz" d="M470 258 L470 306 L203 306 L203 416"/>
            <path class="fluss" id="f-last" d="M500 258 L500 330"/>
            <path class="fluss" id="f-vert" d="M500 500 L500 552"/>
            <path class="fluss" id="f-wp"   d="M133 552 L133 606"/>
            <path class="fluss" id="f-wb"   d="M323 552 L323 610"/>
            <path class="fluss" id="f-rest" d="M620 552 L620 606"/>
            <path class="fluss" id="f-neb"  d="M860 552 L860 606"/>

            <text x="176" y="222" text-anchor="middle" class="wert" fill="${P.sun}" id="t-pv">--</text>
            <text x="176" y="240" text-anchor="middle" class="klein" fill="${P.muted}">${T('Dachanlage')}</text>
            <text x="988" y="790" text-anchor="end" class="fuss">v${PV_CARD_VERSION}</text>
          </svg>
        </div>
      </ha-card>`;
  }

  _css() {
    return `
      :host { display: block; }
      ha-card { overflow: hidden; }
      .lpv {
        background: linear-gradient(180deg, ${P.panel} 0%, #0D131B 100%);
        color: ${P.ink};
        padding: 14px 16px 16px;
      }
      .lpv-kopf {
        display: flex; align-items: baseline; justify-content: space-between;
        gap: 12px; margin-bottom: 6px; flex-wrap: wrap;
      }
      .lpv-titel { font-size: 17px; font-weight: 600; }
      .lpv-bilanz { font-size: 13px; color: ${P.muted}; }
      svg { width: 100%; height: auto; display: block; }
      .titel { font-size: 13px; font-weight: 600; fill: ${P.ink}; font-family: inherit; }
      .wert { font-size: 15px; font-weight: 700; font-family: inherit; }
      .klein { font-size: 11px; font-family: inherit; }
      .fuss { font-size: 11px; fill: ${P.muted}; font-family: inherit; }

      .leitung {
        fill: none; stroke: ${P.line}; stroke-width: 5;
        stroke-linecap: round; stroke-linejoin: round;
      }
      .fluss {
        fill: none; stroke-width: 5; stroke-linecap: round; stroke-linejoin: round;
        stroke-dasharray: 13 21; opacity: 0;
        animation: lpv-lauf 1.5s linear infinite;
      }
      .fluss.an { opacity: 1; }
      @keyframes lpv-lauf { to { stroke-dashoffset: -34; } }

      #luefter { animation: lpv-dreh 2.4s linear infinite; animation-play-state: paused; }
      #luefter.an { animation-play-state: running; }
      @keyframes lpv-dreh { to { transform: rotate(360deg); } }

      #sonne { animation: lpv-atmen 3.4s ease-in-out infinite; transform-origin: 196px -6px; }
      @keyframes lpv-atmen { 50% { opacity: 0.18; } }

      #auto { transition: opacity 0.45s ease; }
      .modul, .fenster { transition: opacity 0.4s ease; }
      .ladebalken { transition: width 0.6s ease; }

      @media (prefers-reduced-motion: reduce) {
        .fluss, #luefter, #sonne { animation: none; }
      }
    `;
  }

  /* -------------------- Aktualisierung -------------------- */

  _t(id, text, farbe) {
    const el = this.shadowRoot.getElementById(id);
    if (!el) return;
    el.textContent = text;
    if (farbe) el.setAttribute("fill", farbe);
  }

  _fluss(id, aktiv, farbe) {
    const el = this.shadowRoot.getElementById(id);
    if (!el) return;
    el.classList.toggle("an", Boolean(aktiv));
    if (farbe) el.setAttribute("stroke", farbe);
  }

  _aktualisieren() {
    if (!this._hass || !this._gebaut) return;
    const e = this._config.entities || {};
    const g = this._config.schwelle === undefined ? 15 : Number(this._config.schwelle);

    const pv = zahl(this._hass, e.pv_power);
    const wr = zahl(this._hass, e.inverter_power);
    const soc = zahl(this._hass, e.battery_soc);
    const batP = zahl(this._hass, e.battery_power);
    const bezug = zahl(this._hass, e.grid_import);
    const einsp = zahl(this._hass, e.grid_export);
    const zStand = zahl(this._hass, e.meter_total);
    const wp = zahl(this._hass, e.heatpump_power);
    const wb = zahl(this._hass, e.wattpilot_power);
    const haus = zahl(this._hass, e.house_power);
    const neben = zahl(this._hass, e.secondary_power);
    const autoDa = anIstAn(this._hass, e.wattpilot_car);

    this._t("t-pv", watt(pv));
    this._t("t-wr", watt(wr));
    this._t("t-wp", watt(wp));
    this._t("t-wb", watt(wb));
    this._t("t-haus", watt(haus));
    this._t("t-neben", watt(neben));

    /* Der Hauswert erfasst alles im Haus. Die Geraete mit eigenem Shelly
       werden abgezogen, uebrig bleibt der Rest im Unterverteiler. Ist eine
       eigene Entitaet dafuer hinterlegt, hat diese Vorrang. */
    const dazu = (an, wert) => (an === false ? 0 : wert || 0);
    let rest = zahl(this._hass, e.other_power);
    if (rest === null) {
      rest =
        haus === null
          ? null
          : Math.max(
              0,
              haus -
                dazu(this._config.haus_enthaelt_wp, wp) -
                dazu(this._config.haus_enthaelt_wb, wb) -
                dazu(this._config.haus_enthaelt_neben, neben)
            );
    }
    this._t("t-rest", watt(rest));
    this._t("t-bezug", T("Bezug {w}", { w: watt(bezug) }));
    this._t("t-einsp", T("Einspeisung {w}", { w: watt(einsp) }));
    this._t("t-zaehler", zStand === null ? "--" : Math.round(zStand) + " kWh");
    this._t("t-bat", soc === null ? "--" : Math.round(soc) + " %");

    const wrAn = (wr || 0) > g;
    const led = this.shadowRoot.getElementById("wr-led");
    if (led) led.setAttribute("fill", wrAn ? P.green : P.muted);
    this._t("t-wr-eff", wrAn ? T('in Betrieb') : T('Standby'), P.muted);

    const sonne = this.shadowRoot.getElementById("sonne-kern");
    if (sonne) sonne.setAttribute("opacity", (pv || 0) > g ? "0.85" : "0.18");

    const stufen = soc === null ? 0 : Math.round((Math.max(0, Math.min(100, soc)) / 100) * 4);
    this.shadowRoot.querySelectorAll(".modul").forEach((m) => {
      const idx = Number(m.getAttribute("data-stufe"));
      m.setAttribute("opacity", idx < stufen ? "0.85" : "0.12");
    });
    const laedt = (batP || 0) > g;
    const entlaedt = (batP || 0) < -g;
    const bLed = this.shadowRoot.getElementById("bat-led");
    if (bLed) bLed.setAttribute("fill", laedt ? P.green : entlaedt ? P.sun : P.blue);
    this._t(
      "t-bat-mod",
      laedt
        ? T("laedt {w}", { w: watt(batP) })
        : entlaedt
        ? T("entlaedt {w}", { w: watt(batP) })
        : T('Bereit'),
      P.muted
    );

    const luefter = this.shadowRoot.getElementById("luefter");
    if (luefter) luefter.classList.toggle("an", (wp || 0) > g);

    const laden = (wb || 0) > g;
    const zeigeAuto = autoDa === null ? laden : autoDa;
    const auto = this.shadowRoot.getElementById("auto");
    if (auto) auto.setAttribute("opacity", zeigeAuto ? "1" : "0");
    const wbLed = this.shadowRoot.getElementById("wb-led");
    if (wbLed) wbLed.setAttribute("fill", laden ? P.green : zeigeAuto ? P.blue : P.muted);
    const balken = this.shadowRoot.querySelector(".ladebalken");
    if (balken) {
      const max = Number(this._config.wallbox_max || 11000);
      const anteil = laden ? Math.max(0.08, Math.min(1, (wb || 0) / max)) : 0;
      balken.setAttribute("width", String(anteil * 32));
    }

    this.shadowRoot.querySelectorAll(".fenster").forEach((f) => {
      const welches = f.getAttribute("data-haus");
      const wert = welches === "neben" ? neben : rest;
      f.setAttribute("opacity", (wert || 0) > g ? "0.8" : "0.12");
    });

    const nLed = this.shadowRoot.getElementById("netz-led");
    if (nLed) nLed.setAttribute("fill", (bezug || 0) > g ? P.red : (einsp || 0) > g ? P.green : P.muted);

    this._fluss("f-pv", (pv || 0) > g, P.sun);
    this._fluss("f-bat", laedt || entlaedt, laedt ? P.blue : P.sun);
    this._fluss("f-netz", (bezug || 0) > g || (einsp || 0) > g, (einsp || 0) > g ? P.green : P.red);
    const aussen =
      (this._config.haus_enthaelt_neben === false ? neben || 0 : 0) +
      (this._config.haus_enthaelt_wp === false ? wp || 0 : 0) +
      (this._config.haus_enthaelt_wb === false ? wb || 0 : 0);
    const last = (haus || 0) + aussen;

    this._fluss("f-last", last > g, P.sun);
    this._fluss("f-vert", last > g, P.sun);
    this._fluss("f-wp", (wp || 0) > g, P.sun);
    this._fluss("f-wb", (wb || 0) > g, P.blue);
    this._fluss("f-rest", (rest || 0) > g, P.sun);
    this._fluss("f-neb", (neben || 0) > g, P.sun);

    const bilanz =
      (einsp || 0) > g
        ? T("Einspeisung {w}", { w: watt(einsp) })
        : (bezug || 0) > g
        ? T("Netzbezug {w}", { w: watt(bezug) })
        : T('ausgeglichen');
    const kopf = this.shadowRoot.getElementById("bilanz");
    if (kopf) kopf.textContent = T("Verbrauch {w}", { w: watt(last) }) + " \u00b7 " + bilanz;
  }
}

/* ====================================================================== */
/*  EDITOR                                                                */
/* ====================================================================== */

class LutarymPvCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._gebaut = false;
  }

  setConfig(config) {
    this._config = { title: T('Photovoltaik'), entities: {}, ...config };
    if (this._gebaut) this._werteSetzen();
  }

  set hass(hass) {
    const ersterAufruf = !this._hass;
    this._hass = hass;
    if (!this._gebaut) {
      this._bauen();
      this._gebaut = true;
      this._werteSetzen();
      return;
    }
    /* Nur einmal die Vorschlagsliste fuellen. Die Eingabefelder werden hier
       bewusst nicht angefasst, sonst wuerde jede Zustandsaenderung in Home
       Assistant die gerade getippte Eingabe ueberschreiben. */
    if (ersterAufruf) this._listeFuellen();
  }

  get hass() {
    return this._hass;
  }

  _bauen() {
    this._sprache = uiLang();
    const zeilen = FELDER.map(
      ([schluessel, beschriftung, hinweis]) => `
        <div class="ed-row">
          <span>${escHtml(T(beschriftung))}<em>${escHtml(T(hinweis))}</em></span>
          <input type="text" list="lpv-entities" data-feld="${schluessel}"
                 placeholder="sensor." autocomplete="off"/>
        </div>`
    ).join("");

    this.shadowRoot.innerHTML = `
      <style>${this._css()}</style>
      <div class="ed">
        <div class="ed-group">
          <h3>${T('Darstellung')}</h3>
          <div class="ed-row">
            <span>${T('Titel')}<em>${T('Ueberschrift der Karte')}</em></span>
            <input type="text" data-feld="title" data-oben="1"/>
          </div>
          <div class="ed-row">
            <span>${T('Schwelle')}<em>${T('ab wieviel Watt gilt etwas als aktiv')}</em></span>
            <input type="number" min="0" step="1" data-feld="schwelle" data-oben="1"/>
          </div>
          <div class="ed-row">
            <span>${T('Wallbox maximal')}<em>${T('fuer den Ladebalken am Fahrzeug, in W')}</em></span>
            <input type="number" min="0" step="100" data-feld="wallbox_max" data-oben="1"/>
          </div>
        </div>
        <div class="ed-group">
          <h3>${T('Im Hausverbrauch enthalten')}</h3>
          <p class="ed-note">${T('Angekreuztes wird vom Hausverbrauch abgezogen.\n          Was uebrig bleibt, steht im Unterverteiler.')}</p>
          <div class="ed-row ed-check">
            <input type="checkbox" data-feld="haus_enthaelt_wp" data-oben="1"/>
            <span>${T('Waermepumpe')}</span>
          </div>
          <div class="ed-row ed-check">
            <input type="checkbox" data-feld="haus_enthaelt_wb" data-oben="1"/>
            <span>${T('Wallbox')}</span>
          </div>
          <div class="ed-row ed-check">
            <input type="checkbox" data-feld="haus_enthaelt_neben" data-oben="1"/>
            <span>${T('Nebenhaus')}</span>
          </div>
        </div>
        <div class="ed-group">
          <h3>${T('Entitaeten')}</h3>
          ${zeilen}
        </div>
        <p class="ed-note">${T('Leere Felder bleiben in der Karte auf zwei Strichen stehen.\n        Ein roter Rahmen bedeutet, dass es diese Entitaet nicht gibt.')}</p>
        <datalist id="lpv-entities"></datalist>
      </div>`;

    this.shadowRoot.querySelectorAll("input").forEach((inp) => {
      inp.addEventListener("change", () => this._geaendert(inp));
      inp.addEventListener("blur", () => this._geaendert(inp));
    });

    this._listeFuellen();
  }

  _listeFuellen() {
    const liste = this.shadowRoot.getElementById("lpv-entities");
    if (!liste || !this._hass) return;
    liste.innerHTML = Object.keys(this._hass.states)
      .filter((id) => id.startsWith("sensor.") || id.startsWith("binary_sensor."))
      .sort()
      .map((id) => `<option value="${escHtml(id)}"></option>`)
      .join("");
  }

  _werteSetzen() {
    const ent = this._config.entities || {};
    const aktiv = this.shadowRoot.activeElement;
    this.shadowRoot.querySelectorAll("input").forEach((inp) => {
      const feld = inp.getAttribute("data-feld");
      const oben = inp.getAttribute("data-oben") === "1";
      const wert = oben ? this._config[feld] : ent[feld];
      if (inp.type === "checkbox") {
        inp.checked = wert !== false;
        return;
      }
      const neu = wert === undefined || wert === null ? "" : String(wert);
      /* Ein Feld, in dem gerade getippt wird, bleibt unberuehrt. */
      if (inp !== aktiv && inp.value !== neu) inp.value = neu;
      if (!oben) {
        const fehlt = Boolean(inp.value) && this._hass && !this._hass.states[inp.value];
        inp.classList.toggle("is-missing", Boolean(fehlt));
      }
    });
  }

  _geaendert(inp) {
    const feld = inp.getAttribute("data-feld");
    const oben = inp.getAttribute("data-oben") === "1";
    const roh = inp.value.trim();
    const neu = { ...this._config, entities: { ...(this._config.entities || {}) } };

    if (inp.type === "checkbox") {
      neu[feld] = inp.checked;
    } else if (oben) {
      if (roh === "") delete neu[feld];
      else neu[feld] = inp.type === "number" ? Number(roh) : roh;
    } else if (roh === "") {
      delete neu.entities[feld];
    } else {
      neu.entities[feld] = roh;
    }

    neu.type = "custom:lutarym-pv-card";
    this._config = neu;
    this._werteSetzen();
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: neu },
        bubbles: true,
        composed: true,
      })
    );
  }

  _css() {
    return `
      .ed { display: flex; flex-direction: column; gap: 18px; padding: 4px 0 8px; }
      .ed-group {
        border: 1px solid var(--divider-color, ${P.edgeSoft});
        border-radius: 10px; padding: 12px 14px 14px;
      }
      h3 {
        margin: 0 0 10px; font-size: 12px; letter-spacing: 0.14em;
        text-transform: uppercase; color: var(--secondary-text-color, #8A94A6);
      }
      .ed-row {
        display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr);
        align-items: center; gap: 12px; padding: 6px 0;
      }
      .ed-row > span {
        font-size: 14px; color: var(--primary-text-color, ${P.ink});
        display: flex; flex-direction: column;
      }
      .ed-row em {
        font-style: normal; font-size: 11px;
        color: var(--secondary-text-color, #8A94A6);
      }
      input[type="text"], input[type="number"] {
        width: 100%; box-sizing: border-box; padding: 8px 10px;
        border-radius: 8px; font-size: 14px; font-family: inherit;
        border: 1px solid var(--divider-color, ${P.edgeSoft});
        background: var(--card-background-color, #12181F);
        color: var(--primary-text-color, ${P.ink});
      }
      input.is-missing { border-color: ${P.red}; }
      .ed-check { grid-template-columns: auto 1fr; }
      input[type="checkbox"] { width: 18px; height: 18px; accent-color: var(--primary-color, #5A9BD8); }
      .ed-note {
        margin: 0; font-size: 12px; line-height: 1.5;
        color: var(--secondary-text-color, #8A94A6);
      }
      @media (max-width: 600px) {
        .ed-row { grid-template-columns: 1fr; align-items: stretch; }
      }
    `;
  }
}

/* ====================================================================== */
/*  REGISTRIERUNG                                                         */
/* ====================================================================== */

customElements.define("lutarym-pv-card", LutarymPvCard);
customElements.define("lutarym-pv-card-editor", LutarymPvCardEditor);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "lutarym-pv-card",
  name: "Photovoltaik Map by Lutarym",
  get description() { return T('Anlagenschema der Photovoltaik mit Dachanlage, Wechselrichter, Batterieturm, Wallbox mit Fahrzeug und Netzanschluss.'); },
  preview: true,
});

console.info(
  "%c LUTARYM-PV-CARD %c v" + PV_CARD_VERSION + " ",
  "background:#E0762E;color:#0D1219;font-weight:700",
  "background:#131A24;color:#E8EDF4"
);
