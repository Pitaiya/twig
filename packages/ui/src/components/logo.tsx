import { cn } from '../lib/cn'

const mark = new URL('../assets/pitaya.svg', import.meta.url).href

/** The pitaya mark and the product name. */
export function Logo({ name, className }: { name: string; className?: string }) {
  return (
    <span className={cn('flex items-center gap-2 px-1 text-title font-black', className)}>
      <img src={mark} alt="" className="size-7" />
      {name}
    </span>
  )
}
