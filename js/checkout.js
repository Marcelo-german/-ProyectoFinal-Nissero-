// ==================================================
// CHECKOUT.JS
// HTML 100% generado desde JavaScript
// ==================================================

// ==================================================
// CARGA DE CSS CHECKOUT
// ==================================================
const linkCSS = document.createElement("link");
linkCSS.rel = "stylesheet";
linkCSS.href = "css/checkout.css";
document.head.appendChild(linkCSS);

// ==================================================
// SWEETALERT2
// ==================================================
const sweetAlertScript = document.createElement("script");
sweetAlertScript.src = "https://cdn.jsdelivr.net/npm/sweetalert2@11";
document.head.appendChild(sweetAlertScript);

// ==================================================
// TRAER CARRITO DESDE LOCALSTORAGE
// ==================================================
const carrito = JSON.parse(localStorage.getItem("carrito")) || [];

// ==================================================
// CONTENEDOR PRINCIPAL
// ==================================================
const container = document.createElement("div");
container.className = "checkout-container";
document.body.appendChild(container);

// ==================================================
// TÍTULO
// ==================================================
const titulo = document.createElement("h1");
titulo.textContent = "Finalizar compra";
container.appendChild(titulo);

// ==================================================
// RESUMEN DE COMPRA
// ==================================================
const resumen = document.createElement("div");
resumen.id = "resumenCompra";
container.appendChild(resumen);

let total = 0;

if (carrito.length === 0) {
  resumen.innerHTML = "<p>No hay productos en el carrito</p>";
} else {
  const subtitulo = document.createElement("h2");
  subtitulo.textContent = "Resumen de tu compra";
  resumen.appendChild(subtitulo);

  carrito.forEach((item) => {
    const fila = document.createElement("p");
    const subtotal = item.precio * item.cantidad;
    total += subtotal;

    fila.innerHTML = `
      <span>${item.nombre} x${item.cantidad}</span>
      <strong>$${subtotal}</strong>
    `;
    resumen.appendChild(fila);
  });

  const totalFinal = document.createElement("h3");
  totalFinal.innerHTML = `
    <span>Total</span>
    <span>$${total}</span>
  `;
  resumen.appendChild(totalFinal);
}

// ==================================================
// FORMULARIO DE DATOS + FORMAS DE PAGO (DATOS FALSOS)
// ==================================================
const form = document.createElement("form");
form.id = "formCheckout";

form.innerHTML = `
  <h2>Datos personales</h2>

  <input type="text" value="Juan Pérez" required>
  <input type="email" value="juan.perez@email.com" required>
  <input type="text" value="Av. Siempre Viva 742" required>

  <h2>Forma de pago</h2>

  <label>
    <input type="radio" name="pago" value="Tarjeta" required>
    Tarjeta de crédito / débito
  </label><br>

  <label>
    <input type="radio" name="pago" value="Transferencia">
    Transferencia bancaria
  </label><br>

  <label>
    <input type="radio" name="pago" value="Efectivo">
    Efectivo
  </label>

  <!-- DATOS TARJETA -->
  <div id="datosTarjeta" class="pago-box pago-tarjeta" style="display:none;">
    <h3>Datos de la tarjeta</h3>

    <input type="text" value="4111 1111 1111 1111" placeholder="Número de tarjeta">
    <div class="tarjeta-row">
      <input type="text" value="12/28" placeholder="Vencimiento">
      <input type="text" value="123" placeholder="CVV">
    </div>
  </div>

  <!-- DATOS TRANSFERENCIA -->
  <div id="datosTransferencia" class="pago-box pago-transferencia" style="display:none;">
    <h3>Datos para transferencia</h3>
    <p><b>CBU:</b> 0000003100001234567890</p>
    <p><b>Alias:</b> tienda.demo</p>
  </div>

  <button type="submit">Confirmar compra</button>
`;

container.appendChild(form);

// ==================================================
// MOSTRAR / OCULTAR SEGÚN FORMA DE PAGO
// ==================================================
const radiosPago = document.querySelectorAll('input[name="pago"]');
const datosTarjeta = document.getElementById("datosTarjeta");
const datosTransferencia = document.getElementById("datosTransferencia");

radiosPago.forEach((radio) => {
  radio.addEventListener("change", () => {
    datosTarjeta.style.display = "none";
    datosTransferencia.style.display = "none";

    if (radio.value === "Tarjeta") {
      datosTarjeta.style.display = "block";
    }

    if (radio.value === "Transferencia") {
      datosTransferencia.style.display = "block";
    }
  });
});

// ==================================================
// SUBMIT FINAL – CONFIRMACIÓN DE COMPRA
// ==================================================
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const pagoSeleccionado = document.querySelector(
    'input[name="pago"]:checked',
  ).value;

  if (window.Swal) {
    if (pagoSeleccionado === "Efectivo") {
      Swal.fire({
        icon: "info",
        title: "Pago en efectivo",
        html: `
          <p>Para abonar en efectivo deberás retirar y pagar tu compra en nuestro local.</p>
          <p><b>Dirección:</b> Calle Falsa 123</p>
          <p><b>Horario:</b> Lunes a Viernes de 9 a 18 hs</p>
        `,
        confirmButtonText: "Entendido",
      });
    } else {
      Swal.fire({
        icon: "success",
        title: "Compra confirmada",
        html: `
          <p><b>Forma de pago:</b> ${pagoSeleccionado}</p>
          <p>Total abonado: <b>$${total}</b></p>
          <p>Gracias por tu compra</p>
        `,
        timer: 3000,
        showConfirmButton: false,
      });
    }
  }

  localStorage.removeItem("carrito");

  // fallback automático
  const autoRedirect = setTimeout(() => {
    window.location.href = "index.html";
  }, 6000);

  Swal.fire({
    icon: "success",
    title: "Compra finalizada",
    text: "¿Qué querés hacer ahora?",
    showCancelButton: true,
    confirmButtonText: "Volver al inicio",
    cancelButtonText: "Salir",
  }).then((result) => {
    // cancelamos el fallback
    clearTimeout(autoRedirect);

    // en ambos casos vuelve al inicio
    window.location.href = "index.html";
  });
});
