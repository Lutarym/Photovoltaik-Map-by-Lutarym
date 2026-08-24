/**
 * Lutarym PV Card
 * Photovoltaik-Anlagenschema mit animierten Energieflüssen.
 * Version: 1.0.1
 */

const PV_CARD_VERSION = "1.0.1";

class LutarymPvCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._rendered = false;
    this._hass = null;
    this._config = {};
  }

  setConfig(config) {
    this._config = config || {};
    this._rendered = false;
    this.shadowRoot.innerHTML = "";
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._rendered) {
      this._render();
      this._rendered = true;
    }
    this._update();
  }

  get hass() {
    return this._hass;
  }

  _render() {
    const title = this._config.title || "PV-Anlage";

    this.shadowRoot.innerHTML = `
      <style>
        .content { padding: 16px; }
        svg { width: 100%; height: auto; display: block; }
        @keyframes flow {
          0%   { stroke-dashoffset: 0; }
          100% { stroke-dashoffset: 32; }
        }
        .flow {
          stroke-dasharray: 8 8;
          animation: flow 1.2s linear infinite;
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50%      { opacity: 0.35; }
        }
        .blink { animation: blink 2s ease-in-out infinite; }
        .lbl { font-size: 13px; fill: #444; }
        .val { font-size: 15px; font-weight: 700; }
        .box-title { font-size: 15px; font-weight: 700; }
      </style>

      <ha-card header="${title}">
        <div class="content">
          <svg viewBox="0 0 900 560">
            <defs>
              <linearGradient id="pvg" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#FFD75E"/>
                <stop offset="100%" stop-color="#F5A300"/>
              </linearGradient>
              <linearGradient id="batg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#5B95FF"/>
                <stop offset="100%" stop-color="#2B55B8"/>
              </linearGradient>
            </defs>

            <rect x="30" y="30" width="150" height="110" rx="10" fill="url(#pvg)" stroke="#B87A00" stroke-width="2"/>
            <text x="105" y="58" text-anchor="middle" class="box-title" fill="#5A3A00">PV-Generator</text>
            <text x="105" y="92" text-anchor="middle" class="val" fill="#5A3A00" id="pv">--</text>
            <text x="105" y="116" text-anchor="middle" class="lbl" fill="#5A3A00">Erzeugung</text>

            <rect x="375" y="30" width="150" height="110" rx="10" fill="#EFEFEF" stroke="#8A8A8A" stroke-width="2"/>
            <text x="450" y="58" text-anchor="middle" class="box-title">Fronius</text>
            <text x="450" y="92" text-anchor="middle" class="val" fill="#B45309" id="inv">--</text>
            <circle cx="418" cy="116" r="6" fill="#9CA3AF" id="inv-led" class="blink"/>
            <text x="432" y="121" class="lbl" id="inv-state">--</text>

            <rect x="720" y="30" width="150" height="110" rx="10" fill="url(#batg)" stroke="#1E3A8A" stroke-width="2"/>
            <text x="795" y="58" text-anchor="middle" class="box-title" fill="#fff">Batterie</text>
            <rect x="740" y="72" width="110" height="20" rx="5" fill="rgba(255,255,255,.25)" stroke="#fff" stroke-width="1.5"/>
            <rect x="742" y="74" width="0" height="16" rx="3" fill="#7BE495" id="bat-bar"/>
            <text x="795" y="120" text-anchor="middle" class="val" fill="#fff" id="bat">--</text>

            <rect x="375" y="230" width="150" height="110" rx="10" fill="#5F6670" stroke="#3A3F47" stroke-width="2"/>
            <text x="450" y="258" text-anchor="middle" class="box-title" fill="#fff">Netz</text>
            <text x="450" y="288" text-anchor="middle" class="val" fill="#FF8A80" id="gi">--</text>
            <text x="450" y="312" text-anchor="middle" class="val" fill="#7BE495" id="ge">--</text>

            <rect x="30" y="420" width="180" height="110" rx="10" fill="#FEF3C7" stroke="#D97706" stroke-width="2"/>
            <text x="120" y="448" text-anchor="middle" class="box-title" fill="#92400E">Wärmepumpe</text>
            <text x="120" y="482" text-anchor="middle" class="val" fill="#B45309" id="hp">--</text>

            <rect x="245" y="420" width="180" height="110" rx="10" fill="#E0F2FE" stroke="#0284C7" stroke-width="2"/>
            <text x="335" y="448" text-anchor="middle" class="box-title" fill="#075985">Wattpilot</text>
            <text x="335" y="482" text-anchor="middle" class="val" fill="#0369A1" id="wp">--</text>

            <rect x="460" y="420" width="180" height="110" rx="10" fill="#F3E8FF" stroke="#7E22CE" stroke-width="2"/>
            <text x="550" y="448" text-anchor="middle" class="box-title" fill="#581C87">Nebenhaus</text>
            <text x="550" y="482" text-anchor="middle" class="val" fill="#6B21A8" id="nh">--</text>

            <rect x="675" y="420" width="195" height="110" rx="10" fill="#F1F5F9" stroke="#64748B" stroke-width="2"/>
            <text x="772" y="448" text-anchor="middle" class="box-title" fill="#334155">Sonstige</text>
            <text x="772" y="482" text-anchor="middle" class="val" fill="#475569" id="rest">--</text>

            <line x1="180" y1="85" x2="375" y2="85" stroke="#F5A300" stroke-width="4" class="flow" id="f-pv"/>
            <line x1="525" y1="85" x2="720" y2="85" stroke="#5B95FF" stroke-width="4" class="flow" id="f-bat"/>
            <line x1="450" y1="140" x2="450" y2="230" stroke="#7BE495" stroke-width="4" class="flow" id="f-grid"/>
            <line x1="430" y1="340" x2="120" y2="420" stroke="#D97706" stroke-width="4" class="flow" id="f-load"/>
            <line x1="470" y1="340" x2="772" y2="420" stroke="#64748B" stroke-width="4" class="flow" id="f-load2"/>

            <text x="870" y="552" text-anchor="end" style="font-size:11px;fill:#9CA3AF">v${PV_CARD_VERSION}</text>
          </svg>
        </div>
      </ha-card>
    `;
  }

  _num(entityId) {
    if (!entityId || !this._hass) return null;
    const st = this._hass.states[entityId];
    if (!st) return null;
    const v = parseFloat(st.state);
    return Number.isNaN(v) ? null : v;
  }

  _fmtW(v) {
    if (v === null) return "--";
    const a = Math.abs(v);
    if (a >= 1000) return (v / 1000).toFixed(2) + " kW";
    return Math.round(v) + " W";
  }

  _set(id, text) {
    const el = this.shadowRoot.getElementById(id);
    if (el) el.textContent = text;
  }

  _flow(id, active) {
    const el = this.shadowRoot.getElementById(id);
    if (!el) return;
    el.style.opacity = active ? "1" : "0.15";
    el.style.animationPlayState = active ? "running" : "paused";
  }

  _update() {
    if (!this._hass) return;
    const e = this._config.entities || {};

    const pv = this._num(e.pv_power);
    const inv = this._num(e.inverter_power);
    const bat = this._num(e.battery_soc);
    const batP = this._num(e.battery_power);
    const gi = this._num(e.grid_import);
    const ge = this._num(e.grid_export);
    const hp = this._num(e.heatpump_power);
    const wp = this._num(e.wattpilot_power);
    const nh = this._num(e.secondary_house_power);
    const rest = this._num(e.other_power);

    this._set("pv", this._fmtW(pv));
    this._set("inv", this._fmtW(inv));
    this._set("bat", bat === null ? "--" : Math.round(bat) + " %");
    this._set("gi", "Bezug " + this._fmtW(gi));
    this._set("ge", "Einsp. " + this._fmtW(ge));
    this._set("hp", this._fmtW(hp));
    this._set("wp", this._fmtW(wp));
    this._set("nh", this._fmtW(nh));
    this._set("rest", this._fmtW(rest));

    const led = this.shadowRoot.getElementById("inv-led");
    if (led) led.setAttribute("fill", inv && inv > 10 ? "#22C55E" : "#9CA3AF");
    this._set("inv-state", inv && inv > 10 ? "in Betrieb" : "Standby");

    const bar = this.shadowRoot.getElementById("bat-bar");
    if (bar) {
      const pct = bat === null ? 0 : Math.max(0, Math.min(100, bat));
      bar.setAttribute("width", String((pct / 100) * 106));
    }

    this._flow("f-pv", (pv || 0) > 10);
    this._flow("f-bat", Math.abs(batP || 0) > 10);
    this._flow("f-grid", (gi || 0) > 10 || (ge || 0) > 10);
    this._flow("f-load", (hp || 0) > 10 || (wp || 0) > 10);
    this._flow("f-load2", (nh || 0) > 10 || (rest || 0) > 10);
  }

  getCardSize() {
    return 6;
  }

  static getStubConfig() {
    return {
      type: "custom:lutarym-pv-card",
      title: "PV-Anlage",
      entities: {
        pv_power: "",
        inverter_power: "",
        battery_soc: "",
        battery_power: "",
        grid_import: "",
        grid_export: "",
        heatpump_power: "",
        wattpilot_power: "",
        secondary_house_power: "",
        other_power: "",
      },
    };
  }
}

customElements.define("lutarym-pv-card", LutarymPvCard);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "lutarym-pv-card",
  name: "Lutarym PV",
  description: "Photovoltaik-Anlagenschema mit Batterie, Netz und Energiefluss-Animation.",
  preview: true,
});

console.info(
  "%c LUTARYM-PV-CARD %c v" + PV_CARD_VERSION + " ",
  "background:#F5A300;color:#000;font-weight:700",
  "background:#333;color:#fff"
);
