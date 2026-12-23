"use client";

import { Input } from "@/components/ui/input";
import { phoneCountries } from "@/lib/phone-validation";

type PhoneNumberInputProps = {
  id: string;
  value: string;
  callingCode: string;
  onChange: (value: string) => void;
  onCallingCodeChange: (callingCode: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
  placeholder?: string;
};

export function PhoneNumberInput({ id, value, callingCode, onChange, onCallingCodeChange, disabled, invalid, describedBy, placeholder = "Phone number" }: PhoneNumberInputProps) {
  return (
    <div className="grid grid-cols-[minmax(8.5rem,0.42fr)_minmax(0,1fr)] gap-2">
      <select
        aria-label="Country calling code"
        className="h-10 min-w-0 rounded-lg border border-input bg-background px-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={disabled}
        id={`${id}-country`}
        onChange={(event) => onCallingCodeChange(event.target.value)}
        value={callingCode}
      >
        {phoneCountries.map((country) => (
          <option key={country.callingCode} value={country.callingCode}>{country.country} (+{country.callingCode})</option>
        ))}
      </select>
      <Input
        aria-describedby={describedBy}
        aria-invalid={invalid}
        autoComplete="tel-national"
        disabled={disabled}
        id={id}
        inputMode="tel"
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        type="tel"
        value={value}
      />
    </div>
  );
}
