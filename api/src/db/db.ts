import { Pool, QueryResult, QueryConfig, QueryResultRow } from 'pg';
import { pool } from '../config/database';

export class DatabaseService {
  private pool: Pool;

  constructor() {
    this.pool = pool;
  }

  /**
   * Execute a query with parameters
   * @param text SQL query text
   * @param params Query parameters
   * @returns Query result
   */
  async query<T extends QueryResultRow = QueryResultRow>(text: string, params?: any[]): Promise<QueryResult<T>> {
    const start = Date.now();
    try {
      const result = await this.pool.query<T>(text, params);
      const duration = Date.now() - start;
      console.log('Executed query', { text, duration, rows: result.rowCount });
      return result;
    } catch (error) {
      console.error('Error executing query', { text, error });
      throw error;
    }
  }

  /**
   * Execute a transaction
   * @param callback Transaction callback function
   * @returns Transaction result
   */
  async transaction<T>(callback: (client: any) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Execute multiple queries in a transaction
   * @param queries Array of query configurations
   * @returns Array of query results
   */
  async executeMultiple(queries: QueryConfig[]): Promise<QueryResult[]> {
    return this.transaction(async (client) => {
      const results: QueryResult[] = [];
      for (const query of queries) {
        const result = await client.query(query);
        results.push(result);
      }
      return results;
    });
  }
} 