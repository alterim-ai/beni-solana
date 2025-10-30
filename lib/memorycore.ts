import { getConnection } from "./database";
import crypto from "crypto";
import { User } from "./user";

export interface MemoryCoreData {
  id?: number;
  owner: User;
  name?: string;
  created_at?: Date;
  updated_at?: Date;
}

export class MemoryCore {
  id?: number;
  owner: User;
  name?: string;
  created_at?: Date;
  updated_at?: Date;

  constructor(data: MemoryCoreData) {
    this.id = data.id;
    this.owner = data.owner;
    this.name = data.name;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }

  static async createNew(owner: User): Promise<MemoryCore> {
    try {
      const db = getConnection();
      const [result] = (await db.execute(
        "INSERT INTO memory_core (owner_id, name, created_at, updated_at) VALUES (?, ?, NOW(), NOW())",
        [owner.id, "My Memory Core"]
      )) as any[];

      const newMemoryCore = new MemoryCore({
        id: result.insertId,
        owner: owner,
        created_at: new Date(),
        updated_at: new Date(),
      });

      return newMemoryCore;
    } catch (error) {
      console.error("Error creating new memory core:", error);
      throw error;
    }
  }

  static async findByOwnerId(ownerId: number): Promise<MemoryCore | null> {
    try {
      const db = getConnection();
      const [rows] = (await db.execute(
        "SELECT * FROM memory_core WHERE user_id = ?",
        [ownerId]
      )) as any[];

      return rows.map(
        (row: any) =>
          new MemoryCore({
            id: row.id,
            owner: row.user_id,
            name: row.name,
            created_at: row.created_at,
            updated_at: row.updated_at,
          })
      );
    } catch (error) {
      console.error("Error finding memory core by owner ID:", error);
      throw error;
    }
  }

  static async getRelatedMessages(
    memorycoreid: number,
    limit: number = 10
  ): Promise<string[]> {
    console.log("Getting related messages for memorycoreid:", memorycoreid);
    try {
      const db = getConnection();
      const [rows] = (await db.query(
        "SELECT prompt, response FROM chat_log WHERE memorycore = ? ORDER BY created_at ASC LIMIT ?",
        [memorycoreid, limit]
      )) as any[];

      return rows.map((row: any) => {
        return { prompt: row.prompt, response: row.response };
      });
    } catch (error) {
      console.error("Error getting related messages:", error);
      throw error;
    }
  }
}
