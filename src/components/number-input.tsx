import { fromFa, toFa } from "@/lib/academic";
export function NumberInput({
  value,
  onChange,
  id,
  label,
  min = 0,
  max = 10000,
}: {
  value: number;
  onChange: (n: number) => void;
  id: string;
  label: string;
  min?: number;
  max?: number;
}) {
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        inputMode="decimal"
        value={toFa(value)}
        onChange={(e) => {
          const n = Number(fromFa(e.target.value));
          if (Number.isFinite(n)) onChange(Math.max(min, Math.min(max, n)));
        }}
      />
    </div>
  );
}
