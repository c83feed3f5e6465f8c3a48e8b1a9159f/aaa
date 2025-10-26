// Centralized configuration for database, JWT, and file storage
module.exports = {
  server: {
    port: Number(process.env.PORT) || 4100
  },
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || 'root',
    database: process.env.DB_NAME || 'shoppingmall',
    connectionLimit: 10
  },
  jwt: {
    secret: 'replace-this-with-a-strong-secret',
    expiresIn: '7d'
  },
  upload: {
    // Static file server base URL and absolute disk path for uploads
    staticBaseUrl: process.env.STATIC_BASE_URL || 'http://127.0.0.1:3000',
    staticPath: process.env.STATIC_ABS_PATH || 'C://Users//ThinkPad//Desktop//staticrun//public'
  }
};


