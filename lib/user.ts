import { getConnection } from "./database";
import crypto from "crypto";
import { MemoryCore } from "./memorycore";

export interface UserData {
  id?: number;
  wallet_address: string;
  nonce: string;
  created_at?: Date;
  updated_at?: Date;
}

export class User {
  id?: number;
  wallet_address: string;
  nonce: string;
  created_at?: Date;
  updated_at?: Date;

  constructor(data: UserData) {
    this.id = data.id;
    this.wallet_address = data.wallet_address;
    this.nonce = data.nonce;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }

  static async findByWalletAddress(
    walletAddress: string
  ): Promise<User | null> {
    try {
      const db = getConnection();
      const [rows] = (await db.execute(
        "SELECT * FROM users WHERE wallet_address = ?",
        [walletAddress.toLowerCase()]
      )) as any[];
      console.log("walletAddress:", walletAddress, "rows:", rows);

      if (rows.length > 0) {
        return new User(rows[0]);
      }
      return null;
    } catch (error) {
      console.error("Error finding user by wallet address:", error);
      throw error;
    }
  }

  static async findById(id: number): Promise<User | null> {
    try {
      const db = getConnection();
      const [rows] = (await db.execute("SELECT * FROM users WHERE id = ?", [
        id,
      ])) as any[];

      if (rows.length > 0) {
        return new User(rows[0]);
      }
      return null;
    } catch (error) {
      console.error("Error finding user by ID:", error);
      throw error;
    }
  }

  static async create(walletAddress: string): Promise<User> {
    try {
      const db = getConnection();
      const nonce = User.generateNonce();

      const [result] = (await db.execute(
        "INSERT INTO users (wallet_address, nonce) VALUES (?, ?)",
        [walletAddress.toLowerCase(), nonce]
      )) as any[];

      const [memoryCoreResult] = (await db.execute(
        "INSERT INTO memory_core (user_id, created_at, updated_at, name) VALUES (?, NOW(), NOW(), ?)",
        [result.insertId, "New Memory Core"]
      )) as any[];

      return new User({
        id: result.insertId,
        wallet_address: walletAddress.toLowerCase(),
        nonce: nonce,
      });
    } catch (error) {
      console.error("Error creating user:", error);
      throw error;
    }
  }

  async updateNonce(): Promise<string> {
    try {
      const db = getConnection();
      this.nonce = User.generateNonce();

      await db.execute(
        "UPDATE users SET nonce = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
        [this.nonce, this.id]
      );

      return this.nonce;
    } catch (error) {
      console.error("Error updating nonce:", error);
      throw error;
    }
  }

  static generateNonce(): string {
    return crypto.randomBytes(32).toString("hex");
  }

  async createSession(token: string, expiresAt: Date): Promise<boolean> {
    try {
      const db = getConnection();

      await db.execute(
        "INSERT INTO user_sessions (user_id, token, expires_at) VALUES (?, ?, ?)",
        [this.id, token, expiresAt]
      );

      return true;
    } catch (error) {
      console.error("Error creating session:", error);
      throw error;
    }
  }

  static async findByToken(token: string): Promise<User | null> {
    try {
      const db = getConnection();
      const [rows] = (await db.execute(
        `
        SELECT u.*, s.expires_at 
        FROM users u 
        JOIN user_sessions s ON u.id = s.user_id 
        WHERE s.token = ? AND s.expires_at > NOW()
      `,
        [token]
      )) as any[];

      if (rows.length > 0) {
        return new User(rows[0]);
      }
      return null;
    } catch (error) {
      console.error("Error finding user by token:", error);
      throw error;
    }
  }

  async deleteExpiredSessions(): Promise<void> {
    try {
      const db = getConnection();
      await db.execute(
        "DELETE FROM user_sessions WHERE user_id = ? AND expires_at <= NOW()",
        [this.id]
      );
    } catch (error) {
      console.error("Error deleting expired sessions:", error);
      throw error;
    }
  }

  static async deleteSessionByToken(token: string): Promise<void> {
    try {
      const db = getConnection();
      await db.execute("DELETE FROM user_sessions WHERE token = ?", [token]);
    } catch (error) {
      console.error("Error deleting session:", error);
      throw error;
    }
  }
}
