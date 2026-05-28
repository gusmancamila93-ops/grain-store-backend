const db = require("../../db/connection");
const ventaRepo = require("./venta.repository");
const productoRepo = require("../productos/producto.repository");
const clienteRepo = require("../clientes/cliente.repository");

async function listar(filtros) {
  const ventas = await ventaRepo.findAll(filtros);
  return { status: 200, body: { success: true, message: "Ventas obtenidas", data: { ventas } } };
}

async function obtenerPorId(id) {
  const venta = await ventaRepo.findById(id);
  if (!venta) {
    return { status: 404, body: { success: false, message: "Venta no encontrada" } };
  }
  return { status: 200, body: { success: true, message: "Venta obtenida", data: { venta } } };
}

/**
 * Crear una venta.
 * Body esperado:
 * {
 *   cliente_id, tipo_venta, abono_inicial, fecha_limite_pago,
 *   items: [{ producto_id, presentacion, cantidad, precio_unitario }]
 * }
 */
async function crear(datos, usuarioId) {
  const { cliente_id, tipo_venta, abono_inicial, fecha_limite_pago, items } = datos;

  // Validaciones básicas
  if (!cliente_id) {
    return { status: 400, body: { success: false, message: "cliente_id es obligatorio" } };
  }
  if (!items || !Array.isArray(items) || items.length === 0) {
    return { status: 400, body: { success: false, message: "items debe ser un arreglo con al menos un producto" } };
  }

  // Verificar cliente
  const cliente = await clienteRepo.findById(cliente_id);
  if (!cliente) {
    return { status: 404, body: { success: false, message: "Cliente no encontrado" } };
  }

  // Calcular total y validar stock de cada item
  let total = 0;
  const itemsValidados = [];

  for (const item of items) {
    if (!item.producto_id || !item.cantidad || !item.precio_unitario || !item.presentacion) {
      return { status: 400, body: { success: false, message: "Cada item requiere: producto_id, presentacion, cantidad, precio_unitario" } };
    }

    const producto = await productoRepo.findById(item.producto_id);
    if (!producto) {
      return { status: 404, body: { success: false, message: `Producto con id ${item.producto_id} no encontrado` } };
    }
    if (producto.stock < item.cantidad) {
      return { status: 400, body: { success: false, message: `Stock insuficiente para "${producto.nombre}". Disponible: ${producto.stock}` } };
    }

    const subtotal = Number(item.cantidad) * Number(item.precio_unitario);
    total += subtotal;
    itemsValidados.push({ ...item, subtotal });
  }

  // Calcular deuda si es crédito
  const abonoReal = tipo_venta === "credito" ? (Number(abono_inicial) || 0) : total;
  const deuda = tipo_venta === "credito" ? total - abonoReal : 0;
  const estado = deuda > 0 ? "pendiente" : "pagada";

  // Transacción: crear venta + detalle + descontar stock
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const ventaId = await ventaRepo.create({
      cliente_id, usuario_id: usuarioId,
      tipo_venta: tipo_venta || "contado",
      total, abono_inicial: abonoReal, deuda_pendiente: deuda,
      fecha_limite_pago: fecha_limite_pago || null,
      estado,
    }, conn);

    await ventaRepo.createDetalle(itemsValidados, ventaId, conn);

    // Descontar stock de cada producto
    for (const item of itemsValidados) {
      await productoRepo.updateStock(item.producto_id, -item.cantidad, conn);
    }

    // Si hay abono inicial en crédito, registrarlo
    if (tipo_venta === "credito" && abonoReal > 0) {
      await ventaRepo.createAbono({
        venta_id: ventaId, cliente_id,
        monto: abonoReal, notas: "Abono inicial",
        usuario_id: usuarioId,
      }, conn);
    }

    await conn.commit();

    const venta = await ventaRepo.findById(ventaId);
    return { status: 201, body: { success: true, message: "Venta registrada correctamente", data: { venta } } };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function actualizar(id, datos) {
  const existente = await ventaRepo.findById(id);
  if (!existente) {
    return { status: 404, body: { success: false, message: "Venta no encontrada" } };
  }
  const venta = await ventaRepo.update(id, datos);
  return { status: 200, body: { success: true, message: "Venta actualizada correctamente", data: { venta } } };
}

async function eliminar(id) {
  const existente = await ventaRepo.findById(id);
  if (!existente) {
    return { status: 404, body: { success: false, message: "Venta no encontrada" } };
  }
  await ventaRepo.remove(id);
  return { status: 200, body: { success: true, message: "Venta eliminada correctamente", data: null } };
}

/**
 * Registrar un abono a una venta de crédito.
 */
async function registrarAbono(ventaId, { monto, fecha_abono, notas }, usuarioId) {
  if (!monto || monto <= 0) {
    return { status: 400, body: { success: false, message: "El monto del abono debe ser mayor a 0" } };
  }

  const venta = await ventaRepo.findById(ventaId);
  if (!venta) {
    return { status: 404, body: { success: false, message: "Venta no encontrada" } };
  }
  if (venta.tipo_venta !== "credito") {
    return { status: 400, body: { success: false, message: "Solo se pueden registrar abonos en ventas a crédito" } };
  }
  if (monto > venta.deuda_pendiente) {
    return { status: 400, body: { success: false, message: `El abono (${monto}) supera la deuda pendiente (${venta.deuda_pendiente})` } };
  }

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    await ventaRepo.createAbono({
      venta_id: ventaId, cliente_id: venta.cliente_id,
      monto, fecha_abono, notas, usuario_id: usuarioId,
    }, conn);

    // Actualizar deuda
    const nuevaDeuda = Number(venta.deuda_pendiente) - Number(monto);
    const nuevoEstado = nuevaDeuda <= 0 ? "pagada" : "pendiente";
    await ventaRepo.update(ventaId, { deuda_pendiente: nuevaDeuda, estado: nuevoEstado });

    await conn.commit();

    const ventaActualizada = await ventaRepo.findById(ventaId);
    return { status: 200, body: { success: true, message: "Abono registrado correctamente", data: { venta: ventaActualizada } } };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

module.exports = { listar, obtenerPorId, crear, actualizar, eliminar, registrarAbono };
