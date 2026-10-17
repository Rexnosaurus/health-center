// IMPLEMENT THIS INTERFACE TO USE OTHER DATABASE MODULES.

interface DatabaseInterface {
    // Create
    insert(...queryParameters: any[]): any;

    // Read
    select(...queryParameters: any[]): any;

    // Update
    update(...queryParameters: any[]): any;

    // Delete
    delete(...queryParameters: any[]): any;

}