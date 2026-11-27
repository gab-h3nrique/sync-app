import React from 'react'

interface Props {
    rest?: any
    className?: string
    style?: React.CSSProperties
    children: React.ReactNode
}

function Legend({children, className, style, ...rest}: Props) {

    return (

        <p className={`legend text-1 ${className || ''}`} style={style || {}} {...rest}>

            {children}

        </p>

    )

}

export default Legend