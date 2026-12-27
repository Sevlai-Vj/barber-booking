import type { ReactNode } from "react";

type Props = {
  group: string;
  className: string;
  checked: boolean;
  disabled?: boolean;
  onPick: () => void;
  children: ReactNode;
};

export function Choice({ group, className, checked, disabled, onPick, children }: Props) {
  return (
    <label className={className}>
      <input type="radio" name={group} className="sr-only" checked={checked} disabled={disabled} onChange={onPick} />
      {children}
    </label>
  );
}
