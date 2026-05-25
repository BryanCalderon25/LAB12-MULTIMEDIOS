/**
 * Componente: UserDashboard
 * Descripción: Componente padre que organiza y coordina todos los demás componentes.
 * Actúa como el "contenedor inteligente" de la aplicación.
 *
 * Características implementadas:
 * - Shadow DOM con slots para insertar componentes hijos
 * - Escucha el evento "usercard:greet" que sube desde <user-card>
 * - Comunica el evento al <warning-badge> (toggling de atributo "pulsing")
 * - Logs en consola para visualizar la comunicación entre componentes
 * - CSS encapsulado con layout moderno (grid/flexbox)
 * - Slots para insertar contenido hijo desde el Light DOM
 */

export class UserDashboard extends HTMLElement {

  // ─── CONSTRUCTOR ─────────────────────────────────────────────────────────────
  constructor() {
    super();
    this.attachShadow({ mode: "open" });

    // Estado interno del dashboard
    this._saludo      = null; // Último evento de saludo recibido
    this._saludos     = 0;    // Contador de saludos
    this._badgePulsa  = true; // Estado inicial del badge (pulsando)

    // Vincular métodos para preservar el contexto 'this' y permitir su correcta remoción
    this._manejarSaludo = this._manejarSaludo.bind(this);
  }

  // ─── LIFECYCLE: connectedCallback ────────────────────────────────────────────
  /**
   * Al conectarse al DOM:
   * 1. Renderiza la estructura del dashboard con slots
   * 2. Registra el listener para el evento "usercard:greet"
   */
  connectedCallback() {
    console.log("[UserDashboard] Conectado al DOM — Componente raíz iniciado");
    this._renderizar();
    this._registrarEventos();
  }

  // ─── LIFECYCLE: disconnectedCallback ─────────────────────────────────────────
  /**
   * Buena práctica: limpiar listeners cuando el componente se desmonta.
   * Previene memory leaks en aplicaciones más grandes.
   */
  disconnectedCallback() {
    console.log("[UserDashboard] Desconectado del DOM — Limpiando eventos");
    this.removeEventListener("usercard:greet", this._manejarSaludo);
  }

  // ─── MÉTODO PRIVADO: _renderizar ─────────────────────────────────────────────
  _renderizar() {
    this.shadowRoot.innerHTML = `
      <style>
        /*
         * Estilos del contenedor principal.
         * :host aplica al elemento <user-dashboard> mismo.
         */
        :host {
          display: block;
          width:   100%;
        }

        /* ─── Header del dashboard ─────────────────────────────────────────── */
        .header {
          text-align:    center;
          margin-bottom: 2.5rem;
          position:      relative;
        }

        .header::after {
          content:    "";
          display:    block;
          width:      80px;
          height:     3px;
          background: linear-gradient(90deg, #6c63ff, #06b6d4);
          margin:     1rem auto 0;
          border-radius: 2px;
        }

        .titulo-app {
          font-size:      2.2rem;
          font-weight:    800;
          font-family:    'Inter', sans-serif;
          background:     linear-gradient(135deg, #6c63ff, #06b6d4, #a78bfa);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin:         0 0 0.3rem;
          letter-spacing: -0.5px;
        }

        .subtitulo-app {
          font-size:   0.9rem;
          color:       rgba(240, 240, 240, 0.5);
          font-family: 'Inter', sans-serif;
          letter-spacing: 1px;
          text-transform: uppercase;
          margin:      0;
        }

        /* ─── Grid de componentes ──────────────────────────────────────────── */
        /*
         * Slots: Los elementos hijos del Light DOM (<user-card>, <weather-time>,
         * <warning-badge>) se insertan aquí mediante los slots.
         * El Shadow DOM controla el layout sin conocer el contenido específico.
         */
        .grid-componentes {
          display:               grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap:                   1.5rem;
          margin-bottom:         2rem;
        }

        /* El slot principal acepta todos los componentes hijos */
        ::slotted(*) {
          /* Los elementos slotted se renderizan según los estilos del Light DOM */
          display: block;
        }

        /* ─── Panel de notificaciones ──────────────────────────────────────── */
        .panel-notificaciones {
          display:         flex;
          justify-content: center;
          margin-bottom:   2rem;
        }

        /* Slot específico para el badge de advertencia */
        ::slotted([slot="advertencia"]) {
          /* Estilos aplicables al elemento con slot="advertencia" */
          display: inline-block;
        }

        /* ─── Panel de logs (historial de eventos) ─────────────────────────── */
        .panel-logs {
          background:    rgba(255, 255, 255, 0.03);
          border:        1px solid rgba(255, 255, 255, 0.06);
          border-radius: 16px;
          padding:       1.2rem 1.5rem;
          max-height:    200px;
          overflow-y:    auto;
          scrollbar-width: thin;
          scrollbar-color: rgba(108, 99, 255, 0.4) transparent;
        }

        .panel-logs::-webkit-scrollbar {
          width: 4px;
        }

        .panel-logs::-webkit-scrollbar-track {
          background: transparent;
        }

        .panel-logs::-webkit-scrollbar-thumb {
          background:    rgba(108, 99, 255, 0.4);
          border-radius: 2px;
        }

        .logs-titulo {
          font-size:     0.7rem;
          font-weight:   600;
          color:         rgba(240, 240, 240, 0.4);
          font-family:   'Inter', sans-serif;
          text-transform: uppercase;
          letter-spacing: 2px;
          margin:        0 0 0.8rem;
          display:       flex;
          align-items:   center;
          gap:           0.5rem;
        }

        .logs-titulo::before {
          content:       "";
          display:       inline-block;
          width:         8px;
          height:        8px;
          border-radius: 50%;
          background:    #22c55e;
          box-shadow:    0 0 6px #22c55e;
          animation:     parpadearVerde 2s infinite;
        }

        @keyframes parpadearVerde {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.3; }
        }

        /* Lista de entradas de log */
        .lista-logs {
          list-style: none;
          margin:     0;
          padding:    0;
          display:    flex;
          flex-direction: column;
          gap:        0.4rem;
        }

        /* Entrada de log individual */
        .log-entrada {
          font-size:   0.8rem;
          font-family: 'Courier New', monospace;
          color:       rgba(240, 240, 240, 0.7);
          padding:     0.3rem 0.6rem;
          border-radius: 6px;
          background:  rgba(108, 99, 255, 0.08);
          border-left: 3px solid #6c63ff;
          animation:   aparecer 0.3s ease forwards;
        }

        .log-entrada .hora {
          color:        rgba(6, 182, 212, 0.8);
          margin-right: 0.5rem;
          font-size:    0.75rem;
        }

        .log-entrada .evento {
          color: #a78bfa;
        }

        .log-entrada .datos {
          color: rgba(240, 240, 240, 0.6);
        }

        @keyframes aparecer {
          from {
            opacity:   0;
            transform: translateX(-10px);
          }
          to {
            opacity:   1;
            transform: translateX(0);
          }
        }

        /* Mensaje vacío cuando no hay logs */
        .sin-logs {
          font-size:   0.8rem;
          color:       rgba(240, 240, 240, 0.3);
          font-family: 'Inter', sans-serif;
          text-align:  center;
          padding:     0.5rem;
          font-style:  italic;
        }

        /* ─── Botón de control del badge ───────────────────────────────────── */
        .controles {
          display:         flex;
          justify-content: center;
          gap:             1rem;
          margin-top:      1.5rem;
          flex-wrap:       wrap;
        }

        .btn-control {
          background:    rgba(255, 255, 255, 0.05);
          border:        1px solid rgba(255, 255, 255, 0.1);
          color:         rgba(240, 240, 240, 0.8);
          padding:       0.5rem 1.2rem;
          border-radius: 8px;
          font-size:     0.8rem;
          font-family:   'Inter', sans-serif;
          cursor:        pointer;
          transition:    all 0.25s ease;
        }

        .btn-control:hover {
          background:  rgba(108, 99, 255, 0.2);
          border-color: rgba(108, 99, 255, 0.5);
          color:        #f0f0f0;
          transform:    translateY(-1px);
        }
      </style>

      <!-- ─── Header ─────────────────────────────────────────────────────────── -->
      <header class="header">
        <h1 class="titulo-app">Web Components Lab</h1>
        <p class="subtitulo-app">Dashboard de componentes nativos</p>
      </header>

      <!-- ─── Grid de componentes con Slot por defecto ──────────────────────── -->
      <!--
        SLOTS: El contenido entre las etiquetas <user-dashboard>...</user-dashboard>
        del Light DOM se proyecta aquí. El Shadow DOM define DÓNDE aparece,
        pero el contenido real sigue viviendo en el Light DOM.
      -->
      <div class="grid-componentes">
        <slot></slot>
      </div>

      <!-- ─── Slot nombrado para el badge de advertencia ─────────────────────── -->
      <!--
        Slot nombrado: Solo acepta elementos con slot="advertencia"
        Ejemplo en Light DOM: <warning-badge slot="advertencia">...</warning-badge>
      -->
      <div class="panel-notificaciones">
        <slot name="advertencia"></slot>
      </div>

      <!-- ─── Panel de logs de eventos ──────────────────────────────────────── -->
      <div class="panel-logs">
        <p class="logs-titulo">Consola de Eventos</p>
        <ul class="lista-logs" id="lista-logs">
          <li class="sin-logs">Presiona "Saludar" para ver los eventos...</li>
        </ul>
      </div>

      <!-- ─── Botones de control manuales ───────────────────────────────────── -->
      <div class="controles">
        <button class="btn-control" id="btn-activar-badge">⚡ Activar Badge</button>
        <button class="btn-control" id="btn-desactivar-badge">⏸ Desactivar Badge</button>
        <button class="btn-control" id="btn-limpiar-logs">🗑️ Limpiar Logs</button>
      </div>
    `;
  }

  // ─── MÉTODO PRIVADO: _registrarEventos ───────────────────────────────────────
  /**
   * Registra todos los listeners de eventos del dashboard.
   *
   * COMUNICACIÓN ENTRE COMPONENTES:
   * El evento "usercard:greet" sube desde <user-card> gracias a:
   *   - bubbles: true  → sube por el árbol DOM
   *   - composed: true → cruza la barrera del Shadow DOM
   *
   * <user-dashboard> puede escucharlo en sí mismo (this) porque
   * el evento ya cruzó la barrera del Shadow DOM de <user-card>.
   */
  _registrarEventos() {
    // Escuchar el evento que sube desde <user-card>
    // Se usa el método vinculado para poder removerlo en disconnectedCallback
    this.addEventListener("usercard:greet", this._manejarSaludo);

    // Botón: Activar badge manualmente
    const btnActivar = this.shadowRoot.querySelector("#btn-activar-badge");
    btnActivar?.addEventListener("click", () => {
      this._toggleBadge(true);
      this._agregarLog("SISTEMA", "Badge activado manualmente", "⚡");
    });

    // Botón: Desactivar badge manualmente
    const btnDesactivar = this.shadowRoot.querySelector("#btn-desactivar-badge");
    btnDesactivar?.addEventListener("click", () => {
      this._toggleBadge(false);
      this._agregarLog("SISTEMA", "Badge desactivado manualmente", "⏸");
    });

    // Botón: Limpiar logs
    const btnLimpiar = this.shadowRoot.querySelector("#btn-limpiar-logs");
    btnLimpiar?.addEventListener("click", () => {
      this._limpiarLogs();
    });
  }

  // ─── MÉTODO PRIVADO: _manejarSaludo ──────────────────────────────────────────
  /**
   * Maneja el evento "usercard:greet" recibido desde <user-card>.
   * Extrae los datos del evento y los usa para comunicarse con <warning-badge>.
   *
   * @param {CustomEvent} evento - El evento con detail: { nombre, rol, hora }
   */
  _manejarSaludo(evento) {
    const { nombre, rol, hora } = evento.detail;

    console.log("─".repeat(50));
    console.log("[UserDashboard] 📬 Evento recibido: 'usercard:greet'");
    console.log("[UserDashboard] 👤 Nombre:", nombre);
    console.log("[UserDashboard] 🎭 Rol:", rol);
    console.log("[UserDashboard] 🕐 Hora:", hora);

    this._saludo  = evento.detail;
    this._saludos++;

    // Alternar el estado del badge con cada saludo
    // Esto demuestra la comunicación entre componentes sin variables globales
    const nuevoPulsando = this._saludos % 2 === 0;
    this._toggleBadge(!nuevoPulsando);

    // Agregar entrada al panel de logs visual
    this._agregarLog(
      "usercard:greet",
      `${nombre} (${rol}) — Saludo #${this._saludos}`,
      "👋"
    );

    console.log(`[UserDashboard] 🔄 Badge ${!nuevoPulsando ? "ACTIVADO" : "DESACTIVADO"}`);
    console.log("─".repeat(50));
  }

  // ─── MÉTODO PRIVADO: _toggleBadge ────────────────────────────────────────────
  /**
   * Activa o desactiva el atributo "pulsing" del <warning-badge>.
   *
   * COMUNICACIÓN ENTRE COMPONENTES:
   * En lugar de llamar a un método directamente, modificamos un ATRIBUTO HTML.
   * Esto dispara attributeChangedCallback() en WarningBadge automáticamente.
   * Es la forma declarativa y estándar de comunicar componentes en Web Components.
   *
   * @param {boolean} activar - true para activar, false para desactivar
   */
  _toggleBadge(activar) {
    // querySelector busca en el Light DOM (los hijos slotted)
    // No busca dentro del Shadow DOM de los hijos
    const badge = this.querySelector("warning-badge");

    if (!badge) {
      console.warn("[UserDashboard] No se encontró <warning-badge>");
      return;
    }

    this._badgePulsa = activar;

    if (activar) {
      // setAttribute dispara attributeChangedCallback en WarningBadge con nuevo !== null
      badge.setAttribute("pulsing", "");
      console.log("[UserDashboard] → badge.setAttribute('pulsing', '') activado");
    } else {
      // removeAttribute dispara attributeChangedCallback en WarningBadge con nuevo = null
      badge.removeAttribute("pulsing");
      console.log("[UserDashboard] → badge.removeAttribute('pulsing') desactivado");
    }
  }

  // ─── MÉTODO PRIVADO: _agregarLog ─────────────────────────────────────────────
  /**
   * Agrega una entrada al panel visual de logs.
   * @param {string} evento   - Nombre del evento
   * @param {string} datos    - Información adicional
   * @param {string} icono    - Emoji descriptivo
   */
  _agregarLog(evento, datos, icono = "📋") {
    const lista = this.shadowRoot.querySelector("#lista-logs");
    if (!lista) return;

    // Eliminar el mensaje "sin logs" si existe
    const sinLogs = lista.querySelector(".sin-logs");
    if (sinLogs) sinLogs.remove();

    const hora    = new Date().toLocaleTimeString("es-CR", {
      hour:   "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });

    // Crear elemento de log
    const entrada = document.createElement("li");
    entrada.className = "log-entrada";
    entrada.innerHTML = `
      <span class="hora">[${hora}]</span>
      <span class="evento">${icono} ${evento}</span>
      <span class="datos"> → ${datos}</span>
    `;

    // Insertar al inicio de la lista (más reciente primero)
    lista.insertBefore(entrada, lista.firstChild);

    // Limitar a los últimos 10 logs
    const entradas = lista.querySelectorAll(".log-entrada");
    if (entradas.length > 10) {
      entradas[entradas.length - 1].remove();
    }
  }

  // ─── MÉTODO PRIVADO: _limpiarLogs ────────────────────────────────────────────
  _limpiarLogs() {
    const lista = this.shadowRoot.querySelector("#lista-logs");
    if (!lista) return;

    lista.innerHTML = `<li class="sin-logs">Logs limpiados. Presiona "Saludar" para ver nuevos eventos...</li>`;
    this._saludos = 0;
  }
}

// Registrar el Custom Element
customElements.define("user-dashboard", UserDashboard);
