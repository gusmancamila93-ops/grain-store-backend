const express = require("express");
const reporteController = require("./reporte.controller");
const authMiddleware = require("../../middlewares/auth.middleware");
const role = require("../../middlewares/role.middleware");

const router = express.Router();

router.use(authMiddleware);
// Reportes visibles para Admin y Contador
const soloReportes = role("ADMINISTRADOR", "CONTADOR");

// GET /api/reportes/ventas?desde=2024-01-01&hasta=2024-12-31&agrupar=mes
router.get("/ventas",      soloReportes, reporteController.ventasTotales);

// GET /api/reportes/productos-mas-vendidos?limite=10&desde=&hasta=
router.get("/productos-mas-vendidos", soloReportes, reporteController.productosMasVendidos);

// GET /api/reportes/stock-bajo
router.get("/stock-bajo",  soloReportes, reporteController.stockBajo);

// GET /api/reportes/balance?desde=&hasta=
router.get("/balance",     soloReportes, reporteController.balance);

// GET /api/reportes/categorias
router.get("/categorias",  soloReportes, reporteController.ventasPorCategoria);

// GET /api/reportes/inventario
router.get("/inventario",  soloReportes, reporteController.inventario);

module.exports = router;
