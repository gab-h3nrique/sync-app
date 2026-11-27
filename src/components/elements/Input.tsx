import React, { useState } from "react";
import Svg from "./Svg";
import Format from "../../utils/format";
import CalendarModal from "../modals/CalendarModal";

interface Props {
    format?: 'text' | 'number' | 'phone' | 'email' | 'document' | 'money' | 'time' | 'date' | 'password'
    type?: 'text' | 'number' | 'phone' | 'email' | 'document' | 'money' | 'time' | 'date' | 'password'
    value?: any
    onChange?: (value?: any) => void
    onClick?: (value?: any) => void
    onEnter?: (value?: any) => void
    onDebounce?: (value?: any) => void
    className?: string
    icon?: string
    [key: string]: any
}

export default function Input({format, type, value, onChange, onClick, onEnter, onDebounce, className, ...rest}: Props) {

    format = format || type

    const [ calendarOpen, setCalendarOpen ] = useState(false)

    function formatValue(val: any) {

        if (!format) return val

        if (format === 'text') return val

        if (format === 'number') return Format.kilomotre(val)

        if (format === 'phone') return Format.phone(val)

        if (format === 'email') return Format.sanitizeEmail(val)

        if (format === 'document') return Format.brDocument(val)

        return val

    }

    function handleInputMode() {

        if (!format) return 'text'

        if (format === 'text') return 'text'

        if (format === 'number') return 'numeric'

        if (format === 'phone') return 'tel'

        if (format === 'email') return 'email'

        if (format === 'document') return 'numeric'

        if (format === 'money') return 'numeric'

        if (format === 'time') return 'numeric'

        if (format === 'date') return 'numeric'

        return 'text'

    }

    function handleIcon() {

        if (!format) return ''

        if (format === 'number') return 'number'

        if (format === 'phone') return 'phone'

        if (format === 'email') return 'email'

        if (format === 'document') return 'document'

        if (format === 'money') return 'dollar'

        if (format === 'time') return 'time'

        if (format === 'date') return 'date'

        return ''

    }

    function handleMaxLength() {

        if(!format) return rest?.maxLength || 5000

        if(format === 'phone') return 15

        if(format === 'document') return 18

        return rest?.maxLength || 5000

    }

    function handlePlaceholder() {

        if(!rest.placeholder) return rest.placeholder || '. . .'

    }

    function click() {

        if(onClick) onClick()

    }

    function enter() {

        if(onEnter) onEnter(value)
    }

    function handleIconClick(e: React.MouseEvent) {

        e.stopPropagation()

        if (format === 'date') return setCalendarOpen(true)

        click()

    }

    function handleSelectDate(selected: string) {

        if (onChange) onChange(selected)

    }

    function debounce() {

        if(onDebounce) onDebounce(value)

    }

    const activeIcon = rest.icon || handleIcon()

    return(

        <>

            <article {...rest} className={`${ARTICLE_CLASS} ${className || ''}`} onClick={click}>

                <input type="text" value={formatValue(value)} placeholder={handlePlaceholder()} onChange={(e) => onChange && onChange(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && enter()} className={INPUT_CLASS} inputMode={handleInputMode()} maxLength={handleMaxLength()}/>

                {activeIcon && (

                    <button type="button" onClick={handleIconClick} className={`ml-auto flex items-center ${format === 'date' || activeIcon === 'search' ? 'cursor-pointer' : ''}`} aria-label={format === 'date' ? 'Abrir calendário' : undefined}>

                        <Svg name={activeIcon} className="h-5 w-5 fill-1" />

                    </button>

                )}

            </article>

            {format === 'date' && (

                <CalendarModal isOpen={calendarOpen} value={value} onClose={() => setCalendarOpen(false)} onSelect={handleSelectDate} />

            )}

        </>

    )

}

const ARTICLE_CLASS = 'flex background-2 border-1 py-1.5 px-2.5 gap-1 rounded-[.6rem] button-effect relative'
const INPUT_CLASS = 'flex-1 min-w-0 outline-none background-0 border-0 text text-1'