// IMPLEMENT THIS INTERFACE TO USE OTHER DATABASE MODULES.

export default interface DatabaseInterface {
    // Create
    insert(...queryParameters: unknown[]): Promise<unknown[]> | Promise<void>;

    // Read
    select(...queryParameters: unknown[]): Promise<unknown[]> | Promise<void>;

    // Update
    update(...queryParameters: unknown[]): Promise<unknown[]> | Promise<void>;

    // Delete
    delete(...queryParameters: unknown[]): Promise<unknown[]> | Promise<void>;

}