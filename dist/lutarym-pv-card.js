/**
 * lutarym-photovoltaic-card
 *
 * Photovoltaik-Anlagenschema mit animierten Energieflüssen.
 * Fronius Wechselrichter, Batteriespeicher, Verbraucher, Netzanbindung.
 *
 * Autor: Lutarym
 * Version: 1.0.0
 */

const CARD_VERSION = "1.0.0";

/* ====================================================================== */
/*  KONSTANTEN                                                            */
/* ====================================================================== */

const L = {
  W: 1800,
  H: 900,
};

const COLORS = {
  pv: "#FFD700",
  battery_charge: "#4B8AFF",
  battery_discharge: "#FF6B5E",
  grid_export: "#51cf66",
  grid_import: "#ff6b6b",
  consumer: "#f59e0b",
  neutral: "#C3D0E0",
};

/* ====================================================================== */
/*  HILFSFUNKTIONEN                                                       */
/* ====================================================================== */

function numState(hass, entityId) {
  if (!hass || !entityId) return null;
  const st = hass.states[entityId];
  if (!st) return null;
  const v = parseFloat(st.state);
  return Number.isNaN(v) ? null : v;
}

function rawState(hass, entityId) {
  if (!hass || !entityId) return null;
  const st = hass.states[entityId];
  return st ? st.state : null;
}

function fmt(value, digits) {
  if (value === null || value === undefined || Number.isNaN(value)) return "--";
  return value.toFixed(digits === undefined ? 1 : digits);
}

function formatPower(watts) {
  if (watts === null || watts === undefined || Number.isNaN(watts)) return "--";
  const w = Math.abs(parseFloat(watts));
  if (w >= 1000) return (w / 1000).toFixed(1) + "k";
  return Math.round(w).toString();
}

/* ====================================================================== */
/*  ENTITY MAPPING FÜR FRONIUS UND PV-KOMPONENTEN                        */
/* ====================================================================== */

const DEFAULT_ENTITIES = {
  fronius_pv_power: "sensor.fronius_pv_power",
  fronius_inverter_power: "sensor.fronius_power_real",
  fronius_efficiency: "sensor.fronius_efficiency",
  
  battery_soc: "sensor.battery_soc",
  battery_power: "sensor.battery_power",
  
  wattpilot_power: "sensor.wattpilot_power",
  wattpilot_status: "sensor.wattpilot_status",
  
  heatpump_power: "sensor.heatpump_power",
  heatpump_status: "sensor.heatpump_status",
  
  imsys_power: "sensor.imsys_power",
  other_consumers: "sensor.other_consumers_power",
  
  secondary_house_power: "sensor.secondary_house_power",
  secondary_house_temp: "sensor.secondary_house_temperature",
  
  grid_import: "sensor.grid_import_power",
  grid_export: "sensor.grid_export_power",
};

const DEFAULT_CONFIG = {
  type: "custom:lutarym-photovoltaic-card",
  title: "PV-Anlage",
  entities: DEFAULT_ENTITIES,
  demo: false,
  animate: true,
};

/* ====================================================================== */
/*  KARTE KLASSE                                                          */
/* ====================================================================== */

class LutarymPhotovoltaicCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = null;
    this._hass = null;
    this._built = false;
  }

  static getConfigElement() {
    return document.createElement("lutarym-photovoltaic-card-editor");
  }

  static getStubConfig(hass) {
    return DEFAULT_CONFIG;
  }

  setConfig(config) {
    if (!config) {
      throw new Error("Keine Konfiguration");
    }
    this._config = { ...DEFAULT_CONFIG, ...config };
    this._built = false;
    if (this.shadowRoot) {
      this.shadowRoot.innerHTML = "";
    }
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    
    if (!this._built) {
      this._render();
      this._built = true;
    }
    this._update();
  }

  _render() {
    const card = document.createElement("ha-card");
    card.setAttribute("header", this._config.title || "PV-Anlage");

    const container = document.createElement("div");
    container.className = "card-content";

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", `0 0 ${L.W} ${L.H}`);
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.setAttribute("class", "diagram");

    svg.innerHTML = this._buildSvgContent();

    container.appendChild(svg);
    card.appendChild(container);

    const style = document.createElement("style");
    style.textContent = `
      ha-card {
        overflow: hidden;
      }

      .card-content {
        padding: 16px;
        background: #fafafa;
      }

      .diagram {
        width: 100%;
        height: auto;
        display: block;
      }

      @keyframes flow {
        0% { stroke-dashoffset: 0; }
        100% { stroke-dashoffset: 30; }
      }

      .flow-line {
        stroke-dasharray: 5, 5;
        animation: flow 1s linear infinite;
      }

      @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.6; }
      }

      .pulse {
        animation: pulse 2s ease-in-out infinite;
      }
    `;

    this.shadowRoot.appendChild(card);
    this.shadowRoot.appendChild(style);
  }

  _buildSvgContent() {
    return `
      <defs>
        <linearGradient id="pvGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" style="stop-color:#FFD700;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#FFA500;stop-opacity:1" />
        </linearGradient>
        <linearGradient id="batteryGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" style="stop-color:#4B8AFF;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#2E5AC0;stop-opacity:1" />
        </linearGradient>
        <linearGradient id="gridGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#888;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#555;stop-opacity:1" />
        </linearGradient>
        <style>
          @keyframes flow {
            0% { stroke-dashoffset: 0; }
            100% { stroke-dashoffset: 30; }
          }
          .flow-line {
            stroke-dasharray: 5, 5;
            animation: flow 1s linear infinite;
          }
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.6; }
          }
          .pulse { animation: pulse 2s ease-in-out infinite; }
        </style>
      </defs>

      <!-- Rahmen -->
      <rect x="20" y="20" width="1760" height="860" fill="none" stroke="#ddd" stroke-width="2" rx="10"/>
      
      <!-- Titel -->
      <text x="40" y="50" font-size="20" font-weight="bold" fill="#333">PV-Anlage Übersicht</text>

      <!-- ========== OBEN: ERZEUGUNG ========== -->

      <!-- PV-PANEL -->
      <g>
        <rect x="60" y="80" width="100" height="120" fill="url(#pvGrad)" stroke="#333" stroke-width="2" rx="5"/>
        <text x="110" y="150" text-anchor="middle" font-size="12" fill="#333">PV Panel</text>
        <text x="110" y="170" text-anchor="middle" font-size="14" fill="#d97706" font-weight="bold" class="pv-power">-- W</text>
      </g>

      <!-- FRONIUS -->
      <g>
        <rect x="220" y="80" width="160" height="120" fill="#f0f0f0" stroke="#666" stroke-width="2" rx="8"/>
        <text x="300" y="105" text-anchor="middle" font-size="13" font-weight="bold">Fronius</text>
        <text x="300" y="125" text-anchor="middle" font-size="11" fill="#666">Wechselrichter</text>
        <text x="240" y="150" font-size="10" fill="#333">Leistung:</text>
        <text x="350" y="150" font-size="11" fill="#d97706" font-weight="bold" class="inv-power">-- W</text>
        <circle cx="260" cy="170" r="5" fill="#10b981" class="inv-status pulse"/>
      </g>

      <!-- WATTPILOT -->
      <g>
        <rect x="440" y="80" width="140" height="120" fill="#e8f4f8" stroke="#0891b2" stroke-width="2" rx="8"/>
        <text x="510" y="105" text-anchor="middle" font-size="12" font-weight="bold" fill="#0891b2">Wattpilot</text>
        <text x="510" y="125" text-anchor="middle" font-size="10" fill="#666">Wallbox</text>
        <text x="460" y="150" font-size="10" fill="#333">Leistung:</text>
        <text x="560" y="150" font-size="11" fill="#0891b2" font-weight="bold" class="wtp-power">-- W</text>
      </g>

      <!-- WÄRMEPUMPE -->
      <g>
        <rect x="640" y="80" width="140" height="120" fill="#fce7f3" stroke="#be185d" stroke-width="2" rx="8"/>
        <text x="710" y="105" text-anchor="middle" font-size="12" font-weight="bold" fill="#be185d">Wärmepumpe</text>
        <text x="660" y="150" font-size="10" fill="#333">Leistung:</text>
        <text x="760" y="150" font-size="11" fill="#be185d" font-weight="bold" class="hp-power">-- W</text>
      </g>

      <!-- ========== MITTE: SPEICHERUNG ========== -->

      <!-- BATTERIE -->
      <g>
        <rect x="880" y="280" width="140" height="160" fill="url(#batteryGrad)" stroke="#1e40af" stroke-width="2" rx="8"/>
        <text x="950" y="305" text-anchor="middle" font-size="12" font-weight="bold" fill="white">Batterie</text>
        
        <!-- Kapazitäts-Balken -->
        <rect x="895" y="330" width="110" height="25" fill="rgba(255,255,255,0.2)" stroke="white" stroke-width="2" rx="4"/>
        <rect x="897" y="332" width="106" height="21" fill="rgba(0,255,0,0.4)" rx="3" class="bat-level"/>
        
        <text x="950" y="390" text-anchor="middle" font-size="11" fill="white" class="bat-soc">-- %</text>
        <text x="895" y="415" font-size="10" fill="white">Power:</text>
        <text x="1020" y="415" font-size="10" fill="#10b981" class="bat-power">-- W</text>
      </g>

      <!-- ========== UNTEN: VERBRAUCH ========== -->

      <!-- VERBRAUCHER -->
      <g>
        <rect x="60" y="520" width="180" height="160" fill="#fef3c7" stroke="#f59e0b" stroke-width="2" rx="8"/>
        <text x="150" y="545" text-anchor="middle" font-size="11" font-weight="bold" fill="#b45309">Verbraucher</text>
        
        <rect x="75" y="560" width="150" height="45" fill="rgba(255,255,255,0.8)" stroke="#f59e0b" stroke-width="1" rx="3"/>
        <text x="85" y="575" font-size="9" fill="#333">Imsys</text>
        <text x="200" y="575" font-size="10" fill="#f59e0b" font-weight="bold" class="imsys-power">-- W</text>
        
        <rect x="75" y="620" width="150" height="45" fill="rgba(255,255,255,0.8)" stroke="#f59e0b" stroke-width="1" rx="3"/>
        <text x="85" y="635" font-size="9" fill="#333">Sonstige</text>
        <text x="200" y="635" font-size="10" fill="#f59e0b" font-weight="bold" class="other-power">-- W</text>
      </g>

      <!-- NEBENHAUS -->
      <g>
        <rect x="310" y="520" width="180" height="160" fill="#dbeafe" stroke="#0284c7" stroke-width="2" rx="8"/>
        <text x="400" y="545" text-anchor="middle" font-size="11" font-weight="bold" fill="#075985">Nebenhaus</text>
        
        <rect x="325" y="560" width="150" height="45" fill="rgba(255,255,255,0.8)" stroke="#0284c7" stroke-width="1" rx="3"/>
        <text x="335" y="575" font-size="9" fill="#333">Verbrauch</text>
        <text x="450" y="575" font-size="10" fill="#0284c7" font-weight="bold" class="sec-power">-- W</text>
        
        <rect x="325" y="620" width="150" height="45" fill="rgba(255,255,255,0.8)" stroke="#0284c7" stroke-width="1" rx="3"/>
        <text x="335" y="635" font-size="9" fill="#333">Temperatur</text>
        <text x="450" y="635" font-size="10" fill="#0284c7" font-weight="bold" class="sec-temp">-- °C</text>
      </g>

      <!-- NETZ -->
      <g>
        <rect x="650" y="520" width="330" height="160" fill="url(#gridGrad)" stroke="#444" stroke-width="2" rx="8"/>
        <text x="815" y="545" text-anchor="middle" font-size="11" font-weight="bold" fill="white">Stromzähler / Netz</text>
        
        <rect x="665" y="560" width="150" height="45" fill="rgba(0,0,0,0.3)" stroke="rgba(255,255,255,0.4)" stroke-width="1" rx="3"/>
        <text x="675" y="575" font-size="9" fill="white" font-weight="bold">Bezug</text>
        <text x="800" y="575" font-size="10" fill="#ff6b6b" font-weight="bold" class="grid-import">-- W</text>
        
        <rect x="835" y="560" width="130" height="45" fill="rgba(0,0,0,0.3)" stroke="rgba(255,255,255,0.4)" stroke-width="1" rx="3"/>
        <text x="845" y="575" font-size="9" fill="white" font-weight="bold">Einspeisung</text>
        <text x="950" y="575" font-size="10" fill="#51cf66" font-weight="bold" class="grid-export">-- W</text>
      </g>

      <!-- ========== ENERGIE-FLÜSSE ========== -->
      <!-- PV -> Inverter -->
      <line x1="160" y1="140" x2="220" y2="120" stroke="#ffc44d" stroke-width="2" class="flow-line" opacity="0.8"/>

      <!-- Inverter -> Batterie -->
      <line x1="380" y1="120" x2="880" y2="340" stroke="#4B8AFF" stroke-width="2" class="flow-line" opacity="0.8"/>

      <!-- Batterie -> Verbraucher -->
      <line x1="880" y1="440" x2="240" y2="520" stroke="#10b981" stroke-width="2" class="flow-line" opacity="0.8"/>

      <!-- Inverter -> Verbraucher -->
      <line x1="300" y1="200" x2="150" y2="520" stroke="#ffc44d" stroke-width="2" class="flow-line" opacity="0.8"/>

      <!-- Inverter -> Netz (Export) -->
      <line x1="380" y1="200" x2="815" y2="520" stroke="#51cf66" stroke-width="2" class="flow-line" opacity="0.8"/>

      <!-- Netz -> Verbraucher (Import) -->
      <line x1="665" y1="500" x2="400" y2="240" stroke="#ff6b6b" stroke-width="2" class="flow-line" opacity="0.8"/>

      <!-- Version -->
      <text x="1700" y="870" font-size="9" fill="#999">v${CARD_VERSION}</text>
    `;
  }

  _update() {
    const ent = this._config.entities || {};

    const pvPower = numState(this._hass, ent.fronius_pv_power) || 0;
    const invPower = numState(this._hass, ent.fronius_inverter_power) || 0;
    const invEff = numState(this._hass, ent.fronius_efficiency) || 0;
    
    const wtpPower = numState(this._hass, ent.wattpilot_power) || 0;
    const hpPower = numState(this._hass, ent.heatpump_power) || 0;
    
    const batSoc = numState(this._hass, ent.battery_soc) || 0;
    const batPower = numState(this._hass, ent.battery_power) || 0;
    
    const imsysPower = numState(this._hass, ent.imsys_power) || 0;
    const otherPower = numState(this._hass, ent.other_consumers) || 0;
    const secPower = numState(this._hass, ent.secondary_house_power) || 0;
    const secTemp = numState(this._hass, ent.secondary_house_temp) || 0;
    
    const gridImport = numState(this._hass, ent.grid_import) || 0;
    const gridExport = numState(this._hass, ent.grid_export) || 0;

    // DOM Updates
    this._setText(".pv-power", formatPower(pvPower) + " W");
    this._setText(".inv-power", formatPower(invPower) + " W");
    this._setText(".wtp-power", formatPower(wtpPower) + " W");
    this._setText(".hp-power", formatPower(hpPower) + " W");
    
    this._setText(".bat-soc", fmt(batSoc, 0) + " %");
    this._setText(".bat-power", formatPower(Math.abs(batPower)) + " W");
    
    this._setText(".imsys-power", formatPower(imsysPower) + " W");
    this._setText(".other-power", formatPower(otherPower) + " W");
    this._setText(".sec-power", formatPower(secPower) + " W");
    this._setText(".sec-temp", fmt(secTemp, 1) + " °C");
    
    this._setText(".grid-import", formatPower(gridImport) + " W");
    this._setText(".grid-export", formatPower(gridExport) + " W");

    // Battery Level Bar
    const batLevelEl = this.shadowRoot.querySelector(".bat-level");
    if (batLevelEl) {
      const width = Math.max(2, Math.min(106, (batSoc / 100) * 106));
      batLevelEl.setAttribute("width", width);
    }

    // Status Light
    const statusLight = this.shadowRoot.querySelector(".inv-status");
    if (statusLight) {
      statusLight.setAttribute("fill", invPower > 100 ? "#10b981" : "#6b7280");
    }
  }

  _setText(selector, text) {
    const el = this.shadowRoot.querySelector(selector);
    if (el) el.textContent = text;
  }

  getCardSize() {
    return 4;
  }
}

/* ====================================================================== */
/*  EDITOR                                                               */
/* ====================================================================== */

class LutarymPhotovoltaicCardEditor extends HTMLElement {
  setHass(hass) {
    this.hass = hass;
  }

  setConfig(config) {
    this.config = config;
  }

  connectedCallback() {
    this.innerHTML = `
      <div style="padding: 16px; color: #333;">
        <p style="margin: 0 0 16px 0; font-size: 14px;">
          <strong>Lutarym Photovoltaik Card</strong><br/>
          Konfigurieren Sie die Entitäten im YAML.
        </p>
      </div>
    `;
  }
}

/* ====================================================================== */
/*  REGISTRIERUNG                                                        */
/* ====================================================================== */

customElements.define("lutarym-photovoltaic-card", LutarymPhotovoltaicCard);
customElements.define("lutarym-photovoltaic-card-editor", LutarymPhotovoltaicCardEditor);
