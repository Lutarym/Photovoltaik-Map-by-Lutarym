/**
 * lutarym-pv-card
 *
 * Photovoltaik-Anlagenschema mit animierten Datenflüssen.
 * Fronius Wechselrichter, Batteriespeicher, Verbraucher, Netzanbindung.
 *
 * Autor: Lutarym
 * Version: 1.0.0
 */

const CARD_VERSION = "1.0.0";

/* ====================================================================== */
/*  KONSTANTEN UND KONFIGURATION                                          */
/* ====================================================================== */

const L = {
  W: 1800,
  H: 900,
  PV_TOP: 80,
  PV_BOTTOM: 240,
  INVERTER_TOP: 80,
  INVERTER_BOTTOM: 240,
  WATTPILOT_TOP: 80,
  WATTPILOT_BOTTOM: 240,
  HEATPUMP_TOP: 80,
  HEATPUMP_BOTTOM: 240,
  BATTERY_TOP: 290,
  BATTERY_BOTTOM: 470,
  CONSUMERS_TOP: 520,
  CONSUMERS_BOTTOM: 720,
  SECONDARY_TOP: 520,
  SECONDARY_BOTTOM: 720,
  GRID_TOP: 520,
  GRID_BOTTOM: 720,
};

const POWER_COLORS = {
  producing: "#FFD700",
  consuming: "#10b981",
  charging: "#4B8AFF",
  discharging: "#FF6B5E",
  idle: "#C3D0E0",
  grid_export: "#51cf66",
  grid_import: "#ff6b6b",
};

const MODE_LABELS = {
  producing: "Erzeugung",
  consuming: "Verbrauch",
  storing: "Laden",
  discharging: "Entladen",
  idle: "Bereit",
  grid_export: "Einspeisung",
  grid_import: "Bezug",
};

/* ====================================================================== */
/*  HILFSFUNKTIONEN                                                       */
/* ====================================================================== */

function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v));
}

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

function attr(hass, entityId, key, fallback) {
  if (!hass || !entityId) return fallback;
  const st = hass.states[entityId];
  if (!st || st.attributes[key] === undefined) return fallback;
  return st.attributes[key];
}

function isOn(hass, entityId) {
  const s = rawState(hass, entityId);
  if (s === null) return null;
  if (s === "on" || s === "true") return true;
  if (s === "off" || s === "false" || s === "unknown" || s === "unavailable") return false;
  const n = parseFloat(s);
  return Number.isNaN(n) ? null : n > 0;
}

function fmt(value, digits) {
  if (value === null || value === undefined || Number.isNaN(value)) return "--";
  return value.toFixed(digits === undefined ? 1 : digits);
}

function formatPower(watts) {
  if (watts === null || watts === undefined || Number.isNaN(watts)) return "--";
  const w = Math.abs(parseFloat(watts));
  if (w >= 1000) return (w / 1000).toFixed(1) + " kW";
  return Math.round(w) + " W";
}

function friendly(hass, entityId) {
  return attr(hass, entityId, "friendly_name", entityId || "");
}

function escapeHtml(text) {
  return String(text === undefined || text === null ? "" : text).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
}

/* ====================================================================== */
/*  FRONIUS INTEGRATION ERKENNUNG                                         */
/* ====================================================================== */

const FRONIUS_TOPICS = {
  pv_power: "sensor.fronius_pv_power",
  inverter_power: "sensor.fronius_power_real",
  inverter_efficiency: "sensor.fronius_efficiency",
  inverter_state: "sensor.fronius_state_text",
};

const BATTERY_TOPICS = {
  capacity: "sensor.battery_soc",
  power: "sensor.battery_power",
  mode: "sensor.battery_mode",
  state: "sensor.battery_state",
  voltage: "sensor.battery_voltage",
  current: "sensor.battery_current",
};

const GRID_TOPICS = {
  import_power: "sensor.grid_import_power",
  export_power: "sensor.grid_export_power",
  import_total: "sensor.grid_import_total",
  export_total: "sensor.grid_export_total",
  frequency: "sensor.grid_frequency",
};

const WATTPILOT_TOPICS = {
  power: "sensor.wattpilot_power",
  status: "sensor.wattpilot_status",
  energy_today: "sensor.wattpilot_energy_today",
  car_connected: "binary_sensor.wattpilot_car_connected",
};

const HEATPUMP_TOPICS = {
  power: "sensor.heatpump_power",
  status: "sensor.heatpump_status",
  temperature: "sensor.heatpump_temperature",
  target: "sensor.heatpump_target",
};

const IMSYS_TOPICS = {
  power: "sensor.imsys_power",
  total: "sensor.imsys_total",
  today: "sensor.imsys_today",
};

const OTHER_TOPICS = {
  other_power: "sensor.other_consumers_power",
  secondary_house_power: "sensor.secondary_house_power",
  secondary_house_today: "sensor.secondary_house_today",
  secondary_house_temp: "sensor.secondary_house_temperature",
};

/* ====================================================================== */
/*  STANDARD-KONFIGURATION                                               */
/* ====================================================================== */

const DEFAULT_CONFIG = {
  type: "custom:lutarym-pv-card",
  title: "PV-Anlage",
  demo: false,
  animate: true,
  show_flows: true,
  show_energy_today: true,
  scale_power: 10000,
  decimal_places: 1,
  update_interval: 5000,
  entities: {},
};

/* ====================================================================== */
/*  KARTE KLASSE                                                          */
/* ====================================================================== */

class LutarymPvCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._built = false;
    this._config = null;
    this._hass = null;
    this._demo = null;
    this._lastUpdate = 0;
    this._updateInterval = null;
  }

  /* ---- Konfiguration ---- */

  static getConfigElement() {
    return document.createElement("lutarym-pv-card-editor");
  }

  static getStubConfig(hass) {
    return { ...DEFAULT_CONFIG };
  }

  setConfig(config) {
    if (!config) {
      throw new Error("Keine Konfiguration angegeben.");
    }

    this._config = {
      ...DEFAULT_CONFIG,
      ...config,
      entities: { ...config.entities || {} },
    };

    this._built = false;
    this._lastUpdate = 0;

    if (this._config.demo) {
      this._setupDemoMode();
    }

    if (this.shadowRoot) {
      this.shadowRoot.innerHTML = "";
    }

    if (this._hass) {
      this._render();
    }
  }

  set hass(hass) {
    this._hass = hass;

    if (!this._config) return;

    const now = Date.now();
    if (now - this._lastUpdate < (this._config.update_interval || 5000)) {
      return;
    }

    this._lastUpdate = now;
    this._render();
  }

  /* ---- Demo-Modus ---- */

  _setupDemoMode() {
    this._demo = {
      pv_power: Math.random() * 5000,
      inverter_power: Math.random() * 5000,
      battery_capacity: Math.random() * 100,
      battery_power: (Math.random() - 0.5) * 3000,
      wattpilot_power: Math.random() * 11000,
      heatpump_power: Math.random() * 8000,
      imsys_power: Math.random() * 3000,
      other_power: Math.random() * 2000,
      secondary_house_power: Math.random() * 3000,
      grid_import: Math.random() * 2000,
      grid_export: Math.random() * 5000,
    };
  }

  /* ---- Rendering ---- */

  _render() {
    if (this._built) return;

    this._buildSvg();
    this._buildStyles();
    this._built = true;

    this._update();
  }

  _buildSvg() {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", `0 0 ${L.W} ${L.H}`);
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.setAttribute("class", "pv-diagram");

    svg.innerHTML = `
      <defs>
        <linearGradient id="pvGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" style="stop-color:#FFD700;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#FFA500;stop-opacity:1" />
        </linearGradient>
        <linearGradient id="batteryGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" style="stop-color:#4B8AFF;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#2E5AC0;stop-opacity:1" />
        </linearGradient>
        <linearGradient id="gridGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#888;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#555;stop-opacity:1" />
        </linearGradient>
        <style>
          @keyframes flowAnimation {
            0% { stroke-dashoffset: 0; }
            100% { stroke-dashoffset: 30; }
          }
          .flow-line {
            stroke-dasharray: 5, 5;
            animation: flowAnimation 1s linear infinite;
          }
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.6; }
          }
          .pulse {
            animation: pulse 2s ease-in-out infinite;
          }
          @keyframes bubbleRise {
            0% { transform: translateY(0); opacity: 1; }
            100% { transform: translateY(-100px); opacity: 0; }
          }
          .bubble {
            animation: bubbleRise 2s ease-out infinite;
          }
        </style>
      </defs>

      <!-- Rahmen -->
      <rect x="20" y="20" width="${L.W - 40}" height="${L.H - 40}" fill="none" stroke="#ddd" stroke-width="2" rx="10"/>
      
      <!-- Titel -->
      <text x="40" y="50" font-size="24" font-weight="bold" fill="#333">${escapeHtml(this._config.title || "PV-Anlage")}</text>

      <!-- ===== OBERER BEREICH: ERZEUGUNG ===== -->
      
      <!-- PV PANEL -->
      <g class="pv-component">
        <rect x="60" y="${L.PV_TOP}" width="100" height="140" fill="url(#pvGradient)" stroke="#333" stroke-width="2" rx="5"/>
        <text x="110" y="210" text-anchor="middle" font-size="12" font-weight="bold">PV Panel</text>
        <text x="110" y="230" text-anchor="middle" font-size="14" fill="#d97706" font-weight="bold" class="pv-power">-- W</text>
      </g>

      <!-- FRONIUS WECHSELRICHTER -->
      <g class="inverter-component">
        <rect x="200" y="${L.INVERTER_TOP}" width="180" height="160" fill="#f0f0f0" stroke="#666" stroke-width="2" rx="8"/>
        <text x="290" y="110" text-anchor="middle" font-size="16" font-weight="bold" fill="#333">Fronius</text>
        <text x="290" y="135" text-anchor="middle" font-size="12" fill="#666">Wechselrichter</text>
        <text x="220" y="165" font-size="11" fill="#333">Leistung:</text>
        <text x="360" y="165" font-size="13" fill="#d97706" font-weight="bold" class="inverter-power">-- W</text>
        <text x="220" y="190" font-size="11" fill="#333">Effizienz:</text>
        <text x="360" y="190" font-size="13" fill="#059669" font-weight="bold" class="inverter-efficiency">-- %</text>
        <circle cx="240" cy="215" r="6" fill="#10b981" class="inverter-status-light pulse"/>
        <text x="260" y="220" font-size="12" fill="#333" class="inverter-status">Online</text>
      </g>

      <!-- WATTPILOT -->
      <g class="wattpilot-component">
        <rect x="420" y="${L.WATTPILOT_TOP}" width="140" height="160" fill="#e8f4f8" stroke="#0891b2" stroke-width="2" rx="8"/>
        <text x="490" y="110" text-anchor="middle" font-size="14" font-weight="bold" fill="#0891b2">Wattpilot</text>
        <text x="490" y="135" text-anchor="middle" font-size="11" fill="#666">Wallbox</text>
        <text x="440" y="165" font-size="11" fill="#333">Leistung:</text>
        <text x="535" y="165" font-size="13" fill="#0891b2" font-weight="bold" class="wattpilot-power">-- W</text>
        <text x="440" y="190" font-size="11" fill="#333">Status:</text>
        <text x="535" y="190" font-size="12" fill="#666" class="wattpilot-status">--</text>
      </g>

      <!-- WÄRMEPUMPE -->
      <g class="heatpump-component">
        <rect x="610" y="${L.HEATPUMP_TOP}" width="140" height="160" fill="#fce7f3" stroke="#be185d" stroke-width="2" rx="8"/>
        <text x="680" y="110" text-anchor="middle" font-size="14" font-weight="bold" fill="#be185d">Wärmepumpe</text>
        <text x="630" y="165" font-size="11" fill="#333">Leistung:</text>
        <text x="730" y="165" font-size="13" fill="#be185d" font-weight="bold" class="heatpump-power">-- W</text>
        <text x="630" y="190" font-size="11" fill="#333">Status:</text>
        <text x="730" y="190" font-size="12" fill="#666" class="heatpump-status">--</text>
      </g>

      <!-- ===== MITTLERER BEREICH: SPEICHERUNG ===== -->

      <!-- BATTERIE -->
      <g class="battery-component">
        <rect x="800" y="${L.BATTERY_TOP}" width="160" height="180" fill="url(#batteryGradient)" stroke="#1e40af" stroke-width="2" rx="8"/>
        <text x="880" y="320" text-anchor="middle" font-size="14" font-weight="bold" fill="white">Batterie</text>
        
        <!-- Kapazitäts-Balken -->
        <rect x="820" y="350" width="120" height="30" fill="rgba(255,255,255,0.2)" stroke="white" stroke-width="2" rx="5"/>
        <rect x="822" y="352" width="116" height="26" fill="rgba(0,255,0,0.3)" rx="3" class="battery-level"/>
        
        <text x="880" y="415" text-anchor="middle" font-size="12" fill="white" class="battery-capacity">-- %</text>
        <text x="880" y="435" text-anchor="middle" font-size="11" fill="rgba(255,255,255,0.8)">Kapazität</text>
        <text x="820" y="465" font-size="11" fill="white">Leistung:</text>
        <text x="950" y="465" font-size="12" fill="#10b981" font-weight="bold" class="battery-power">-- W</text>
      </g>

      <!-- ===== UNTERER BEREICH: VERBRAUCH ===== -->

      <!-- VERBRAUCHER -->
      <g class="consumers-component">
        <rect x="60" y="${L.CONSUMERS_TOP}" width="200" height="200" fill="#fef3c7" stroke="#f59e0b" stroke-width="2" rx="8"/>
        <text x="160" y="550" text-anchor="middle" font-size="14" font-weight="bold" fill="#b45309">Verbraucher</text>
        
        <rect x="80" y="570" width="160" height="50" fill="rgba(255,255,255,0.7)" stroke="#f59e0b" stroke-width="1" rx="4"/>
        <text x="100" y="590" font-size="11" fill="#333">Imsys Stromzähler</text>
        <text x="290" y="590" font-size="12" fill="#f59e0b" font-weight="bold" class="imsys-power">-- W</text>
        
        <rect x="80" y="630" width="160" height="50" fill="rgba(255,255,255,0.7)" stroke="#f59e0b" stroke-width="1" rx="4"/>
        <text x="100" y="650" font-size="11" fill="#333">Sonstige</text>
        <text x="290" y="650" font-size="12" fill="#f59e0b" font-weight="bold" class="other-consumers">-- W</text>
      </g>

      <!-- NEBENHAUS -->
      <g class="secondary-component">
        <rect x="320" y="${L.SECONDARY_TOP}" width="200" height="200" fill="#dbeafe" stroke="#0284c7" stroke-width="2" rx="8"/>
        <text x="420" y="550" text-anchor="middle" font-size="14" font-weight="bold" fill="#075985">Nebenhaus</text>
        
        <rect x="340" y="570" width="160" height="50" fill="rgba(255,255,255,0.7)" stroke="#0284c7" stroke-width="1" rx="4"/>
        <text x="360" y="590" font-size="11" fill="#333">Verbrauch</text>
        <text x="490" y="590" font-size="12" fill="#0284c7" font-weight="bold" class="secondary-power">-- W</text>
        
        <rect x="340" y="630" width="160" height="50" fill="rgba(255,255,255,0.7)" stroke="#0284c7" stroke-width="1" rx="4"/>
        <text x="360" y="650" font-size="11" fill="#333">Temperatur</text>
        <text x="490" y="650" font-size="12" fill="#0284c7" font-weight="bold" class="secondary-temp">-- °C</text>
      </g>

      <!-- STROMZÄHLER / NETZ -->
      <g class="grid-component">
        <rect x="600" y="${L.GRID_TOP}" width="380" height="200" fill="url(#gridGradient)" stroke="#444" stroke-width="2" rx="8"/>
        <text x="790" y="550" text-anchor="middle" font-size="14" font-weight="bold" fill="white">Stromzähler / Netz</text>
        
        <rect x="620" y="570" width="160" height="60" fill="rgba(0,0,0,0.2)" stroke="rgba(255,255,255,0.5)" stroke-width="1" rx="4"/>
        <text x="640" y="595" font-size="12" fill="white" font-weight="bold">Netzstrom Bezug</text>
        <text x="760" y="595" font-size="13" fill="#ff6b6b" font-weight="bold" class="grid-import">-- W</text>
        
        <rect x="820" y="570" width="160" height="60" fill="rgba(0,0,0,0.2)" stroke="rgba(255,255,255,0.5)" stroke-width="1" rx="4"/>
        <text x="840" y="595" font-size="12" fill="white" font-weight="bold">Einspeisung</text>
        <text x="960" y="595" font-size="13" fill="#51cf66" font-weight="bold" class="grid-export">-- W</text>
        
        <rect x="1020" y="570" width="140" height="60" fill="rgba(0,0,0,0.2)" stroke="rgba(255,255,255,0.5)" stroke-width="1" rx="4"/>
        <text x="1040" y="595" font-size="12" fill="white" font-weight="bold">Eigenverbrauch</text>
        <text x="1090" y="615" font-size="13" fill="#ffd700" font-weight="bold" class="self-consumption">-- %</text>
      </g>

      <!-- FLUSSLINIEN (animiert) -->
      <line x1="160" y1="220" x2="290" y2="160" stroke="#ffc44d" stroke-width="3" class="flow-line" opacity="0.7"/>
      <text x="220" y="180" font-size="11" fill="#f59e0b" font-weight="bold" class="flow-pv-to-inv">0 W</text>

      <line x1="380" y1="160" x2="880" y2="290" stroke="#4B8AFF" stroke-width="3" class="flow-line" opacity="0.7"/>
      <text x="600" y="210" font-size="11" fill="#2563eb" font-weight="bold" class="flow-inv-to-bat">0 W</text>

      <line x1="880" y1="470" x2="260" y2="520" stroke="#10b981" stroke-width="3" class="flow-line" opacity="0.7"/>
      <text x="550" y="490" font-size="11" fill="#059669" font-weight="bold" class="flow-bat-to-con">0 W</text>

      <line x1="290" y1="240" x2="160" y2="520" stroke="#ffc44d" stroke-width="3" class="flow-line" opacity="0.7"/>
      <text x="210" y="370" font-size="11" fill="#f59e0b" font-weight="bold" class="flow-inv-to-con">0 W</text>

      <line x1="380" y1="240" x2="700" y2="520" stroke="#51cf66" stroke-width="3" class="flow-line" opacity="0.7"/>
      <text x="530" y="370" font-size="11" fill="#059669" font-weight="bold" class="flow-to-grid">0 W</text>

      <line x1="850" y1="520" x2="400" y2="280" stroke="#ff6b6b" stroke-width="3" class="flow-line" opacity="0.7"/>
      <text x="600" y="380" font-size="11" fill="#dc2626" font-weight="bold" class="flow-from-grid">0 W</text>

      <!-- Version -->
      <text x="${L.W - 100}" y="${L.H - 20}" font-size="10" fill="#999">v${CARD_VERSION}</text>
    `;

    this.shadowRoot.appendChild(svg);
  }

  _buildStyles() {
    const style = document.createElement("style");
    style.textContent = `
      :host {
        --card-background: #fafafa;
      }

      ha-card {
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        border-radius: 12px;
        background: var(--card-background);
      }

      .pv-diagram {
        width: 100%;
        height: auto;
        max-width: 1800px;
        display: block;
      }

      .component-container {
        padding: 16px;
      }

      text {
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        user-select: none;
      }

      .pulse {
        animation: pulse 2s ease-in-out infinite;
      }

      @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.6; }
      }
    `;

    this.shadowRoot.appendChild(style);
  }

  /* ---- Update-Logik ---- */

  _update() {
    if (!this._hass) return;

    const entities = this._config.entities || {};

    // Daten auslesen
    const pvPower = this._demo ? this._demo.pv_power : numState(this._hass, entities.pv_power) || 0;
    const inverterPower = this._demo ? this._demo.inverter_power : numState(this._hass, entities.inverter_power) || 0;
    const inverterEfficiency = this._demo ? 96 : numState(this._hass, entities.inverter_efficiency) || 0;
    
    const wattpilotPower = this._demo ? this._demo.wattpilot_power : numState(this._hass, entities.wattpilot_power) || 0;
    const wattpilotStatus = this._demo ? "Laden" : rawState(this._hass, entities.wattpilot_status) || "--";
    
    const heatpumpPower = this._demo ? this._demo.heatpump_power : numState(this._hass, entities.heatpump_power) || 0;
    const heatpumpStatus = this._demo ? "An" : rawState(this._hass, entities.heatpump_status) || "--";
    
    const batteryCapacity = this._demo ? this._demo.battery_capacity : numState(this._hass, entities.battery_capacity) || 0;
    const batteryPower = this._demo ? this._demo.battery_power : numState(this._hass, entities.battery_power) || 0;
    
    const imsysPower = this._demo ? this._demo.imsys_power : numState(this._hass, entities.imsys_power) || 0;
    const otherConsumers = this._demo ? this._demo.other_power : numState(this._hass, entities.other_power) || 0;
    
    const secondaryHousePower = this._demo ? this._demo.secondary_house_power : numState(this._hass, entities.secondary_house_power) || 0;
    const secondaryHouseTemp = this._demo ? "22.5" : fmt(numState(this._hass, entities.secondary_house_temp) || 0, 1);
    
    const gridImport = this._demo ? this._demo.grid_import : numState(this._hass, entities.grid_import) || 0;
    const gridExport = this._demo ? this._demo.grid_export : numState(this._hass, entities.grid_export) || 0;

    // Berechnungen
    const totalConsumed = Math.abs(imsysPower) + Math.abs(otherConsumers) + Math.abs(heatpumpPower) + Math.abs(wattpilotPower) + Math.abs(secondaryHousePower);
    const selfConsumption = pvPower > 0 ? Math.round((totalConsumed / pvPower) * 100) : 0;

    // DOM-Updates
    this._setText(".pv-power", formatPower(pvPower));
    this._setText(".inverter-power", formatPower(inverterPower));
    this._setText(".inverter-efficiency", fmt(inverterEfficiency, 1) + " %");
    this._setText(".inverter-status", inverterPower > 100 ? "Online" : "Offline");

    this._setText(".wattpilot-power", formatPower(wattpilotPower));
    this._setText(".wattpilot-status", escapeHtml(wattpilotStatus));

    this._setText(".heatpump-power", formatPower(heatpumpPower));
    this._setText(".heatpump-status", escapeHtml(heatpumpStatus));

    this._setText(".battery-capacity", fmt(batteryCapacity, 0) + " %");
    this._setText(".battery-power", formatPower(Math.abs(batteryPower)));
    this._updateBatteryLevel(batteryCapacity);

    this._setText(".imsys-power", formatPower(imsysPower));
    this._setText(".other-consumers", formatPower(otherConsumers));
    this._setText(".secondary-power", formatPower(secondaryHousePower));
    this._setText(".secondary-temp", escapeHtml(secondaryHouseTemp) + " °C");

    this._setText(".grid-import", formatPower(gridImport));
    this._setText(".grid-export", formatPower(gridExport));
    this._setText(".self-consumption", selfConsumption + " %");

    // Flow-Linien
    this._setText(".flow-pv-to-inv", formatPower(pvPower));
    this._setText(".flow-inv-to-bat", batteryPower > 0 ? "+" + formatPower(batteryPower) : formatPower(batteryPower));
    this._setText(".flow-bat-to-con", formatPower(Math.max(0, batteryPower * -1)));
    this._setText(".flow-inv-to-con", formatPower(totalConsumed));
    this._setText(".flow-to-grid", formatPower(gridExport));
    this._setText(".flow-from-grid", formatPower(gridImport));
  }

  _setText(selector, text) {
    const el = this.shadowRoot.querySelector(selector);
    if (el) {
      el.textContent = text;
    }
  }

  _updateBatteryLevel(capacity) {
    const el = this.shadowRoot.querySelector(".battery-level");
    if (el) {
      const width = clamp((capacity / 100) * 116, 2, 116);
      el.setAttribute("width", width.toString());
    }
  }

  /* ---- Hilfsfunktionen ---- */

  getCardSize() {
    return 4;
  }

  static getConfigElement() {
    return document.createElement("lutarym-pv-card-editor");
  }
}

customElements.define("lutarym-pv-card", LutarymPvCard);
