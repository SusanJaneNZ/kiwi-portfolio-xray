import React, { useState } from 'react';
import { formatEditableNumber, sanitizeNumericInput } from '../../utils/format';

interface FormattedNumberInputProps {
  value: number;
  onChange: (cleanedValue: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  maximumFractionDigits?: number;
  placeholder?: string;
  className?: string;
  title?: string;
  'aria-label'?: string;
}

/**
 * Numeric input that displays thousands-separated values (e.g. 50,000) when
 * blurred for readability, and switches to a clean raw number when focused so
 * typing and pasting never suffer cursor jumps.
 */
export const FormattedNumberInput: React.FC<FormattedNumberInputProps> = ({
  value,
  onChange,
  onFocus,
  onBlur,
  maximumFractionDigits = 2,
  placeholder,
  className,
  title,
  'aria-label': ariaLabel,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [draft, setDraft] = useState('');

  const displayValue = isFocused
    ? draft
    : formatEditableNumber(value, maximumFractionDigits);

  return (
    <input
      type="text"
      inputMode="decimal"
      value={displayValue}
      placeholder={placeholder}
      title={title}
      aria-label={ariaLabel}
      className={className}
      onFocus={() => {
        setIsFocused(true);
        setDraft(Number.isFinite(value) && value > 0 ? String(value) : '');
        onFocus?.();
      }}
      onChange={(e) => {
        const cleaned = sanitizeNumericInput(e.target.value);
        // Allow empty string or non-negative decimal characters while typing
        if (cleaned !== '' && !/^\d*\.?\d*$/.test(cleaned)) {
          return;
        }
        setDraft(cleaned);
        onChange(cleaned);
      }}
      onBlur={() => {
        setIsFocused(false);
        onBlur?.();
      }}
    />
  );
};
