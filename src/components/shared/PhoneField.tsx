'use client';

import { Input } from '@/components/ui/input';
import { formatPkPhoneInput } from '@/lib/phone';
import { cn } from '@/lib/utils';

export function PhoneField({
  id,
  value,
  onChange,
  disabled,
  className,
  required,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
  required?: boolean;
}) {
  return (
    <div>
      <Input
        id={id}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        required={required}
        disabled={disabled}
        placeholder="+92 300 1234567"
        value={value}
        onChange={(e) => onChange(formatPkPhoneInput(e.target.value))}
        className={cn(className)}
      />
      <p className="mt-1 text-xs text-muted-foreground">
        Pakistani format: +92 3XX XXXXXXX
      </p>
    </div>
  );
}
