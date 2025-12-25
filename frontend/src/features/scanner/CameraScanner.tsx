import { useEffect, useRef, useState } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";

export type CameraScannerProps = {
    onResult: (text: string) => void;
};

export function CameraScanner({ onResult }: CameraScannerProps) {
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const readerRef = useRef<BrowserMultiFormatReader | null>(null);
    const controlsRef = useRef<ReturnType<BrowserMultiFormatReader["decodeFromVideoDevice"]> | null>(null);
    const [active, setActive] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [deviceLabel, setDeviceLabel] = useState<string>("");

    useEffect(() => {
        readerRef.current = new BrowserMultiFormatReader();
        return () => {
            controlsRef.current?.then((c) => c?.stop());
        };
    }, []);

    useEffect(() => {
        if (!active) return;
        let cancelled = false;

        async function start() {
            if (!readerRef.current || !videoRef.current) return;
            setError(null);
            const codeReader = readerRef.current;
            try {
                const devices = await BrowserMultiFormatReader.listVideoInputDevices();
                const preferred = devices.find((d) => /back|trase/gi.test(d.label)) ?? devices[0];
                if (!preferred) {
                    setError("No se encontró cámara disponible.");
                    setActive(false);
                    return;
                }
                setDeviceLabel(preferred.label || "Cámara");
                controlsRef.current = codeReader.decodeFromVideoDevice(
                    preferred.deviceId,
                    videoRef.current,
                    (result, err) => {
                        if (cancelled) return;
                        if (result) {
                            onResult(result.getText());
                        }
                        if (err && err.name !== "NotFoundException") {
                            setError(err.message);
                        }
                    }
                );
                await controlsRef.current;
            } catch (err) {
                setError(err instanceof Error ? err.message : "Error iniciando cámara");
                setActive(false);
            }
        }

        start();

        return () => {
            cancelled = true;
            controlsRef.current?.then((c) => c?.stop());
        };
    }, [active, onResult]);

    return (
        <div className="grid gap-3">
            <div className="flex gap-2 text-sm text-slate-300">
                <button
                    onClick={() => setActive((v) => !v)}
                    className="rounded-lg bg-indigo-500 px-4 py-2 font-semibold text-white shadow-sm hover:bg-indigo-400"
                >
                    {active ? "Detener cámara" : "Iniciar cámara"}
                </button>
                {deviceLabel && <span className="text-xs text-slate-400 self-center">{deviceLabel}</span>}
            </div>
            <div className="aspect-video overflow-hidden rounded-lg border border-slate-800 bg-slate-900/60">
                <video ref={videoRef} className="h-full w-full object-cover" muted playsInline />
            </div>
            {error && <div className="text-sm text-amber-400">{error}</div>}
            {!active && <div className="text-xs text-slate-500">La cámara solo se activará tras tu clic.</div>}
        </div>
    );
}
