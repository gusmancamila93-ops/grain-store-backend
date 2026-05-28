const express = require("express");
const clienteController = require("./cliente.controller");
const authMiddleware = require("../../middlewares/auth.middleware");
const role = require("../../middlewares/role.middleware");

const router = express.Router();

router.use(authMiddleware);

// GET /api/clientes/deudores
router.get("/deudores", clienteController.deudores);

// GET /api/clientes
router.get("/", clienteController.listar);

// GET /api/clientes/:id
router.get("/:id", clienteController.obtenerPorId);

// POST /api/clientes
router.post("/", role("ADMINISTRADOR", "VENDEDOR"), clienteController.crear);

// PUT /api/clientes/:id
router.put("/:id", role("ADMINISTRADOR", "VENDEDOR"), clienteController.actualizar);

// DELETE /api/clientes/:id — Solo Admin
router.delete("/:id", role("ADMINISTRADOR"), clienteController.eliminar);

module.exports = router;
