import { ClipboardCheck, CodeXml, Package, type LucideIcon } from 'lucide-react'

import type { severities } from '../model/debt'
import type { Kind } from '../model/view'

/** The icon of each type of debt (DESIGN.md › Debt types). */
export const kindIcons: Record<Kind, LucideIcon> = {
  code: CodeXml,
  product: Package,
  assessment: ClipboardCheck
}

/** The color of each severity, as the table shows it. */
export const severityDot: Record<(typeof severities)[number], string> = {
  low: 'bg-criticality-low',
  medium: 'bg-criticality-medium',
  high: 'bg-criticality-high',
  critical: 'bg-criticality-critical'
}
