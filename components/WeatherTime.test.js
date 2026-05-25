import { describe, it, expect, beforeEach, vi } from "vitest";
import "./WeatherTime.js";

describe("WeatherTime Component", () => {
  let element;

  beforeEach(() => {
    document.body.innerHTML = "";
    element = document.createElement("weather-time");
  });

  it("debe registrarse en customElements", () => {
    expect(customElements.get("weather-time")).toBeDefined();
  });

  it("debe mostrar la pantalla de carga (skeleton / spinner) al conectarse", () => {
    document.body.appendChild(element);

    expect(element.cargando).toBe(true);
    const spinner = element.shadowRoot.querySelector(".spinner");
    const skeletons = element.shadowRoot.querySelectorAll(".skeleton");
    const loadingText = element.shadowRoot.querySelector(".texto-cargando");

    expect(spinner).toBeTruthy();
    expect(skeletons.length).toBe(3);
    expect(loadingText.textContent).toBe("Obteniendo clima...");
  });

  it("debe cargar los datos simulados y transicionar después de 1.8 segundos", () => {
    vi.useFakeTimers();
    element.setAttribute("city", "San José");
    document.body.appendChild(element);

    // Avanzar timers 1800ms
    vi.advanceTimersByTime(1800);

    expect(element.cargando).toBe(false);
    expect(element.ciudad).toBe("San José");
    expect(element.temperatura).toBe(22);
    expect(element.condicion).toBe("Parcialmente nublado");

    // Verificar renderizado de datos
    const tempEl = element.shadowRoot.querySelector(".temperatura");
    const cityEl = element.shadowRoot.querySelector("h2[part='ciudad']");
    const condEl = element.shadowRoot.querySelector("p[part='condicion']");

    expect(tempEl.textContent.trim()).toContain("22");
    expect(cityEl.textContent.trim()).toBe("San José"); // El DOM tiene 'San José', aunque el CSS aplique uppercase visual
    expect(condEl.textContent.trim()).toBe("Parcialmente nublado");

    vi.useRealTimers();
  });

  it("debe usar datos por defecto (Liberia) si la ciudad provista no existe en el banco", () => {
    vi.useFakeTimers();
    element.setAttribute("city", "CiudadInexistente");
    document.body.appendChild(element);

    vi.advanceTimersByTime(1800);

    expect(element.ciudad).toBe("CiudadInexistente"); // Guarda el nombre ingresado
    expect(element.temperatura).toBe(31); // Usa el clima por defecto de Liberia
    expect(element.condicion).toBe("Soleado");

    vi.useRealTimers();
  });

  it("debe limpiar el temporizador al desconectarse del DOM para evitar memory leaks (Riesgo B mitigado)", () => {
    vi.useFakeTimers();
    const clearSpy = vi.spyOn(global, "clearTimeout");

    document.body.appendChild(element);
    
    const timeoutId = element._timeoutId;
    expect(timeoutId).toBeDefined();

    // Desconectar elemento
    element.remove();

    // Comprobar que clearTimeout fue llamado con el ID correcto
    expect(clearSpy).toHaveBeenCalledWith(timeoutId);

    // Asegurar que avanzar el tiempo no cause cambios
    vi.advanceTimersByTime(1800);
    expect(element.cargando).toBe(true); // Se quedó en cargando porque se limpió el temporizador

    vi.useRealTimers();
    clearSpy.mockRestore();
  });
});
