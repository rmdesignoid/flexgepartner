declare module "cloudflare:workers" {
  export interface D1QueryResult<T = Record<string, unknown>> {
    success: boolean;
    results: T[];
    meta: { changes?: number; [key: string]: unknown };
    error?: string;
  }

  export interface D1PreparedStatement {
    bind(...values: unknown[]): D1PreparedStatement;
    all<T = Record<string, unknown>>(): Promise<D1QueryResult<T>>;
    run<T = Record<string, unknown>>(): Promise<D1QueryResult<T>>;
  }

  export interface D1DatabaseLike {
    prepare(query: string): D1PreparedStatement;
  }

  export const env: {
    DB?: D1DatabaseLike;
  };
}
