import { describe, it, expect, beforeEach, vi } from "vitest";
import "./UserCard.js";

describe("UserCard Component", () => {
  let element;

  beforeEach(() => {
    document.body.innerHTML = "";
    element = document.createElement("user-card");
  });

  it("debe registrarse en customElements", () => {
    expect(customElements.get("user-card")).toBeDefined();
  });

  it("debe renderizar con valores por defecto cuando no hay atributos", () => {
    document.body.appendChild(element);

    const nameEl = element.shadowRoot.querySelector("h2[part='name']");
    const roleEl = element.shadowRoot.querySelector("p[part='role']");
    const avatarInitials = element.shadowRoot.querySelector(".avatar-iniciales");

    expect(nameEl.textContent).toBe("Usuario");
    expect(roleEl.textContent).toBe("Sin rol");
    expect(avatarInitials.textContent).toBe("U");
  });

  it("debe renderizar correctamente con atributos provistos", () => {
    element.setAttribute("name", "Juan Perez");
    element.setAttribute("role", "Administrador");
    element.setAttribute("avatar", "https://example.com/avatar.jpg");
    document.body.appendChild(element);

    const nameEl = element.shadowRoot.querySelector("h2[part='name']");
    const roleEl = element.shadowRoot.querySelector("p[part='role']");
    const avatarImg = element.shadowRoot.querySelector("img[part='avatar']");

    expect(nameEl.textContent).toBe("Juan Perez");
    expect(roleEl.textContent).toBe("Administrador");
    expect(avatarImg).toBeTruthy();
    expect(avatarImg.getAttribute("src")).toBe("https://example.com/avatar.jpg");
  });

  it("debe generar iniciales correctas cuando falta el avatar", () => {
    element.setAttribute("name", "Maria Gomez");
    document.body.appendChild(element);

    const avatarInitials = element.shadowRoot.querySelector(".avatar-iniciales");
    expect(avatarInitials.textContent).toBe("MG");
  });

  it("debe limitar las iniciales a un máximo de 2 caracteres en mayúscula", () => {
    element.setAttribute("name", "Luis Alfonso Calderon Rodriguez");
    document.body.appendChild(element);

    const avatarInitials = element.shadowRoot.querySelector(".avatar-iniciales");
    expect(avatarInitials.textContent).toBe("LA");
  });

  it("debe emitir el CustomEvent 'usercard:greet' con detalles estructurados al hacer clic en saludar", () => {
    element.setAttribute("name", "Carlos");
    element.setAttribute("role", "Desarrollador");
    document.body.appendChild(element);

    const greetSpy = vi.fn();
    document.addEventListener("usercard:greet", greetSpy);

    const button = element.shadowRoot.querySelector("#btn-saludar");
    button.click();

    expect(greetSpy).toHaveBeenCalledTimes(1);
    
    const eventArg = greetSpy.mock.calls[0][0];
    expect(eventArg.bubbles).toBe(true);
    expect(eventArg.composed).toBe(true); // Cruza el Shadow DOM boundary
    expect(eventArg.detail.nombre).toBe("Carlos");
    expect(eventArg.detail.rol).toBe("Desarrollador");
    expect(eventArg.detail.hora).toMatch(/^\d{2}:\d{2}.*$/); // Formato de hora compatible con locales (HH:MM AM/PM o HH:MM)
    
    document.removeEventListener("usercard:greet", greetSpy);
  });
});
