import "./globals.css";

export default function GlobalNotFound() {
    return (
        <html>
            <body>
                <main className="flex min-h-screen flex-col items-center justify-center w-full bg-gradient-to-t from-red-400 to-white p-6 text-center">
                    <h1 className="text-8xl font-bold text-gray-800">
                        404
                    </h1>

                    <h2 className="mt-4 text-2xl font-semibold">
                        Page Not Found
                    </h2>

                    <p className="mt-2 text-gray-500">
                        The page you are looking for doesn't exist.
                    </p>
                </main>
            </body>
        </html>
    );
}