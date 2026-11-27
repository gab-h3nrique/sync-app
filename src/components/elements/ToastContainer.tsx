import React, { memo, useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import toast, { type ToastItem, type ToastType } from '../../utils/toast'
import Svg from './Svg'
import Text from './Text'
import Button from './Button'

const EXIT_DELAY = 300

const TOAST_META: Record<ToastType, { icon: string, fill: string, bar: string }> = {

    success: {
        icon: 'circle-check',
        fill: 'fill-indicator-1',
        bar: 'background-indicator-1'
    },

    warning: {
        icon: 'circle-exclamation',
        fill: 'fill-indicator-2',
        bar: 'background-indicator-2'
    },

    error: {
        icon: 'circle-xmark',
        fill: 'fill-indicator-3',
        bar: 'background-indicator-3'
    },

    info: {
        icon: 'bell',
        fill: 'fill-indicator-4',
        bar: 'background-indicator-4'
    }

}

const ToastCard = memo(function ToastCard({ item }: { item: ToastItem }) {

    const [ visible, setVisible ] = useState(false)

    const [ closing, setClosing ] = useState(false)

    const closingRef = useRef(false)

    const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    const removeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

    const meta = TOAST_META[item.type]

    function clearTimers() {

        if (closeTimerRef.current) clearTimeout(closeTimerRef.current)

        if (removeTimerRef.current) clearTimeout(removeTimerRef.current)

        closeTimerRef.current = null

        removeTimerRef.current = null

    }

    const handleClose = useCallback(() => {

        if (closingRef.current) return

        closingRef.current = true

        clearTimers()

        setClosing(true)

        removeTimerRef.current = setTimeout(() => {

            toast.dismiss(item.id)

        }, EXIT_DELAY)

    }, [ item.id ])

    useEffect(() => {

        const frame = requestAnimationFrame(() => setVisible(true))

        closeTimerRef.current = setTimeout(handleClose, item.duration)

        return () => {

            cancelAnimationFrame(frame)

            clearTimers()

        }

    }, [ handleClose, item.duration ])

    const isShown = visible && !closing

    return (

        <article className={`w-full overflow-hidden transition-all duration-300 ease-in-out pointer-events-auto ${closing ? 'max-h-0 opacity-0' : 'max-h-40 opacity-100'}`}>

            <div className={`relative w-full flex items-start gap-3 p-3.5 rounded-xl border-1 background-2 shadow-lg overflow-hidden transition-all duration-300 ease-out ${isShown ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}`}>

                <section className="pt-0.5 shrink-0">

                    <Svg name={meta.icon} className={`h-5 w-5 ${meta.fill}`}/>

                </section>

                <section className="flex flex-col gap-0.5 flex-1 min-w-0">

                    <span className="text font-bold text-1">{item.title}</span>

                    <Text className="text-2 leading-snug break-words truncate-3">{item.message}</Text>

                </section>

                <Button type="1" icon="xmark" className="border-none! ml-auto p-1! shrink-0 items-center justify-center" onClick={handleClose} aria-label="Fechar notificação"/>

                <span
                    className={`absolute bottom-0 left-0 h-0.5 ${meta.bar} transition-all ease-linear`}
                    style={{
                        width: isShown ? '0%' : '100%',
                        transitionDuration: isShown ? `${item.duration}ms` : '0ms'
                    }}
                />

            </div>

        </article>

    )

})

export default function ToastContainer() {

    const [ items, setItems ] = useState<ToastItem[]>([])

    useEffect(() => toast.subscribe(setItems), [])

    if (items.length === 0) return null

    const toastRoot = document.getElementById('modal-root') || document.body

    return createPortal(

        <section aria-live="polite" className="fixed top-0 right-0 z-[10000] w-full max-w-sm flex flex-col gap-2.5 p-3 pointer-events-none">

            {items.map(item => (

                <ToastCard key={item.id} item={item}/>

            ))}

        </section>,

        toastRoot

    )

}
