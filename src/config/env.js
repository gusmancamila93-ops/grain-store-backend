require("dotenv").config();

const env = {
  port: Number(process.env.PORT || 3000),
  nodeEnv: process.env.NODE_ENV || "development",

  // Base de datos MySQL
  db: {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    name: process.env.DB_NAME || "grain_store",
  },

  // JWT
  jwtSecret: process.env.JWT_SECRET || "dev_secret_change_me",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "8h",
};

// En producción el secreto JWT es obligatorio
if (
  env.jwtSecret === "dev_secret_change_me" &&
  env.nodeEnv === "production"
) {
  throw new Error("JWT_SECRET es obligatorio en producción");
}

module.exports = env;
