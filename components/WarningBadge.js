/**
 * Componente: WarningBadge
 * Descripción: Badge de advertencia con animación pulsante.
 * El atributo "pulsing" activa/desactiva la animación y el efecto visual.
 *
 * Características implementadas:
 * - Shadow DOM encapsulado
 * - Atributo reactivo "pulsing" (booleano)
 * - static observedAttributes + attributeChangedCallback
 * - CSS animations (keyframes)
 * - :host y :host([pulsing]) selectores
 * - CSS Variables personalizables
 * - CSS Parts para estilización externa
 * - Slot para mensaje personalizado
 * - Diseño futurista con efecto glow
 */

export class WarningBadge extends HTMLElement {

  // ─── ATRIBUTOS OBSERVADOS ────────────────────────────────────────────────────
  /**
   * Observamos el atributo "pulsing" que es un atributo booleano.
   * En HTML booleano: presencia = true, ausencia = false
   * Ejemplo: <warning-badge pulsing>  → activo
   *          <warning-badge>          → inactivo
   */
  static get observedAttributes() {
    return ["pulsing"];
  }

  // ─── CONSTRUCTOR ─────────────────────────────────────────────────────────────
  constructor() {
    super();
    this.attachShadow({ mode: "open" });

    // Estado interno del badge
    this._pulsando = false;
  }

  // ─── LIFECYCLE: connectedCallback ────────────────────────────────────────────
  connectedCallback() {
    console.log("[WarningBadge] Conectado al DOM");

    // Verificar si el atributo "pulsing" ya existe en el HTML inicial
    this._pulsando = this.hasAttribute("pulsing");
    this._renderizar();
  }

  // ─── LIFECYCLE: attributeChangedCallback ────────────────────────────────────
  /**
   * Reacciona cuando el atributo "pulsing" es añadido o removido.
   *
   * Para atributos booleanos:
   * - Añadir: <warning-badge pulsing>  → nuevo = "" (string vacío)
   * - Remover: <warning-badge>         → nuevo = null
   */
  attributeChangedCallback(nombre, anterior, nuevo) {
    console.log(`[WarningBadge] Atributo "${nombre}" cambiado:`, {
      anterior: anterior,
      nuevo:    nuevo,
      activo:   nuevo !== null
    });

    if (nombre === "pulsing") {
      // null significa que el atributo fue removido
      this._pulsando = nuevo !== null;

      if (this.shadowRoot) {
        this._renderizar();
      }
    }
  }

  // ─── MÉTODO PRIVADO: _renderizar ─────────────────────────────────────────────
  /**
   * Renderiza el badge completo.
   * La clase CSS "activo" se agrega condicionalmente según _pulsando.
   */
  _renderizar() {
    const claseEstado = this._pulsando ? "activo" : "inactivo";

    this.shadowRoot.innerHTML = `
      <style>
        /*
         * :host → Aplica al elemento <warning-badge> en sí mismo
         *
         * NOTA: :host NO puede ser sobreescrito fácilmente por estilos externos
         * excepto mediante CSS Parts o Variables CSS
         */
        :host {
          display:        block;
          --color-badge:  var(--badge-color, #f59e0b);
          --color-alerta: #ef4444;
          --color-texto:  #fff;
        }

        /*
         * :host([pulsing]) → Aplica SOLO cuando el atributo "pulsing" está presente
         * Esta es la magia de los atributos reactivos con CSS
         */
        :host([pulsing]) {
          /* Podemos usar variables que cambien según el estado del atributo */
          --color-badge: var(--badge-color, #ef4444);
        }

        /* ─── Animaciones CSS ─────────────────────────────────────────────── */

        /* Animación de pulso del badge completo */
        @keyframes pulsar {
          0%   { transform: scale(1);    box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
          50%  { transform: scale(1.05); box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); }
          100% { transform: scale(1);    box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
        }

        /* Animación de parpadeo del indicador de estado */
        @keyframes parpadear {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.2; }
        }

        /* Animación de barrido del brillo futurista */
        @keyframes barrerBrillo {
          from { transform: translateX(-100%) skewX(-15deg); }
          to   { transform: translateX(300%)  skewX(-15deg); }
        }

        /* ─── Estructura del badge ─────────────────────────────────────────── */

        .badge {
          display:         inline-flex;
          align-items:     center;
          gap:             0.6rem;
          padding:         0.6rem 1.2rem;
          border-radius:   50px;
          font-family:     'Inter', sans-serif;
          font-size:       0.85rem;
          font-weight:     600;
          letter-spacing:  0.5px;
          border:          2px solid var(--color-badge);
          color:           var(--color-texto);
          background:      rgba(239, 68, 68, 0.08);
          position:        relative;
          overflow:        hidden;
          transition:      all 0.4s ease;
        }

        /* Estado ACTIVO: pulsando = true */
        .badge.activo {
          background:  rgba(239, 68, 68, 0.15);
          border-color: var(--color-alerta);
          animation:   pulsar 1.5s ease-in-out infinite;
          box-shadow:  0 0 20px rgba(239, 68, 68, 0.4),
                       inset 0 0 20px rgba(239, 68, 68, 0.05);
        }

        /* Efecto de barrido de luz futurista (solo en estado activo) */
        .badge.activo::after {
          content:    "";
          position:   absolute;
          top:        0;
          left:       0;
          width:      30%;
          height:     100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.2),
            transparent
          );
          animation: barrerBrillo 2s ease-in-out infinite;
        }

        /* Estado INACTIVO: pulsando = false */
        .badge.inactivo {
          opacity:     0.6;
          border-color: rgba(245, 158, 11, 0.4);
          background:  rgba(245, 158, 11, 0.05);
        }

        /* Indicador circular de estado (el "led") */
        .indicador {
          width:         10px;
          height:        10px;
          border-radius: 50%;
          flex-shrink:   0;
          background:    var(--color-badge);
          position:      relative;
        }

        /* Halo del indicador (solo activo) */
        .indicador::before {
          content:       "";
          position:      absolute;
          top:           50%;
          left:          50%;
          transform:     translate(-50%, -50%);
          width:         100%;
          height:        100%;
          border-radius: 50%;
          background:    inherit;
        }

        /* Parpadeo del indicador en estado activo */
        .badge.activo .indicador {
          background:  var(--color-alerta);
          box-shadow:  0 0 8px var(--color-alerta);
          animation:   parpadear 1s ease-in-out infinite;
        }

        /* Texto del badge — expuesto con part="texto" */
        .mensaje[part="texto"] {
          flex:    1;
          /* Hereda color del contenedor */
        }

        /* Ícono de advertencia */
        .icono-alerta {
          font-size: 1rem;
          flex-shrink: 0;
        }

        /* Slot para texto personalizado del usuario */
        ::slotted(*) {
          font-family: inherit;
          font-size:   inherit;
        }
      </style>

      <!--
        El atributo class cambia dinámicamente entre "activo" e "inactivo"
        basado en el estado de _pulsando, lo que activa/desactiva las animaciones
      -->
      <div class="badge ${claseEstado}" part="contenedor">
        <!-- Indicador visual tipo LED -->
        <span class="indicador" part="indicador"></span>

        <!-- Ícono de advertencia -->
        <span class="icono-alerta">⚠️</span>

        <!--
          Texto del badge con slot por defecto.
          Permite personalizar el mensaje desde el Light DOM:
          <warning-badge>Mi mensaje personalizado</warning-badge>

          CSS Parts: warning-badge::part(texto) { color: red; }
        -->
        <span class="mensaje" part="texto">
          <slot>Advertencia</slot>
        </span>
      </div>
    `;
  }

  // ─── GETTERS Y SETTERS PÚBLICOS ──────────────────────────────────────────────

  /**
   * Getter que devuelve si el badge está pulsando.
   * Propiedad JS que refleja el estado del atributo HTML.
   */
  get pulsando() {
    return this._pulsando;
  }

  /**
   * Setter que permite activar/desactivar el pulsing mediante JS:
   * elemento.pulsando = true;   → agrega atributo
   * elemento.pulsando = false;  → elimina atributo
   *
   * Esto sincroniza la propiedad JS con el atributo HTML.
   */
  set pulsando(valor) {
    if (valor) {
      // setAttribute dispara attributeChangedCallback automáticamente
      this.setAttribute("pulsing", "");
    } else {
      // removeAttribute dispara attributeChangedCallback con nuevo = null
      this.removeAttribute("pulsing");
    }
  }
}

// Registrar el Custom Element
customElements.define("warning-badge", WarningBadge);
