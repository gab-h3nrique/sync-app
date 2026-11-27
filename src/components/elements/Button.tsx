import React, { useRef } from 'react'
import { Popover } from './Popover';
import Svg from './Svg';

// interface Props {
//     rest?: any
//     className?: string
//     style?: React.CSSProperties
//     children: React.ReactNode

// }

type Props = React.ComponentPropsWithoutRef<"button"> | any;

export default function Button({type, children, icon, className, classNameIcon, style, skeleton, ...rest}: Props) {

    function typeButton() {

        if (Number(type) === 1) return 'background-2 text-1 border-1' 
        if (Number(type) === 2) return 'background-1 text-1 border-1'
        if (Number(type) === 3) return 'background-color-1 text-3 border-color-1'

        return 'background-2 text-1 border-1'

    }

    function typeSvg() {

        if (Number(type) === 1) return 'fill-1' 
        if (Number(type) === 2) return 'fill-2'
        if (Number(type) === 3) return 'fill-3'

        return 'fill-2'

    }

    return (

        <button {...rest} className={`${BUTTON_CLASS} ${typeButton()} ${className || ''}`} style={style || {}}>

            {children}

            { icon && <Svg name={icon} className={`h-5 w-5 ${typeSvg()} ${classNameIcon || ''}`} /> }

        </button>

    )

}

const BUTTON_CLASS = `flex text text-bold py-1.5 px-2.5 gap-1 rounded-[.6rem] button-effect relative`