/**
 * Componente: UserCard
 * Descripción: Muestra la información de un usuario (avatar, nombre, rol)
 * y un botón que emite un evento personalizado "usercard:greet".
 *
 * Características implementadas:
 * - Shadow DOM (encapsulación total de estilos y estructura)
 * - Atributos reactivos: name, role, avatar
 * - static observedAttributes + attributeChangedCallback
 * - connectedCallback (ciclo de vida)
 * - CSS Parts (::part) para estilización externa
 * - CSS Variables personalizables
 * - Slots para contenido adicional
 * - CustomEvent con bubbles y composed
 */

export class UserCard extends HTMLElement {

  // ─── ATRIBUTOS OBSERVADOS ────────────────────────────────────────────────────
  /**
   * Lista de atributos HTML que el navegador debe observar.
   * Cuando alguno cambie, se ejecutará attributeChangedCallback().
   * Esta es la base de la "reactividad" en Web Components nativos.
   */
  static get observedAttributes() {
    return ["name", "role", "avatar"];
  }

  // ─── CONSTRUCTOR ─────────────────────────────────────────────────────────────
  constructor() {
    super(); // Siempre llamar super() primero en Custom Elements

    // Crear el Shadow Root con mode: "open"
    // "open" permite acceder al shadowRoot desde JavaScript externo
    this.attachShadow({ mode: "open" });

    // Propiedades privadas con convención de guion bajo
    this._nombre = "";
    this._rol    = "";
    this._avatar = "";
  }

  // ─── LIFECYCLE: connectedCallback ────────────────────────────────────────────
  /**
   * Se ejecuta cuando el elemento es insertado al DOM.
   * Aquí leemos los atributos y renderizamos por primera vez.
   */
  connectedCallback() {
    console.log("[UserCard] Conectado al DOM");

    // Leer atributos del HTML al momento de conectar
    this._nombre = this.getAttribute("name")   || "Usuario";
    this._rol    = this.getAttribute("role")   || "Sin rol";
    this._avatar = this.getAttribute("avatar") || "";

    this._renderizar();
    this._agregarEventos();
  }

  // ─── LIFECYCLE: attributeChangedCallback ────────────────────────────────────
  /**
   * Se ejecuta automáticamente cuando uno de los observedAttributes cambia.
   * @param {string} nombre   - Nombre del atributo que cambió
   * @param {string} anterior - Valor anterior del atributo
   * @param {string} nuevo    - Nuevo valor del atributo
   */
  attributeChangedCallback(nombre, anterior, nuevo) {
    console.log(`[UserCard] Atributo cambiado → ${nombre}: "${anterior}" → "${nuevo}"`);

    // Mapeo de atributos a propiedades internas
    if (nombre === "name")   this._nombre = nuevo || "Usuario";
    if (nombre === "role")   this._rol    = nuevo || "Sin rol";
    if (nombre === "avatar") this._avatar = nuevo || "";

    // Solo re-renderizar si ya hay un shadow root activo (después del constructor)
    if (this.shadowRoot) {
      this._renderizar();
      this._agregarEventos();
    }
  }

  // ─── MÉTODO PRIVADO: _renderizar ─────────────────────────────────────────────
  /**
   * Genera el HTML y CSS completo dentro del Shadow DOM.
   * Usa innerHTML para crear toda la estructura del componente.
   */
  _renderizar() {
    // Generar iniciales para avatar por defecto cuando no hay imagen
    const iniciales = this._nombre
      .split(" ")
      .map(p => p[0])
      .join("")
      .substring(0, 2)
      .toUpperCase();

    this.shadowRoot.innerHTML = `
      <style>
        /*
         * CSS Scoping: Todos estos estilos están encapsulados en el Shadow DOM.
         * No afectan al resto de la página, ni la página los afecta a ellos.
         */

        /* :host se refiere al elemento custom (<user-card>) mismo */
        :host {
          display: block;

          /* CSS Variables: permiten personalización desde fuera del Shadow DOM */
          --tema-color:  var(--theme-color, #6c63ff);
          --fondo-tarjeta: var(--card-bg, rgba(255, 255, 255, 0.08));
          --color-texto: #f0f0f0;
          --radio-borde: 20px;
          --sombra:      0 8px 32px rgba(108, 99, 255, 0.3);
        }

        /* Contenedor principal de la tarjeta */
        .tarjeta {
          background:    var(--fondo-tarjeta);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border:        1px solid rgba(255, 255, 255, 0.12);
          border-radius: var(--radio-borde);
          padding:       2rem 1.5rem;
          text-align:    center;
          box-shadow:    var(--sombra);
          transition:    transform 0.3s ease, box-shadow 0.3s ease;
          position:      relative;
          overflow:      hidden;
        }

        /* Efecto de brillo superior decorativo */
        .tarjeta::before {
          content:    "";
          position:   absolute;
          top:        0;
          left:       50%;
          transform:  translateX(-50%);
          width:      60%;
          height:     2px;
          background: linear-gradient(90deg, transparent, var(--tema-color), transparent);
          border-radius: 0 0 4px 4px;
        }

        .tarjeta:hover {
          transform:  translateY(-6px);
          box-shadow: 0 16px 48px rgba(108, 99, 255, 0.4);
        }

        /* Contenedor del avatar */
        .avatar-contenedor {
          width:         90px;
          height:        90px;
          margin:        0 auto 1.2rem;
          border-radius: 50%;
          border:        3px solid var(--tema-color);
          overflow:      hidden;
          box-shadow:    0 0 20px rgba(108, 99, 255, 0.5);
          position:      relative;
        }

        /* Imagen del avatar — expuesta con part="avatar" para estilos externos */
        img[part="avatar"] {
          width:       100%;
          height:      100%;
          object-fit:  cover;
          display:     block;
        }

        /* Avatar de iniciales (cuando no hay imagen) */
        .avatar-iniciales {
          width:           100%;
          height:          100%;
          display:         flex;
          align-items:     center;
          justify-content: center;
          background:      linear-gradient(135deg, var(--tema-color), #a78bfa);
          color:           white;
          font-size:       2rem;
          font-weight:     700;
          font-family:     'Inter', sans-serif;
        }

        /* Nombre del usuario — expuesto con part="name" */
        h2[part="name"] {
          margin:      0 0 0.3rem;
          font-size:   1.4rem;
          font-weight: 700;
          color:       var(--color-texto);
          font-family: 'Inter', sans-serif;
          letter-spacing: 0.5px;
        }

        /* Rol del usuario — expuesto con part="role" */
        p[part="role"] {
          margin:        0 0 1.2rem;
          font-size:     0.9rem;
          color:         rgba(240, 240, 240, 0.6);
          font-family:   'Inter', sans-serif;
          text-transform: uppercase;
          letter-spacing: 1.5px;
        }

        /* Botón de saludo — expuesto con part="button" para estilos externos */
        button[part="button"] {
          background:    linear-gradient(135deg, var(--tema-color), #a78bfa);
          color:         white;
          border:        none;
          padding:       0.6rem 1.8rem;
          border-radius: 50px;
          font-size:     0.9rem;
          font-weight:   600;
          font-family:   'Inter', sans-serif;
          cursor:        pointer;
          transition:    all 0.25s ease;
          letter-spacing: 0.5px;
          box-shadow:    0 4px 15px rgba(108, 99, 255, 0.4);
        }

        button[part="button"]:hover {
          transform:  translateY(-2px) scale(1.05);
          box-shadow: 0 8px 25px rgba(108, 99, 255, 0.6);
        }

        button[part="button"]:active {
          transform: scale(0.97);
        }

        /* Área del slot "footer" para contenido adicional personalizado */
        .area-slot {
          margin-top: 1rem;
          padding-top: 0.8rem;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
        }

        /* Ocultar área de slot si está vacía */
        .area-slot:empty {
          display: none;
        }
      </style>

      <div class="tarjeta">
        <!-- Contenedor del avatar -->
        <div class="avatar-contenedor">
          ${this._avatar
            ? `<img part="avatar" src="${this._avatar}" alt="Avatar de ${this._nombre}" />`
            : `<div class="avatar-iniciales">${iniciales}</div>`
          }
        </div>

        <!--
          CSS Parts: Los elementos con part="" pueden ser estilizados
          desde fuera del Shadow DOM usando el selector ::part()
          Ejemplo: user-card::part(name) { color: red; }
        -->
        <h2 part="name">${this._nombre}</h2>
        <p part="role">${this._rol}</p>

        <!-- Slot por defecto: contenido adicional entre las etiquetas del componente -->
        <slot></slot>

        <!-- Botón que dispara el CustomEvent -->
        <button part="button" id="btn-saludar">Saludar</button>

        <!-- Slot nombrado para pie de tarjeta personalizado -->
        <div class="area-slot">
          <slot name="footer"></slot>
        </div>
      </div>
    `;
  }

  // ─── MÉTODO PRIVADO: _agregarEventos ─────────────────────────────────────────
  /**
   * Registra los listeners de eventos dentro del Shadow DOM.
   * Se separa de _renderizar() para mayor claridad.
   */
  _agregarEventos() {
    const boton = this.shadowRoot.querySelector("#btn-saludar");
    if (!boton) return;

    boton.addEventListener("click", () => {
      console.log(`[UserCard] Botón presionado por ${this._nombre}`);
      this._emitirSaludo();
    });
  }

  // ─── MÉTODO PRIVADO: _emitirSaludo ───────────────────────────────────────────
  /**
   * Emite el CustomEvent "usercard:greet" hacia arriba en el árbol del DOM.
   *
   * bubbles: true  → El evento sube por los padres del DOM Light (no Shadow)
   * composed: true → El evento cruza la barrera del Shadow DOM hacia el Light DOM
   *
   * Sin "composed: true", el evento quedaría atrapado dentro del Shadow DOM
   * y el componente padre (<user-dashboard>) NO podría escucharlo.
   */
  _emitirSaludo() {
    const evento = new CustomEvent("usercard:greet", {
      bubbles:  true,   // Sube por el árbol del DOM
      composed: true,   // Cruza la barrera Shadow DOM → Light DOM
      detail: {
        nombre: this._nombre,
        rol:    this._rol,
        avatar: this._avatar,
        hora:   new Date().toLocaleTimeString("es-CR", {
          hour:   "2-digit",
          minute: "2-digit"
        })
      }
    });

    this.dispatchEvent(evento);
    console.log("[UserCard] Evento 'usercard:greet' emitido →", evento.detail);
  }

  // ─── GETTERS PÚBLICOS ────────────────────────────────────────────────────────
  /**
   * Getters que exponen las propiedades como si fueran propiedades JS normales.
   * Diferencia entre atributo HTML y propiedad JS:
   * - Atributo: <user-card name="Alonso">  → cadena de texto en el HTML
   * - Propiedad: elemento.nombre           → valor JS tipado, puede ser cualquier tipo
   */
  get nombre()  { return this._nombre;  }
  get rol()     { return this._rol;     }
  get avatarSrc() { return this._avatar; }
}

// Registrar el Custom Element en el navegador
// El primer argumento DEBE tener al menos un guion (estándar de Custom Elements)
customElements.define("user-card", UserCard);
