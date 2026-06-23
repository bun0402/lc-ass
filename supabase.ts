interface Props { value: number; onChange?: (v: number) => void; readonly?: boolean; size?: number }
export default function StarRating({ value, onChange, readonly=false, size=20 }: Props) {
  return (
    <div className="flex gap-1">
      {[1,2,3,4,5].map(s => (
        <button key={s} type="button" onClick={() => !readonly && onChange?.(s)}
          disabled={readonly} className={`transition-colors ${readonly?'cursor-default':'cursor-pointer'}`}
          style={{ fontSize: size }}>
          <span className={s <= value ? 'text-accent' : 'text-cream-dark'}>★</span>
        </button>
      ))}
    </div>
  )
}
