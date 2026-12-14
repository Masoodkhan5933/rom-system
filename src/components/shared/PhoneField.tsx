'use client';

import { Input } from '@/components/ui/input';
import { formatPkMobileInput, formatPkPhoneInput, PK_MOBILE_PREFIX } from '@/lib/phone';
import { cn } from '@/lib/utils';

export function PhoneField({
  id,
  value,
  onChange,
  disabled,
  className,
  required,
  mobile,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
  required?: boolean;
  /** Lock the field to a Pakistani mobile: +92 3XX XXXXXXX. Typing 03… is rewritten. */
  mobile?: boolean;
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
        value={mobile && !value ? PK_MOBILE_PREFIX : value}
        onKeyDown={
          mobile
            ? (e) => {
                const el = e.currentTarget;
                const start = el.selectionStart ?? 0;
                const end = el.selectionEnd ?? 0;
                const prefix = PK_MOBILE_PREFIX.length;
                if ((e.key === 'Backspace' && end <= prefix) || (e.key === 'Delete' && start < prefix)) {
                  e.preventDefault();
                }
              }
            : undefined
        }
        onChange={(e) =>
          onChange(mobile ? formatPkMobileInput(e.target.value) : formatPkPhoneInput(e.target.value))
        }
        className={cn(className)}
      />
      <p className="mt-1 text-xs text-muted-foreground">
        {mobile ? 'Mobile format: +92 3XX XXXXXXX (03… is accepted)' : 'Pakistani format: +92 3XX XXXXXXX'}
      </p>
    </div>
  );
}
