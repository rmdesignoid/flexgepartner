import { createD1Binding } from "./vercel-bindings";

type Row = Record<string, unknown>;

type QueryResult = {
  success: boolean;
  results: Row[];
  meta: { changes: number };
};

const globalStore = globalThis as typeof globalThis & {
  __flexgeLocalEvents?: Map<string, Row>;
};

function getEventStore(): Map<string, Row> {
  if (!globalStore.__flexgeLocalEvents) {
    globalStore.__flexgeLocalEvents = new Map<string, Row>();
  }
  return globalStore.__flexgeLocalEvents;
}

function createMemoryD1Binding() {
  const store = getEventStore();

  function prepare(sql: string, params: unknown[] = []) {
    const normalized = sql.replace(/\s+/g, " ").trim();

    async function execute(): Promise<QueryResult> {
      if (/^SELECT\b/i.test(normalized) && /FROM calendar_events/i.test(normalized)) {
        const results = Array.from(store.values()).sort((a, b) => {
          const dateDiff = String(a.scheduled_date ?? "").localeCompare(String(b.scheduled_date ?? ""));
          if (dateDiff !== 0) return dateDiff;
          return Number(a.start_minutes ?? 0) - Number(b.start_minutes ?? 0);
        });
        return { success: true, results, meta: { changes: 0 } };
      }

      if (/^INSERT\b/i.test(normalized) && /INTO calendar_events/i.test(normalized)) {
        const ignore = /^INSERT OR IGNORE\b/i.test(normalized);
        const colMatch = normalized.match(/\(([^)]+)\)\s*VALUES/i);
        const columns = colMatch ? colMatch[1].split(",").map((c) => c.trim()) : [];
        const row: Row = { updated_at: new Date().toISOString() };
        columns.forEach((col, index) => {
          row[col] = params[index] ?? null;
        });
        const id = String(row.id ?? "");
        if (ignore && store.has(id)) {
          return { success: true, results: [], meta: { changes: 0 } };
        }
        store.set(id, row);
        return { success: true, results: [], meta: { changes: 1 } };
      }

      if (/^UPDATE calendar_events\b/i.test(normalized)) {
        const id = String(params[params.length - 2] ?? "");
        const eventType = String(params[params.length - 1] ?? "");
        const existing = store.get(id);
        if (!existing || String(existing.event_type ?? "") !== eventType) {
          return { success: true, results: [], meta: { changes: 0 } };
        }
        const setMatch = normalized.match(/SET\s+(.+?)\s+WHERE/i);
        const assignments = setMatch ? setMatch[1].split(",").map((part) => part.trim()) : [];
        const updated: Row = { ...existing, updated_at: new Date().toISOString() };
        let paramIndex = 0;
        for (const assignment of assignments) {
          const [col, expr] = assignment.split("=").map((part) => part.trim());
          if (expr === "?") {
            updated[col] = params[paramIndex++] ?? null;
          }
        }
        store.set(id, updated);
        return { success: true, results: [], meta: { changes: 1 } };
      }

      if (/^DELETE FROM calendar_events\b/i.test(normalized)) {
        if (/WHERE id = \?/i.test(normalized)) {
          const id = String(params[0] ?? "");
          const deleted = store.delete(id) ? 1 : 0;
          return { success: true, results: [], meta: { changes: deleted } };
        }
        const changes = store.size;
        store.clear();
        return { success: true, results: [], meta: { changes } };
      }

      return { success: true, results: [], meta: { changes: 0 } };
    }

    return {
      bind: (...values: unknown[]) => prepare(sql, values),
      all: execute,
      run: execute,
    };
  }

  return { prepare };
}

export const env = {
  get DB() {
    if (
      process.env.CLOUDFLARE_ACCOUNT_ID &&
      process.env.CLOUDFLARE_D1_DATABASE_ID &&
      process.env.CLOUDFLARE_D1_API_TOKEN
    ) {
      return createD1Binding();
    }
    return createMemoryD1Binding();
  },
};
