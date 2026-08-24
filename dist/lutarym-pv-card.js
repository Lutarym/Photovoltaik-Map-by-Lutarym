/**
 * Lutarym Photovoltaic Card v1.0.0
 * Eigener Code für PV-Anlagen mit Fronius, Batterie, Verbraucher, Netz
 */

const CARD_VERSION = "1.0.0";

class LutarymPhotovoltaicCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  setConfig(config) {
    this.config = config || {};
  }

  set hass(hass) {
    this.hass = hass;
    
    if (!this._rendered) {
      this.render();
      this._rendered = true;
    }
    this.update();
  }

  render() {
    const html = `
      <ha-card header="${this.config.title || 'PV-Anlage'}">
        <div class="card-content">
          <svg viewBox="0 0 1800 900" class="pv-svg">
            <defs>
              <linearGradient id="pvGrad">
                <stop offset="0%" stop-color="#FFD700"/>
                <stop offset="100%" stop-color="#FFA500"/>
              </linearGradient>
              <style>
                @keyframes flow { 0% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: 30; } }
                .flow { stroke-dasharray: 5,5; animation: flow 1s linear infinite; }
              </style>
            </defs>

            <rect x="20" y="20" width="1760" height="860" fill="none" stroke="#ddd" stroke-width="2" rx="10"/>
            
            <!-- PV PANEL -->
            <rect x="60" y="80" width="100" height="120" fill="url(#pvGrad)" stroke="#333" stroke-width="2" rx="5"/>
            <text x="110" y="150" text-anchor="middle" font-size="12" fill="#333">PV</text>
            <text x="110" y="170" text-anchor="middle" font-size="13" class="pv-w">0W</text>

            <!-- FRONIUS -->
            <rect x="220" y="80" width="160" height="120" fill="#f0f0f0" stroke="#666" stroke-width="2" rx="8"/>
            <text x="300" y="110" text-anchor="middle" font-size="12">Fronius</text>
            <text x="240" y="140" font-size="10">Leistung:</text>
            <text x="340" y="140" font-size="11" class="inv-w">0W</text>
            <circle cx="260" cy="165" r="5" fill="#10b981"/>

            <!-- WATTPILOT -->
            <rect x="440" y="80" width="140" height="120" fill="#e8f4f8" stroke="#0891b2" stroke-width="2" rx="8"/>
            <text x="510" y="110" text-anchor="middle" font-size="11" fill="#0891b2">Wattpilot</text>
            <text x="460" y="140" font-size="10">Leistung:</text>
            <text x="560" y="140" font-size="11" class="wtp-w">0W</text>

            <!-- WÄRMEPUMPE -->
            <rect x="640" y="80" width="140" height="120" fill="#fce7f3" stroke="#be185d" stroke-width="2" rx="8"/>
            <text x="710" y="110" text-anchor="middle" font-size="11" fill="#be185d">Wärmepumpe</text>
            <text x="660" y="140" font-size="10">Leistung:</text>
            <text x="760" y="140" font-size="11" class="hp-w">0W</text>

            <!-- BATTERIE -->
            <rect x="880" y="280" width="140" height="160" fill="#4B8AFF" stroke="#1e40af" stroke-width="2" rx="8"/>
            <text x="950" y="310" text-anchor="middle" font-size="12" fill="white">Batterie</text>
            <rect x="895" y="330" width="110" height="25" fill="rgba(255,255,255,0.2)" stroke="white" stroke-width="2" rx="4"/>
            <rect x="897" y="332" width="106" height="21" fill="rgba(0,255,0,0.4)" rx="3" class="bat-bar"/>
            <text x="950" y="390" text-anchor="middle" font-size="11" fill="white" class="bat-soc">0%</text>

            <!-- VERBRAUCHER -->
            <rect x="60" y="520" width="180" height="160" fill="#fef3c7" stroke="#f59e0b" stroke-width="2" rx="8"/>
            <text x="150" y="545" text-anchor="middle" font-size="11">Verbraucher</text>
            <text x="75" y="575" font-size="9">Imsys:</text>
            <text x="200" y="575" font-size="10" class="imsys-w">0W</text>
            <text x="75" y="625" font-size="9">Sonstige:</text>
            <text x="200" y="625" font-size="10" class="other-w">0W</text>

            <!-- NEBENHAUS -->
            <rect x="310" y="520" width="180" height="160" fill="#dbeafe" stroke="#0284c7" stroke-width="2" rx="8"/>
            <text x="400" y="545" text-anchor="middle" font-size="11">Nebenhaus</text>
            <text x="325" y="575" font-size="9">Verbrauch:</text>
            <text x="450" y="575" font-size="10" class="sec-w">0W</text>
            <text x="325" y="625" font-size="9">Temperatur:</text>
            <text x="450" y="625" font-size="10" class="sec-t">0°C</text>

            <!-- NETZ -->
            <rect x="650" y="520" width="330" height="160" fill="#888" stroke="#444" stroke-width="2" rx="8"/>
            <text x="815" y="545" text-anchor="middle" font-size="11" fill="white">Stromzähler / Netz</text>
            <text x="665" y="575" font-size="9" fill="white">Bezug:</text>
            <text x="800" y="575" font-size="10" fill="#ff6b6b" class="grid-i">0W</text>
            <text x="835" y="575" font-size="9" fill="white">Export:</text>
            <text x="950" y="575" font-size="10" fill="#51cf66" class="grid-e">0W</text>

            <!-- FLÜSSE -->
            <line x1="160" y1="140" x2="220" y2="120" stroke="#ffc44d" stroke-width="2" class="flow"/>
            <line x1="380" y1="120" x2="880" y2="340" stroke="#4B8AFF" stroke-width="2" class="flow"/>
            <line x1="880" y1="440" x2="240" y2="520" stroke="#10b981" stroke-width="2" class="flow"/>

            <text x="1700" y="870" font-size="9" fill="#999">v${CARD_VERSION}</text>
          </svg>
        </div>
      </ha-card>
    `;

    const style = document.createElement("style");
    style.textContent = `
      .card-content {
        padding: 16px;
        background: #fafafa;
      }
      .pv-svg {
        width: 100%;
        height: auto;
        display: block;
      }
      @keyframes flow {
        0% { stroke-dashoffset: 0; }
        100% { stroke-dashoffset: 30; }
      }
      .flow {
        stroke-dasharray: 5, 5;
        animation: flow 1s linear infinite;
      }
    `;

    this.shadowRoot.innerHTML = html;
    this.shadowRoot.appendChild(style);
  }

  update() {
    if (!this.hass) return;

    const getVal = (entity) => {
      if (!entity) return 0;
      const state = this.hass.states[entity];
      return state ? parseFloat(state.state) || 0 : 0;
    };

    const pv = getVal(this.config.entities?.pv || "sensor.fronius_pv_power");
    const inv = getVal(this.config.entities?.inverter || "sensor.fronius_power_real");
    const wtp = getVal(this.config.entities?.wattpilot || "sensor.wattpilot_power");
    const hp = getVal(this.config.entities?.heatpump || "sensor.heatpump_power");
    const bat_soc = getVal(this.config.entities?.battery_soc || "sensor.battery_soc");
    const imsys = getVal(this.config.entities?.imsys || "sensor.imsys_power");
    const other = getVal(this.config.entities?.other || "sensor.other_consumers_power");
    const sec = getVal(this.config.entities?.secondary || "sensor.secondary_house_power");
    const sec_t = getVal(this.config.entities?.secondary_temp || "sensor.secondary_house_temperature");
    const grid_i = getVal(this.config.entities?.grid_import || "sensor.grid_import_power");
    const grid_e = getVal(this.config.entities?.grid_export || "sensor.grid_export_power");

    const format = (w) => w >= 1000 ? (w/1000).toFixed(1) + "k" : Math.round(w).toString();

    this.setText(".pv-w", format(pv) + "W");
    this.setText(".inv-w", format(inv) + "W");
    this.setText(".wtp-w", format(wtp) + "W");
    this.setText(".hp-w", format(hp) + "W");
    this.setText(".bat-soc", Math.round(bat_soc) + "%");
    this.setText(".imsys-w", format(imsys) + "W");
    this.setText(".other-w", format(other) + "W");
    this.setText(".sec-w", format(sec) + "W");
    this.setText(".sec-t", sec_t.toFixed(1) + "°C");
    this.setText(".grid-i", format(grid_i) + "W");
    this.setText(".grid-e", format(grid_e) + "W");

    const bar = this.shadowRoot.querySelector(".bat-bar");
    if (bar) bar.setAttribute("width", Math.max(2, Math.min(106, bat_soc * 1.06)));
  }

  setText(sel, txt) {
    const el = this.shadowRoot.querySelector(sel);
    if (el) el.textContent = txt;
  }

  getCardSize() {
    return 4;
  }

  static getConfigElement() {
    return document.createElement("lutarym-photovoltaic-card-editor");
  }

  static getStubConfig() {
    return {
      type: "custom:lutarym-photovoltaic-card",
      title: "PV-Anlage",
      entities: {}
    };
  }
}

class LutarymPhotovoltaicCardEditor extends HTMLElement {
  setHass(hass) {
    this.hass = hass;
  }

  setConfig(config) {
    this.config = config;
  }

  connectedCallback() {
    this.innerHTML = `<div style="padding: 16px;">Lutarym Photovoltaic Card konfigurieren Sie im YAML</div>`;
  }
}

customElements.define("lutarym-photovoltaic-card", LutarymPhotovoltaicCard);
customElements.define("lutarym-photovoltaic-card-editor", LutarymPhotovoltaicCardEditor);
