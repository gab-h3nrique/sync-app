import React, { useEffect, useRef, useState } from 'react'
import Modal from '../elements/Modal'
import Button from '../elements/Button'
import Subtittle from '../elements/Subtittle'
import Text from '../elements/Text'
import Legend from '../elements/Legend'
import Input from '../elements/Input'
import Checkbox from '../elements/Checkbox'
import toast from '../../utils/toast'
import imageUtils, { type ImageFormat } from '../../utils/image'

export interface ImageEditorModalProps {

    isOpen: boolean
    src: string
    fileName?: string
    format?: ImageFormat
    quality?: number
    onClose: () => void
    onSave: (file: File) => void

}

type AspectPreset = 'free' | '1:1' | '16:9' | '4:3' | '9:16'

const ASPECT_PRESETS: { label: string, value: AspectPreset, ratio: number | null }[] = [
    { label: 'Livre', value: 'free', ratio: null },
    { label: '1:1', value: '1:1', ratio: 1 },
    { label: '16:9', value: '16:9', ratio: 16 / 9 },
    { label: '4:3', value: '4:3', ratio: 4 / 3 },
    { label: '9:16', value: '9:16', ratio: 9 / 16 },
]

const ALIGN_POSITIONS: { row: 0 | 1 | 2, col: 0 | 1 | 2, title: string }[] = [
    { row: 0, col: 0, title: 'Topo esquerda' },
    { row: 0, col: 1, title: 'Topo centro' },
    { row: 0, col: 2, title: 'Topo direita' },
    { row: 1, col: 0, title: 'Meio esquerda' },
    { row: 1, col: 1, title: 'Centro' },
    { row: 1, col: 2, title: 'Meio direita' },
    { row: 2, col: 0, title: 'Base esquerda' },
    { row: 2, col: 1, title: 'Base centro' },
    { row: 2, col: 2, title: 'Base direita' },
]

function clamp(val: number, min: number, max: number): number {

    if (val < min) return min

    if (val > max) return max

    return val

}

function DimensionInput({ label, value, max, onChange }: { label: string, value: number, max: number, onChange: (val: number) => void }) {

    const [ draft, setDraft ] = useState(String(value))

    useEffect(() => {

        setDraft(String(value))

    }, [ value ])

    function handleChange(raw: string) {

        const digits = String(raw || '').replace(/\D/g, '')

        setDraft(digits)

        if (!digits) return

        const num = Number(digits)

        if (num >= 1 && num <= max) onChange(num)

    }

    function handleBlur() {

        const num = clamp(Number(draft) || 1, 1, max)

        setDraft(String(num))

        if (num !== value) onChange(num)

    }

    return (

        <div className="flex flex-col gap-1 min-w-0">

            <Legend>{label}</Legend>

            <Input type="text" inputMode="numeric" value={draft} onChange={handleChange} onBlur={handleBlur} onEnter={handleBlur} className="w-full min-w-0"/>

        </div>

    )

}

function colorDistance(r1: number, g1: number, b1: number, r2: number, g2: number, b2: number): number {

    const dr = r1 - r2

    const dg = g1 - g2

    const db = b1 - b2

    return Math.sqrt((2 * dr * dr + 4 * dg * dg + 3 * db * db) / 9)

}

function removeBackgroundFromCanvas(source: HTMLCanvasElement, tolerance: number): HTMLCanvasElement {

    const width = source.width

    const height = source.height

    const out = document.createElement('canvas')

    out.width = width

    out.height = height

    const ctx = out.getContext('2d')

    if (!ctx) return source

    ctx.drawImage(source, 0, 0)

    const imgData = ctx.getImageData(0, 0, width, height)

    const data = imgData.data

    const total = width * height

    const visited = new Uint8Array(total)

    const queue = new Int32Array(total)

    const cornerIndices = [
        0,
        width - 1,
        (height - 1) * width,
        height * width - 1,
    ]

    let refR = 0

    let refG = 0

    let refB = 0

    let refCount = 0

    cornerIndices.forEach(idx => {

        const off = idx * 4

        if (data[off + 3] < 20) return

        refR += data[off]

        refG += data[off + 1]

        refB += data[off + 2]

        refCount++

    })

    if (refCount === 0) return out

    refR = Math.round(refR / refCount)

    refG = Math.round(refG / refCount)

    refB = Math.round(refB / refCount)

    let head = 0

    let tail = 0

    function tryEnqueue(x: number, y: number, baseR: number, baseG: number, baseB: number) {

        if (x < 0 || x >= width || y < 0 || y >= height) return

        const idx = y * width + x

        if (visited[idx]) return

        const off = idx * 4

        if (data[off + 3] === 0) {

            visited[idx] = 1

            queue[tail++] = idx

            return

        }

        const distRef = colorDistance(data[off], data[off + 1], data[off + 2], refR, refG, refB)

        const distNeighbor = colorDistance(data[off], data[off + 1], data[off + 2], baseR, baseG, baseB)

        if (distRef <= tolerance * 1.35 || distNeighbor <= tolerance * 0.55) {

            visited[idx] = 1

            queue[tail++] = idx

        }

    }

    for (let x = 0; x < width; x++) {

        tryEnqueue(x, 0, refR, refG, refB)

        tryEnqueue(x, height - 1, refR, refG, refB)

    }

    for (let y = 0; y < height; y++) {

        tryEnqueue(0, y, refR, refG, refB)

        tryEnqueue(width - 1, y, refR, refG, refB)

    }

    while (head < tail) {

        const idx = queue[head++]

        const off = idx * 4

        const px = idx % width

        const py = Math.floor(idx / width)

        const cr = data[off]

        const cg = data[off + 1]

        const cb = data[off + 2]

        const dist = colorDistance(cr, cg, cb, refR, refG, refB)

        if (dist <= tolerance * 0.85) {

            data[off + 3] = 0

        } else {

            const factor = clamp((dist - tolerance * 0.85) / (tolerance * 0.5), 0, 1)

            data[off + 3] = Math.round(data[off + 3] * factor)

        }

        tryEnqueue(px + 1, py, cr, cg, cb)

        tryEnqueue(px - 1, py, cr, cg, cb)

        tryEnqueue(px, py + 1, cr, cg, cb)

        tryEnqueue(px, py - 1, cr, cg, cb)

    }

    ctx.putImageData(imgData, 0, 0)

    return out

}

export default function ImageEditorModal({ isOpen, src, fileName = 'image', format = 'webp', quality = 1, onClose, onSave }: ImageEditorModalProps) {

    const previewCanvasRef = useRef<HTMLCanvasElement>(null)

    const originalCanvasRef = useRef<HTMLCanvasElement | null>(null)

    const workingCanvasRef = useRef<HTMLCanvasElement | null>(null)

    const dragRef = useRef<{ mode: 'move' | 'resize', startX: number, startY: number, origX: number, origY: number, origW: number, origH: number } | null>(null)

    const [ saving, setSaving ] = useState(false)

    const [ loaded, setLoaded ] = useState(false)

    const [ bgRemoved, setBgRemoved ] = useState(false)

    const [ tolerance, setTolerance ] = useState(32)

    const [ zoom, setZoom ] = useState(1)

    const [ canvaW, setCanvaW ] = useState(500)

    const [ canvaH, setCanvaH ] = useState(500)

    const [ cropW, setCropW ] = useState(500)

    const [ cropH, setCropH ] = useState(500)

    const [ cropX, setCropX ] = useState(0)

    const [ cropY, setCropY ] = useState(0)

    const [ keepRatio, setKeepRatio ] = useState(false)

    const [ aspectPreset, setAspectPreset ] = useState<AspectPreset>('free')

    useEffect(() => {

        if (!isOpen || !src) return

        let cancelled = false

        setLoaded(false)

        imageUtils.loadImage(src).then(img => {

            if (cancelled) return

            const w = img.naturalWidth || 500

            const h = img.naturalHeight || 500

            const orig = document.createElement('canvas')

            orig.width = w

            orig.height = h

            const ctx = orig.getContext('2d')

            if (ctx) ctx.drawImage(img, 0, 0)

            originalCanvasRef.current = orig

            workingCanvasRef.current = orig

            setBgRemoved(false)

            setZoom(1)

            setCanvaW(w)

            setCanvaH(h)

            setCropW(w)

            setCropH(h)

            setCropX(0)

            setCropY(0)

            setKeepRatio(false)

            setAspectPreset('free')

            setLoaded(true)

        }).catch(() => {

            if (!cancelled) toast('error', 'Não foi possível carregar a imagem para edição.', 2)

        })

        return () => {

            cancelled = true

        }

    }, [ isOpen, src ])

    const drawPreview = React.useCallback(() => {

        const canvas = previewCanvasRef.current

        const working = workingCanvasRef.current

        if (!canvas || !working) return

        canvas.width = canvaW

        canvas.height = canvaH

        const ctx = canvas.getContext('2d')

        if (!ctx) return

        ctx.clearRect(0, 0, canvaW, canvaH)

        const drawW = working.width * zoom

        const drawH = working.height * zoom

        const drawX = (canvaW - drawW) / 2

        const drawY = (canvaH - drawH) / 2

        ctx.drawImage(working, drawX, drawY, drawW, drawH)

    }, [ canvaW, canvaH, zoom ])

    useEffect(() => {

        if (!loaded) return

        drawPreview()

    }, [ loaded, bgRemoved, drawPreview ])

    function getLockedRatio(): number | null {

        const found = ASPECT_PRESETS.find(item => item.value === aspectPreset)

        if (found && found.ratio) return found.ratio

        if (!keepRatio || cropH <= 0) return null

        return cropW / cropH

    }

    function handleCanvaWChange(num: number) {

        const nextW = clamp(num, 1, 8000)

        setCanvaW(nextW)

        const nextCropW = clamp(cropW, 1, nextW)

        setCropW(nextCropW)

        setCropX(prev => clamp(prev, 0, nextW - nextCropW))

    }

    function handleCanvaHChange(num: number) {

        const nextH = clamp(num, 1, 8000)

        setCanvaH(nextH)

        const nextCropH = clamp(cropH, 1, nextH)

        setCropH(nextCropH)

        setCropY(prev => clamp(prev, 0, nextH - nextCropH))

    }

    function handleCropWChange(num: number) {

        let nextW = clamp(num, 1, canvaW)

        let nextH = cropH

        const ratio = getLockedRatio()

        if (ratio) {

            nextH = Math.round(nextW / ratio)

            if (nextH > canvaH) {

                nextH = canvaH

                nextW = Math.round(nextH * ratio)

            }

            if (nextH < 1) nextH = 1

        }

        setCropW(nextW)

        setCropH(nextH)

        setCropX(prev => clamp(prev, 0, canvaW - nextW))

        setCropY(prev => clamp(prev, 0, canvaH - nextH))

    }

    function handleCropHChange(num: number) {

        let nextH = clamp(num, 1, canvaH)

        let nextW = cropW

        const ratio = getLockedRatio()

        if (ratio) {

            nextW = Math.round(nextH * ratio)

            if (nextW > canvaW) {

                nextW = canvaW

                nextH = Math.round(nextW / ratio)

            }

            if (nextW < 1) nextW = 1

        }

        setCropW(nextW)

        setCropH(nextH)

        setCropX(prev => clamp(prev, 0, canvaW - nextW))

        setCropY(prev => clamp(prev, 0, canvaH - nextH))

    }

    function handleSelectPreset(preset: AspectPreset) {

        setAspectPreset(preset)

        const found = ASPECT_PRESETS.find(item => item.value === preset)

        if (!found || !found.ratio) {

            setKeepRatio(false)

            return

        }

        setKeepRatio(true)

        const ratio = found.ratio

        let nextW = canvaW

        let nextH = Math.round(nextW / ratio)

        if (nextH > canvaH) {

            nextH = canvaH

            nextW = Math.round(nextH * ratio)

        }

        setCropW(nextW)

        setCropH(nextH)

        setCropX(Math.round((canvaW - nextW) / 2))

        setCropY(Math.round((canvaH - nextH) / 2))

    }

    function handleAlign(row: 0 | 1 | 2, col: 0 | 1 | 2) {

        const maxX = Math.max(0, canvaW - cropW)

        const maxY = Math.max(0, canvaH - cropH)

        const nextX = col === 0 ? 0 : col === 1 ? Math.round(maxX / 2) : maxX

        const nextY = row === 0 ? 0 : row === 1 ? Math.round(maxY / 2) : maxY

        setCropX(nextX)

        setCropY(nextY)

    }

    function handleRemoveBg() {

        const orig = originalCanvasRef.current

        if (!orig) return

        workingCanvasRef.current = removeBackgroundFromCanvas(orig, tolerance)

        setBgRemoved(true)

        drawPreview()

    }

    function handleRestoreOriginal() {

        if (!originalCanvasRef.current) return

        workingCanvasRef.current = originalCanvasRef.current

        setBgRemoved(false)

        drawPreview()

    }

    function startCropDrag(mode: 'move' | 'resize', e: React.PointerEvent) {

        e.stopPropagation()

        e.preventDefault()

        dragRef.current = { mode, startX: e.clientX, startY: e.clientY, origX: cropX, origY: cropY, origW: cropW, origH: cropH }

        function handleMove(ev: PointerEvent) {

            const drag = dragRef.current

            const canvas = previewCanvasRef.current

            if (!drag || !canvas) return

            const rect = canvas.getBoundingClientRect()

            const scaleX = canvaW / (rect.width || 1)

            const scaleY = canvaH / (rect.height || 1)

            const dx = Math.round((ev.clientX - drag.startX) * scaleX)

            const dy = Math.round((ev.clientY - drag.startY) * scaleY)

            if (drag.mode === 'move') {

                setCropX(clamp(drag.origX + dx, 0, canvaW - drag.origW))

                setCropY(clamp(drag.origY + dy, 0, canvaH - drag.origH))

                return

            }

            let nextW = clamp(drag.origW + dx, 10, canvaW - drag.origX)

            let nextH = clamp(drag.origH + dy, 10, canvaH - drag.origY)

            const ratio = getLockedRatio()

            if (ratio) {

                nextH = Math.round(nextW / ratio)

                if (drag.origY + nextH > canvaH) {

                    nextH = canvaH - drag.origY

                    nextW = Math.round(nextH * ratio)

                }

            }

            setCropW(Math.max(10, nextW))

            setCropH(Math.max(10, nextH))

        }

        function handleUp() {

            dragRef.current = null

            window.removeEventListener('pointermove', handleMove)

            window.removeEventListener('pointerup', handleUp)

        }

        window.addEventListener('pointermove', handleMove)

        window.addEventListener('pointerup', handleUp)

    }

    async function handleSave() {

        const working = workingCanvasRef.current

        if (!working || saving) return

        setSaving(true)

        try {

            const stage = document.createElement('canvas')

            stage.width = canvaW

            stage.height = canvaH

            const stageCtx = stage.getContext('2d')

            if (!stageCtx) return

            if (format === 'jpg' || format === 'jpeg') {

                stageCtx.fillStyle = '#ffffff'

                stageCtx.fillRect(0, 0, canvaW, canvaH)

            }

            const drawW = working.width * zoom

            const drawH = working.height * zoom

            stageCtx.drawImage(working, (canvaW - drawW) / 2, (canvaH - drawH) / 2, drawW, drawH)

            const output = document.createElement('canvas')

            output.width = cropW

            output.height = cropH

            const outCtx = output.getContext('2d')

            if (!outCtx) return

            outCtx.drawImage(stage, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH)

            const exportFormat = bgRemoved && (format === 'jpg' || format === 'jpeg') ? 'webp' : format

            const file = await imageUtils.canvasToFile(output, fileName, exportFormat, quality)

            onSave(file)

            onClose()

        } catch {

            toast('error', 'Não foi possível salvar a imagem editada.', 2)

        } finally {

            setSaving(false)

        }

    }

    const cropLeftPct = canvaW > 0 ? (cropX / canvaW) * 100 : 0

    const cropTopPct = canvaH > 0 ? (cropY / canvaH) * 100 : 0

    const cropWidthPct = canvaW > 0 ? (cropW / canvaW) * 100 : 100

    const cropHeightPct = canvaH > 0 ? (cropH / canvaH) * 100 : 100

    return (

        <Modal isOpen={isOpen} onClose={onClose} className="w-[46rem]! max-w-[95vw]!">

            <Modal.Header>

                <Subtittle>Editar imagem</Subtittle>

                <Button type="1" icon="xmark" className="border-none! p-0! ml-auto items-center justify-center" onClick={onClose} aria-label="Fechar"/>

            </Modal.Header>

            <Modal.Content className="flex flex-col gap-3 max-h-none!">

                <div className="flex shrink-0 items-center justify-center p-3 rounded-xl border-1 background-1">

                    <div className="relative inline-block max-w-full overflow-hidden rounded-lg" style={{ backgroundImage: CHECKERBOARD_BG, backgroundSize: '16px 16px' }}>

                        <canvas ref={previewCanvasRef} className="block max-w-full max-h-[55dvh] w-auto h-auto"/>

                        <div onPointerDown={e => startCropDrag('move', e)} style={{ left: `${cropLeftPct}%`, top: `${cropTopPct}%`, width: `${cropWidthPct}%`, height: `${cropHeightPct}%`, boxShadow: '0 0 0 9999px rgba(0,0,0,0.45)' }} className="absolute border-2 border-[var(--color-1)] cursor-move select-none">

                            <div onPointerDown={e => startCropDrag('resize', e)} className="absolute -bottom-1.5 -right-1.5 h-3.5 w-3.5 rounded-sm bg-[var(--color-1)] cursor-nwse-resize"/>

                        </div>

                    </div>

                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                    <div className="flex flex-col gap-2">

                        <Legend>Proporção</Legend>

                        <div className="flex flex-wrap gap-1.5">

                            {ASPECT_PRESETS.map(preset => (

                                <Button key={preset.value} type={aspectPreset === preset.value ? '3' : '2'} className="px-2.5! py-1! text-xs!" onClick={() => handleSelectPreset(preset.value)}>{preset.label}</Button>

                            ))}

                        </div>

                        <Checkbox checked={keepRatio} onChange={val => { setKeepRatio(val); if (!val) setAspectPreset('free') }} label="Manter proporção"/>

                    </div>

                    <div className="flex flex-col gap-2">

                        <Legend>Posição do crop</Legend>

                        <div className="grid grid-cols-3 gap-1 w-fit">

                            {ALIGN_POSITIONS.map(pos => (

                                <Button key={`${pos.row}-${pos.col}`} type="2" className="h-7! w-7! p-0! items-center justify-center" title={pos.title} onClick={() => handleAlign(pos.row, pos.col)}>

                                    <span className="h-1.5 w-1.5 rounded-full background-3"/>

                                </Button>

                            ))}

                        </div>

                    </div>

                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">

                    <DimensionInput label="Crop Largura" value={cropW} max={canvaW} onChange={handleCropWChange}/>

                    <DimensionInput label="Crop Altura" value={cropH} max={canvaH} onChange={handleCropHChange}/>

                    <DimensionInput label="Canva X" value={canvaW} max={8000} onChange={handleCanvaWChange}/>

                    <DimensionInput label="Canva Y" value={canvaH} max={8000} onChange={handleCanvaHChange}/>

                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-1)]">

                    <div className="flex flex-wrap items-center gap-2">

                        <Legend>Zoom</Legend>

                        <Button type="2" icon="minus" className="p-1.5!" onClick={() => setZoom(prev => clamp(Number((prev - 0.1).toFixed(2)), 0.25, 3))}/>

                        <Text className="min-w-[3.2rem] text-center">{Math.round(zoom * 100)}%</Text>

                        <Button type="2" icon="plus" className="p-1.5!" onClick={() => setZoom(prev => clamp(Number((prev + 0.1).toFixed(2)), 0.25, 3))}/>

                    </div>

                    <div className="flex flex-wrap items-center gap-2">

                        <Legend>Tolerância</Legend>

                        <input type="range" min={5} max={90} value={tolerance} onChange={e => setTolerance(Number(e.target.value))} className="w-24 accent-[var(--color-1)]"/>

                        <Button type="2" onClick={handleRemoveBg}>Remover fundo</Button>

                        {bgRemoved && <Button type="1" onClick={handleRestoreOriginal}>Restaurar</Button>}

                    </div>

                </div>

            </Modal.Content>

            <Modal.Footer>

                <Button type="2" onClick={onClose}>Cancelar</Button>

                <Button type="3" icon="check" onClick={handleSave} disabled={saving}>{saving ? 'Salvando...' : 'Aplicar'}</Button>

            </Modal.Footer>

        </Modal>

    )

}

const CHECKERBOARD_BG = 'linear-gradient(45deg, rgba(128,128,128,0.16) 25%, transparent 25%), linear-gradient(-45deg, rgba(128,128,128,0.16) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(128,128,128,0.16) 75%), linear-gradient(-45deg, transparent 75%, rgba(128,128,128,0.16) 75%)'
