// IMPLEMENT THIS INTERFACE TO USE OTHER DATABASE MODULES.

// Copilot
export interface Filters {
    target: string;
    operator: 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte';
    value: unknown;
}

export interface Data {
    [key: string]: unknown;
}

export default interface DatabaseInterface {
    // Create
    insert(
        into: string,
        values: unknown | unknown[],
        ...rest: unknown[]
    ): Promise<Data>;

    // Read
    select(
        from: string,
        select: string,
        filters?: Filters[],
        ...rest: unknown[]
    ): Promise<Data>;

    // Update
    update(
        from: string,
        value: {column: string, newValue: unknown},
        returnRows?: boolean,
        filters?: Filters[],
        ...rest: unknown[]
    ): Promise<Data>;

    // Delete
    delete(
        from: string,
        column: string,
        values: unknown | unknown[],
        mode: 'archive' | 'delete',
        ...rest: unknown[]
    ): Promise<Data> | Promise<void>;
}