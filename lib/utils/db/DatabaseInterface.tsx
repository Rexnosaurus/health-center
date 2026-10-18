// IMPLEMENT THIS INTERFACE TO USE OTHER DATABASE MODULES.

export default interface DatabaseInterface {
    // Create
    insert(...queryParameters: any[]): Promise<any[]> | Promise<void>;

    // Read
    select(...queryParameters: any[]): Promise<any[]> | Promise<void>;

    // Update
    update(...queryParameters: any[]): Promise<any[]> | Promise<void>;

    // Delete
    delete(...queryParameters: any[]): Promise<any[]> | Promise<void>;

}