import mysql from "mysql2/promise";

const dbConfig = {
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "3306"),
  user: process.env.DB_USER || "admin",
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || "",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
};

let pool: mysql.Pool | null = null;

export const createConnection = async () => {
  try {
    pool = mysql.createPool(dbConfig);

    const connection = await pool.getConnection();
    console.log("✅ MySQL database connected successfully");
    connection.release();

    await createTables();

    return pool;
  } catch (error) {
    console.error("❌ Database connection failed:", error);
    throw error;
  }
};

const createTables = async () => {
  try {
    if (!pool) throw new Error("Database pool not initialized");

    const createUsersTable = `
      CREATE TABLE IF NOT EXISTS users (
        id INT PRIMARY KEY AUTO_INCREMENT,
        wallet_address VARCHAR(42) UNIQUE NOT NULL,
        nonce VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_wallet_address (wallet_address)
      ) ENGINE=InnoDB
    `;

    const createSessionsTable = `
      CREATE TABLE IF NOT EXISTS user_sessions (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        token VARCHAR(512) NOT NULL,
        expires_at TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_token (token),
        INDEX idx_user_id (user_id),
        INDEX idx_expires_at (expires_at)
      ) ENGINE=InnoDB
    `;

    const createMemoryCoreTable = `
      CREATE TABLE IF NOT EXISTS memory_core (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_user_id (user_id)
      ) ENGINE=InnoDB
    `;

    const createChatLogsTable = `
      CREATE TABLE IF NOT EXISTS chat_log (
        id INT PRIMARY KEY AUTO_INCREMENT,
        memorycore INT NOT NULL,
        message TEXT NOT NULL,
        speaker ENUM('user', 'ai') NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (memorycore) REFERENCES memory_core(id) ON DELETE CASCADE,
        INDEX idx_memory_core_id (memorycore)
      ) ENGINE=InnoDB
    `;

    await pool.execute(createUsersTable);
    await pool.execute(createSessionsTable);
    await pool.execute(createMemoryCoreTable);
    await pool.execute(createChatLogsTable);

    console.log("✅ Database tables created/verified successfully");
  } catch (error) {
    console.error("❌ Error creating tables:", error);
    throw error;
  }
};

export const getConnection = () => {
  if (!pool) {
    throw new Error("Database not initialized. Call createConnection() first.");
  }
  return pool;
};

export const closeConnection = async () => {
  if (pool) {
    await pool.end();
    console.log("📴 Database connection closed");
  }
};
