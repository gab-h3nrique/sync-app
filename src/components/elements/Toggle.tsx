import type React from "react";

interface Props {
    size?: number
    active?: any
    inactive?: any
    value?: any
    onChange?: (value: any) => void
    onClick?: (value: any) => void
    className?: string
    [key: string]: any
}

export default function Toggle({size, active, inactive, value, onChange, onClick, className, ...rest}: Props) {

    const scaleW = (scale: number = 1) => `${Number(size || 1) * scale}rem`
    const scaleH = (scale: number = 1) => `${Number(size || 1) * scale}rem`

    function isActive() {

        if(active) return active == value

        return value == true

    }

    function newValue() {

        if(active) return isActive() ? (inactive || false) : (active || true)

        return !value

    }

    function click() {

        if(onChange) onChange(newValue())

        if(onClick) onClick(newValue())

    }

    function retornaEffect() {

        if(isActive()) return `translateX(calc(${scaleW(3.1)} - ${scaleW(1.2)} - ${scaleW(0.4)} - 2px))`

        return `translateX(0)`

    }

    return(

        <button {...rest} className={`${BUTTON_CLASS} ${className || ''}`} style={{padding: scaleW(0.2), width: scaleW(3.1), background: isActive() ? 'var(--color-1)' : 'var(--background-2)', border: isActive() ? '1px solid var(--color-1)' : '1px solid var(--border-1)'}} onClick={click}>

            <span className={`${SPAN_CLASS}`} style={{width: scaleW(1.2), height: scaleH(1.2), transform: retornaEffect() }}></span>

        </button>

    )

}

const BUTTON_CLASS = 'flex background-2 border-1 rounded-full button-effect relative cursor-pointer duration-150'
const SPAN_CLASS = 'flex rounded-full background-3 duration-150'