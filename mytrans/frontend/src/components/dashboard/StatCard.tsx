import type { ReactNode } from 'react'

type CardColor = 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'gray'

interface StatCardProps {
  title: string
  value: string | number
  subtitle?: string
  color?: CardColor
  icon?: ReactNode
}

const colorMap: Record<CardColor, { bg: string; text: string; iconBg: string }> = {
  blue:   { bg: 'bg-blue-50',   text: 'text-blue-700',   iconBg: 'bg-blue-100' },
  green:  { bg: 'bg-green-50',  text: 'text-green-700',  iconBg: 'bg-green-100' },
  yellow: { bg: 'bg-yellow-50', text: 'text-yellow-700', iconBg: 'bg-yellow-100' },
  red:    { bg: 'bg-red-50',    text: 'text-red-700',    iconBg: 'bg-red-100' },
  purple: { bg: 'bg-purple-50', text: 'text-purple-700', iconBg: 'bg-purple-100' },
  gray:   { bg: 'bg-gray-50',   text: 'text-gray-700',   iconBg: 'bg-gray-100' },
}

/**
 * StatCard — kad statistik yang boleh guna semula untuk semua dashboard.
 */
export default function StatCard({ title, value, subtitle, color = 'blue', icon }: StatCardProps) {
  const c = colorMap[color]

  return (
    <div className={`rounded-xl border border-gray-200 bg-white p-5 flex items-start gap-4`}>
      {icon && (
        <div className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${c.iconBg} ${c.text}`}>
          {icon}
        </div>
      )}
      <div className="min-w-0">
        <p className="text-sm text-gray-500 truncate">{title}</p>
        <p className={`text-2xl font-bold mt-0.5 ${c.text}`}>{value}</p>
        {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  )
}
