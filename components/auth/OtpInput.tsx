"use client";

import React, { useRef, useEffect, KeyboardEvent, ClipboardEvent } from "react";

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  disabled?: boolean;
  onComplete?: (code: string) => void;
  hasError?: boolean;
}

export function OtpInput({
  value,
  onChange,
  length = 6,
  disabled = false,
  onComplete,
  hasError = false,
}: OtpInputProps) {
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  // Split string into array
  const digits = value.padEnd(length, "").slice(0, length).split("");

  useEffect(() => {
    // Focus first empty or first input on initial mount
    const firstEmptyIndex = value.length < length ? value.length : 0;
    if (!disabled && inputsRef.current[firstEmptyIndex]) {
      inputsRef.current[firstEmptyIndex]?.focus();
    }
  }, []);

  const handleChange = (index: number, char: string) => {
    if (disabled) return;
    const cleanChar = char.replace(/[^0-9]/g, "");
    if (!cleanChar && char !== "") return;

    const newDigits = [...digits];
    newDigits[index] = cleanChar.slice(-1); // Take last char if multiple
    const newValue = newDigits.join("").trim();
    onChange(newValue);

    if (cleanChar && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }

    if (newValue.length === length && onComplete) {
      onComplete(newValue);
    }
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;

    if (e.key === "Backspace") {
      if (!digits[index] || digits[index] === " ") {
        if (index > 0) {
          inputsRef.current[index - 1]?.focus();
        }
      } else {
        const newDigits = [...digits];
        newDigits[index] = "";
        onChange(newDigits.join("").trim());
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      inputsRef.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < length - 1) {
      e.preventDefault();
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (disabled) return;

    const pastedData = e.clipboardData.getData("text").replace(/[^0-9]/g, "").slice(0, length);
    if (pastedData) {
      onChange(pastedData);
      const targetIndex = Math.min(pastedData.length, length - 1);
      inputsRef.current[targetIndex]?.focus();

      if (pastedData.length === length && onComplete) {
        onComplete(pastedData);
      }
    }
  };

  return (
    <div className="flex items-center justify-center gap-2.5 sm:gap-3.5 my-2">
      {Array.from({ length }).map((_, index) => {
        const digit = value[index] || "";
        const isFilled = digit !== "";

        return (
          <input
            key={index}
            ref={(el) => {
              inputsRef.current[index] = el;
            }}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={handlePaste}
            onFocus={(e) => e.target.select()}
            disabled={disabled}
            aria-label={`Verification code digit ${index + 1}`}
            className={`w-12 h-14 sm:w-14 sm:h-16 text-center text-2xl sm:text-3xl font-extrabold font-mono rounded-2xl border transition-all ${
              hasError
                ? "border-red-500 bg-red-950/30 text-red-200 focus:border-red-400 focus:ring-2 focus:ring-red-500/40"
                : isFilled
                ? "border-indigo-500 bg-indigo-950/40 text-white ring-2 ring-indigo-500/40 shadow-lg shadow-indigo-600/20"
                : "border-slate-700/80 bg-slate-950/90 text-slate-100 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/40"
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          />
        );
      })}
    </div>
  );
}
