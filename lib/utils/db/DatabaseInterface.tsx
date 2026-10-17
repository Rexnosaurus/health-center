// IMPLEMENT THIS INTERFACE TO USE OTHER DATABASE MODULES.

export default interface DatabaseInterface {
    // Create
    async insert(...queryParameters: any[]): any;

    // Read
    async select(...queryParameters: any[]): any;

    // Update
    async update(...queryParameters: any[]): any;

    // Delete
    async delete(...queryParameters: any[]): any;

}