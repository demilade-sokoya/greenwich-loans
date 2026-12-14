"use client";

import { useId, useRef, type ClipboardEvent, type KeyboardEvent } from "react";
import { content } from "@/content";

interface OtpInputProps {
  legend: string;
  length: number;
  digits: string[];
  onChange: (digits: string[]) => void;
  onComplete: (code: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
}

/** `length` boxes that act as one input: typing advances, Backspace goes back, a pasted or autofilled code fills them all. */
export function OtpInput({ legend, length, digits, onChange, onComplete, disabled, invalid, describedBy }: OtpInputProps) {
  const labelId = useId();
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const focus = (i: number) => refs.current[Math.max(0, Math.min(length - 1, i))]?.focus();

  function fill(start: number, text: string) {
    const ds = text.replace(/\D/g, "").slice(0, length - start);
    if (!ds) return;
    const next = [...digits];
    [...ds].forEach((d, k) => (next[start + k] = d));
    onChange(next);
    focus(start + ds.length);
    if (next.length === length && next.every(Boolean)) onComplete(next.join(""));
  }

  function change(i: number, raw: string) {
    const ds = raw.replace(/\D/g, "");
    if (!ds) {
      const next = [...digits];
      next[i] = "";
      return onChange(next);
    }
    if (ds.length >= length) return fill(0, ds); // autofill dropped the whole code in one box
    // Typing over a filled box gives two characters: keep the new one.
    fill(i, ds.length > 1 ? ds.slice(-1) : ds);
  }

  function keyDown(i: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[i] && i > 0) {
      e.preventDefault();
      const next = [...digits];
      next[i - 1] = "";
      onChange(next);
      focus(i - 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focus(i - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      focus(i + 1);
    }
  }

  const paste = (i: number, e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    fill(i, e.clipboardData.getData("text"));
  };

  return (
    <div className="otp">
      <span id={labelId} className="otp__label">
        {legend}
      </span>
      <div role="group" aria-labelledby={labelId} aria-describedby={describedBy} className="otp__boxes">
        {Array.from({ length }, (_, i) => (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            className="otp__box"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            aria-label={content.auth.code.digit(i + 1, length)}
            aria-invalid={invalid || undefined}
            value={digits[i] ?? ""}
            disabled={disabled}
            onChange={(e) => change(i, e.target.value)}
            onKeyDown={(e) => keyDown(i, e)}
            onPaste={(e) => paste(i, e)}
            onFocus={(e) => e.target.select()}
          />
        ))}
      </div>
    </div>
  );
}
