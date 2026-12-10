import { SupabaseClient } from "@supabase/supabase-js";
import DatabaseInterface, { Filters, Data } from "./DatabaseInterface";

// WILL BE USED TO REPLACE CURRENT SUPABASE DB ABSOLUTE RELIANCE

// Informal Documentation:
// Wrapper for supabase-js that implements DatabaseInterface.
//
// Usage Guide:
// Instatiate the class and provide either a client-side or server-side
// Supabase Client (SupabaseClient).
// Done.
//
// Informal Modules and Sub-modules Documentation:
// - INTERFACE SupabaseData: An implementation of Data from DatabaseInterface.
// - INTERFACE QueryOptions: Optional options for queries.

interface SupabaseData extends Data {
  status: number;
  statusText: string;
  data?: unknown[] | null;
  error?: unknown | null;
  count?: number | null;
}

// Type for optional options in queries
interface QueryOptions {
  count?: "exact" | "planned" | "estimated"; // Usable for all queries
  defaultToNull?: boolean; // Only used for insert()
  head?: boolean; // Only used for select()
  get?: boolean; // Used for RPC
  orderBy?: { column: string; ascending?: boolean };
  limit?: number;
}

export default class SupabaseDB implements DatabaseInterface {
  private client: SupabaseClient;

  constructor(client: SupabaseClient) {
    this.client = client;
  }

  // CREATE
  async insert(
    into: string,
    values: { [key: string]: unknown } | { [key: string]: unknown }[],
    returnRows?: boolean,
    options?: QueryOptions,
  ) {
    // TypeScript why do I have to condition these
    // this high up. I hate this TS(2589).
    // - Yuuna
    if (returnRows) {
      const query = this.client.from(into).insert(values, options).select();

      const { status, statusText, data, error, count } = await query;
      const returnable: SupabaseData = {
        status: status,
        statusText: statusText,
        data: data,
        error: error,
        count: count,
      };

      return returnable;
    } else {
      const query = this.client.from(into).insert(values, options);

      const { status, statusText, data, error, count } = await query;
      const returnable: SupabaseData = {
        status: status,
        statusText: statusText,
        data: data,
        error: error,
        count: count,
      };

      return returnable;
    }
  }

  // READ
  async select(
    from: string,
    select: string,
    filters?: Filters[],
    options?: QueryOptions,
  ) {
    let query = this.client.from(from).select(select, options);

    if (filters && filters.length > 0) {
      for (const filter of filters) {
        switch (filter.operator) {
          case "eq":
            query = query.eq(filter.target, filter.value);
            break;
          case "neq":
            query = query.neq(filter.target, filter.value);
            break;
          case "gt":
            query = query.gt(filter.target, filter.value);
            break;
          case "gte":
            query = query.gte(filter.target, filter.value);
            break;
          case "lt":
            query = query.lt(filter.target, filter.value);
            break;
          case "is":
            query = query.is(filter.target, filter.value as boolean | null);
            break;
          case "lte":
            query = query.lte(filter.target, filter.value);
            break;
        }
      }
    }

    if (options?.orderBy) {
      query = query.order(options.orderBy.column, {
        ascending: options.orderBy.ascending ?? true,
      });
    }
    if (options?.limit) {
      query = query.limit(options.limit);
    }

    const { status, statusText, data, error, count } = await query;
    const returnable: SupabaseData = {
      status: status,
      statusText: statusText,
      data: options?.count ? (options?.head ? undefined : data) : data,
      error: error,
      count: count,
    };

    return returnable;
  }

  // UPDATE
  async update(
    from: string,
    value: { [key: string]: unknown },
    returnRows?: boolean,
    filters?: Filters[],
    options?: QueryOptions,
  ) {
    let query = this.client.from(from).update(value);

    if (filters && filters.length > 0) {
      for (const filter of filters) {
        switch (filter.operator) {
          case "eq":
            query = query.eq(filter.target, filter.value);
            break;
          case "neq":
            query = query.neq(filter.target, filter.value);
            break;
          case "gt":
            query = query.gt(filter.target, filter.value);
            break;
          case "gte":
            query = query.gte(filter.target, filter.value);
            break;
          case "is":
            query = query.is(filter.target, filter.value as boolean | null);
            break;
          case "lt":
            query = query.lt(filter.target, filter.value);
            break;
          case "lte":
            query = query.lte(filter.target, filter.value);
            break;
        }
      }
    }

    if (returnRows) {
      const selected = query.select();
      const { status, statusText, data, error, count } = await selected;
      const returnable: SupabaseData = {
        status: status,
        statusText: statusText,
        data: options?.count ? (options?.head ? undefined : data) : data,
        error: error,
        count: count,
      };

      return returnable;
    } else {
      const { status, statusText, data, error, count } = await query;
      const returnable: SupabaseData = {
        status: status,
        statusText: statusText,
        data: options?.count ? (options?.head ? undefined : data) : data,
        error: error,
        count: count,
      };

      return returnable;
    }
  }

  async delete(
    from: string,
    column: string,
    values: unknown | unknown[],
    mode: "archive" | "delete",
    options?: QueryOptions,
  ) {
    switch (mode) {
      case "archive": {
        const list = Array.isArray(values) ? values : [values];
        
        // ???
        // const archiveColumn = options?.archiveColumn ?? "deleted_at";
        const archiveColumn = "deleted_at";

        const { status, statusText, error, count } = await this.client
          .from(from)
          .update(
            { [archiveColumn]: new Date().toISOString() },
            { count: options?.count },
          )
          .in(column, list)
          .is(archiveColumn, null);

        const returnable: SupabaseData = {
          status: status,
          statusText: statusText,
          data: null,
          error: error,
          count: count,
        };
        return returnable;
      }

      case "delete": {
        const list = Array.isArray(values) ? values : [values];

        const { status, statusText, error, count } = await this.client
          .from(from)
          .delete({ count: options?.count })
          .in(column, list);

        const returnable: SupabaseData = {
          status: status,
          statusText: statusText,
          data: null,
          error: error,
          count: count,
        };
        return returnable;
      }
    }
  }
  // RPC
  async rpc(
    fn: string,
    args?: { [key: string]: unknown },
    options?: QueryOptions,
  ) {
    const { status, statusText, data, error, count } = await this.client.rpc(
      fn,
      args,
      { get: options?.get, count: options?.count },
    );

    const returnable: SupabaseData = {
      status: status,
      statusText: statusText,
      // table-returning functions give array; scalar functions give a single value
      data:
        data === null || data === undefined
          ? null
          : Array.isArray(data)
            ? data
            : [data],
      error: error,
      count: count,
    };

    return returnable;
  }
}
