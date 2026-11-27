import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Text from './Text'
import Svg from './Svg'

export interface Props {
  value?: any
  onChange?: (value: any) => void
  options: any[]
  optionValue?: string
  optionKey?: string
  placeholder?: string
  className?: string
  style?: React.CSSProperties
  disabled?: boolean
}

const SELECT_CLASS = 'flex background-2 border py-1.5 px-2.5 gap-2 rounded-[.6rem] relative'

const GAP = 8
const PAD = 8

function Select(props: Props) {

  const { className, style, options, onChange, placeholder, disabled, optionKey, optionValue, ...rest } = props

  const [ isOpen, setIsOpen ] = useState(false)

  const triggerRef = useRef<HTMLElement>(null)

  const handleOpen = () => !disabled && setIsOpen(v => !v)

  return (

    <>

      <article ref={triggerRef}  onClick={handleOpen} className={`${SELECT_CLASS} ${className}`} style={style} {...rest}>

        <Text>Select</Text>

        <Svg name="chevron-down" className={`duration-150 fill-1 h-5 w-5 ${isOpen ? '-rotate-180' : ''}`} />

      </article>

      <Options isOpen={isOpen} triggerRef={triggerRef} options={options} optionKey={optionKey} optionValue={optionValue} onChange={onChange} onClose={() => setIsOpen(false)}/>

    </>

  )
  
}

export default Select


function Options({ isOpen, triggerRef, options, optionKey, optionValue, onChange, onClose }: any) {

  const menuRef = useRef<HTMLElement>(null)

  const [box, setBox] = useState({ top: 0, left: 0, maxHeight: 240, ready: false })

  function place() {
    const trigger = triggerRef.current
    const menu = menuRef.current
    if (!trigger || !menu) return

    const t = trigger.getBoundingClientRect()
    const m = menu.getBoundingClientRect()
    const vw = window.innerWidth
    const vh = window.innerHeight

    const spaceBelow = vh - t.bottom - PAD
    const spaceAbove = t.top - PAD

    // vertical: prefere embaixo; se não cabe e em cima tem mais espaço, vira
    const goBelow = spaceBelow >= m.height || spaceBelow >= spaceAbove

    let top: number
    let maxHeight: number

    if (goBelow) {
      top = t.bottom + GAP
      maxHeight = Math.max(80, vh - top - PAD)
    } else {
      maxHeight = Math.max(80, spaceAbove - GAP)
      const height = Math.min(m.height, maxHeight)
      top = t.top - GAP - height
    }

    // horizontal: prefere alinhado à esquerda do select; se estoura a direita, alinha à direita (abre pra esquerda)
    const spaceRight = vw - t.left - PAD
    let left: number

    if (spaceRight >= m.width) {
      left = t.left
    } else {
      left = t.right - m.width
    }

    if (left < PAD) left = PAD
    if (left + m.width > vw - PAD) left = Math.max(PAD, vw - PAD - m.width)

    setBox({ top, left, maxHeight, ready: true })
  }

  useLayoutEffect(() => {
    if (!isOpen) {
      setBox(b => ({ ...b, ready: false }))
      return
    }

    place()

    const menu = menuRef.current
    const ro = menu ? new ResizeObserver(place) : null
    if (menu) ro?.observe(menu)

    window.addEventListener('resize', place)
    // capture: pega scroll de QUALQUER pai (chat, modal, page)
    window.addEventListener('scroll', place, true)

    return () => {
      ro?.disconnect()
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return

    function onPointerDown(e: MouseEvent) {
      const target = e.target as Node
      if (triggerRef.current?.contains(target)) return
      if (menuRef.current?.contains(target)) return
      onClose()
    }

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [isOpen, onClose, triggerRef])

  if (!isOpen) return null

  const root = document.getElementById('modal-root') || document.body

  return createPortal(
    <article
      ref={menuRef}
      className="w-40 h-60 bg-red-600 rounded-2xl z-10 overflow-y-auto"
      style={{
        position: 'fixed',
        top: box.top,
        left: box.left,
        maxHeight: box.maxHeight,
        visibility: box.ready ? 'visible' : 'hidden',
      }}
    />,
    root
  )
}