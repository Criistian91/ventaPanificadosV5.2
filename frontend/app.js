// // ==========================================================
// // GESTIÓN DE PANIFICADOS - FRONTEND
// // ==========================================================
// // Funcionalidades:
// // - Conexión con API Flask (GET, POST, PUT, DELETE)
// // - ABM de productos (con costo, venta, cantidad, categoría)
// // - Buscador y filtros
// // - Mostrar/ocultar productos, precios, estadísticas
// // - Ganancia calculada por producto y total
// // - Exportar datos (CSV, JSON, PDF, Excel)
// // ==========================================================






// // ==========================================================
// // app.js - Frontend completo y coherente para VentaPanificados
// // - Todas las funciones: ABM, filtros, mostrar/ocultar, ventas/devoluciones,
// //   historial, exportación, configuración de turnos y totales.
// // - Comentado y robusto (manejo de tipos y nulls).
// // ==========================================================

// const API_URL = "http://127.0.0.1:5000";
// let productos = [];

// // ----------------------
// // Helpers
// // ----------------------
// function safeNumber(value) {
//   return value === null || value === undefined || value === "" ? 0 : Number(value);
// }

// function isoDateTimeFromParts(fechaStr, horaStr) {
//   // Recibe fecha 'YYYY-MM-DD' y hora 'HH:MM:SS' -> Date objeto
//   if (!fechaStr) return null;
//   const horaPart = horaStr || "00:00:00";
//   // Crear string ISO para Date
//   return new Date(`${fechaStr}T${horaPart}`);
// }

// function descargarArchivo(contenido, nombreArchivo, tipo) {
//   const blob = new Blob([contenido], { type: tipo });
//   const url = URL.createObjectURL(blob);
//   const a = document.createElement("a");
//   a.href = url;
//   a.download = nombreArchivo;
//   a.click();
//   URL.revokeObjectURL(url);
// }

// // ----------------------
// // Cargar / render productos
// // ----------------------
// async function cargarProductos() {
//   try {
//     const res = await fetch(`${API_URL}/productos`);
//     productos = await res.json();
//     // Normalizar tipos numéricos
//     productos = productos.map(p => ({
//       ...p,
//       id: Number(p.id),
//       precio_costo: safeNumber(p.precio_costo),
//       precio_venta: safeNumber(p.precio_venta),
//       cantidad: Number(p.cantidad)
//     }));
//   } catch (err) {
//     console.error("Error cargando productos:", err);
//     alert("No se pudieron cargar los productos");
//   }
// }

// function renderProductos(lista = productos) {
//   const contenedor = document.getElementById("listaProductos");
//   contenedor.innerHTML = "";

//   if (!lista || lista.length === 0) {
//     contenedor.innerHTML = "<p>No hay productos cargados.</p>";
//     return;
//   }

//   lista.forEach(p => {
//     const card = document.createElement("div");
//     card.className = "producto";

//     const preciosHtml = `<p class="precio oculto">Costo: $${p.precio_costo.toFixed(2)} | Venta: $${p.precio_venta.toFixed(2)}</p>`;

//     card.innerHTML = `
//       <h3>${p.nombre}</h3>
//       <p>Categoría: ${p.categoria || "-"}</p>
//       <p>Stock: ${p.cantidad}</p>
//       ${preciosHtml}
//     `;

//     const acciones = document.createElement("div");
//     acciones.className = "acciones";

//     const btnEditar = document.createElement("button");
//     btnEditar.textContent = "Editar";
//     btnEditar.onclick = () => llenarFormularioEdicion(p);

//     const btnEliminar = document.createElement("button");
//     btnEliminar.textContent = "Eliminar";
//     btnEliminar.onclick = () => eliminarProducto(p.id);

//     const btnVender = document.createElement("button");
//     btnVender.textContent = "Vender";
//     btnVender.onclick = () => venderProducto(p.id);

//     const btnDevolver = document.createElement("button");
//     btnDevolver.textContent = "Devolver";
//     btnDevolver.onclick = () => devolverProducto(p.id);

//     acciones.appendChild(btnEditar);
//     acciones.appendChild(btnEliminar);
//     acciones.appendChild(btnVender);
//     acciones.appendChild(btnDevolver);

//     card.appendChild(acciones);
//     contenedor.appendChild(card);
//   });
// }

// // ----------------------
// // Toggle productos (mostrar/ocultar)
// // ----------------------
// document.getElementById("btnVerProductos").addEventListener("click", async () => {
//   const seccion = document.getElementById("listaProductos");
//   if (seccion.classList.contains("oculto")) {
//     await cargarProductos();
//     renderProductos();
//   }
//   // Cambiar texto y mostrar/ocultar
//   if (seccion.classList.contains("oculto")) {
//     seccion.classList.remove("oculto");
//     document.getElementById("btnVerProductos").innerText = "Ocultar productos";
//   } else {
//     seccion.classList.add("oculto");
//     document.getElementById("btnVerProductos").innerText = "Ver productos";
//   }
// });

// // Mostrar/ocultar precios
// document.getElementById("btnMostrarPrecios").addEventListener("click", () => {
//   const precios = document.querySelectorAll(".precio");
//   precios.forEach(el => el.classList.toggle("oculto"));
//   const btn = document.getElementById("btnMostrarPrecios");
//   btn.innerText = btn.innerText === "Mostrar precios" ? "Ocultar precios" : "Mostrar precios";
// });

// // ----------------------
// // ABM (form)
// // ----------------------
// const productoForm = document.getElementById("productoForm");
// productoForm.addEventListener("submit", async (e) => {
//   e.preventDefault();

//   const id = document.getElementById("productoId").value;
//   // manejar categoria si existe campo 'categoriaNueva'
//   const selectCategoria = document.getElementById("categoria").value;
//   const categoriaNuevaEl = document.getElementById("categoriaNueva");
//   const categoriaNueva = (categoriaNuevaEl && !categoriaNuevaEl.classList.contains("oculto")) ? categoriaNuevaEl.value.trim() : "";
//   const categoria = (selectCategoria === "Otra" && categoriaNueva) ? categoriaNueva : selectCategoria;

//   const payload = {
//     nombre: document.getElementById("nombre").value.trim(),
//     precio_costo: parseFloat(document.getElementById("precio_costo").value) || 0,
//     precio_venta: parseFloat(document.getElementById("precio_venta").value) || 0,
//     cantidad: parseInt(document.getElementById("cantidad").value) || 0,
//     categoria
//   };

//   try {
//     if (id) {
//       await fetch(`${API_URL}/productos/${id}`, {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload)
//       });
//       alert("Producto actualizado");
//     } else {
//       await fetch(`${API_URL}/productos`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload)
//       });
//       alert("Producto creado");
//     }
//     resetForm();
//     await cargarProductos();
//     renderProductos();
//   } catch (err) {
//     console.error("Error ABM:", err);
//     alert("Error al guardar producto");
//   }
// });

// function llenarFormularioEdicion(p) {
//   document.getElementById("productoId").value = p.id;
//   document.getElementById("nombre").value = p.nombre;
//   document.getElementById("precio_costo").value = p.precio_costo;
//   document.getElementById("precio_venta").value = p.precio_venta;
//   document.getElementById("cantidad").value = p.cantidad;

//   const select = document.getElementById("categoria");
//   // si la categoría existe en opciones, seleccionarla; si no, seleccionar "Otra" y mostrar el input
//   const opcionExiste = [...select.options].some(opt => opt.value === p.categoria);
//   if (opcionExiste) {
//     select.value = p.categoria;
//     document.getElementById("categoriaNueva").classList.add("oculto");
//     document.getElementById("categoriaNueva").value = "";
//   } else {
//     select.value = "Otra";
//     const catNew = document.getElementById("categoriaNueva");
//     catNew.classList.remove("oculto");
//     catNew.value = p.categoria || "";
//   }

//   document.getElementById("formularioABM").scrollIntoView({ behavior: "smooth" });
// }

// async function eliminarProducto(id) {
//   if (!confirm("¿Eliminar producto?")) return;
//   try {
//     await fetch(`${API_URL}/productos/${id}`, { method: "DELETE" });
//     await cargarProductos();
//     renderProductos();
//   } catch (err) {
//     console.error("Error eliminando:", err);
//     alert("Error eliminando producto");
//   }
// }

// function resetForm() {
//   productoForm.reset();
//   document.getElementById("productoId").value = "";
//   const catNew = document.getElementById("categoriaNueva");
//   if (catNew) catNew.classList.add("oculto");
// }

// // Mostrar input categoriaNueva si elige "Otra"
// const categoriaSelect = document.getElementById("categoria");
// if (categoriaSelect) {
//   categoriaSelect.addEventListener("change", () => {
//     const input = document.getElementById("categoriaNueva");
//     if (!input) return;
//     input.classList.toggle("oculto", categoriaSelect.value !== "Otra");
//   });
// }

// // ----------------------
// // VENDER / DEVOLVER (POST /ventas tipo=venta|devolucion)
// // ----------------------
// async function venderProducto(productoId) {
//   const cantidadStr = prompt("¿Cuántas unidades querés vender?", "1");
//   const cantidad = parseInt(cantidadStr);
//   if (!cantidad || cantidad <= 0) return;

//   try {
//     // buscamos producto en memoria para enviar precios
//     const p = productos.find(x => Number(x.id) === Number(productoId));
//     await fetch(`${API_URL}/ventas`, {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({
//         producto_id: productoId,
//         cantidad,
//         tipo: "venta",
//         precio_costo: p ? p.precio_costo : undefined,
//         precio_venta: p ? p.precio_venta : undefined
//       })
//     });
//     alert("Venta registrada");
//     await cargarProductos();
//     renderProductos();
//   } catch (err) {
//     console.error("Error vendiendo:", err);
//     alert("Error registrando venta");
//   }
// }

// async function devolverProducto(productoId) {
//   const cantidadStr = prompt("¿Cuántas unidades querés devolver?", "1");
//   const cantidad = parseInt(cantidadStr);
//   if (!cantidad || cantidad <= 0) return;

//   try {
//     const p = productos.find(x => Number(x.id) === Number(productoId));
//     await fetch(`${API_URL}/ventas`, {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({
//         producto_id: productoId,
//         cantidad,
//         tipo: "devolucion",
//         precio_costo: p ? p.precio_costo : undefined,
//         precio_venta: p ? p.precio_venta : undefined
//       })
//     });
//     alert("Devolución registrada");
//     await cargarProductos();
//     renderProductos();
//   } catch (err) {
//     console.error("Error devolviendo:", err);
//     alert("Error registrando devolución");
//   }
// }

// // ----------------------
// // HISTORIAL: ventas y devoluciones (GET /ventas?tipo=...)
// // ----------------------
// async function verVentas() {
//   try {
//     const res = await fetch(`${API_URL}/ventas?tipo=venta`);
//     const ventas = await res.json();
//     // Si error desde backend
//     if (ventas.error) throw new Error(ventas.error);

//     let html = `
//       <h3>Historial de Ventas</h3>
//       <table class="tablaHistorial">
//         <thead><tr>
//           <th>Producto</th><th>Cantidad</th><th>Fecha</th><th>Hora</th><th>Turno</th><th>Precio Venta</th>
//         </tr></thead><tbody>
//     `;
//     ventas.forEach(v => {
//       const dt = isoDateTimeFromParts(v.fecha, v.hora);
//       const fechaStr = dt ? dt.toLocaleDateString("es-AR") : (v.fecha || "-");
//       const horaStr = dt ? dt.toLocaleTimeString("es-AR", { hour12: false }) : (v.hora || "-");
//       html += `<tr>
//         <td>${v.nombre}</td>
//         <td>${v.cantidad}</td>
//         <td>${fechaStr}</td>
//         <td>${horaStr}</td>
//         <td>${v.turno}</td>
//         <td>$${safeNumber(v.precio_venta).toFixed(2)}</td>
//       </tr>`;
//     });
//     html += `</tbody></table>`;
//     document.getElementById("historialVentas").innerHTML = html;
//   } catch (err) {
//     console.error("Error cargando ventas:", err);
//     alert("No se pudieron cargar las ventas");
//   }
// }

// async function verDevoluciones() {
//   try {
//     const res = await fetch(`${API_URL}/ventas?tipo=devolucion`);
//     const devoluciones = await res.json();
//     if (devoluciones.error) throw new Error(devoluciones.error);

//     let html = `
//       <h3>Historial de Devoluciones</h3>
//       <table class="tablaHistorial">
//         <thead><tr>
//           <th>Producto</th><th>Cantidad</th><th>Fecha</th><th>Hora</th><th>Turno</th><th>Precio Costo</th>
//         </tr></thead><tbody>
//     `;
//     devoluciones.forEach(d => {
//       const dt = isoDateTimeFromParts(d.fecha, d.hora);
//       const fechaStr = dt ? dt.toLocaleDateString("es-AR") : (d.fecha || "-");
//       const horaStr = dt ? dt.toLocaleTimeString("es-AR", { hour12: false }) : (d.hora || "-");
//       html += `<tr>
//         <td>${d.nombre}</td>
//         <td>${d.cantidad}</td>
//         <td>${fechaStr}</td>
//         <td>${horaStr}</td>
//         <td>${d.turno}</td>
//         <td>$${safeNumber(d.precio_costo).toFixed(2)}</td>
//       </tr>`;
//     });
//     html += `</tbody></table>`;
//     document.getElementById("historialDevoluciones").innerHTML = html;
//   } catch (err) {
//     console.error("Error cargando devoluciones:", err);
//     alert("No se pudieron cargar las devoluciones");
//   }
// }

// // ----------------------
// // EXPORTAR DATOS (CSV, JSON, PDF, Excel)
// // - Usa librerías cargadas en index.html (jsPDF, jsPDF autotable, XLSX)
// // ----------------------
// function abrirModalExport() {
//   const m = document.getElementById("modalExportar");
//   if (!m) return;
//   m.style.display = "block";
// }
// function cerrarModalExport() {
//   const m = document.getElementById("modalExportar");
//   if (!m) return;
//   m.style.display = "none";
// }
// document.getElementById("btnExportar").addEventListener("click", abrirModalExport);

// async function exportarDatos(formato) {
//   if (!productos || productos.length === 0) {
//     alert("No hay productos para exportar");
//     return;
//   }

//   if (formato === "csv") {
//     let csv = "Nombre,Categoría,Costo,Venta,Cantidad\n";
//     productos.forEach(p => {
//       csv += `"${p.nombre}","${p.categoria}",${p.precio_costo},${p.precio_venta},${p.cantidad}\n`;
//     });
//     descargarArchivo(csv, "productos.csv", "text/csv");
//   }

//   if (formato === "json") {
//     descargarArchivo(JSON.stringify(productos, null, 2), "productos.json", "application/json");
//   }

//   if (formato === "pdf") {
//     const { jsPDF } = window.jspdf;
//     const doc = new jsPDF();
//     doc.text("Productos", 14, 14);
//     const body = productos.map(p => [p.nombre, p.categoria || "-", p.precio_costo.toFixed(2), p.precio_venta.toFixed(2), p.cantidad]);
//     doc.autoTable({ head: [["Nombre", "Cat", "Costo", "Venta", "Cantidad"]], body, startY: 20 });
//     doc.save("productos.pdf");
//   }

//   if (formato === "excel") {
//     const ws = XLSX.utils.json_to_sheet(productos);
//     const wb = XLSX.utils.book_new();
//     XLSX.utils.book_append_sheet(wb, ws, "Productos");
//     XLSX.writeFile(wb, "productos.xlsx");
//   }

//   cerrarModalExport();
// }

// // ----------------------
// // TOTALES (GET /totales)
// // ----------------------
// async function mostrarTotales() {
//   try {
//     const res = await fetch(`${API_URL}/totales`);
//     const totales = await res.json();
//     if (totales.error) throw new Error(totales.error);

//     const costoTotal = safeNumber(totales.costo_total);
//     const ventaEsperada = safeNumber(totales.venta_esperada);
//     const ingresoReal = safeNumber(totales.ingreso_real);
//     const gananciaReal = safeNumber(totales.ganancia_real);

//     const seccion = document.getElementById("totales");
//     seccion.innerHTML = `
//       <h3>Totales hasta el momento</h3>
//       <p><strong>Costo Total (stock actual):</strong> $${costoTotal.toFixed(2)}</p>
//       <p><strong>Venta Esperada (stock actual):</strong> $${ventaEsperada.toFixed(2)}</p>
//       <p><strong>Ingreso Real (ventas realizadas):</strong> $${ingresoReal.toFixed(2)}</p>
//       <p><strong>Ganancia Real:</strong> $${gananciaReal.toFixed(2)}</p>
//     `;
//     seccion.classList.remove("oculto");
//   } catch (err) {
//     console.error("Error cargando totales:", err);
//     alert("No se pudieron obtener los totales");
//   }
// }
// document.getElementById("btnTotales").addEventListener("click", mostrarTotales);

// // ----------------------
// // CONFIGURACIÓN DE TURNOS
// // ----------------------
// async function cargarTurnos() {
//   try {
//     const res = await fetch(`${API_URL}/turnos`);
//     const turnos = await res.json();
//     // turnos es array con objetos {id, nombre, hora_inicio, hora_fin}
//     turnos.forEach(t => {
//       if (t.nombre === "mañana") {
//         document.getElementById("mañanaInicio").value = t.hora_inicio || "";
//         document.getElementById("mañanaFin").value = t.hora_fin || "";
//       }
//       if (t.nombre === "tarde") {
//         document.getElementById("tardeInicio").value = t.hora_inicio || "";
//         document.getElementById("tardeFin").value = t.hora_fin || "";
//       }
//     });
//   } catch (err) {
//     console.error("Error cargando turnos:", err);
//   }
// }

// document.getElementById("turnosForm").addEventListener("submit", async (e) => {
//   e.preventDefault();
//   try {
//     const mañanaInicio = document.getElementById("mañanaInicio").value;
//     const mañanaFin = document.getElementById("mañanaFin").value;
//     const tardeInicio = document.getElementById("tardeInicio").value;
//     const tardeFin = document.getElementById("tardeFin").value;
//     await fetch(`${API_URL}/turnos`, {
//       method: "PUT",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({
//         mañana: { inicio: mañanaInicio, fin: mañanaFin },
//         tarde: { inicio: tardeInicio, fin: tardeFin }
//       })
//     });
//     alert("Turnos actualizados");
//     await cargarTurnos();
//   } catch (err) {
//     console.error("Error actualizando turnos:", err);
//     alert("No se pudieron actualizar los turnos");
//   }
// });

// // ----------------------
// // Inicialización al cargar la página
// // ----------------------
// async function init() {
//   await cargarProductos();
//   renderProductos();
//   await cargarTurnos();
// }
// init();

// // ----------------------
// // Exponer funciones para botones inline (si los usás en HTML)
// // ----------------------
// window.verVentas = verVentas;
// window.verDevoluciones = verDevoluciones;
// window.exportarDatos = exportarDatos;
// window.cerrarModalExport = cerrarModalExport;
























// ==========================================================
// FRONTEND: Venta Panificados V5
// ==========================================================
// Funcionalidades:
// - Carga inicial de productos y categorías desde backend
// - ABM de productos (crear, editar, eliminar)
// - Registro de ventas y devoluciones
// - Botones de mostrar/ocultar productos y precios
// - Estadísticas: promedios, comparativas con gráficos
// - Exportación a CSV / JSON / PDF / Excel
// - Mostrar totales (costo, venta esperada, ingreso real, ganancia)
// ==========================================================

// URL base del backend
const API_URL = "http://127.0.0.1:5000";

// Referencias a elementos del DOM
const listaProductos = document.getElementById("listaProductos");
const productoForm = document.getElementById("productoForm");
const productoId = document.getElementById("productoId");
const nombre = document.getElementById("nombre");
const precio_costo = document.getElementById("precio_costo");
const precio_venta = document.getElementById("precio_venta");
const cantidad = document.getElementById("cantidad");
const categoriaSelect = document.getElementById("categoria");
const categoriaNueva = document.getElementById("categoriaNueva");

// Botones principales
const btnVerProductos = document.getElementById("btnVerProductos");
const btnMostrarPrecios = document.getElementById("btnMostrarPrecios");
const btnPromedios = document.getElementById("btnPromedios");
const btnComparativas = document.getElementById("btnComparativas");
const btnExportar = document.getElementById("btnExportar");
const btnTotales = document.getElementById("btnTotales");

// Secciones de estadísticas
const estadisticasPromedios = document.getElementById("estadisticasPromedios");
const comparativas = document.getElementById("comparativas");

// ==========================================================
// CARGA DE PRODUCTOS
// ==========================================================
async function cargarProductos() {
  try {
    const res = await fetch(`${API_URL}/productos`);
    const productos = await res.json();

    listaProductos.innerHTML = "";
    if (productos.length === 0) {
      listaProductos.innerHTML = "<p>No hay productos cargados</p>";
      return;
    }

    const table = document.createElement("table");
    table.innerHTML = `
      <tr>
        <th>Nombre</th>
        <th>Categoría</th>
        <th>Costo</th>
        <th>Venta</th>
        <th>Cantidad</th>
        <th>Acciones</th>
      </tr>
    `;

    productos.forEach((p) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${p.nombre}</td>
        <td>${p.categoria}</td>
        <td class="precio oculto">${p.precio_costo}</td>
        <td class="precio oculto">${p.precio_venta}</td>
        <td>${p.cantidad}</td>
        <td>
          <button onclick="editarProducto(${p.id})">✏️ Editar</button>
          <button onclick="eliminarProducto(${p.id})">🗑️ Eliminar</button>
          <button onclick="venderProducto(${p.id})">💰 Vender</button>
          <button onclick="devolverProducto(${p.id})">↩️ Devolver</button>
        </td>
      `;
      table.appendChild(row);
    });

    listaProductos.appendChild(table);
  } catch (error) {
    console.error("Error cargando productos:", error);
  }
}

// ==========================================================
// CATEGORÍAS
// ==========================================================
async function cargarCategorias() {
  const res = await fetch(`${API_URL}/categorias`);
  const categorias = await res.json();

  categoriaSelect.innerHTML = `<option value="">Seleccione...</option>`;
  categorias.forEach((c) => {
    const opt = document.createElement("option");
    opt.value = c.nombre;
    opt.textContent = c.nombre;
    categoriaSelect.appendChild(opt);
  });

  // Agregar opción "Otra"
  const otra = document.createElement("option");
  otra.value = "Otra";
  otra.textContent = "Otra (especificar)";
  categoriaSelect.appendChild(otra);
}

categoriaSelect.addEventListener("change", () => {
  if (categoriaSelect.value === "Otra") {
    categoriaNueva.classList.remove("oculto");
  } else {
    categoriaNueva.classList.add("oculto");
  }
});

// ==========================================================
// CREAR / EDITAR PRODUCTO
// ==========================================================
productoForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  let categoriaFinal = categoriaSelect.value;
  if (categoriaFinal === "Otra" && categoriaNueva.value.trim() !== "") {
    // Crear categoría nueva
    await fetch(`${API_URL}/categorias`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre: categoriaNueva.value }),
    });
    categoriaFinal = categoriaNueva.value;
  }

  const productoData = {
    nombre: nombre.value,
    precio_costo: parseFloat(precio_costo.value),
    precio_venta: parseFloat(precio_venta.value),
    cantidad: parseInt(cantidad.value),
    categoria: categoriaFinal,
  };

  if (productoId.value) {
    // Editar
    await fetch(`${API_URL}/productos/${productoId.value}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(productoData),
    });
  } else {
    // Crear
    await fetch(`${API_URL}/productos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(productoData),
    });
  }

  resetForm();
  cargarProductos();
  cargarCategorias();
});

function resetForm() {
  productoId.value = "";
  nombre.value = "";
  precio_costo.value = "";
  precio_venta.value = "";
  cantidad.value = "";
  categoriaSelect.value = "";
  categoriaNueva.value = "";
  categoriaNueva.classList.add("oculto");
}

async function editarProducto(id) {
  const res = await fetch(`${API_URL}/productos`);
  const productos = await res.json();
  const producto = productos.find((p) => p.id === id);

  productoId.value = producto.id;
  nombre.value = producto.nombre;
  precio_costo.value = producto.precio_costo;
  precio_venta.value = producto.precio_venta;
  cantidad.value = producto.cantidad;
  categoriaSelect.value = producto.categoria;
  window.scrollTo({ top: productoForm.offsetTop, behavior: "smooth" });
}

async function eliminarProducto(id) {
  if (!confirm("¿Eliminar producto?")) return;
  await fetch(`${API_URL}/productos/${id}`, { method: "DELETE" });
  cargarProductos();
}

// ==========================================================
// VENTAS Y DEVOLUCIONES
// ==========================================================
async function venderProducto(id) {
  const cantidad = parseInt(prompt("Cantidad a vender:"));
  if (!cantidad || cantidad <= 0) return;

  const res = await fetch(`${API_URL}/productos`);
  const productos = await res.json();
  const producto = productos.find((p) => p.id === id);

  const venta = {
    producto_id: id,
    cantidad: cantidad,
    precio_costo: producto.precio_costo,
    precio_venta: producto.precio_venta,
  };

  const response = await fetch(`${API_URL}/ventas`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(venta),
  });

  const result = await response.json();
  if (response.ok) {
    alert("Venta registrada");
    cargarProductos();
  } else {
    alert(result.error || "Error en la venta");
  }
}

async function devolverProducto(id) {
  const cantidad = parseInt(prompt("Cantidad a devolver:"));
  if (!cantidad || cantidad <= 0) return;

  const res = await fetch(`${API_URL}/productos`);
  const productos = await res.json();
  const producto = productos.find((p) => p.id === id);

  const devolucion = {
    producto_id: id,
    cantidad: cantidad,
    precio_costo: producto.precio_costo,
    precio_venta: producto.precio_venta,
  };

  const response = await fetch(`${API_URL}/devoluciones`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(devolucion),
  });

  const result = await response.json();
  if (response.ok) {
    alert("Devolución registrada");
    cargarProductos();
  } else {
    alert(result.error || "Error en la devolución");
  }
}

// ==========================================================
// ESTADÍSTICAS Y GRÁFICOS
// ==========================================================
btnPromedios.addEventListener("click", async () => {
  const res = await fetch(`${API_URL}/productos`);
  const productos = await res.json();

  if (productos.length === 0) {
    estadisticasPromedios.innerHTML = "<p>No hay productos</p>";
    return;
  }

  const promedioCosto =
    productos.reduce((acc, p) => acc + parseFloat(p.precio_costo), 0) /
    productos.length;
  const promedioVenta =
    productos.reduce((acc, p) => acc + parseFloat(p.precio_venta), 0) /
    productos.length;

  estadisticasPromedios.classList.toggle("oculto");
  estadisticasPromedios.innerHTML = `
    <h3>Promedios</h3>
    <p>Promedio Costo: $${promedioCosto.toFixed(2)}</p>
    <p>Promedio Venta: $${promedioVenta.toFixed(2)}</p>
  `;
});

btnComparativas.addEventListener("click", async () => {
  const res = await fetch(`${API_URL}/productos`);
  const productos = await res.json();

  comparativas.classList.toggle("oculto");
  comparativas.innerHTML = `<h3>Comparativas</h3><canvas id="grafico"></canvas>`;

  const ctx = document.getElementById("grafico").getContext("2d");
  new Chart(ctx, {
    type: "bar",
    data: {
      labels: productos.map((p) => p.nombre),
      datasets: [
        {
          label: "Costo",
          data: productos.map((p) => p.precio_costo),
          backgroundColor: "rgba(255, 99, 132, 0.6)",
        },
        {
          label: "Venta",
          data: productos.map((p) => p.precio_venta),
          backgroundColor: "rgba(75, 192, 192, 0.6)",
        },
      ],
    },
  });
});

btnTotales.addEventListener("click", async () => {
  const res = await fetch(`${API_URL}/totales`);
  const totales = await res.json();

  alert(`👁️ Mostrar Totales
Costo Total: $${totales.costo_total}
Venta Esperada: $${totales.venta_esperada}
Ingreso Real: $${totales.ingreso_real}
Ganancia Real: $${totales.ganancia_real}`);
});

// ==========================================================
// MOSTRAR / OCULTAR PRODUCTOS Y PRECIOS
// ==========================================================
btnVerProductos.addEventListener("click", async () => {
  if (listaProductos.classList.contains("oculto")) {
    await cargarProductos();
    listaProductos.classList.remove("oculto");
    btnVerProductos.textContent = "Ocultar productos";
  } else {
    listaProductos.classList.add("oculto");
    btnVerProductos.textContent = "Ver productos";
  }
});

btnMostrarPrecios.addEventListener("click", () => {
  document.querySelectorAll(".precio").forEach((el) => {
    el.classList.toggle("oculto");
  });
});

// ==========================================================
// EXPORTACIÓN
// ==========================================================
btnExportar.addEventListener("click", async () => {
  const res = await fetch(`${API_URL}/productos`);
  const productos = await res.json();

  if (productos.length === 0) {
    alert("No hay productos para exportar");
    return;
  }

  // CSV
  const csv = productos
    .map((p) => `${p.nombre},${p.categoria},${p.precio_costo},${p.precio_venta},${p.cantidad}`)
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "productos.csv";
  link.click();
});

// ==========================================================
// INIT
// ==========================================================
async function init() {
  await cargarProductos();
  await cargarCategorias();
}
init();







