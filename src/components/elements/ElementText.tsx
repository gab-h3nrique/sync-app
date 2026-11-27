import React, { useRef } from 'react'
import { Popover } from './Popover';

// interface Props {
//     rest?: any
//     className?: string
//     style?: React.CSSProperties
//     children: React.ReactNode

// }

type Props = React.ComponentPropsWithoutRef<"p"> | any;

function ElementText({children, className, style, skeleton, ...rest}: Props) {

    if (skeleton) return <Skeleton {...rest} className={className} style={style}>{children}</Skeleton>

    const DELAY = 500

    const triggerRef = useRef<HTMLParagraphElement>(null)

    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    const [ isOpen, setIsOpen ] = React.useState(false)

    const mouseEnter = () => {

        setIsOpen(true)

    }

    const mouseLeave = () => {

        setIsOpen(false)

    }


    const touchStart = () => {

        timeoutRef.current = setTimeout(() => setIsOpen(true), DELAY)

    }

    const touchEnd = () => {

        if (!timeoutRef.current) return

        clearTimeout(timeoutRef.current)

        timeoutRef.current = null

    }

    const touchMove = () => touchEnd()

    return (

        <p {...rest} title={undefined} ref={triggerRef} className={`${rest.type || 'text'} text-1 ${className || ''}`} style={style || {}} onMouseEnter={mouseEnter} onMouseLeave={mouseLeave} onTouchStart={touchStart} onTouchEnd={touchEnd} onTouchMove={touchMove}>

            {children}

            { 
                rest?.title ?

                <Popover position="top-center" triggerRef={triggerRef} isOpen={isOpen} onClose={() => setIsOpen(false)}>
                    <div className="w-fit max-w-60 border-1 background-2 rounded-xl p-2 overflow-y-auto shadow-xl flex">

                        <span className="text text-1">{rest?.title}</span>

                    </div>
                </Popover>

                : null
            }

        </p>

    )

}

export default ElementText


function Skeleton({children, className, style, ...rest}: Props) {

    return (

        <span className={`${CLASS_SKELETON_TEXT} ${rest.type || 'text'} ${className || ''}`}>{children}</span>

    )

}

const CLASS_SKELETON_TEXT = 'skeleton text-transparent'