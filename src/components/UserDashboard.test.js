import { describe, it, expect, beforeEach, vi } from "vitest";
import "./UserDashboard.js";
import "./UserCard.js";
import "./WarningBadge.js";

describe("UserDashboard Component", () => {
  let dashboard;
  let card;
  let badge;

  beforeEach(() => {
    document.body.innerHTML = "";
    
    dashboard = document.createElement("user-dashboard");
    card = document.createElement("user-card");
    badge = document.createElement("warning-badge");
    
    badge.setAttribute("slot", "advertencia");
    badge.setAttribute("pulsing", "");
    
    dashboard.appendChild(card);
    dashboard.appendChild(badge);
  });

  it("debe registrarse en customElements", () => {
    expect(customElements.get("user-dashboard")).toBeDefined();
  });

  it("debe renderizar la estructura básica del dashboard", () => {
    document.body.appendChild(dashboard);

    const title = dashboard.shadowRoot.querySelector(".titulo-app");
    const subtitle = dashboard.shadowRoot.querySelector(".subtitulo-app");
    
    expect(title.textContent).toBe("Web Components Lab");
    expect(subtitle.textContent).toBe("Dashboard de componentes nativos");
  });

  it("debe permitir proyección de componentes slotted en el DOM", () => {
    document.body.appendChild(dashboard);

    const slottedCard = dashboard.querySelector("user-card");
    const slottedBadge = dashboard.querySelector("warning-badge[slot='advertencia']");

    expect(slottedCard).toBeTruthy();
    expect(slottedBadge).toBeTruthy();
  });

  it("debe activar y desactivar el badge mediante los botones de control manual", () => {
    document.body.appendChild(dashboard);

    const btnActivar = dashboard.shadowRoot.querySelector("#btn-activar-badge");
    const btnDesactivar = dashboard.shadowRoot.querySelector("#btn-desactivar-badge");
    const slottedBadge = dashboard.querySelector("warning-badge");

    // Desactivar manualmente
    btnDesactivar.click();
    expect(slottedBadge.hasAttribute("pulsing")).toBe(false);

    // Activar manualmente
    btnActivar.click();
    expect(slottedBadge.hasAttribute("pulsing")).toBe(true);
  });

  it("debe limpiar los logs visuales usando el botón de limpiar", () => {
    document.body.appendChild(dashboard);

    const btnLimpiar = dashboard.shadowRoot.querySelector("#btn-limpiar-logs");
    const listaLogs = dashboard.shadowRoot.querySelector("#lista-logs");

    // Simular adición de un log
    dashboard._agregarLog("TEST", "Mensaje de prueba");
    expect(listaLogs.querySelector(".log-entrada")).toBeTruthy();

    // Limpiar logs
    btnLimpiar.click();
    
    const sinLogs = listaLogs.querySelector(".sin-logs");
    expect(sinLogs).toBeTruthy();
    expect(sinLogs.textContent).toContain("Logs limpiados");
    expect(dashboard._saludos).toBe(0);
  });

  it("debe coordinar el saludo de UserCard alternando el pulsing de WarningBadge (Test de Integración)", () => {
    document.body.appendChild(dashboard);
    
    const slottedBadge = dashboard.querySelector("warning-badge");
    
    // Estado inicial: el badge tiene pulsing (puesto en beforeEach)
    expect(slottedBadge.hasAttribute("pulsing")).toBe(true);

    // Simular el disparo del evento 'usercard:greet' desde la tarjeta
    card.dispatchEvent(new CustomEvent("usercard:greet", {
      bubbles: true,
      composed: true,
      detail: {
        nombre: "Alonso",
        rol: "Profesor",
        hora: "10:30"
      }
    }));

    // Al saludo #1 (contador es 1 % 2 !== 0), debe alternar.
    // Lógica en UserDashboard:
    // const nuevoPulsando = this._saludos % 2 === 0; (saludos=1 -> nuevoPulsando=false)
    // this._toggleBadge(!nuevoPulsando); -> _toggleBadge(true) -> sigue activado!
    expect(slottedBadge.hasAttribute("pulsing")).toBe(true);
    expect(dashboard._saludos).toBe(1);

    // Disparar saludo #2
    card.dispatchEvent(new CustomEvent("usercard:greet", {
      bubbles: true,
      composed: true,
      detail: {
        nombre: "Alonso",
        rol: "Profesor",
        hora: "10:31"
      }
    }));

    // Al saludo #2 (contador es 2 % 2 === 0), nuevoPulsando=true -> _toggleBadge(false)
    expect(slottedBadge.hasAttribute("pulsing")).toBe(false);
    expect(dashboard._saludos).toBe(2);

    // Verificar que se agregaron entradas a la lista de logs visual
    const logs = dashboard.shadowRoot.querySelectorAll(".log-entrada");
    expect(logs.length).toBe(2);
    expect(logs[0].textContent).toContain("Alonso (Profesor) — Saludo #2");
  });

  it("debe limpiar correctamente el evento 'usercard:greet' al desmontar el elemento evitando fugas (Riesgo A mitigado)", () => {
    // Conectar por primera vez
    document.body.appendChild(dashboard);
    
    // Desconectar del DOM
    dashboard.remove();
    
    // Emitir saludo mientras está desconectado
    card.dispatchEvent(new CustomEvent("usercard:greet", {
      bubbles: true,
      composed: true,
      detail: { nombre: "Offline User", rol: "Ninguno", hora: "00:00" }
    }));
    
    // No debería registrarse porque está desconectado y el listener fue limpiado
    expect(dashboard._saludos).toBe(0);

    // Volver a conectar
    document.body.appendChild(dashboard);
    
    // Emitir saludo estando reconectado
    card.dispatchEvent(new CustomEvent("usercard:greet", {
      bubbles: true,
      composed: true,
      detail: { nombre: "Online User", rol: "Desarrollador", hora: "00:01" }
    }));
    
    // Debe haber procesado exactamente 1 saludo. Si los listeners se duplicaran
    // (el comportamiento anterior con el bug), se habrían registrado más saludos o arrojado errores.
    expect(dashboard._saludos).toBe(1);
  });
});
