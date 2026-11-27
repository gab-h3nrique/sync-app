import React, { useEffect, useState } from 'react'
import Svg from './Svg'
import Modal from './Modal'
import Button from './Button'
import Subtittle from './Subtittle'

export interface ImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> {

    src?: string
    alt?: string
    fit?: 'cover' | 'contain' | 'fill' | 'none'
    preview?: boolean
    fallback?: React.ReactNode
    className?: string
    imgClassName?: string

}

const FIT_CLASSES = {

    cover: 'object-cover',
    contain: 'object-contain',
    fill: 'object-fill',
    none: 'object-none'

}

export default function Image({ src, alt = 'Imagem', fit = 'cover', preview = false, fallback, className = '', imgClassName = '', onClick, onError, ...rest }: ImageProps) {

    const [ hasError, setHasError ] = useState(false)

    const [ isPreviewOpen, setIsPreviewOpen ] = useState(false)

    useEffect(() => {

        setHasError(false)

    }, [ src ])

    function handleError(e: React.SyntheticEvent<HTMLImageElement>) {

        setHasError(true)

        if (onError) onError(e)

    }

    function handleClick(e: React.MouseEvent<HTMLDivElement>) {

        if (onClick) onClick(e as any)

        if (!preview || !src || hasError) return

        setIsPreviewOpen(true)

    }

    const showFallback = !src || hasError

    return (

        <>

            <div onClick={handleClick} className={`${WRAPPER_CLASS} ${preview && !showFallback ? 'cursor-pointer button-effect' : ''} ${className}`}>

                {showFallback ? (

                    fallback || <Svg name="image-solid" className="h-8 w-8 fill-2 opacity-60"/>

                ) : (

                    <img
                        {...rest}
                        src={src}
                        alt={alt}
                        onError={handleError}
                        className={`w-full h-full ${FIT_CLASSES[fit]} ${imgClassName}`}
                    />

                )}

            </div>

            {preview && !showFallback && (

                <Modal className="flex-col! w-full max-w-2xl" isOpen={isPreviewOpen} onClose={() => setIsPreviewOpen(false)}>

                    <Modal.Header>

                        <Subtittle className="truncate">{alt}</Subtittle>

                        <Button type="1" icon="xmark" className="border-none! ml-auto items-center justify-center" onClick={() => setIsPreviewOpen(false)} aria-label="Fechar imagem"/>

                    </Modal.Header>

                    <Modal.Content className="items-center justify-center">

                        <img src={src} alt={alt} className="max-h-[30rem] w-auto max-w-full rounded-xl object-contain"/>

                    </Modal.Content>

                </Modal>

            )}

        </>

    )

}

const WRAPPER_CLASS = 'flex items-center justify-center overflow-hidden rounded-2xl border-1 background-2'
