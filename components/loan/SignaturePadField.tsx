"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import SignaturePad, { type PointGroup } from "signature_pad";
import { CheckCircle2, Eraser, PenTool, Undo2 } from "lucide-react";

interface SignaturePadFieldProps {
  id?: string;
  label?: string;
  helperText?: string;
  guideText?: string;
  required?: boolean;
  compact?: boolean;
  value: string;
  onChange: (dataUrl: string, strokes?: PointGroup[]) => void;
  initialStrokes?: PointGroup[];
  error?: string;
}

/**
 * Touchpad- and stylus-ready signature area powered by `signature_pad`.
 * - HiDPI canvas scaling for crisp pen strokes on tablets & touch laptops.
 * - `touch-action: none` prevents page scrolling while signing.
 * - Preserves strokes across viewport resize / orientation changes.
 */
export function SignaturePadField({
  id = "field-signatureDataUrl",
  label = "Client Signature",
  helperText = "Use the stylus pen or finger to sign inside the box below.",
  guideText = "Sign above this line",
  required = true,
  compact = false,
  value,
  onChange,
  initialStrokes,
  error,
}: SignaturePadFieldProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const padRef = useRef<SignaturePad | null>(null);
  const strokesRef = useRef<PointGroup[]>(initialStrokes ?? []);
  const onChangeRef = useRef(onChange);

  const [isSigned, setIsSigned] = useState(Boolean(value));

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const resizeCanvasPreservingStrokes = useCallback(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    const pad = padRef.current;
    if (!canvas || !wrapper || !pad) return;

    const existingStrokes =
      strokesRef.current.length > 0 ? strokesRef.current : pad.toData();

    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    const rect = wrapper.getBoundingClientRect();
    const width = Math.max(Math.floor(rect.width), 220);
    const height = compact
      ? 150
      : window.innerWidth >= 640
      ? 220
      : 190;

    canvas.width = width * ratio;
    canvas.height = height * ratio;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const context = canvas.getContext("2d");
    if (context) {
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    pad.clear();
    if (existingStrokes.length > 0) {
      pad.fromData(existingStrokes);
    }
  }, [compact]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const pad = new SignaturePad(canvas, {
      minWidth: 1.3,
      maxWidth: 3.1,
      penColor: "#102A43",
      backgroundColor: "rgba(255, 255, 255, 0)",
      throttle: 8,
    });

    padRef.current = pad;

    const handleEndStroke = () => {
      if (pad.isEmpty()) {
        strokesRef.current = [];
        setIsSigned(false);
        onChangeRef.current("", []);
        return;
      }

      const data = pad.toData();
      strokesRef.current = data;
      setIsSigned(true);
      onChangeRef.current(pad.toDataURL("image/png"), data);
    };

    pad.addEventListener("endStroke", handleEndStroke);

    resizeCanvasPreservingStrokes();

    if (
      strokesRef.current.length === 0 &&
      value &&
      value.startsWith("data:image/")
    ) {
      pad.fromDataURL(value).catch(() => {
        // Ignore decode failure gracefully
      });
    }

    const observer = new ResizeObserver(() => {
      resizeCanvasPreservingStrokes();
    });

    if (wrapperRef.current) {
      observer.observe(wrapperRef.current);
    }

    return () => {
      observer.disconnect();
      pad.removeEventListener("endStroke", handleEndStroke);
      pad.off();
      padRef.current = null;
    };
    // Run once per mount; live updates flow outward via onChangeRef.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resizeCanvasPreservingStrokes]);

  const handleUndo = () => {
    const pad = padRef.current;
    if (!pad) return;

    const data = pad.toData();
    if (data.length === 0) return;

    data.pop();
    strokesRef.current = data;
    pad.fromData(data);

    if (data.length === 0) {
      setIsSigned(false);
      onChange("", []);
    } else {
      setIsSigned(true);
      onChange(pad.toDataURL("image/png"), data);
    }
  };

  const handleClear = () => {
    const pad = padRef.current;
    if (!pad) return;

    pad.clear();
    strokesRef.current = [];
    setIsSigned(false);
    onChange("", []);
  };

  return (
    <div id={id}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <PenTool className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          <span className="text-sm font-semibold text-navy-900">
            {label} {required && <span className="text-red-600">*</span>}
          </span>
          {isSigned && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              Signed
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={!isSigned}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-strong bg-white px-2.5 text-xs font-medium text-navy-900 transition-colors hover:bg-navy-50 disabled:cursor-not-allowed disabled:opacity-45 sm:h-10 sm:px-3"
          >
            <Undo2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
            <span>Undo</span>
          </button>
          <button
            type="button"
            onClick={handleClear}
            disabled={!isSigned}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-strong bg-white px-2.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-45 sm:h-10 sm:px-3"
          >
            <Eraser className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {helperText && (
        <p className="mt-1.5 text-xs text-text-secondary">{helperText}</p>
      )}

      <div
        ref={wrapperRef}
        className={`relative mt-2.5 overflow-hidden rounded-xl border-2 border-dashed bg-white shadow-inner transition-colors ${
          error
            ? "border-red-500/80 bg-red-50/15"
            : isSigned
            ? "border-emerald-600/60"
            : "border-border-strong hover:border-navy-700/60"
        }`}
      >
        <canvas
          ref={canvasRef}
          aria-label={`${label} drawing pad`}
          style={{ touchAction: "none" }}
          className="block w-full cursor-crosshair select-none"
        />

        <div
          className="pointer-events-none absolute inset-x-5 bottom-7 border-b border-dotted border-border-strong sm:inset-x-8"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute bottom-2 left-5 text-[11px] font-medium text-text-muted sm:left-8"
          aria-hidden="true"
        >
          X &nbsp; {guideText}
        </span>
      </div>

      {error && (
        <p role="alert" className="mt-2 text-xs font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
