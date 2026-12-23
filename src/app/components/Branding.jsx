import React from 'react'

// Size presets keep spacing, typography and alignment consistent everywhere
const SIZE_STYLES = {
  sm: {
    box: 'h-9 w-9 rounded-lg',
    icon: 'text-lg',
    title: 'text-base',
    subtitle: 'text-[11px]',
    gap: 'ml-3',
  },
  md: {
    box: 'h-11 w-11 rounded-xl',
    icon: 'text-2xl',
    title: 'text-lg',
    subtitle: 'text-xs',
    gap: 'ml-3',
  },
  lg: {
    box: 'h-14 w-14 rounded-2xl',
    icon: 'text-3xl',
    title: 'text-2xl',
    subtitle: 'text-sm',
    gap: 'ml-4',
  },
}

/**
 * Reusable branding block:
 *
 *   [ Icon ] POS System
 *            Powered by sparkxsoft.com
 *
 * Props:
 *  - light:     use light color variants (for dark backgrounds)
 *  - compact:   render only the icon box (for narrow / collapsed layouts)
 *  - size:      'sm' | 'md' | 'lg' (default 'md')
 *  - className: extra classes applied to the root flex container
 */
export default function Branding({ light = false, compact = false, size = 'md', className = '' }) {
  const s = SIZE_STYLES[size] || SIZE_STYLES.md

  const boxClass = light
    ? `bg-white/10 border border-white/20 ${s.box}`
    : `bg-emerald-500 ${s.box}`
  const iconClass = light ? 'text-emerald-400' : 'text-white'
  const titleClass = light ? 'text-white' : 'text-gray-900'
  const subtitleClass = light ? 'text-gray-300' : 'text-gray-500'
  const accentClass = light ? 'text-emerald-400' : 'text-emerald-600'

  return (
    <div className={`flex items-center ${compact ? 'justify-center' : ''} ${className}`}>
      <div className={`${boxClass} flex items-center justify-center shrink-0 shadow-sm`}>
        <i className={`ri-store-2-fill ${s.icon} ${iconClass}`}></i>
      </div>
      {!compact && (
        <div className={`${s.gap} text-left`}>
          <p className={`${s.title} font-bold leading-tight ${titleClass}`}>POS System</p>
          <p className={`${s.subtitle} font-medium leading-tight mt-1 ${subtitleClass}`}>
            Powered by <span className={accentClass}>sparkxsoft.com</span>
          </p>
        </div>
      )}
    </div>
  )
}
