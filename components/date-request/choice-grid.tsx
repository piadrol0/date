import { useId, type ReactNode } from "react"

interface ChoiceGridProps {
  label: string
  options: { value: string; label: ReactNode }[]
  value: string
  onChange: (value: string) => void
}

/** Four tiles to a row, one of them picked. Real radio buttons, so arrow keys work. */
export function ChoiceGrid({ label, options, value, onChange }: ChoiceGridProps) {
  const name = useId()

  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-4 gap-2 sm:gap-3">
      {options.map((option) => (
        <label
          key={option.value}
          className="relative flex min-h-16 cursor-pointer flex-col items-center justify-center rounded-xl border border-border bg-white transition-[background-color,border-color,color,box-shadow,scale] duration-200 select-none hover:border-primary/50 active:scale-[0.97] has-checked:border-primary has-checked:bg-primary has-checked:text-white has-checked:shadow-[0_10px_20px_-8px_rgb(200_30_110/0.6)] has-focus-visible:ring-3 has-focus-visible:ring-ring/40"
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
            className="sr-only"
          />
          {option.label}
        </label>
      ))}
    </div>
  )
}
