/**
 * main.js — Punto de entrada de la aplicación
 * ─────────────────────────────────────────────────────────────────────────────
 * Este archivo importa todos los Web Components y los registra en el navegador
 * usando ESModules nativos (import/export).
 *
 * ¿Por qué ESModules?
 * - Carga diferida (lazy) y en paralelo de módulos
 * - Scope aislado: variables no contaminan el global
 * - Tree-shaking: el navegador solo carga lo que se usa
 * - Es el estándar moderno de JavaScript nativo
 *
 * NOTA: No se necesita un bundler (webpack, vite, etc.)
 * El navegador moderno entiende ESModules directamente.
 */

// ─── Importar todos los componentes ──────────────────────────────────────────
// El simple hecho de importar cada módulo ejecuta customElements.define()
// al final de cada archivo, registrando el componente en el navegador.
import "./components/UserDashboard.js";
import "./components/UserCard.js";
import "./components/WeatherTime.js";
import "./components/WarningBadge.js";

// ─── Inicialización de la aplicación ─────────────────────────────────────────
/**
 * Esperar a que el DOM esté completamente cargado antes de
 * inicializar cualquier lógica de la aplicación.
 */
document.addEventListener("DOMContentLoaded", () => {
  console.log("╔══════════════════════════════════════════════════╗");
  console.log("║       🚀 Web Components Lab — Iniciado           ║");
  console.log("╠══════════════════════════════════════════════════╣");
  console.log("║  Componentes registrados:                        ║");
  console.log("║   ✅ <user-dashboard>                            ║");
  console.log("║   ✅ <user-card>                                 ║");
  console.log("║   ✅ <weather-time>                              ║");
  console.log("║   ✅ <warning-badge>                             ║");
  console.log("╚══════════════════════════════════════════════════╝");

  // ─── Verificar que todos los Custom Elements estén definidos ───────────────
  const componentes = [
    "user-dashboard",
    "user-card",
    "weather-time",
    "warning-badge"
  ];

  componentes.forEach(nombre => {
    const definido = customElements.get(nombre);
    if (definido) {
      console.log(`[main] ✅ <${nombre}> registrado correctamente`);
    } else {
      console.error(`[main] ❌ <${nombre}> NO está registrado`);
    }
  });

  // ─── Demostración: Acceso a propiedades JS vs atributos HTML ───────────────
  /**
   * Esta sección demuestra la diferencia entre atributos HTML y propiedades JS.
   *
   * ATRIBUTO HTML: <user-card name="Alonso">
   *   → Es una cadena de texto en el DOM
   *   → Se accede con: elemento.getAttribute("name")
   *   → Se modifica con: elemento.setAttribute("name", "Nuevo")
   *
   * PROPIEDAD JS: elemento.nombre
   *   → Es una propiedad del objeto JavaScript
   *   → Puede ser de cualquier tipo (objeto, número, array, etc.)
   *   → No necesariamente existe como atributo en el HTML
   */
  const tarjeta = document.querySelector("user-card");
  if (tarjeta) {
    // Esperar a que el componente se conecte al DOM completamente
    setTimeout(() => {
      console.log("\n[main] 📋 Demostración: Atributos vs Propiedades");
      console.log("  Atributo HTML  → tarjeta.getAttribute('name'):", tarjeta.getAttribute("name"));
      console.log("  Propiedad JS   → tarjeta.nombre:", tarjeta.nombre);
      console.log("  Mismo valor, diferente acceso.\n");
    }, 100);
  }

  // ─── Demostración: CSS Parts desde JavaScript ─────────────────────────────
  /**
   * Los CSS Parts también pueden ser estilizados programáticamente.
   * Aunque normalmente se usan desde CSS externo, aquí lo demostramos en JS.
   */
  setTimeout(() => {
    console.log("[main] 🎨 CSS Parts disponibles en user-card:");
    console.log("  user-card::part(avatar)  → imagen del avatar");
    console.log("  user-card::part(name)    → nombre del usuario");
    console.log("  user-card::part(role)    → rol del usuario");
    console.log("  user-card::part(button)  → botón de saludo");
    console.log("\n[main] 🎨 CSS Parts disponibles en warning-badge:");
    console.log("  warning-badge::part(contenedor) → contenedor principal");
    console.log("  warning-badge::part(indicador)  → LED de estado");
    console.log("  warning-badge::part(texto)      → mensaje del badge\n");
  }, 200);
});
