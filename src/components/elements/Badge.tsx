import React from 'react'
import Svg from './Svg'
import Legend from './Legend'

export type BadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'error' | 'info'

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {

    variant?: BadgeVariant
    dot?: boolean
    icon?: string
    children: React.ReactNode
    className?: string

}

const BADGE_VARIANTS: Record<BadgeVariant, { container: string, text: string, dot: string, fill: string }> = {

    default: {
        container: 'background-2 border-1',
        text: 'text-2',
        dot: 'background-3',
        fill: 'fill-2'
    },

    primary: {
        container: 'bg-[var(--color-1)]/15 border-color-1',
        text: 'text-color-1!',
        dot: 'background-color-1',
        fill: 'fill-color-1'
    },

    success: {
        container: 'bg-[var(--indicator-1)]/15 border-1 border-indicator-1',
        text: 'text-indicator-1!',
        dot: 'background-indicator-1',
        fill: 'fill-indicator-1'
    },

    warning: {
        container: 'bg-[var(--indicator-2)]/15 border-1 border-indicator-2',
        text: 'text-indicator-2!',
        dot: 'background-indicator-2',
        fill: 'fill-indicator-2'
    },

    error: {
        container: 'bg-[var(--indicator-3)]/15 border-1 border-indicator-3',
        text: 'text-indicator-3!',
        dot: 'background-indicator-3',
        fill: 'fill-indicator-3'
    },

    info: {
        container: 'bg-[var(--indicator-4)]/15 border-1 border-indicator-4',
        text: 'text-indicator-4!',
        dot: 'background-indicator-4',
        fill: 'fill-indicator-4'
    }

}

export default function Badge({ variant = 'default', dot = false, icon, children, className = '', ...rest }: BadgeProps) {

    const styles = BADGE_VARIANTS[variant] || BADGE_VARIANTS.default

    return (

        <span {...rest} className={`${BADGE_CLASS} ${styles.container} ${className}`}>

            {dot && <span className={`h-2 w-2 rounded-full shrink-0 ${styles.dot}`}/>}

            {icon && <Svg name={icon} className={`h-3.5 w-3.5 shrink-0 ${styles.fill}`}/>}

            <Legend className={`text-xs! font-semibold leading-none truncate ${styles.text}`}>{children}</Legend>

        </span>

    )

}

const BADGE_CLASS = 'inline-flex w-fit items-center gap-1.5 px-2.5 py-1 rounded-full'
