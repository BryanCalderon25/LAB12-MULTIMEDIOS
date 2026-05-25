/**
 * Componente: WeatherTime
 * Descripción: Simula la carga de datos meteorológicos con estado de carga
 * y muestra ciudad, temperatura y condición climática.
 *
 * Características implementadas:
 * - Shadow DOM (encapsulación)
 * - connectedCallback (inicio de la simulación)
 * - Estado de carga (loading) con renderizado condicional
 * - Propiedades privadas (convención _)
 * - Getters para exponer datos
 * - CSS encapsulado con animaciones y glassmorphism
 * - setTimeout para simular respuesta de API
 */

export class WeatherTime extends HTMLElement {

  // ─── CONSTRUCTOR ─────────────────────────────────────────────────────────────
  constructor() {
    super();

    // Crear Shadow Root encapsulado
    this.attachShadow({ mode: "open" });

    // ── Propiedades privadas ──────────────────────────────────────────────────
    this._cargando    = true;   // Estado inicial: cargando
    this._ciudad      = "";
    this._temperatura = 0;
    this._condicion   = "";
    this._icono       = "";
    this._humedad     = 0;
    this._viento      = 0;
  }

  // ─── LIFECYCLE: connectedCallback ────────────────────────────────────────────
  /**
   * Al conectarse al DOM:
   * 1. Lee atributos del HTML para ciudad
   * 2. Renderiza el estado de carga
   * 3. Simula una petición de API con setTimeout
   * 4. Re-renderiza con los datos "recibidos"
   */
  connectedCallback() {
    console.log("[WeatherTime] Conectado al DOM");

    // Leer ciudad del atributo o usar valor por defecto
    this._ciudad = this.getAttribute("city") || "Liberia";

    // Renderizar pantalla de carga inmediatamente
    this._renderizarCargando();

    // Simular delay de API (1.8 segundos)
    this._timeoutId = setTimeout(() => {
      this._cargarDatosSimulados();
      this._cargando = false;
      this._renderizarDatos();
      console.log("[WeatherTime] Datos del clima cargados →", this._obtenerDatos());
    }, 1800);
  }

  // ─── LIFECYCLE: disconnectedCallback ─────────────────────────────────────────
  /**
   * Al desconectarse del DOM:
   * Limpia el temporizador para evitar memory leaks y ejecuciones sobre elementos desmontados.
   */
  disconnectedCallback() {
    console.log("[WeatherTime] Desconectado del DOM — Limpiando temporizadores");
    if (this._timeoutId) {
      clearTimeout(this._timeoutId);
    }
  }

  // ─── MÉTODO PRIVADO: _cargarDatosSimulados ───────────────────────────────────
  /**
   * Simula los datos que vendría de una API de clima real.
   * En producción, aquí se haría el fetch() a OpenWeatherMap, etc.
   */
  _cargarDatosSimulados() {
    // Banco de datos climáticos simulados por ciudad
    const bancoDatos = {
      "Liberia": {
        temperatura: 31,
        condicion:   "Soleado",
        icono:       "☀️",
        humedad:     68,
        viento:      15
      },
      "San José": {
        temperatura: 22,
        condicion:   "Parcialmente nublado",
        icono:       "⛅",
        humedad:     75,
        viento:      8
      },
      "Jacó": {
        temperatura: 28,
        condicion:   "Lluvioso",
        icono:       "🌧️",
        humedad:     90,
        viento:      20
      }
    };

    // Usar datos de la ciudad o valores por defecto
    const datos = bancoDatos[this._ciudad] || bancoDatos["Liberia"];

    this._temperatura = datos.temperatura;
    this._condicion   = datos.condicion;
    this._icono       = datos.icono;
    this._humedad     = datos.humedad;
    this._viento      = datos.viento;
  }

  // ─── MÉTODO PRIVADO: _renderizarCargando ─────────────────────────────────────
  /**
   * Renderiza la interfaz de estado de carga (skeleton/spinner).
   * Técnica de "renderizado condicional" dependiendo de _cargando.
   */
  _renderizarCargando() {
    this.shadowRoot.innerHTML = `
      <style>
        /*
         * CSS Scoping: Estilos completamente encapsulados.
         * El selector :host aplica al elemento <weather-time> mismo.
         */
        :host {
          display:        block;
          --tema-tiempo:  var(--theme-color, #06b6d4);
          --fondo-tiempo: var(--card-bg, rgba(6, 182, 212, 0.08));
        }

        .tarjeta-tiempo {
          background:    var(--fondo-tiempo);
          backdrop-filter: blur(12px);
          border:        1px solid rgba(6, 182, 212, 0.2);
          border-radius: 20px;
          padding:       2rem 1.5rem;
          text-align:    center;
          box-shadow:    0 8px 32px rgba(6, 182, 212, 0.2);
        }

        /* Animación de rotación para el spinner */
        @keyframes girar {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }

        /* Animación de pulso para los skeletons */
        @keyframes pulso {
          0%, 100% { opacity: 0.4; }
          50%       { opacity: 0.8; }
        }

        .spinner {
          width:         50px;
          height:        50px;
          border:        3px solid rgba(6, 182, 212, 0.2);
          border-top:    3px solid var(--tema-tiempo);
          border-radius: 50%;
          margin:        0 auto 1.5rem;
          animation:     girar 1s linear infinite;
        }

        /* Skeleton placeholders que simulan el contenido real */
        .skeleton {
          background:    linear-gradient(90deg,
            rgba(255,255,255,0.05),
            rgba(255,255,255,0.1),
            rgba(255,255,255,0.05)
          );
          border-radius: 8px;
          animation:     pulso 1.5s ease-in-out infinite;
          margin:        0 auto 0.8rem;
        }

        .sk-ciudad      { width: 60%; height: 20px; }
        .sk-temperatura { width: 40%; height: 40px; }
        .sk-condicion   { width: 50%; height: 16px; }

        .texto-cargando {
          color:       rgba(6, 182, 212, 0.6);
          font-size:   0.8rem;
          font-family: 'Inter', sans-serif;
          margin-top:  0.5rem;
        }
      </style>

      <div class="tarjeta-tiempo">
        <div class="spinner"></div>
        <div class="skeleton sk-ciudad"></div>
        <div class="skeleton sk-temperatura"></div>
        <div class="skeleton sk-condicion"></div>
        <p class="texto-cargando">Obteniendo clima...</p>
      </div>
    `;
  }

  // ─── MÉTODO PRIVADO: _renderizarDatos ────────────────────────────────────────
  /**
   * Renderiza la interfaz completa con los datos del clima ya disponibles.
   * Reemplaza el contenido de carga con los datos reales (simulados).
   */
  _renderizarDatos() {
    // Determinar color según temperatura
    const colorTemp = this._temperatura >= 30
      ? "#ef4444"   // Rojo para calor
      : this._temperatura >= 20
        ? "#f59e0b" // Ámbar para templado
        : "#06b6d4"; // Cyan para frío

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display:        block;
          --tema-tiempo:  var(--theme-color, #06b6d4);
          --fondo-tiempo: var(--card-bg, rgba(6, 182, 212, 0.08));
          --color-temp:   ${colorTemp};
        }

        /* Animación de entrada al aparecer los datos */
        @keyframes aparecer {
          from {
            opacity:   0;
            transform: translateY(20px);
          }
          to {
            opacity:   1;
            transform: translateY(0);
          }
        }

        /* Animación flotante del icono */
        @keyframes flotar {
          0%, 100% { transform: translateY(0); }
          50%       { transform: translateY(-8px); }
        }

        .tarjeta-tiempo {
          background:    var(--fondo-tiempo);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border:        1px solid rgba(6, 182, 212, 0.2);
          border-radius: 20px;
          padding:       2rem 1.5rem;
          text-align:    center;
          box-shadow:    0 8px 32px rgba(6, 182, 212, 0.2);
          transition:    transform 0.3s ease, box-shadow 0.3s ease;
          animation:     aparecer 0.6s ease forwards;
          position:      relative;
          overflow:      hidden;
        }

        /* Línea decorativa superior */
        .tarjeta-tiempo::before {
          content:    "";
          position:   absolute;
          top:        0;
          left:       50%;
          transform:  translateX(-50%);
          width:      60%;
          height:     2px;
          background: linear-gradient(90deg, transparent, var(--tema-tiempo), transparent);
        }

        .tarjeta-tiempo:hover {
          transform:  translateY(-6px);
          box-shadow: 0 16px 48px rgba(6, 182, 212, 0.35);
        }

        /* Icono climático grande con animación de flotación */
        .icono-clima {
          font-size:  4rem;
          display:    block;
          margin:     0 auto 0.5rem;
          animation:  flotar 3s ease-in-out infinite;
          line-height: 1;
        }

        /* Nombre de la ciudad — expuesto con part="ciudad" */
        h2[part="ciudad"] {
          margin:      0 0 0.2rem;
          font-size:   1.2rem;
          font-weight: 600;
          color:       rgba(240, 240, 240, 0.7);
          font-family: 'Inter', sans-serif;
          text-transform: uppercase;
          letter-spacing: 2px;
        }

        /* Temperatura — expuesta con part="temperatura" */
        .temperatura[part="temperatura"] {
          font-size:   3.5rem;
          font-weight: 800;
          color:       var(--color-temp);
          font-family: 'Inter', sans-serif;
          line-height: 1;
          margin:      0.5rem 0;
          text-shadow: 0 0 20px rgba(${colorTemp === "#ef4444" ? "239,68,68" : colorTemp === "#f59e0b" ? "245,158,11" : "6,182,212"}, 0.4);
        }

        /* Grado en superíndice */
        .grado {
          font-size:      2rem;
          vertical-align: super;
          font-weight:    400;
        }

        /* Condición climática — expuesta con part="condicion" */
        p[part="condicion"] {
          margin:      0 0 1rem;
          font-size:   1rem;
          color:       var(--tema-tiempo);
          font-family: 'Inter', sans-serif;
          font-weight: 500;
        }

        /* Detalles adicionales (humedad y viento) */
        .detalles {
          display:         flex;
          justify-content: center;
          gap:             1.5rem;
          margin-top:      0.5rem;
          padding-top:     0.8rem;
          border-top:      1px solid rgba(255, 255, 255, 0.08);
        }

        .detalle-item {
          text-align: center;
        }

        .detalle-valor {
          display:     block;
          font-size:   1rem;
          font-weight: 700;
          color:       #f0f0f0;
          font-family: 'Inter', sans-serif;
        }

        .detalle-etiqueta {
          display:   block;
          font-size: 0.7rem;
          color:     rgba(240, 240, 240, 0.5);
          font-family: 'Inter', sans-serif;
          text-transform: uppercase;
          letter-spacing: 1px;
        }
      </style>

      <div class="tarjeta-tiempo">
        <!-- Icono del clima con animación flotante -->
        <span class="icono-clima">${this._icono}</span>

        <!--
          CSS Parts: Elementos estilizables desde afuera del Shadow DOM
          weather-time::part(ciudad) { ... }
        -->
        <h2 part="ciudad">${this._ciudad}</h2>

        <div class="temperatura" part="temperatura">
          ${this._temperatura}<span class="grado">°C</span>
        </div>

        <p part="condicion">${this._condicion}</p>

        <!-- Datos extra: humedad y velocidad del viento -->
        <div class="detalles">
          <div class="detalle-item">
            <span class="detalle-valor">💧 ${this._humedad}%</span>
            <span class="detalle-etiqueta">Humedad</span>
          </div>
          <div class="detalle-item">
            <span class="detalle-valor">🌬️ ${this._viento} km/h</span>
            <span class="detalle-etiqueta">Viento</span>
          </div>
        </div>
      </div>
    `;
  }

  // ─── GETTERS PÚBLICOS ────────────────────────────────────────────────────────
  /**
   * Getters que exponen los datos como propiedades JavaScript.
   * Diferencia clave: los atributos son siempre strings,
   * las propiedades JS pueden ser de cualquier tipo.
   */
  get ciudad()      { return this._ciudad;      }
  get temperatura() { return this._temperatura; }
  get condicion()   { return this._condicion;   }
  get cargando()    { return this._cargando;    }

  /**
   * Getter compuesto que retorna todos los datos del clima
   * como un objeto plano de JavaScript.
   */
  _obtenerDatos() {
    return {
      ciudad:      this._ciudad,
      temperatura: this._temperatura,
      condicion:   this._condicion,
      icono:       this._icono,
      humedad:     this._humedad,
      viento:      this._viento
    };
  }
}

// Registrar el Custom Element
customElements.define("weather-time", WeatherTime);
