import React from 'react'
import Text from './Text'

export interface RadioProps {

    value?: any
    optionValue?: any
    checked?: boolean
    name?: string
    label?: string
    disabled?: boolean
    onChange?: (value: any) => void
    className?: string
    children?: React.ReactNode

}

export interface RadioGroupOption {

    label: string
    value: any
    disabled?: boolean

}

export interface RadioGroupProps {

    value?: any
    options: RadioGroupOption[]
    name?: string
    direction?: 'row' | 'col'
    disabled?: boolean
    onChange?: (value: any) => void
    className?: string

}

function Radio({ value, optionValue, checked, name, label, disabled = false, onChange, className = '', children }: RadioProps) {

    const isSelected = typeof checked === 'boolean'
        ? checked
        : optionValue !== undefined
            ? value === optionValue
            : Boolean(value)

    function handleSelect() {

        if (disabled) return

        if (!onChange) return

        if (optionValue !== undefined) return onChange(optionValue)

        onChange(!isSelected)

    }

    return (

        <label className={`${LABEL_CLASS} ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer button-effect'} ${className}`}>

            <input type="radio" name={name} checked={isSelected} disabled={disabled} onChange={handleSelect} className="hidden"/>

            <span className={`${CIRCLE_CLASS} ${isSelected ? 'border-color-1' : 'border-2'}`}>

                {isSelected && <span className={DOT_CLASS}/>}

            </span>

            {(label || children) && (

                <Text className="select-none">{children || label}</Text>

            )}

        </label>

    )

}

export function RadioGroup({ value, options, name, direction = 'col', disabled = false, onChange, className = '' }: RadioGroupProps) {

    const layoutClass = direction === 'row' ? 'flex-row flex-wrap gap-3' : 'flex-col gap-2'

    return (

        <div className={`flex ${layoutClass} ${className}`}>

            {options.map((option, index) => (

                <Radio
                    key={`${String(option.value)}-${index}`}
                    name={name}
                    value={value}
                    optionValue={option.value}
                    label={option.label}
                    disabled={disabled || option.disabled}
                    onChange={onChange}
                />

            ))}

        </div>

    )

}

const RadioCompound = Object.assign(Radio, {

    Group: RadioGroup

})

export default RadioCompound

const LABEL_CLASS = 'flex w-fit items-center gap-2 select-none'
const CIRCLE_CLASS = 'flex h-5 w-5 shrink-0 items-center justify-center rounded-full background-2 transition-colors'
const DOT_CLASS = 'h-2.5 w-2.5 rounded-full background-color-1'
