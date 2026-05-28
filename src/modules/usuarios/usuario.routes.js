const express = require("express");
const usuarioController = require("./usuario.controller");
const authMiddleware = require("../../middlewares/auth.middleware");
const role = require("../../middlewares/role.middleware");

const router = express.Router();

// Todos los endpoints de usuarios requieren autenticación
router.use(authMiddleware);

// GET /api/usuarios  — Admin y Contador pueden ver usuarios
router.get("/", role("ADMINISTRADOR", "CONTADOR"), usuarioController.listar);

// GET /api/usuarios/:id
router.get("/:id", role("ADMINISTRADOR", "CONTADOR"), usuarioController.obtenerPorId);

// POST /api/usuarios  — Solo Admin crea usuarios
router.post("/", role("ADMINISTRADOR"), usuarioController.crear);

// PUT /api/usuarios/:id
router.put("/:id", role("ADMINISTRADOR"), usuarioController.actualizar);

// DELETE /api/usuarios/:id  — Solo Admin elimina
router.delete("/:id", role("ADMINISTRADOR"), usuarioController.eliminar);

module.exports = router;
