const express = require("express");
const productoController = require("./producto.controller");
const authMiddleware = require("../../middlewares/auth.middleware");
const role = require("../../middlewares/role.middleware");

const router = express.Router();

router.use(authMiddleware);

// GET /api/productos/stock-bajo
router.get("/stock-bajo", productoController.stockBajo);

// GET /api/productos
router.get("/", productoController.listar);

// GET /api/productos/:id
router.get("/:id", productoController.obtenerPorId);

// POST /api/productos — Admin
router.post("/", role("ADMINISTRADOR"), productoController.crear);

// PUT /api/productos/:id — Admin
router.put("/:id", role("ADMINISTRADOR"), productoController.actualizar);

// DELETE /api/productos/:id — Admin
router.delete("/:id", role("ADMINISTRADOR"), productoController.eliminar);

module.exports = router;
