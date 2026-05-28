const app = require("./app");
const env = require("./config/env");
const migrate = require("./db/migrate");

async function startServer() {
  try {
    // Ejecutar migraciones antes de levantar el servidor
    await migrate();

    app.listen(env.port, () => {
      console.log(`\n🌾 Grain Store API corriendo en http://localhost:${env.port}`);
      console.log(`📋 Endpoints disponibles:`);
      console.log(`   POST   /api/auth/login`);
      console.log(`   POST   /api/auth/register`);
      console.log(`   GET    /api/usuarios`);
      console.log(`   GET    /api/productos`);
      console.log(`   GET    /api/clientes`);
      console.log(`   GET    /api/ventas`);
      console.log(`   GET    /api/reportes/ventas`);
      console.log(`   GET    /api/configuracion`);
      console.log(`   GET    /health\n`);
    });
  } catch (err) {
    console.error("❌ Error al iniciar el servidor:", err.message);
    process.exit(1);
  }
}

startServer();
