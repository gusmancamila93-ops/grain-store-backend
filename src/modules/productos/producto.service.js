const productoRepo = require("./producto.repository");

const CATEGORIAS_VALIDAS = ["Arroz","Frijol","Maíz","Lenteja","Garbanzo","Trigo","Quinoa","Avena","Soya","Limpiador","Jugo","Dulcería","Otro"];

async function listar(filtros) {
  const productos = await productoRepo.findAll(filtros);
  return { status: 200, body: { success: true, message: "Productos obtenidos", data: { productos } } };
}

async function obtenerPorId(id) {
  const producto = await productoRepo.findById(id);
  if (!producto) {
    return { status: 404, body: { success: false, message: "Producto no encontrado" } };
  }
  return { status: 200, body: { success: true, message: "Producto obtenido", data: { producto } } };
}

async function crear(datos) {
  const { nombre, categoria, precio_base } = datos;

  if (!nombre || !categoria) {
    return { status: 400, body: { success: false, message: "nombre y categoria son obligatorios" } };
  }
  if (!CATEGORIAS_VALIDAS.includes(categoria)) {
    return { status: 400, body: { success: false, message: `Categoría inválida. Opciones: ${CATEGORIAS_VALIDAS.join(", ")}` } };
  }
  if (precio_base === undefined || precio_base === null) {
    return { status: 400, body: { success: false, message: "precio_base es obligatorio" } };
  }

  const duplicado = await productoRepo.findByNombre(nombre);
  if (duplicado) {
    return { status: 409, body: { success: false, message: "Ya existe un producto con ese nombre" } };
  }

  const producto = await productoRepo.create(datos);
  return { status: 201, body: { success: true, message: "Producto creado correctamente", data: { producto } } };
}

async function actualizar(id, datos) {
  const existente = await productoRepo.findById(id);
  if (!existente) {
    return { status: 404, body: { success: false, message: "Producto no encontrado" } };
  }
  if (datos.categoria && !CATEGORIAS_VALIDAS.includes(datos.categoria)) {
    return { status: 400, body: { success: false, message: `Categoría inválida. Opciones: ${CATEGORIAS_VALIDAS.join(", ")}` } };
  }

  const producto = await productoRepo.update(id, datos);
  return { status: 200, body: { success: true, message: "Producto actualizado correctamente", data: { producto } } };
}

async function eliminar(id) {
  const existente = await productoRepo.findById(id);
  if (!existente) {
    return { status: 404, body: { success: false, message: "Producto no encontrado" } };
  }
  await productoRepo.remove(id);
  return { status: 200, body: { success: true, message: "Producto eliminado correctamente", data: null } };
}

async function stockBajo() {
  const productos = await productoRepo.findBajoStock();
  return { status: 200, body: { success: true, message: "Productos con stock bajo", data: { productos } } };
}

module.exports = { listar, obtenerPorId, crear, actualizar, eliminar, stockBajo };
