export type ImageFormat = 'webp' | 'png' | 'jpg' | 'jpeg'

function image() {

    function getMimeType(format: ImageFormat = 'webp'): string {

        if (format === 'png') return 'image/png'

        if (format === 'jpg' || format === 'jpeg') return 'image/jpeg'

        return 'image/webp'

    }

    function normalizeQuality(quality: number = 1): number {

        if (Number.isNaN(quality)) return 1

        if (quality < 0) return 0

        if (quality > 1) return 1

        return quality

    }

    function buildFileName(originalName: string, format: ImageFormat): string {

        const base = originalName.replace(/\.[^/.]+$/, '') || 'image'

        return `${base}.${format}`

    }

    function canvasToFile(canvas: HTMLCanvasElement, fileName: string, format: ImageFormat = 'webp', quality: number = 1): Promise<File> {

        const mime = getMimeType(format)

        const safeQuality = normalizeQuality(quality)

        return new Promise((resolve, reject) => {

            canvas.toBlob(blob => {

                if (!blob) return reject(new Error('Falha ao gerar arquivo de imagem.'))

                resolve(new File([ blob ], buildFileName(fileName, format), { type: mime }))

            }, mime, safeQuality)

        })

    }

    function loadImage(src: string): Promise<HTMLImageElement> {

        return new Promise((resolve, reject) => {

            const img = new window.Image()

            if (!src.startsWith('blob:') && !src.startsWith('data:')) img.crossOrigin = 'anonymous'

            img.onload = () => resolve(img)

            img.onerror = () => reject(new Error('Não foi possível carregar a imagem.'))

            img.src = src

        })

    }

    async function convertFile(file: File, format: ImageFormat = 'webp', quality: number = 1): Promise<File> {

        const url = URL.createObjectURL(file)

        try {

            const img = await loadImage(url)

            const canvas = document.createElement('canvas')

            canvas.width = img.naturalWidth || 1

            canvas.height = img.naturalHeight || 1

            const ctx = canvas.getContext('2d')

            if (!ctx) return file

            if (format === 'jpg' || format === 'jpeg') {

                ctx.fillStyle = '#ffffff'

                ctx.fillRect(0, 0, canvas.width, canvas.height)

            }

            ctx.drawImage(img, 0, 0)

            return await canvasToFile(canvas, file.name, format, quality)

        } finally {

            URL.revokeObjectURL(url)

        }

    }

    return {

        getMimeType,
        normalizeQuality,
        buildFileName,
        canvasToFile,
        loadImage,
        convertFile,

    }

}

export default image()
