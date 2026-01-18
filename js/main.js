// ====================================================
// CARGA DE CSS
// ====================================================
const linkCSS = document.createElement("link");
linkCSS.rel = "stylesheet";
linkCSS.href = "css/style.css";
document.head.appendChild(linkCSS);

// ====================================================
// LIBRERÍAS EXTERNAS
// ====================================================
const sweetAlertScript = document.createElement("script");
sweetAlertScript.src = "https://cdn.jsdelivr.net/npm/sweetalert2@11";
document.head.appendChild(sweetAlertScript);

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
// FILTROS PRO
// ====================================================
const filtrosTop = document.createElement("section");
filtrosTop.className = "filtros-top";

filtrosTop.innerHTML = `
<div class="filtros-contenedor filtros-pro">
  <input type="number" id="precioMin2" placeholder="Precio mínimo">
  <input type="number" id="precioMax2" placeholder="Precio máximo">

  <select id="categoria2">
    <option value="">Todas las categorías</option>
  </select>

  <button id="btnFiltrar2">Aplicar</button>
  <button id="btnResetFiltros">Reset</button>
</div>
`;
document.body.appendChild(filtrosTop);

// ====================================================
// MAIN
// ====================================================
const main = document.createElement("main");
document.body.appendChild(main);

// ====================================================
// FILTRADO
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
precioMin2.oninput = aplicarFiltros;
precioMax2.oninput = aplicarFiltros;
categoria2.onchange = aplicarFiltros;
btnFiltrar2.onclick = aplicarFiltros;

btnResetFiltros.onclick = () => {
  precioMin2.value = "";
  precioMax2.value = "";
  categoria2.value = "";
  aplicarFiltros();
};

// ====================================================
// RENDER DE PRODUCTOS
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
      <p class="stock">Stock disponible: <b>${prod.stock}</b></p>

      <div class="cantidad-control">
        <button class="menos">-</button>
        <span class="cantidad">0</span>
        <button class="mas">+</button>
      </div>

      <button class="btn-agregar">Agregar al carrito</button>
      <button class="btn-vaciar">Vaciar carrito</button>
    `;

    const span = card.querySelector(".cantidad");

    // ➕
    card.querySelector(".mas").onclick = () => {
      if (cantidad < prod.stock) {
        cantidad++;
        span.textContent = cantidad;
      } else {
        Swal.fire("Stock máximo", "No hay más unidades", "info");
      }
    };

    // ➖
    card.querySelector(".menos").onclick = () => {
      if (cantidad > 0) cantidad--;
      span.textContent = cantidad;
    };

    // 🛒 AGREGAR
    card.querySelector(".btn-agregar").onclick = () => {
      if (cantidad === 0) {
        Swal.fire("Cantidad inválida", "Elegí una cantidad", "warning");
        return;
      }

      const enCarrito = carrito.find((p) => p.id === prod.id);
      const actual = enCarrito ? enCarrito.cantidad : 0;

      if (cantidad + actual > prod.stock) {
        Swal.fire("Stock insuficiente", "Supera el stock", "error");
        return;
      }

      if (enCarrito) {
        enCarrito.cantidad += cantidad;
      } else {
        carrito.push({
          id: prod.id,
          nombre: prod.nombre,
          precio: prod.precio,
          cantidad,
        });
      }

      guardar();
      cantidad = 0;
      span.textContent = 0;
    };

    // 🧹 VACIAR DESDE LA CARD
    card.querySelector(".btn-vaciar").onclick = () => {
      if (carrito.length === 0) {
        Swal.fire("Carrito vacío", "No hay productos", "info");
        return;
      }

      Swal.fire({
        title: "Vaciar carrito",
        text: "¿Eliminar todos los productos del carrito?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Sí, vaciar",
      }).then((r) => {
        if (r.isConfirmed) {
          carrito = [];
          guardar();
        }
      });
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
  modal.classList.remove("activo");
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
      </div>

      <button class="finalizar">Finalizar compra</button>
      <button class="vaciar">Vaciar carrito</button>
      <button class="cerrar-carrito">Cerrar</button>
    </div>
  `;

  const lista = modal.querySelector(".carrito-lista");

  carrito.forEach((item, i) => {
    const row = document.createElement("div");
    row.className = "carrito-item";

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

    row.querySelector(".mas").onclick = () => {
      item.cantidad++;
      guardar();
    };

    row.querySelector(".menos").onclick = () => {
      item.cantidad > 1 ? item.cantidad-- : carrito.splice(i, 1);
      guardar();
    };

    row.querySelector(".btn-eliminar").onclick = () => {
      carrito.splice(i, 1);
      guardar();
    };

    lista.appendChild(row);
  });

  const subtotal = carrito.reduce((acc, p) => acc + p.precio * p.cantidad, 0);
  document.getElementById("subtotal").textContent = subtotal;

  modal.querySelector(".vaciar").onclick = () => {
    carrito = [];
    guardar();
  };

  modal.querySelector(".finalizar").onclick = finalizarCompra;
  modal.querySelector(".cerrar-carrito").onclick = cerrarCarrito;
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
// FINALIZAR COMPRA
// ====================================================
function finalizarCompra() {
  Swal.fire({
    title: "Finalizar compra",
    text: "¿Deseás continuar?",
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "Sí",
  }).then((r) => {
    if (r.isConfirmed) {
      window.location.href = "checkout.html";
    }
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
