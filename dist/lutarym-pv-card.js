/**
 * lutarym-pv-card
 * Photovoltaik-Anlagenschema mit animierten Datenflüssen
 * Version: 1.0.0
 */

const CARD_VERSION = "1.0.0";

class LutarymPvCard extends HTMLElement {
  setConfig(config) {
    if (!config) {
      throw new Error("Invalid configuration");
    }
    this.config = config;
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._initialized) {
      this.render();
      this._initialized = true;
    }
    this.updateValues();
  }

  render() {
    this.innerHTML = `
      <ha-card>
        <div class="card-container">
          <svg viewBox="0 0 1800 900" preserveAspectRatio="xMidYMid meet" class="pv-diagram">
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
              </style>
            </defs>

            <!-- Rahmen -->
            <rect x="20" y="20" width="1760" height="860" fill="none" stroke="#ddd" stroke-width="2" rx="10"/>
            <text x="40" y="50" font-size="24" font-weight="bold" fill="#333">PV-Anlage</text>

            <!-- PV PANEL -->
            <rect x="60" y="80" width="100" height="140" fill="url(#pvGradient)" stroke="#333" stroke-width="2" rx="5"/>
            <text x="110" y="210" text-anchor="middle" font-size="12" font-weight="bold">PV Panel</text>
            <text x="110" y="230" text-anchor="middle" font-size="14" fill="#d97706" font-weight="bold" class="pv-power">-- W</text>

            <!-- FRONIUS -->
            <rect x="200" y="80" width="180" height="160" fill="#f0f0f0" stroke="#666" stroke-width="2" rx="8"/>
            <text x="290" y="110" text-anchor="middle" font-size="16" font-weight="bold" fill="#333">Fronius</text>
            <text x="290" y="135" text-anchor="middle" font-size="12" fill="#666">Wechselrichter</text>
            <text x="220" y="165" font-size="11" fill="#333">Leistung:</text>
            <text x="360" y="165" font-size="13" fill="#d97706" font-weight="bold" class="inverter-power">-- W</text>
            <circle cx="240" cy="215" r="6" fill="#10b981" class="inverter-status-light"/>
            <text x="260" y="220" font-size="12" fill="#333" class="inverter-status">Online</text>

            <!-- WATTPILOT -->
            <rect x="420" y="80" width="140" height="160" fill="#e8f4f8" stroke="#0891b2" stroke-width="2" rx="8"/>
            <text x="490" y="110" text-anchor="middle" font-size="14" font-weight="bold" fill="#0891b2">Wattpilot</text>
            <text x="490" y="135" text-anchor="middle" font-size="11" fill="#666">Wallbox</text>
            <text x="440" y="165" font-size="11" fill="#333">Leistung:</text>
            <text x="535" y="165" font-size="13" fill="#0891b2" font-weight="bold" class="wattpilot-power">-- W</text>

            <!-- WÄRMEPUMPE -->
            <rect x="610" y="80" width="140" height="160" fill="#fce7f3" stroke="#be185d" stroke-width="2" rx="8"/>
            <text x="680" y="110" text-anchor="middle" font-size="14" font-weight="bold" fill="#be185d">Wärmepumpe</text>
            <text x="630" y="165" font-size="11" fill="#333">Leistung:</text>
            <text x="730" y="165" font-size="13" fill="#be185d" font-weight="bold" class="heatpump-power">-- W</text>

            <!-- BATTERIE -->
            <rect x="800" y="290" width="160" height="180" fill="url(#batteryGradient)" stroke="#1e40af" stroke-width="2" rx="8"/>
            <text x="880" y="320" text-anchor="middle" font-size="14" font-weight="bold" fill="white">Batterie</text>
            <rect x="820" y="350" width="120" height="30" fill="rgba(255,255,255,0.2)" stroke="white" stroke-width="2" rx="5"/>
            <rect x="822" y="352" width="116" height="26" fill="rgba(0,255,0,0.3)" rx="3" class="battery-level"/>
            <text x="880" y="415" text-anchor="middle" font-size="12" fill="white" class="battery-capacity">-- %</text>
            <text x="880" y="435" text-anchor="middle" font-size="11" fill="rgba(255,255,255,0.8)">Kapazität</text>

            <!-- VERBRAUCHER -->
            <rect x="60" y="520" width="200" height="200" fill="#fef3c7" stroke="#f59e0b" stroke-width="2" rx="8"/>
            <text x="160" y="550" text-anchor="middle" font-size="14" font-weight="bold" fill="#b45309">Verbraucher</text>
            <rect x="80" y="570" width="160" height="50" fill="rgba(255,255,255,0.7)" stroke="#f59e0b" stroke-width="1" rx="4"/>
            <text x="100" y="590" font-size="11" fill="#333">Imsys Stromzähler</text>
            <text x="290" y="590" font-size="12" fill="#f59e0b" font-weight="bold" class="imsys-power">-- W</text>
            <rect x="80" y="630" width="160" height="50" fill="rgba(255,255,255,0.7)" stroke="#f59e0b" stroke-width="1" rx="4"/>
            <text x="100" y="650" font-size="11" fill="#333">Sonstige</text>
            <text x="290" y="650" font-size="12" fill="#f59e0b" font-weight="bold" class="other-consumers">-- W</text>

            <!-- NEBENHAUS -->
            <rect x="320" y="520" width="200" height="200" fill="#dbeafe" stroke="#0284c7" stroke-width="2" rx="8"/>
            <text x="420" y="550" text-anchor="middle" font-size="14" font-weight="bold" fill="#075985">Nebenhaus</text>
            <rect x="340" y="570" width="160" height="50" fill="rgba(255,255,255,0.7)" stroke="#0284c7" stroke-width="1" rx="4"/>
            <text x="360" y="590" font-size="11" fill="#333">Verbrauch</text>
            <text x="490" y="590" font-size="12" fill="#0284c7" font-weight="bold" class="secondary-house-power">-- W</text>

            <!-- STROMZÄHLER / NETZ -->
            <rect x="600" y="520" width="380" height="200" fill="url(#gridGradient)" stroke="#444" stroke-width="2" rx="8"/>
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

            <!-- FLUSSLINIEN -->
            <line x1="160" y1="220" x2="290" y2="160" stroke="#ffc44d" stroke-width="3" class="flow-line" opacity="0.7"/>
            <text x="220" y="180" font-size="11" fill="#f59e0b" font-weight="bold" class="pv-to-inverter">0 W</text>
            <line x1="380" y1="160" x2="800" y2="380" stroke="#4B8AFF" stroke-width="3" class="flow-line" opacity="0.7"/>
            <text x="570" y="250" font-size="11" fill="#2563eb" font-weight="bold" class="inverter-to-battery">0 W</text>
            <line x1="800" y1="470" x2="260" y2="620" stroke="#10b981" stroke-width="3" class="flow-line" opacity="0.7"/>
            <text x="510" y="550" font-size="11" fill="#059669" font-weight="bold" class="battery-to-consumers">0 W</text>
            <line x1="290" y1="240" x2="160" y2="520" stroke="#ffc44d" stroke-width="3" class="flow-line" opacity="0.7"/>
            <text x="210" y="370" font-size="11" fill="#f59e0b" font-weight="bold" class="inverter-to-consumers">0 W</text>
            <line x1="380" y1="240" x2="700" y2="520" stroke="#51cf66" stroke-width="3" class="flow-line" opacity="0.7"/>
            <text x="540" y="370" font-size="11" fill="#059669" font-weight="bold" class="to-grid">0 W</text>
            <line x1="850" y1="520" x2="400" y2="280" stroke="#ff6b6b" stroke-width="3" class="flow-line" opacity="0.7"/>
            <text x="600" y="380" font-size="11" fill="#dc2626" font-weight="bold" class="from-grid">0 W</text>

            <text x="1700" y="880" font-size="10" fill="#999">v${CARD_VERSION}</text>
          </svg>
        </div>
      </ha-card>
    `;

    const style = document.createElement("style");
    style.textContent = `
      .card-container {
        padding: 16px;
        background: #fafafa;
      }
      .pv-diagram {
        width: 100%;
        height: auto;
        max-width: 1800px;
      }
      ha-card {
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        border-radius: 12px;
      }
    `;
    this.appendChild(style);
  }

  updateValues() {
    if (!this._hass) return;

    const getState = (entityId, defaultValue = "0") => {
      const state = this._hass.states[entityId];
      return state ? state.state : defaultValue;
    };

    const formatPower = (value) => {
      const num = parseFloat(value);
      if (isNaN(num)) return "--";
      if (num >= 1000) return (num / 1000).toFixed(1) + "k";
      return Math.round(num).toString();
    };

    const formatValue = (value) => {
      const num = parseFloat(value);
      return isNaN(num) ? "--" : num.toFixed(1);
    };

    const updateText = (selector, text) => {
      const el = this.querySelector(selector);
      if (el) el.textContent = text;
    };

    // Fronius
    const pvPower = getState("sensor.fronius_pv_power", "0");
    const inverterPower = getState("sensor.fronius_power_real", "0");

    // Wattpilot
    const wattpilotPower = getState("sensor.wattpilot_power", "0");

    // Wärmepumpe
    const heatpumpPower = getState("sensor.heatpump_power", "0");

    // Batterie
    const batteryCapacity = getState("sensor.battery_soc", "0");

    // Imsys
    const imsysPower = getState("sensor.imsys_power", "0");

    // Sonstige Verbraucher
    const otherConsumers = getState("sensor.other_consumers_power", "0");

    // Nebenhaus
    const secondaryHousePower = getState("sensor.secondary_house_power", "0");

    // Grid
    const gridImport = getState("sensor.grid_import_power", "0");
    const gridExport = getState("sensor.grid_export_power", "0");

    // Updates
    updateText(".pv-power", `${formatPower(pvPower)} W`);
    updateText(".inverter-power", `${formatPower(inverterPower)} W`);
    updateText(".inverter-status", parseFloat(inverterPower) > 0 ? "Online" : "Offline");

    updateText(".wattpilot-power", `${formatPower(wattpilotPower)} W`);
    updateText(".heatpump-power", `${formatPower(heatpumpPower)} W`);
    updateText(".battery-capacity", `${formatValue(batteryCapacity)} %`);

    updateText(".imsys-power", `${formatPower(imsysPower)} W`);
    updateText(".other-consumers", `${formatPower(otherConsumers)} W`);
    updateText(".secondary-house-power", `${formatPower(secondaryHousePower)} W`);

    updateText(".grid-import", `${formatPower(gridImport)} W`);
    updateText(".grid-export", `${formatPower(gridExport)} W`);

    // Eigenverbrauch
    const totalPower = parseFloat(pvPower);
    const consumed = parseFloat(imsysPower) + parseFloat(otherConsumers) + parseFloat(heatpumpPower) + parseFloat(wattpilotPower) + parseFloat(secondaryHousePower);
    const selfConsumption = totalPower > 0 ? Math.round((consumed / totalPower) * 100) : 0;
    updateText(".self-consumption", `${selfConsumption} %`);

    // Flusswerte
    updateText(".pv-to-inverter", `${formatPower(pvPower)} W`);
    updateText(".inverter-to-consumers", `${formatPower(consumed)} W`);
    updateText(".to-grid", `${formatPower(gridExport)} W`);
    updateText(".from-grid", `${formatPower(gridImport)} W`);

    // Battery Level Bar
    const batteryLevelBar = this.querySelector(".battery-level");
    if (batteryLevelBar) {
      const width = Math.max(2, Math.min(116, (parseFloat(batteryCapacity) / 100) * 116));
      batteryLevelBar.setAttribute("width", width);
    }
  }

  getCardSize() {
    return 4;
  }

  static getConfigElement() {
    return document.createElement("lutarym-pv-card-editor");
  }

  static getStubConfig() {
    return {};
  }
}

customElements.define("lutarym-pv-card", LutarymPvCard);
