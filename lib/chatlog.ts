import { getConnection } from "./database";
import crypto from "crypto";
import { MemoryCore } from "./memorycore";

export interface ChatLogData {
  id?: number;
  memorycore?: MemoryCore;
  prompt: string;
  response: string;
  created_at?: Date;
  updated_at?: Date;
}

export class ChatLog {
  id?: number;
  memorycore: MemoryCore;
  prompt: string;
  response: string;
  created_at?: Date;
  updated_at?: Date;

  constructor(data: ChatLogData) {
    this.id = data.id;
    this.memorycore = data.memorycore!;
    this.prompt = data.prompt;
    this.response = data.response;
    this.created_at = data.created_at;
    this.updated_at = data.updated_at;
  }

  static async createNew(
    memorycoreid: number,
    prompt: string,
    response: string
  ): Promise<ChatLog> {
    console.log(
      "Creating chat log for memorycoreid:",
      memorycoreid,
      "prompt:",
      prompt,
      "response:",
      response
    );
    try {
      const db = getConnection();
      const [result] = (await db.execute(
        "INSERT INTO chat_log (memorycore, prompt, response, created_at, updated_at) VALUES (?, ?, ?, NOW(), NOW())",
        [memorycoreid, prompt, response]
      )) as any[];

      return new ChatLog({
        id: result.insertId,
        prompt: prompt,
        response: response,
        created_at: new Date(),
        updated_at: new Date(),
      });
    } catch (error) {
      console.error("Error creating new chat log:", error);
      throw error;
    }
  }
}
