import { describe, it, expect, beforeEach } from "vitest";
import "./WarningBadge.js";

describe("WarningBadge Component", () => {
  let element;

  beforeEach(() => {
    // Limpiar el DOM antes de cada test
    document.body.innerHTML = "";
    element = document.createElement("warning-badge");
  });

  it("debe registrarse correctamente en customElements", () => {
    expect(customElements.get("warning-badge")).toBeDefined();
  });

  it("debe renderizar con el estado inicial inactivo por defecto", () => {
    document.body.appendChild(element);
    
    const badgeDiv = element.shadowRoot.querySelector(".badge");
    expect(badgeDiv).toBeTruthy();
    expect(badgeDiv.classList.contains("inactivo")).toBe(true);
    expect(badgeDiv.classList.contains("activo")).toBe(false);
    expect(element.pulsando).toBe(false);
  });

  it("debe reaccionar cuando se le añade el atributo 'pulsing'", () => {
    document.body.appendChild(element);
    
    // Simular adición de atributo
    element.setAttribute("pulsing", "");
    
    const badgeDiv = element.shadowRoot.querySelector(".badge");
    expect(badgeDiv.classList.contains("activo")).toBe(true);
    expect(badgeDiv.classList.contains("inactivo")).toBe(false);
    expect(element.pulsando).toBe(true);
  });

  it("debe reaccionar y sincronizar a través del setter 'pulsando' de JavaScript", () => {
    document.body.appendChild(element);
    
    // Activar vía JS
    element.pulsando = true;
    
    expect(element.hasAttribute("pulsing")).toBe(true);
    const badgeDiv = element.shadowRoot.querySelector(".badge");
    expect(badgeDiv.classList.contains("activo")).toBe(true);
    
    // Desactivar vía JS
    element.pulsando = false;
    expect(element.hasAttribute("pulsing")).toBe(false);
    
    // Re-obtener la referencia ya que _renderizar() destruyó y recreó el elemento en el Shadow DOM
    const newBadgeDiv = element.shadowRoot.querySelector(".badge");
    expect(newBadgeDiv.classList.contains("inactivo")).toBe(true);
  });

  it("debe admitir personalización del slot de mensaje", () => {
    document.body.innerHTML = `<warning-badge>Alerta Crítica</warning-badge>`;
    const mountedElement = document.querySelector("warning-badge");
    
    const slot = mountedElement.shadowRoot.querySelector("slot");
    expect(slot).toBeTruthy();
    
    // En happy-dom/jsdom, podemos validar el contenido del Light DOM proyectado
    expect(mountedElement.textContent.trim()).toBe("Alerta Crítica");
  });
});
