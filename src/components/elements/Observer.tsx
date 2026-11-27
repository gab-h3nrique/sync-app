import React, { useEffect, useRef } from 'react'

export interface ObserverProps {

    onIntersect: () => void
    disabled?: boolean
    rootMargin?: string
    threshold?: number
    className?: string
    children?: React.ReactNode

}

export default function Observer({ onIntersect, disabled = false, rootMargin = '120px', threshold = 0, className = '', children }: ObserverProps) {

    const targetRef = useRef<HTMLDivElement>(null)

    const callbackRef = useRef(onIntersect)

    callbackRef.current = onIntersect

    useEffect(() => {

        if (disabled) return

        const el = targetRef.current

        if (!el) return

        const observer = new IntersectionObserver(entries => {

            const first = entries[0]

            if (first && first.isIntersecting) callbackRef.current()

        }, { rootMargin, threshold })

        observer.observe(el)

        return () => observer.disconnect()

    }, [ disabled, rootMargin, threshold ])

    return (

        <div ref={targetRef} className={className}>

            {children}

        </div>

    )

}
