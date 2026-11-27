import React, { useEffect, useRef, useState } from 'react'
import Svg from './Svg'
import Text from './Text'
import Legend from './Legend'
import Button from './Button'
import Image from './Image'
import ImageEditorModal from '../modals/ImageEditorModal'
import toast from '../../utils/toast'
import imageUtils, { type ImageFormat } from '../../utils/image'

export interface ImageAreaProps {

    value?: File | string | null
    onChange?: (file: File | null) => void
    format?: ImageFormat
    quality?: number
    accept?: string
    maxSizeMb?: number
    title?: string
    description?: string
    disabled?: boolean
    className?: string

}

export default function ImageArea({ value, onChange, format = 'webp', quality = 1, accept = 'image/*', maxSizeMb = 10, title = 'Clique ou arraste uma imagem aqui', description = 'PNG, JPG ou WEBP', disabled = false, className = '' }: ImageAreaProps) {

    const inputRef = useRef<HTMLInputElement>(null)

    const [ isDragging, setIsDragging ] = useState(false)

    const [ editorOpen, setEditorOpen ] = useState(false)

    const [ currentFile, setCurrentFile ] = useState<File | null>(null)

    const [ previewUrl, setPreviewUrl ] = useState<string>('')

    useEffect(() => {

        if (value === undefined) return

        if (!value) {

            setPreviewUrl('')

            setCurrentFile(null)

            return

        }

        if (typeof value === 'string') {

            setPreviewUrl(value)

            setCurrentFile(null)

            return

        }

        const objectUrl = URL.createObjectURL(value)

        setPreviewUrl(objectUrl)

        setCurrentFile(value)

        return () => URL.revokeObjectURL(objectUrl)

    }, [ value ])

    useEffect(() => {

        if (value !== undefined) return

        return () => {

            if (previewUrl.startsWith('blob:')) URL.revokeObjectURL(previewUrl)

        }

    }, [ previewUrl, value ])

    function validateFile(incoming: FileList | File[]): File | null {

        const file = Array.from(incoming)[0]

        if (!file) return null

        if (accept === 'image/*' && !file.type.startsWith('image/')) {

            toast('warning', `Arquivo "${file.name}" não é uma imagem válida.`, 2)

            return null

        }

        const maxBytes = maxSizeMb * 1024 * 1024

        if (file.size > maxBytes) {

            toast('warning', `"${file.name}" ultrapassa o limite de ${maxSizeMb}MB.`, 2)

            return null

        }

        return file

    }

    function applyFile(file: File) {

        setCurrentFile(file)

        if (onChange) onChange(file)

        if (value !== undefined) return

        setPreviewUrl(prev => {

            if (prev.startsWith('blob:')) URL.revokeObjectURL(prev)

            return URL.createObjectURL(file)

        })

    }

    async function processIncoming(incoming: FileList | File[]) {

        const raw = validateFile(incoming)

        if (!raw) return

        try {

            const converted = await imageUtils.convertFile(raw, format, quality)

            applyFile(converted)

        } catch {

            toast('error', 'Não foi possível processar a imagem.', 2)

        }

    }

    function handleOpenPicker() {

        if (disabled) return

        inputRef.current?.click()

    }

    function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {

        if (!e.target.files) return

        processIncoming(e.target.files)

        e.target.value = ''

    }

    function handleDragOver(e: React.DragEvent<HTMLDivElement>) {

        e.preventDefault()

        if (disabled) return

        setIsDragging(true)

    }

    function handleDragLeave(e: React.DragEvent<HTMLDivElement>) {

        e.preventDefault()

        setIsDragging(false)

    }

    function handleDrop(e: React.DragEvent<HTMLDivElement>) {

        e.preventDefault()

        setIsDragging(false)

        if (disabled || !e.dataTransfer.files) return

        processIncoming(e.dataTransfer.files)

    }

    function handleOpenEditor(e: React.MouseEvent) {

        e.stopPropagation()

        if (disabled || !previewUrl) return

        setEditorOpen(true)

    }

    function handleRemove(e: React.MouseEvent) {

        e.stopPropagation()

        if (disabled) return

        setCurrentFile(null)

        if (onChange) onChange(null)

        if (value !== undefined) return

        setPreviewUrl(prev => {

            if (prev.startsWith('blob:')) URL.revokeObjectURL(prev)

            return ''

        })

    }

    const activeStateClass = isDragging
        ? 'border-dashed border-2 border-[var(--color-1)] bg-[var(--color-1)]/10'
        : 'border-dashed border-2 border-[var(--border-1)] hover:border-[var(--color-1)]'

    return (

        <>

            <div onClick={handleOpenPicker} onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop} className={`${AREA_CLASS} ${activeStateClass} ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${className}`}>

                <input ref={inputRef} type="file" accept={accept} disabled={disabled} onChange={handleInputChange} className="hidden"/>

                {!previewUrl ? (

                    <div className="flex flex-col items-center justify-center gap-2 px-3 text-center">

                        <Svg name="image-solid" className={`h-8 w-8 ${isDragging ? 'fill-color-1' : 'fill-2'}`}/>

                        <Text className="font-medium text-1">{title}</Text>

                        <Legend className="text-2">{`${description} (${format.toUpperCase()} • máx. ${maxSizeMb}MB)`}</Legend>

                    </div>

                ) : (

                    <div className="relative w-full flex items-center justify-center overflow-hidden rounded-xl">

                        <Image src={previewUrl} alt={currentFile?.name || 'Imagem selecionada'} fit="contain" className="w-full h-auto! border-none! bg-transparent!" imgClassName="w-full h-auto max-h-[28rem] object-contain"/>

                        <div className="absolute top-1 right-1 flex items-center gap-2 z-10">

                            <Button type="1" icon="edit" onClick={handleOpenEditor} className="border-none! p-0! background-1/90 items-center justify-center" aria-label="Editar imagem"/>

                            <Button type="1" icon="xmark" onClick={handleRemove} className="border-none! p-0! background-1/90 items-center justify-center" aria-label="Remover imagem"/>

                        </div>

                    </div>

                )}

            </div>

            <ImageEditorModal isOpen={editorOpen} src={previewUrl} fileName={currentFile?.name || 'image'} format={format} quality={quality} onClose={() => setEditorOpen(false)} onSave={applyFile}/>

        </>

    )

}

const AREA_CLASS = 'relative flex items-center justify-center w-full min-h-44 p-2 rounded-2xl background-2 overflow-hidden transition-colors'
