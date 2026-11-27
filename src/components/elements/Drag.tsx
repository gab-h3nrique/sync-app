import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'

export type DragDirection = 'vertical' | 'horizontal' | 'both'

export type DragId = string | number

export interface DragProps<T = any> {

    items: T[]
    onChange: (items: T[]) => void
    direction?: DragDirection
    keyName?: string
    disabled?: boolean
    className?: string
    children: React.ReactNode

}

export interface DragItemProps {

    id: DragId
    disabled?: boolean
    className?: string
    children: React.ReactNode

}

interface DragContextValue {

    direction: DragDirection
    disabled: boolean
    activeId: DragId | null
    dragOffset: { x: number, y: number }
    registerSlot: (id: DragId, el: HTMLDivElement | null) => void
    startDrag: (id: DragId, e: React.PointerEvent<HTMLDivElement>) => void

}

const DragContext = createContext<DragContextValue | null>(null)

function reorderList<T>(list: T[], fromIndex: number, toIndex: number): T[] {

    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return list

    const next = [ ...list ]

    const [ moved ] = next.splice(fromIndex, 1)

    next.splice(toIndex, 0, moved)

    return next

}

function resolveItemId(item: any, keyName: string): DragId {

    if (item !== null && typeof item === 'object') return item[keyName]

    return item

}

function shouldIgnoreTarget(target: EventTarget | null): boolean {

    if (!(target instanceof HTMLElement)) return false

    return Boolean(target.closest('button, input, textarea, select, a, [data-drag-ignore="true"]'))

}

function Drag<T = any>({ items, onChange, direction = 'vertical', keyName = 'id', disabled = false, className = '', children }: DragProps<T>) {

    const slotsRef = useRef<Map<DragId, HTMLDivElement>>(new Map())

    const itemsRef = useRef<T[]>(items)

    itemsRef.current = items

    const [ activeId, setActiveId ] = useState<DragId | null>(null)

    const [ dragOffset, setDragOffset ] = useState({ x: 0, y: 0 })

    const dragStateRef = useRef<{
        id: DragId
        initialLeft: number
        initialTop: number
        width: number
        height: number
        pointerOffsetX: number
        pointerOffsetY: number
    } | null>(null)

    const registerSlot = useCallback((id: DragId, el: HTMLDivElement | null) => {

        if (!el) return slotsRef.current.delete(id)

        slotsRef.current.set(id, el)

    }, [])

    const findTargetIndex = useCallback((draggedId: DragId, clientX: number, clientY: number): number => {

        const list = itemsRef.current

        const currentIndex = list.findIndex(item => resolveItemId(item, keyName) === draggedId)

        if (currentIndex === -1) return -1

        let target = -1

        for (let i = 0; i < list.length; i++) {

            if (i === currentIndex) continue

            const candidateId = resolveItemId(list[i], keyName)

            const slotEl = slotsRef.current.get(candidateId)

            if (!slotEl) continue

            const rect = slotEl.getBoundingClientRect()

            if (direction === 'vertical') {

                const midY = rect.top + rect.height / 2

                if (i < currentIndex && clientY < midY) return i

                if (i > currentIndex && clientY > midY) target = i

                continue

            }

            if (direction === 'horizontal') {

                const midX = rect.left + rect.width / 2

                if (i < currentIndex && clientX < midX) return i

                if (i > currentIndex && clientX > midX) target = i

                continue

            }

            const inBox = clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom

            if (inBox) return i

        }

        return target

    }, [ direction, keyName ])

    const stopDrag = useCallback(() => {

        dragStateRef.current = null

        setActiveId(null)

        setDragOffset({ x: 0, y: 0 })

    }, [])

    useEffect(() => {

        if (activeId === null) return

        function handlePointerMove(e: PointerEvent) {

            const state = dragStateRef.current

            if (!state) return

            const currentSlot = slotsRef.current.get(state.id)

            if (!currentSlot) return

            const elementCenterX = (e.clientX - state.pointerOffsetX) + state.width / 2

            const elementCenterY = (e.clientY - state.pointerOffsetY) + state.height / 2

            const targetIndex = findTargetIndex(state.id, elementCenterX, elementCenterY)

            if (targetIndex !== -1) {

                const currentIndex = itemsRef.current.findIndex(item => resolveItemId(item, keyName) === state.id)

                if (currentIndex !== -1 && currentIndex !== targetIndex) {

                    const reordered = reorderList(itemsRef.current, currentIndex, targetIndex)

                    itemsRef.current = reordered

                    onChange(reordered)

                }

            }

            const slotRect = currentSlot.getBoundingClientRect()

            const targetLeft = direction === 'vertical' ? state.initialLeft : e.clientX - state.pointerOffsetX

            const targetTop = direction === 'horizontal' ? state.initialTop : e.clientY - state.pointerOffsetY

            setDragOffset({

                x: targetLeft - slotRect.left,
                y: targetTop - slotRect.top

            })

        }

        function handlePointerUp() {

            stopDrag()

        }

        window.addEventListener('pointermove', handlePointerMove)

        window.addEventListener('pointerup', handlePointerUp)

        window.addEventListener('pointercancel', handlePointerUp)

        return () => {

            window.removeEventListener('pointermove', handlePointerMove)

            window.removeEventListener('pointerup', handlePointerUp)

            window.removeEventListener('pointercancel', handlePointerUp)

        }

    }, [ activeId, direction, findTargetIndex, keyName, onChange, stopDrag ])

    const startDrag = useCallback((id: DragId, e: React.PointerEvent<HTMLDivElement>) => {

        if (disabled) return

        if (e.button !== 0) return

        if (shouldIgnoreTarget(e.target)) return

        const slotEl = slotsRef.current.get(id)

        if (!slotEl) return

        e.preventDefault()

        const rect = slotEl.getBoundingClientRect()

        dragStateRef.current = {

            id,
            initialLeft: rect.left,
            initialTop: rect.top,
            width: rect.width,
            height: rect.height,
            pointerOffsetX: e.clientX - rect.left,
            pointerOffsetY: e.clientY - rect.top

        }

        setActiveId(id)

        setDragOffset({ x: 0, y: 0 })

    }, [ disabled ])

    const layoutClass = direction === 'vertical'
        ? 'flex flex-col'
        : direction === 'horizontal'
            ? 'flex flex-row overflow-x-auto'
            : 'flex flex-wrap'

    return (

        <DragContext.Provider value={{ direction, disabled, activeId, dragOffset, registerSlot, startDrag }}>

            <div className={`${layoutClass} ${className}`}>

                {children}

            </div>

        </DragContext.Provider>

    )

}

export function DragItem({ id, disabled = false, className = '', children }: DragItemProps) {

    const context = useContext(DragContext)

    const slotRef = useRef<HTMLDivElement>(null)

    useEffect(() => {

        if (!context) return

        context.registerSlot(id, slotRef.current)

        return () => context.registerSlot(id, null)

    }, [ context, id ])

    if (!context) return <div className={className}>{children}</div>

    const isDragging = context.activeId === id

    const isDisabled = context.disabled || disabled

    const transformStyle = isDragging
        ? `translate3d(${context.dragOffset.x}px, ${context.dragOffset.y}px, 0)`
        : 'translate3d(0, 0, 0)'

    return (

        <div ref={slotRef} className={`relative ${isDragging ? 'z-50' : ''}`}>

            <div onPointerDown={e => !isDisabled && context.startDrag(id, e)} style={{ transform: transformStyle, touchAction: 'none' }} className={`${ITEM_CLASS} ${isDragging ? 'cursor-grabbing' : isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-grab'} ${className}`}>

                {children}

            </div>

        </div>

    )

}

const DragCompound = Object.assign(Drag, {

    Item: DragItem

})

export default DragCompound

const ITEM_CLASS = 'select-none'
