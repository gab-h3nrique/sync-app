import React from 'react'
import Hr from './Hr'

export interface CardProps extends React.HTMLAttributes<HTMLElement> {

    children?: React.ReactNode
    className?: string

}

export interface CardSectionProps extends React.HTMLAttributes<HTMLDivElement> {

    children?: React.ReactNode
    className?: string

}

function Card({ children, className = '', ...rest }: CardProps) {

    return (

        <section {...rest} className={`${CARD_CLASS} ${className}`}>

            {children}

        </section>

    )

}

export function CardHeader({ children, className = '', ...rest }: CardSectionProps) {

    return (

        <>
            <header {...rest} className={`${CARD_HEADER_CLASS} ${className}`}>

                {children}

            </header>
            
            <Hr/>
        </>

    )

}

export function CardContent({ children, className = '', ...rest }: CardSectionProps) {

    return (

        <div {...rest} className={`${CARD_CONTENT_CLASS} ${className}`}>

            {children}

        </div>

    )

}

export function CardFooter({ children, className = '', ...rest }: CardSectionProps) {

    return (

        <>
            <Hr/>

            <footer {...rest} className={`${CARD_FOOTER_CLASS} ${className}`}>

                {children}

            </footer>
        </>


    )

}

const CardCompound = Object.assign(Card, {

    Header: CardHeader,
    Content: CardContent,
    Footer: CardFooter

})

export default CardCompound

const CARD_CLASS = 'flex flex-col border-1 background-2 rounded-2xl shadow-sm'
const CARD_HEADER_CLASS = 'flex w-full items-center justify-start gap-3 p-3'
const CARD_CONTENT_CLASS = 'flex flex-col w-full p-3 gap-3'
const CARD_FOOTER_CLASS = 'flex w-full items-center justify-end gap-3 p-3'
