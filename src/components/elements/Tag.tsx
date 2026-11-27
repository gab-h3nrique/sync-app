import React from 'react'
import Svg from './Svg'
import Text from './Text'

export interface TagProps {

    children: React.ReactNode
    icon?: string
    active?: boolean
    disabled?: boolean
    onClick?: () => void
    onRemove?: () => void
    className?: string

}

export default function Tag({ children, icon, active = false, disabled = false, onClick, onRemove, className = '' }: TagProps) {

    function handleClick() {

        if (disabled || !onClick) return

        onClick()

    }

    function handleRemove(e: React.MouseEvent) {

        e.stopPropagation()

        if (disabled || !onRemove) return

        onRemove()

    }

    const interactiveClass = onClick && !disabled ? 'cursor-pointer button-effect' : ''

    const stateClass = active ? 'border-color-1 bg-[var(--color-1)]/15' : 'background-2 border-1'

    return (

        <span onClick={handleClick} className={`${TAG_CLASS} ${stateClass} ${interactiveClass} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}>

            {icon && <Svg name={icon} className={`h-4 w-4 shrink-0 ${active ? 'fill-color-1' : 'fill-2'}`}/>}

            <Text className={`leading-none ${active ? 'text-color-1!' : 'text-1'}`}>{children}</Text>

            {onRemove && (

                <button type="button" onClick={handleRemove} disabled={disabled} className="ml-0.5 flex items-center justify-center cursor-pointer disabled:cursor-not-allowed" aria-label="Remover tag">

                    <Svg name="xmark" className={`h-3.5 w-3.5 ${active ? 'fill-color-1' : 'fill-2'}`}/>

                </button>

            )}

        </span>

    )

}

const TAG_CLASS = 'inline-flex w-fit items-center gap-1.5 px-2.5 py-1 rounded-[.6rem] transition-colors'
