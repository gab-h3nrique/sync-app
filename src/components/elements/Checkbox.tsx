import React from 'react'
import Svg from './Svg'
import Text from './Text'

export interface CheckboxProps {

    value?: boolean
    checked?: boolean
    onChange?: (checked: boolean) => void
    label?: string
    disabled?: boolean
    className?: string
    children?: React.ReactNode

}

export default function Checkbox({ value, checked, onChange, label, disabled = false, className = '', children }: CheckboxProps) {

    const isChecked = typeof checked === 'boolean' ? checked : Boolean(value)

    function handleToggle() {

        if (disabled) return

        if (onChange) onChange(!isChecked)

    }

    return (

        <label className={`${LABEL_CLASS} ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer button-effect'} ${className}`}>

            <input type="checkbox" checked={isChecked} disabled={disabled} onChange={handleToggle} className="hidden"/>

            <Svg name={isChecked ? 'square-check' : 'square'} className={`h-5 w-5 shrink-0 ${isChecked ? 'fill-color-1' : 'fill-2'}`}/>

            {(label || children) && (

                <Text className="select-none">{children || label}</Text>

            )}

        </label>

    )

}

const LABEL_CLASS = 'flex w-fit items-center gap-2 select-none'
