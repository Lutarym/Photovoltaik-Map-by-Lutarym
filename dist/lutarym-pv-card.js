/**
 * lutarym-pv-card
 *
 * Photovoltaik-Anlagenschema mit animierten Datenflüssen
 * Daten vom Fronius Wechselrichter
 *
 * Version: 1.0.0
 */

const CARD_VERSION = "1.0.0";

/* ------------------------------------------------------------------ *
 *  Zeichenraster
 * ------------------------------------------------------------------ */
const L = {
  W: 1800,
  H: 900,
  PV_FLOW_Y: 150,
  CONSUMER_Y: 550,
  BATTERY_Y: 350,
  GRID_Y: 750,
};

/* ------------------------------------------------------------------ *
 *  Konstanten
 * ------------------------------------------------------------------ */
const POWER_COLORS = {
  producing: "#FFC44D",   // Gelb - PV produziert
  consuming: "#5BE08F",   // Grün - Verbrauch
  charging: "#4B8AFF",    // Blau - Batterie lädt
  discharging: "#FF6B5E", // Rot - Batterie entlädt
  idle: "#C3D0E0",        // Grau - Keine Aktivität
};

class LutarymPvCard extends HTMLElement {
  setConfig(config) {
    this.config = config;
  }

  set hass(hass) {
    this.hass = hass;
    
    if (!this.hasUpdated) {
      this.render();
      this.hasUpdated = true;
    }
    
    this.updateValues();
  }

  render() {
    this.innerHTML = `
      <ha-card>
        <div class="card-container">
          <svg viewBox="0 0 ${L.W} ${L.H}" preserveAspectRatio="xMidYMid meet" class="pv-diagram">
            <!-- Defs für Animationen und Muster -->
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
              
              <pattern id="flowPattern" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
                <line x1="0" y1="0" x2="20" y2="20" stroke="rgba(255,255,255,0.3)" stroke-width="2"/>
              </pattern>
              
              <style>
                @keyframes flowAnimation {
                  0% { stroke-dashoffset: 0; }
                  100% { stroke-dashoffset: 30; }
                }
                .flow-line {
                  stroke-dasharray: 5, 5;
                  animation: flowAnimation 1s linear infinite;
                }
                .pulse {
                  animation: pulse 2s ease-in-out infinite;
                }
                @keyframes pulse {
                  0%, 100% { opacity: 1; }
                  50% { opacity: 0.6; }
                }
              </style>
            </defs>

            <!-- Rahmen -->
            <rect x="20" y="20" width="${L.W - 40}" height="${L.H - 40}" fill="none" stroke="#ddd" stroke-width="2" rx="10"/>

            <!-- TITEL BEREICH -->
            <text x="40" y="50" font-size="24" font-weight="bold" fill="#333">PV-Anlage</text>

            <!-- ====== PV PANEL (oben links) ====== -->
            <g id="pv-section">
              <!-- Panel 1 -->
              <rect x="60" y="80" width="100" height="140" fill="url(#pvGradient)" stroke="#333" stroke-width="2" rx="5"/>
              <text x="110" y="210" text-anchor="middle" font-size="12" font-weight="bold">PV Panel</text>
              <text x="110" y="230" text-anchor="middle" font-size="14" fill="#d97706" font-weight="bold" class="pv-power">-- W</text>
              
              <!-- Panel 2 -->
              <rect x="200" y="80" width="100" height="140" fill="url(#pvGradient)" stroke="#333" stroke-width="2" rx="5"/>
              <text x="250" y="210" text-anchor="middle" font-size="12" font-weight="bold">PV Panel</text>
              <text x="250" y="230" text-anchor="middle" font-size="14" fill="#d97706" font-weight="bold" class="pv-power2">-- W</text>
            </g>

            <!-- ====== FRONIUS WECHSELRICHTER (Mitte oben) ====== -->
            <g id="inverter-section">
              <rect x="380" y="80" width="180" height="160" fill="#f0f0f0" stroke="#666" stroke-width="2" rx="8"/>
              <text x="470" y="110" text-anchor="middle" font-size="16" font-weight="bold" fill="#333">Fronius</text>
              <text x="470" y="135" text-anchor="middle" font-size="12" fill="#666">Wechselrichter</text>
              
              <!-- Wirkleistung -->
              <text x="400" y="165" font-size="11" fill="#333">Wirkleistung:</text>
              <text x="540" y="165" font-size="13" fill="#d97706" font-weight="bold" class="inverter-power">-- W</text>
              
              <!-- Effizienz -->
              <text x="400" y="190" font-size="11" fill="#333">Effizienz:</text>
              <text x="540" y="190" font-size="13" fill="#059669" font-weight="bold" class="inverter-efficiency">-- %</text>
              
              <!-- Status -->
              <circle cx="450" cy="215" r="6" fill="#10b981" class="inverter-status-light"/>
              <text x="470" y="220" font-size="12" fill="#333" class="inverter-status">Online</text>
            </g>

            <!-- ====== WATTPILOT (Rechts oben) ====== -->
            <g id="wattpilot-section">
              <rect x="640" y="80" width="140" height="160" fill="#e8f4f8" stroke="#0891b2" stroke-width="2" rx="8"/>
              <text x="710" y="110" text-anchor="middle" font-size="14" font-weight="bold" fill="#0891b2">Wattpilot</text>
              <text x="710" y="135" text-anchor="middle" font-size="11" fill="#666">Wallbox</text>
              
              <text x="660" y="165" font-size="11" fill="#333">Leistung:</text>
              <text x="755" y="165" font-size="13" fill="#0891b2" font-weight="bold" class="wattpilot-power">-- W</text>
              
              <text x="660" y="190" font-size="11" fill="#333">Status:</text>
              <text x="755" y="190" font-size="12" fill="#666" class="wattpilot-status">Bereit</text>
            </g>

            <!-- ====== WÄRMEPUMPE (Rechts oben 2) ====== -->
            <g id="heatpump-section">
              <rect x="840" y="80" width="140" height="160" fill="#fce7f3" stroke="#be185d" stroke-width="2" rx="8"/>
              <text x="910" y="110" text-anchor="middle" font-size="14" font-weight="bold" fill="#be185d">Wärmepumpe</text>
              
              <text x="860" y="165" font-size="11" fill="#333">Leistung:</text>
              <text x="960" y="165" font-size="13" fill="#be185d" font-weight="bold" class="heatpump-power">-- W</text>
              
              <text x="860" y="190" font-size="11" fill="#333">Status:</text>
              <text x="960" y="190" font-size="12" fill="#666" class="heatpump-status">Aus</text>
            </g>

            <!-- ====== BATTERIE (Mitte) ====== -->
            <g id="battery-section">
              <rect x="1020" y="290" width="160" height="180" fill="url(#batteryGradient)" stroke="#1e40af" stroke-width="2" rx="8"/>
              <text x="1100" y="320" text-anchor="middle" font-size="14" font-weight="bold" fill="white">Batterie</text>
              
              <!-- Batterie-Balken -->
              <rect x="1040" y="350" width="120" height="30" fill="rgba(255,255,255,0.2)" stroke="white" stroke-width="2" rx="5"/>
              <rect x="1042" y="352" width="116" height="26" fill="rgba(0,255,0,0.3)" rx="3" class="battery-level"/>
              
              <!-- Kapazität -->
              <text x="1100" y="415" text-anchor="middle" font-size="12" fill="white" class="battery-capacity">-- %</text>
              <text x="1100" y="435" text-anchor="middle" font-size="11" fill="rgba(255,255,255,0.8)">Kapazität</text>
              
              <!-- Leistung -->
              <text x="1060" y="465" font-size="11" fill="white">Leistung:</text>
              <text x="1140" y="465" font-size="12" fill="#10b981" font-weight="bold" class="battery-power">-- W</text>
              
              <!-- Status -->
              <text x="1060" y="455" font-size="10" fill="rgba(255,255,255,0.7)" class="battery-mode">Bereit</text>
            </g>

            <!-- ====== SONSTIGE VERBRAUCHER (Mitte unten links) ====== -->
            <g id="consumers-section">
              <rect x="60" y="520" width="200" height="200" fill="#fef3c7" stroke="#f59e0b" stroke-width="2" rx="8"/>
              <text x="160" y="550" text-anchor="middle" font-size="14" font-weight="bold" fill="#b45309">Verbraucher</text>
              
              <!-- Imsys Stromzähler -->
              <rect x="80" y="570" width="160" height="50" fill="rgba(255,255,255,0.7)" stroke="#f59e0b" stroke-width="1" rx="4"/>
              <text x="100" y="590" font-size="11" fill="#333">Imsys Stromzähler</text>
              <text x="290" y="590" font-size="12" fill="#f59e0b" font-weight="bold" class="imsys-power">-- W</text>
              <text x="100" y="610" font-size="10" fill="#666" class="imsys-total">Total: -- kWh</text>
              
              <!-- Sonstige -->
              <rect x="80" y="630" width="160" height="50" fill="rgba(255,255,255,0.7)" stroke="#f59e0b" stroke-width="1" rx="4"/>
              <text x="100" y="650" font-size="11" fill="#333">Sonstige Verbraucher</text>
              <text x="290" y="650" font-size="12" fill="#f59e0b" font-weight="bold" class="other-consumers">-- W</text>
            </g>

            <!-- ====== NEBENHAUS (Mitte unten rechts) ====== -->
            <g id="secondary-house-section">
              <rect x="320" y="520" width="200" height="200" fill="#dbeafe" stroke="#0284c7" stroke-width="2" rx="8"/>
              <text x="420" y="550" text-anchor="middle" font-size="14" font-weight="bold" fill="#075985">Nebenhaus</text>
              
              <rect x="340" y="570" width="160" height="50" fill="rgba(255,255,255,0.7)" stroke="#0284c7" stroke-width="1" rx="4"/>
              <text x="360" y="590" font-size="11" fill="#333">Verbrauch</text>
              <text x="490" y="590" font-size="12" fill="#0284c7" font-weight="bold" class="secondary-house-power">-- W</text>
              <text x="360" y="610" font-size="10" fill="#666" class="secondary-house-today">Heute: -- kWh</text>
              
              <rect x="340" y="630" width="160" height="50" fill="rgba(255,255,255,0.7)" stroke="#0284c7" stroke-width="1" rx="4"/>
              <text x="360" y="650" font-size="11" fill="#333">Temperatur</text>
              <text x="490" y="650" font-size="12" fill="#0284c7" font-weight="bold" class="secondary-house-temp">-- °C</text>
            </g>

            <!-- ====== STROMZÄHLER / NETZ (Unten) ====== -->
            <g id="grid-section">
              <rect x="600" y="520" width="380" height="200" fill="url(#gridGradient)" stroke="#444" stroke-width="2" rx="8"/>
              <text x="790" y="550" text-anchor="middle" font-size="14" font-weight="bold" fill="white">Stromzähler / Netz</text>
              
              <!-- Netzstrom In -->
              <rect x="620" y="570" width="160" height="60" fill="rgba(0,0,0,0.2)" stroke="rgba(255,255,255,0.5)" stroke-width="1" rx="4"/>
              <text x="640" y="595" font-size="12" fill="white" font-weight="bold">Netzstrom Bezug</text>
              <text x="760" y="595" font-size="13" fill="#ff6b6b" font-weight="bold" class="grid-import">-- W</text>
              <text x="640" y="615" font-size="10" fill="rgba(255,255,255,0.7)" class="grid-import-total">-- kWh</text>
              
              <!-- Netzstrom Aus -->
              <rect x="820" y="570" width="160" height="60" fill="rgba(0,0,0,0.2)" stroke="rgba(255,255,255,0.5)" stroke-width="1" rx="4"/>
              <text x="840" y="595" font-size="12" fill="white" font-weight="bold">Netzstrom Einspeisung</text>
              <text x="960" y="595" font-size="13" fill="#51cf66" font-weight="bold" class="grid-export">-- W</text>
              <text x="840" y="615" font-size="10" fill="rgba(255,255,255,0.7)" class="grid-export-total">-- kWh</text>
              
              <!-- Gesamtstatus -->
              <rect x="1020" y="570" width="140" height="60" fill="rgba(0,0,0,0.2)" stroke="rgba(255,255,255,0.5)" stroke-width="1" rx="4"/>
              <text x="1040" y="595" font-size="12" fill="white" font-weight="bold">Eigenverbrauch</text>
              <text x="1090" y="615" font-size="13" fill="#ffd700" font-weight="bold" class="self-consumption">-- %</text>
            </g>

            <!-- ====== FLUSSLINIEN (animiert) ====== -->
            <!-- PV zu Inverter -->
            <line x1="160" y1="220" x2="380" y2="160" stroke="#ffc44d" stroke-width="3" class="flow-line" opacity="0.7"/>
            <text x="270" y="180" font-size="11" fill="#f59e0b" font-weight="bold" class="pv-to-inverter">0 W</text>

            <!-- Inverter zu Batterie -->
            <line x1="560" y1="160" x2="1020" y2="380" stroke="#4B8AFF" stroke-width="3" class="flow-line" opacity="0.7"/>
            <text x="750" y="250" font-size="11" fill="#2563eb" font-weight="bold" class="inverter-to-battery">0 W</text>

            <!-- Batterie zu Verbrauchern -->
            <line x1="1020" y1="470" x2="320" y2="620" stroke="#10b981" stroke-width="3" class="flow-line" opacity="0.7"/>
            <text x="650" y="550" font-size="11" fill="#059669" font-weight="bold" class="battery-to-consumers">0 W</text>

            <!-- Inverter zu Verbrauchern -->
            <line x1="470" y1="240" x2="260" y2="520" stroke="#ffc44d" stroke-width="3" class="flow-line" opacity="0.7"/>
            <text x="350" y="370" font-size="11" fill="#f59e0b" font-weight="bold" class="inverter-to-consumers">0 W</text>

            <!-- Zu Netz -->
            <line x1="560" y1="240" x2="700" y2="520" stroke="#51cf66" stroke-width="3" class="flow-line" opacity="0.7"/>
            <text x="610" y="370" font-size="11" fill="#059669" font-weight="bold" class="to-grid">0 W</text>

            <!-- Vom Netz -->
            <line x1="850" y1="520" x2="400" y2="280" stroke="#ff6b6b" stroke-width="3" class="flow-line" opacity="0.7"/>
            <text x="600" y="380" font-size="11" fill="#dc2626" font-weight="bold" class="from-grid">0 W</text>

            <!-- Version -->
            <text x="${L.W - 100}" y="${L.H - 20}" font-size="10" fill="#999">v${CARD_VERSION}</text>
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
    // Fronius
    const pvPower = this.getState('sensor.fronius_pv_power', 0);
    const inverterPower = this.getState('sensor.fronius_power_real', 0);
    const inverterEfficiency = this.getState('sensor.fronius_efficiency', 0);
    
    // Wattpilot
    const wattpilotPower = this.getState('sensor.wattpilot_power', 0);
    const wattpilotStatus = this.getState('sensor.wattpilot_status', 'Bereit');
    
    // Wärmepumpe
    const heatpumpPower = this.getState('sensor.heatpump_power', 0);
    const heatpumpStatus = this.getState('sensor.heatpump_status', 'Aus');
    
    // Batterie
    const batteryCapacity = this.getState('sensor.battery_capacity', 0);
    const batteryPower = this.getState('sensor.battery_power', 0);
    const batteryMode = this.getState('sensor.battery_mode', 'Bereit');
    
    // Imsys
    const imsysPower = this.getState('sensor.imsys_power', 0);
    const imsysTotal = this.getState('sensor.imsys_total', 0);
    
    // Sonstige Verbraucher
    const otherConsumers = this.getState('sensor.other_consumers_power', 0);
    
    // Nebenhaus
    const secondaryHousePower = this.getState('sensor.secondary_house_power', 0);
    const secondaryHouseToday = this.getState('sensor.secondary_house_today', 0);
    const secondaryHouseTemp = this.getState('sensor.secondary_house_temperature', 0);
    
    // Grid
    const gridImport = this.getState('sensor.grid_import_power', 0);
    const gridExport = this.getState('sensor.grid_export_power', 0);
    const gridImportTotal = this.getState('sensor.grid_import_total', 0);
    const gridExportTotal = this.getState('sensor.grid_export_total', 0);

    // Updates
    this.updateElement('.pv-power', `${this.formatPower(pvPower)} W`);
    this.updateElement('.inverter-power', `${this.formatPower(inverterPower)} W`);
    this.updateElement('.inverter-efficiency', `${this.formatValue(inverterEfficiency)} %`);
    this.updateElement('.inverter-status', inverterPower > 0 ? 'Online' : 'Offline');
    this.updateElement('.inverter-status-light', '', inverterPower > 0 ? '#10b981' : '#6b7280', 'fill');

    this.updateElement('.wattpilot-power', `${this.formatPower(wattpilotPower)} W`);
    this.updateElement('.wattpilot-status', wattpilotStatus);

    this.updateElement('.heatpump-power', `${this.formatPower(heatpumpPower)} W`);
    this.updateElement('.heatpump-status', heatpumpStatus);

    this.updateElement('.battery-capacity', `${this.formatValue(batteryCapacity)} %`);
    this.updateElement('.battery-power', `${this.formatPower(Math.abs(batteryPower))} W`);
    this.updateElement('.battery-mode', batteryMode);
    this.updateBatteryLevel(batteryCapacity);

    this.updateElement('.imsys-power', `${this.formatPower(imsysPower)} W`);
    this.updateElement('.imsys-total', `Total: ${this.formatValue(imsysTotal)} kWh`);

    this.updateElement('.other-consumers', `${this.formatPower(otherConsumers)} W`);

    this.updateElement('.secondary-house-power', `${this.formatPower(secondaryHousePower)} W`);
    this.updateElement('.secondary-house-today', `Heute: ${this.formatValue(secondaryHouseToday)} kWh`);
    this.updateElement('.secondary-house-temp', `${this.formatValue(secondaryHouseTemp)} °C`);

    this.updateElement('.grid-import', `${this.formatPower(gridImport)} W`);
    this.updateElement('.grid-export', `${this.formatPower(gridExport)} W`);
    this.updateElement('.grid-import-total', `${this.formatValue(gridImportTotal)} kWh`);
    this.updateElement('.grid-export-total', `${this.formatValue(gridExportTotal)} kWh`);

    // Eigenverbrauch %
    const totalPower = pvPower;
    const consumed = imsysPower + otherConsumers + heatpumpPower + wattpilotPower + secondaryHousePower;
    const selfConsumption = totalPower > 0 ? Math.round((consumed / totalPower) * 100) : 0;
    this.updateElement('.self-consumption', `${selfConsumption} %`);

    // Flusswerte
    this.updateElement('.pv-to-inverter', `${this.formatPower(pvPower)} W`);
    this.updateElement('.inverter-to-battery', batteryPower > 0 ? `+${this.formatPower(batteryPower)} W` : `${this.formatPower(batteryPower)} W`);
    this.updateElement('.inverter-to-consumers', `${this.formatPower(consumed)} W`);
    this.updateElement('.to-grid', `${this.formatPower(gridExport)} W`);
    this.updateElement('.from-grid', `${this.formatPower(gridImport)} W`);
  }

  updateElement(selector, text, attr_value = null, attr_name = null) {
    const element = this.querySelector(selector);
    if (element) {
      if (text) element.textContent = text;
      if (attr_value && attr_name) element.setAttribute(attr_name, attr_value);
    }
  }

  updateBatteryLevel(capacity) {
    const batteryLevelBar = this.querySelector('.battery-level');
    if (batteryLevelBar) {
      const width = Math.max(2, Math.min(116, (capacity / 100) * 116));
      batteryLevelBar.setAttribute('width', width);
    }
  }

  getState(entityId, defaultValue = null) {
    if (!this.hass || !this.hass.states) return defaultValue;
    const state = this.hass.states[entityId];
    return state ? state.state : defaultValue;
  }

  formatPower(value) {
    const num = parseFloat(value);
    if (isNaN(num)) return '--';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
    return Math.round(num).toString();
  }

  formatValue(value) {
    const num = parseFloat(value);
    return isNaN(num) ? '--' : num.toFixed(1);
  }

  getCardSize() {
    return 4;
  }

  static getStubConfig() {
    return {
      type: "custom:lutarym-pv-card",
      fronius_power: "sensor.fronius_power_real",
      fronius_pv_power: "sensor.fronius_pv_power",
      battery_capacity: "sensor.battery_capacity",
      battery_power: "sensor.battery_power",
      grid_import: "sensor.grid_import_power",
      grid_export: "sensor.grid_export_power",
    };
  }
}

customElements.define("lutarym-pv-card", LutarymPvCard);
