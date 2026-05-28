const express = require("express");
const ventaController = require("./venta.controller");
const authMiddleware = require("../../middlewares/auth.middleware");
const role = require("../../middlewares/role.middleware");

const router = express.Router();

router.use(authMiddleware);

// GET /api/ventas
router.get("/", ventaController.listar);

// GET /api/ventas/:id
router.get("/:id", ventaController.obtenerPorId);

// POST /api/ventas — Admin y Vendedor
router.post("/", role("ADMINISTRADOR", "VENDEDOR"), ventaController.crear);

// POST /api/ventas/:id/abono — Admin y Vendedor
router.post("/:id/abono", role("ADMINISTRADOR", "VENDEDOR"), ventaController.registrarAbono);

// PUT /api/ventas/:id
router.put("/:id", role("ADMINISTRADOR"), ventaController.actualizar);

// DELETE /api/ventas/:id — Solo Admin
router.delete("/:id", role("ADMINISTRADOR"), ventaController.eliminar);

module.exports = router;
