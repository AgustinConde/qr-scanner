import { useRef, useState } from "react";
import type { ChangeEvent, ClipboardEvent, DragEvent } from "react";
import { BrowserMultiFormatReader } from "@zxing/browser";

export type ImageScannerProps = {
    onResult: (text: string) => void;
};

export function ImageScanner({ onResult }: ImageScannerProps) {
    const inputRef = useRef<HTMLInputElement | null>(null);
    const [error, setError] = useState<string | null>(null);
    const readerRef = useRef(new BrowserMultiFormatReader());

    const handleFiles = async (file?: File) => {
        if (!file) return;
        setError(null);
        try {
            const url = URL.createObjectURL(file);
            const result = await readerRef.current.decodeFromImageUrl(url);
            URL.revokeObjectURL(url);
            if (result) {
                onResult(result.getText());
            }
        } catch (err) {
            setError("No se detectó un QR en la imagen.");
        }
    };

    const onChange = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        void handleFiles(file);
    };

    const onDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        const file = e.dataTransfer.files?.[0];
        void handleFiles(file);
    };

    const onPaste = (e: ClipboardEvent<HTMLDivElement>) => {
        const file = e.clipboardData.files?.[0];
        void handleFiles(file);
    };

    return (
        <div className="grid gap-3">
            <div className="flex gap-2 text-sm text-slate-300">
                <button
                    onClick={() => inputRef.current?.click()}
                    className="rounded-lg border border-slate-700 px-4 py-2 font-semibold hover:border-slate-500"
                >
                    Subir imagen
                </button>
                <span className="text-xs text-slate-500 self-center">También puedes arrastrar o pegar.</span>
                <input
                    ref={inputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={onChange}
                />
            </div>
            <div
                onDrop={onDrop}
                onDragOver={(e) => e.preventDefault()}
                onPaste={onPaste}
                className="rounded-lg border border-dashed border-slate-700 bg-slate-900/50 px-4 py-8 text-center text-slate-400"
            >
                Arrastra, pega o sube una imagen con un QR.
            </div>
            {error && <div className="text-sm text-amber-400">{error}</div>}
        </div>
    );
}
