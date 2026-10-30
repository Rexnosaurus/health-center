// Informal Documentation:
// This interface should be used to decouple database implementations
// from the application. Utilized databases should be wrapped with
// an implementation of this interface.
//
// Informal Modules and Sub-modules Documentation:
// - INTERFACE Filters: This interface defines filter operations, operators, and operands.
// - INTERFACE Data:    This interface is used as a return type for all queries.
//                      Used as a type for filter parameters of queries.
//                      It has no specific members by design. Implementing classes
//                      should make their own Data implementation with their own members.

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

    // Call a server-side func
    // Disable 10/30/2026 -Yuuna
    /*
    rpc(
        fn: string,
        args?: { [key: string]: unknown },
        ...rest: unknown[]
    ): Promise<Data>;
    */
}