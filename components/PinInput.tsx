"use client";

import {
  useId,
  useRef,
  useState,
  type ClipboardEvent,
  type KeyboardEvent,
} from "react";
import { Eye, EyeOff, RotateCcw } from "lucide-react";

const PIN_LENGTH = 5;

interface PinInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: string;
  onComplete?: (pin: string) => void;
  onBlurIncomplete?: () => void;
}

export function PinInput({
  value,
  onChange,
  disabled = false,
  error,
  onComplete,
  onBlurIncomplete,
}: PinInputProps) {
  const groupLabelId = useId();
  const helperTextId = useId();
  const errorId = useId();
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [showPin, setShowPin] = useState(false);

  const digits = Array.from({ length: PIN_LENGTH }, (_, i) => value[i] ?? "");

  const focusBox = (index: number) => {
    const clamped = Math.max(0, Math.min(PIN_LENGTH - 1, index));
    inputRefs.current[clamped]?.focus();
  };

  const commitDigits = (nextDigits: string[], nextFocusIndex?: number) => {
    const nextValue = nextDigits.join("").slice(0, PIN_LENGTH);
    onChange(nextValue);

    if (typeof nextFocusIndex === "number") {
      focusBox(nextFocusIndex);
    }

    if (nextValue.length === PIN_LENGTH && onComplete) {
      onComplete(nextValue);
    }
  };

  const handleDigitChange = (index: number, rawValue: string) => {
    const cleaned = rawValue.replace(/\D/g, "");

    if (!cleaned) {
      // Handle deletion via mobile virtual keyboard.
      const next = [...digits];
      next[index] = "";
      commitDigits(next);
      return;
    }

    // Handle multi-digit autofill or fast typing.
    if (cleaned.length > 1) {
      const next = [...digits];
      let cursor = index;
      for (const ch of cleaned) {
        if (cursor >= PIN_LENGTH) break;
        next[cursor] = ch;
        cursor += 1;
      }
      commitDigits(next, Math.min(cursor, PIN_LENGTH - 1));
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    const targetIndex = index < PIN_LENGTH - 1 ? index + 1 : index;
    commitDigits(next, targetIndex);
  };

  const handleKeyDown = (
    index: number,
    event: KeyboardEvent<HTMLInputElement>
  ) => {
    if (event.key === "Backspace") {
      event.preventDefault();
      const next = [...digits];
      if (next[index]) {
        next[index] = "";
        commitDigits(next, index);
      } else if (index > 0) {
        next[index - 1] = "";
        commitDigits(next, index - 1);
      }
      return;
    }

    if (event.key === "Delete") {
      event.preventDefault();
      const next = [...digits];
      next[index] = "";
      commitDigits(next, index);
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusBox(index - 1);
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      focusBox(index + 1);
      return;
    }

    if (event.key === "Home") {
      event.preventDefault();
      focusBox(0);
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      focusBox(PIN_LENGTH - 1);
      return;
    }

    // Block non-numeric printable characters immediately.
    if (
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      !/^\d$/.test(event.key)
    ) {
      event.preventDefault();
    }
  };

  const handlePaste = (
    index: number,
    event: ClipboardEvent<HTMLInputElement>
  ) => {
    event.preventDefault();
    const pastedDigits = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, PIN_LENGTH);

    if (!pastedDigits) return;

    const next = [...digits];
    // If pasting a full 5-digit PIN, fill cleanly from index 0.
    const startIndex = pastedDigits.length === PIN_LENGTH ? 0 : index;
    let cursor = startIndex;
    for (const ch of pastedDigits) {
      if (cursor >= PIN_LENGTH) break;
      next[cursor] = ch;
      cursor += 1;
    }
    commitDigits(next, Math.min(cursor, PIN_LENGTH - 1));
  };

  const handleClear = () => {
    onChange("");
    focusBox(0);
  };

  const handleGroupBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    if (
      containerRef.current &&
      !containerRef.current.contains(event.relatedTarget as Node | null)
    ) {
      if (value.length > 0 && value.length < PIN_LENGTH && onBlurIncomplete) {
        onBlurIncomplete();
      }
    }
  };

  const describedBy = [helperTextId, error ? errorId : null]
    .filter(Boolean)
    .join(" ");

  return (
    <div ref={containerRef} onBlur={handleGroupBlur}>
      <div className="flex items-center justify-between gap-2">
        <span
          id={groupLabelId}
          className="text-sm font-medium text-navy-900"
        >
          Five-Digit Employee PIN
        </span>

        <div className="flex items-center gap-1">
          {value.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              disabled={disabled}
              aria-label="Clear PIN"
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-text-secondary transition-colors hover:bg-navy-50 hover:text-navy-900 disabled:pointer-events-none disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowPin((prev) => !prev)}
            disabled={disabled}
            aria-pressed={showPin}
            aria-label={showPin ? "Hide PIN digits" : "Show PIN digits"}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-text-secondary transition-colors hover:bg-navy-50 hover:text-navy-900 disabled:pointer-events-none disabled:opacity-50"
          >
            {showPin ? (
              <>
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hide</span>
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Show</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div
        role="group"
        aria-labelledby={groupLabelId}
        aria-describedby={describedBy}
        className="mt-2.5 flex items-center justify-between gap-2 sm:gap-3"
      >
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(el) => {
              inputRefs.current[index] = el;
            }}
            type={showPin ? "text" : "password"}
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="one-time-code"
            enterKeyHint={index === PIN_LENGTH - 1 ? "go" : "next"}
            maxLength={1}
            value={digit}
            disabled={disabled}
            aria-label={`PIN digit ${index + 1} of ${PIN_LENGTH}`}
            aria-invalid={Boolean(error)}
            onChange={(event) => handleDigitChange(index, event.target.value)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onPaste={(event) => handlePaste(index, event)}
            onFocus={(event) => event.currentTarget.select()}
            className={`h-12 w-11 flex-1 rounded-lg border bg-white text-center font-semibold text-navy-900 shadow-2xs transition-colors sm:h-14 sm:w-14 ${
              showPin ? "text-lg tabular-nums" : "text-xl tracking-widest"
            } ${
              error
                ? "border-red-500/80 bg-red-50/30 focus:border-red-600"
                : digit
                ? "border-navy-700/70 bg-navy-50/30 focus:border-emerald-600"
                : "border-border-strong focus:border-emerald-600"
            } disabled:cursor-not-allowed disabled:bg-surface-page disabled:text-text-muted`}
          />
        ))}
      </div>

      <p id={helperTextId} className="mt-2 text-xs text-text-muted">
        Enter numeric digits only ({value.length}/{PIN_LENGTH} entered). You can
        also paste your five-digit PIN.
      </p>

      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-2 text-xs font-medium text-red-700"
        >
          {error}
        </p>
      )}
    </div>
  );
}
