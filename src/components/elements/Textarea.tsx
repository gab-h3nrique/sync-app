import React from 'react'

export interface TextareaProps extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange'> {

    value?: any
    onChange?: (value: string) => void
    onEnter?: (value: any) => void
    className?: string
    textareaClassName?: string

}

export default function Textarea({ value, onChange, onEnter, placeholder, disabled = false, rows = 4, className = '', textareaClassName = '', ...rest }: TextareaProps) {

    function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {

        if (disabled) return

        if (onChange) onChange(e.target.value)

    }

    function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {

        if (rest.onKeyDown) rest.onKeyDown(e)

        if (!onEnter) return

        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') onEnter(value)

    }

    return (

        <article className={`${ARTICLE_CLASS} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}>

            <textarea
                {...rest}
                rows={rows}
                disabled={disabled}
                value={value ?? ''}
                placeholder={placeholder || '. . .'}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                className={`${TEXTAREA_CLASS} ${disabled ? 'cursor-not-allowed' : ''} ${textareaClassName}`}
            />

        </article>

    )

}

const ARTICLE_CLASS = 'flex w-full background-2 border-1 py-1.5 px-2.5 gap-1 rounded-[.6rem] relative'
const TEXTAREA_CLASS = 'flex-1 w-full outline-none background-0 border-0 text text-1 resize-y min-h-[5rem]'
