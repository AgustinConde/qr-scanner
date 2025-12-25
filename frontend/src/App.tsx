import { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { CameraScanner } from "./features/scanner/CameraScanner";
import { ImageScanner } from "./features/scanner/ImageScanner";
import { useScanHistory } from "./features/history/store";

function App() {
    const [theme, setTheme] = useState<"light" | "dark">("dark");
    const { entries, add, clear } = useScanHistory();

    const handleResult = useCallback(
        (content: string, source: "camera" | "image") => {
            add({ content, source, createdAt: Date.now() });
        },
        [add]
    );

    const toggleTheme = () => {
        const next = theme === "dark" ? "light" : "dark";
        setTheme(next);
        document.documentElement.classList.toggle("dark", next === "dark");
    };

    return (
        <div className={theme === "dark" ? "dark" : ""}>
            <div className="min-h-screen bg-slate-950 text-slate-100 dark:bg-slate-950 dark:text-slate-100">
                <header className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                        <span className="text-lg font-semibold">QR Scanner</span>
                        <span className="text-xs text-slate-400">MVP</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={toggleTheme}
                            className="rounded-md border border-slate-700 px-3 py-1 text-sm hover:border-slate-500"
                        >
                            {theme === "dark" ? "Light" : "Dark"}
                        </button>
                    </div>
                </header>

                <main className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8">
                    <section className="grid gap-4 rounded-xl border border-slate-800 bg-slate-900/50 p-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-semibold">Escanear QR</h2>
                            <span className="text-xs text-slate-400">En vivo / Imagen</span>
                        </div>
                        <div className="grid gap-6 text-sm text-slate-300">
                            <CameraScanner onResult={(text) => handleResult(text, "camera")} />
                            <ImageScanner onResult={(text) => handleResult(text, "image")} />
                        </div>
                    </section>

                    <section className="grid gap-4 rounded-xl border border-slate-800 bg-slate-900/50 p-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-semibold">Historial</h2>
                            <span className="text-xs text-slate-400">Guest vs Autenticado</span>
                        </div>
                        <div className="grid gap-3 text-sm text-slate-300">
                            <div className="flex items-center justify-between">
                                <p>Guest: guardado en memoria (se limpia al recargar). Próximo paso: IndexedDB y sync con backend.</p>
                                <button
                                    onClick={clear}
                                    className="rounded-md border border-slate-700 px-3 py-1 text-xs font-semibold hover:border-slate-500"
                                >
                                    Limpiar
                                </button>
                            </div>
                            {entries.length === 0 ? (
                                <div className="rounded-lg border border-dashed border-slate-700 px-4 py-6 text-center text-slate-500">
                                    Aún no hay escaneos.
                                </div>
                            ) : (
                                <ul className="grid gap-2">
                                    {entries.map((entry) => (
                                        <li
                                            key={entry.id}
                                            className="rounded-lg border border-slate-800 bg-slate-900/60 px-4 py-3 text-sm"
                                        >
                                            <div className="flex items-center justify-between text-xs text-slate-400">
                                                <span>{entry.source === "camera" ? "Cámara" : "Imagen"}</span>
                                                <span>{new Date(entry.createdAt).toLocaleString()}</span>
                                            </div>
                                            <div className="mt-2 break-all text-slate-100">{entry.content}</div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </section>

                    <section className="grid gap-4 rounded-xl border border-slate-800 bg-slate-900/50 p-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-semibold">Autenticación</h2>
                            <span className="text-xs text-slate-400">Azure Entra B2C</span>
                        </div>
                        <div className="grid gap-2 text-sm text-slate-300">
                            <p>Implementaremos Authorization Code + PKCE, tokens en memoria y validación en Azure Functions.</p>
                            <div className="flex flex-wrap gap-2">
                                <button className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-semibold hover:border-slate-500">
                                    Iniciar sesión (stub)
                                </button>
                                <button className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-semibold hover:border-slate-500">
                                    Crear cuenta (stub)
                                </button>
                            </div>
                        </div>
                    </section>

                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: 0.1 }}
                        className="rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-3 text-xs text-slate-400"
                    >
                        <p>
                            Próximos pasos: IndexedDB para guest, Azure Entra B2C para login y Azure Functions para persistir historial y
                            sincronizar.
                        </p>
                    </motion.div>
                </main>
            </div>
        </div>
    );
}

export default App;
