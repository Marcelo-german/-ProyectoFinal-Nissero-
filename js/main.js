// ====================================================
// CARGA DE CSS
// ====================================================
const linkCSS = document.createElement("link");
linkCSS.rel = "stylesheet";
linkCSS.href = "css/style.css";
document.head.appendChild(linkCSS);

// ====================================================
// SWEETALERT2
// ====================================================
const sweetAlertScript = document.createElement("script");
sweetAlertScript.src = "https://cdn.jsdelivr.net/npm/sweetalert2@11";
document.head.appendChild(sweetAlertScript);

// ====================================================
// AOS
// ====================================================
const aosCSS = document.createElement("link");
aosCSS.rel = "stylesheet";
aosCSS.href = "https://unpkg.com/aos@2.3.1/dist/aos.css";
document.head.appendChild(aosCSS);

const aosJS = document.createElement("script");
aosJS.src = "https://unpkg.com/aos@2.3.1/dist/aos.js";
document.head.appendChild(aosJS);

// ====================================================
// VARIABLES GLOBALES
// ====================================================
let productos = [];
let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

// ====================================================
// HEADER
// ====================================================
const header = document.createElement("header");
header.innerHTML = `
<nav class="navbar">
  <div class="logo"><h1>ProyectoFinal+Nissero</h1></div>

  <div class="buscador">
    <input id="inputBuscar" placeholder="Buscar producto...">
  </div>

  <div class="carrito-area" id="btnCarrito">
    🛒 <span class="badge" id="cantidadCarrito">0</span>
  </div>
</nav>
`;
document.body.prepend(header);

// ====================================================
// CONTADOR DEL CARRITO
// ====================================================
function actualizarContador() {
  const total = carrito.reduce((acc, p) => acc + p.cantidad, 0);
  cantidadCarrito.textContent = total;
}
actualizarContador();

// ====================================================
// FILTROS + MAIN
// ====================================================
const filtrosTop = document.createElement("section");
filtrosTop.className = "filtros-top";
filtrosTop.innerHTML = `
<div class="filtros-contenedor">
  <input type="number" id="precioMin2" placeholder="Precio mínimo">
  <input type="number" id="precioMax2" placeholder="Precio máximo">
  <select id="categoria2">
    <option value="">Todas las categorías</option>
  </select>
  <button id="btnFiltrar2">Filtrar</button>
</div>
`;
document.body.appendChild(filtrosTop);

const main = document.createElement("main");
document.body.appendChild(main);

// ====================================================
// FILTRO
// ====================================================
function aplicarFiltros() {
  const texto = inputBuscar.value.toLowerCase();
  const min = Number(precioMin2.value) || 0;
  const max = Number(precioMax2.value) || Infinity;
  const categoria = categoria2.value;

  renderProductos(
    productos.filter(
      (p) =>
        p.nombre.toLowerCase().includes(texto) &&
        p.precio >= min &&
        p.precio <= max &&
        (categoria ? p.categoria === categoria : true),
    ),
  );
}

inputBuscar.oninput = aplicarFiltros;
btnFiltrar2.onclick = aplicarFiltros;

// ====================================================
// RENDER PRODUCTOS
// ====================================================
function renderProductos(lista) {
  main.innerHTML = "";

  lista.forEach((prod) => {
    let cantidad = 0;

    const card = document.createElement("div");
    card.className = "card";
    card.setAttribute("data-aos", "fade-up");

    card.innerHTML = `
      <img src="${prod.imagen}">
      <h3>${prod.nombre}</h3>
      <p class="precio">$${prod.precio}</p>
      <p>${prod.categoria}</p>

      <div class="cantidad-control">
        <button class="menos">-</button>
        <span class="cantidad">0</span>
        <button class="mas">+</button>
      </div>

      <button class="btn-agregar">Agregar al carrito</button>
    `;

    const span = card.querySelector(".cantidad");
    card.querySelector(".mas").onclick = () => {
      cantidad++;
      span.textContent = cantidad;
    };
    card.querySelector(".menos").onclick = () => {
      if (cantidad > 0) cantidad--;
      span.textContent = cantidad;
    };

    card.querySelector(".btn-agregar").onclick = () => {
      if (cantidad === 0) {
        Swal.fire("Cantidad inválida", "Elegí una cantidad", "warning");
        return;
      }

      const existe = carrito.find((p) => p.id === prod.id);
      existe
        ? (existe.cantidad += cantidad)
        : carrito.push({
            id: prod.id,
            nombre: prod.nombre,
            precio: prod.precio,
            cantidad,
          });

      guardar();
      Swal.fire({
        icon: "success",
        title: "Producto agregado",
        timer: 1000,
        showConfirmButton: false,
      });

      cantidad = 0;
      span.textContent = 0;
    };

    main.appendChild(card);
  });

  if (window.AOS) AOS.refresh();
}

// ====================================================
// CARRITO LATERAL
// ====================================================
const modal = document.createElement("div");
modal.className = "modal-carrito";
document.body.appendChild(modal);

function abrirCarrito() {
  modal.classList.add("activo");
  renderCarrito();
}

function cerrarCarrito() {
  Swal.fire({
    title: "Cerrar carrito",
    text: "¿Querés cerrar el carrito?",
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "Sí, cerrar",
    cancelButtonText: "Cancelar",
  }).then((r) => {
    if (r.isConfirmed) modal.classList.remove("activo");
  });
}
// ====================================================
// RENDER CARRITO
// ====================================================
function renderCarrito() {
  modal.innerHTML = `
    <div class="carrito-box">
      <h2>Mi Carrito</h2>

      <div class="carrito-lista"></div>

      <div class="resumen-pago">
        <p>Subtotal: $<span id="subtotal">0</span></p>

        <p>
          Cupón:
          <input id="inputCupon" placeholder="DESCUENTO10">
          <button id="aplicarCupon">Aplicar</button>
        </p>

        <p>
          Envío:
          <select id="selectEnvio">
            <option value="0">Gratis</option>
            <option value="300">Estándar $300</option>
            <option value="500">Express $500</option>
          </select>
        </p>

        <h3>Total: $<span id="totalFinal">0</span></h3>
      </div>

      <button class="finalizar">Finalizar compra</button>
      <button class="vaciar">Vaciar</button>
      <button class="cerrar-carrito">Cerrar</button>
    </div>
  `;

  const lista = modal.querySelector(".carrito-lista");

  carrito.forEach((item, i) => {
    const row = document.createElement("div");
    row.className = "carrito-item";

    // 👇 ITEM CON TACHO
    row.innerHTML = `
      <div>
        <p>${item.nombre}</p>

        <div class="carrito-controles">
          <button class="menos">-</button>
          <span>${item.cantidad}</span>
          <button class="mas">+</button>
        </div>
      </div>

      <div class="carrito-precio">
        <p>$${item.precio * item.cantidad}</p>
        <span class="btn-eliminar">🗑️</span>
      </div>
    `;

    // ➕ SUMAR
    row.querySelector(".mas").onclick = () => {
      item.cantidad++;
      guardar();
    };

    // ➖ RESTAR
    row.querySelector(".menos").onclick = () => {
      item.cantidad > 1 ? item.cantidad-- : carrito.splice(i, 1);
      guardar();
    };

    // 🗑️ ELIMINAR ITEM
    row.querySelector(".btn-eliminar").onclick = () => {
      Swal.fire({
        title: "Eliminar producto",
        text: "¿Querés quitar este producto del carrito?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Eliminar",
        cancelButtonText: "Cancelar",
      }).then((r) => {
        if (r.isConfirmed) {
          carrito.splice(i, 1);
          guardar();
        }
      });
    };

    lista.appendChild(row);
  });

  // TOTALES
  actualizarTotales();

  // EVENTOS FOOTER
  selectEnvio.onchange = actualizarTotales;
  aplicarCupon.onclick = actualizarTotales;

  modal.querySelector(".vaciar").onclick = () => {
    Swal.fire({
      title: "Vaciar carrito",
      text: "¿Eliminar todos los productos?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Vaciar",
      cancelButtonText: "Cancelar",
    }).then((r) => {
      if (r.isConfirmed) {
        carrito = [];
        guardar();
      }
    });
  };

  modal.querySelector(".finalizar").onclick = finalizarCompra;
  modal.querySelector(".cerrar-carrito").onclick = cerrarCarrito;
}

// ====================================================
// TOTALES
// ====================================================
function actualizarTotales() {
  const subtotal = carrito.reduce((a, p) => a + p.precio * p.cantidad, 0);
  const envio = Number(selectEnvio.value);
  const codigo = inputCupon.value.trim().toUpperCase();
  const descuento = codigo === "DESCUENTO10" ? Math.floor(subtotal * 0.1) : 0;

  subtotalSpan = document.getElementById("subtotal");
  totalSpan = document.getElementById("totalFinal");

  subtotalSpan.textContent = subtotal;
  totalSpan.textContent = subtotal - descuento + envio;
}

// ====================================================
// GUARDAR
// ====================================================
function guardar() {
  localStorage.setItem("carrito", JSON.stringify(carrito));
  actualizarContador();
  renderCarrito();
}

// ====================================================
// FINALIZAR → CHECKOUT
// ====================================================
function finalizarCompra() {
  Swal.fire({
    title: "Finalizar compra",
    text: "¿Deseás continuar al checkout?",
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "Sí, continuar",
    cancelButtonText: "Cancelar",
  }).then((r) => {
    if (!r.isConfirmed) return;

    localStorage.setItem("checkout_carrito", JSON.stringify(carrito));
    localStorage.setItem("checkout_total", totalFinal.textContent);
    window.location.href = "checkout.html";
  });
}

// ====================================================
// EVENTOS
// ====================================================
document.addEventListener("click", (e) => {
  if (e.target.closest("#btnCarrito")) abrirCarrito();
});

// ====================================================
// FETCH + INIT
// ====================================================
fetch("./data/data.json")
  .then((r) => r.json())
  .then((data) => {
    productos = data;

    [...new Set(productos.map((p) => p.categoria))].forEach((cat) => {
      const op = document.createElement("option");
      op.value = cat;
      op.textContent = cat;
      categoria2.appendChild(op);
    });

    aplicarFiltros();

    setTimeout(() => {
      if (window.AOS) AOS.init({ duration: 700, once: true });
    }, 100);
  });

// ====================================================
// FOOTER
// ====================================================
const footer = document.createElement("footer");
footer.innerHTML = `
  <p>Proyecto Final JavaScript</p>
  <p>Alumno: Nissero</p>
`;
document.body.appendChild(footer);
