import { type Query, type InsertQuery, type Response, type InsertResponse, type QueryWithResponse } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Query operations
  createQuery(query: InsertQuery): Promise<Query>;
  getQuery(id: string): Promise<Query | undefined>;
  getQueriesByLanguage(language: string, limit?: number): Promise<Query[]>;
  getRecentQueries(limit?: number): Promise<QueryWithResponse[]>;
  
  // Response operations
  createResponse(response: InsertResponse): Promise<Response>;
  getResponsesByQueryId(queryId: string): Promise<Response[]>;
}

export class MemStorage implements IStorage {
  private queries: Map<string, Query>;
  private responses: Map<string, Response>;

  constructor() {
    this.queries = new Map();
    this.responses = new Map();
  }

  async createQuery(insertQuery: InsertQuery): Promise<Query> {
    const id = randomUUID();
    const query: Query = {
      id,
      text: insertQuery.text,
      language: insertQuery.language || "en",
      imageBase64: insertQuery.imageBase64 || null,
      location: insertQuery.location as any || null,
      createdAt: new Date(),
    };
    this.queries.set(id, query);
    return query;
  }

  async getQuery(id: string): Promise<Query | undefined> {
    return this.queries.get(id);
  }

  async getQueriesByLanguage(language: string, limit: number = 10): Promise<Query[]> {
    return Array.from(this.queries.values())
      .filter(query => query.language === language)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }

  async getRecentQueries(limit: number = 10): Promise<QueryWithResponse[]> {
    const recentQueries = Array.from(this.queries.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);

    const queriesWithResponses: QueryWithResponse[] = [];
    for (const query of recentQueries) {
      const responses = await this.getResponsesByQueryId(query.id);
      queriesWithResponses.push({
        ...query,
        response: responses[0] // Get the first/latest response
      });
    }

    return queriesWithResponses;
  }

  async createResponse(insertResponse: InsertResponse): Promise<Response> {
    const id = randomUUID();
    const response: Response = {
      id,
      queryId: insertResponse.queryId,
      text: insertResponse.text,
      language: insertResponse.language || "en",
      metadata: insertResponse.metadata as any || null,
      createdAt: new Date(),
    };
    this.responses.set(id, response);
    return response;
  }

  async getResponsesByQueryId(queryId: string): Promise<Response[]> {
    return Array.from(this.responses.values())
      .filter(response => response.queryId === queryId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
}

export const storage = new MemStorage();
