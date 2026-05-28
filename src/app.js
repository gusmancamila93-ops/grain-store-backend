const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

// Importar rutas de cada módulo
const authRoutes          = require("./modules/auth/auth.routes");
const usuarioRoutes       = require("./modules/usuarios/usuario.routes");
const productoRoutes      = require("./modules/productos/producto.routes");
const clienteRoutes       = require("./modules/clientes/cliente.routes");
const ventaRoutes         = require("./modules/ventas/venta.routes");
const reporteRoutes       = require("./modules/reportes/reporte.routes");
const configuracionRoutes = require("./modules/configuracion/configuracion.routes");

const app = express();

// ─── Middlewares globales ─────────────────────────────────────────────────────
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Health check ─────────────────────────────────────────────────────────────
app.get("/health", (req, res) => {
  res.json({ success: true, message: "Grain Store API funcionando correctamente", timestamp: new Date().toISOString() });
});

// ─── Rutas de la API ──────────────────────────────────────────────────────────
app.use("/api/auth",          authRoutes);
app.use("/api/usuarios",      usuarioRoutes);
app.use("/api/productos",     productoRoutes);
app.use("/api/clientes",      clienteRoutes);
app.use("/api/ventas",        ventaRoutes);
app.use("/api/reportes",      reporteRoutes);
app.use("/api/configuracion", configuracionRoutes);

// ─── Manejo de ruta no encontrada ─────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Ruta no encontrada: ${req.method} ${req.path}` });
});

// ─── Manejo global de errores ─────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((error, req, res, next) => {
  console.error("❌ Error no controlado:", error.message);
  res.status(500).json({ success: false, message: "Error interno del servidor", error: error.message });
});

module.exports = app;
