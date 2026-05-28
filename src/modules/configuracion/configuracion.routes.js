const express = require("express");
const configuracionController = require("./configuracion.controller");
const authMiddleware = require("../../middlewares/auth.middleware");
const role = require("../../middlewares/role.middleware");

const router = express.Router();

router.use(authMiddleware);

// GET /api/configuracion — Todos los roles autenticados
router.get("/", configuracionController.listar);

// GET /api/configuracion/:clave
router.get("/:clave", configuracionController.obtenerPorClave);

// PUT /api/configuracion/bulk — Actualizar varios a la vez (array de {clave, valor})
router.put("/bulk", role("ADMINISTRADOR"), configuracionController.actualizarVarios);

// PUT /api/configuracion/:clave — Actualizar uno
router.put("/:clave", role("ADMINISTRADOR"), configuracionController.actualizar);

module.exports = router;
