
// import React, { useEffect, useState, type JSX } from 'react'

// interface Props {
//   name: string
//   className?: string
// }

// const icons = import.meta.glob(
//   '../../assets/icons/*.svg',
//   {
//     query: '?raw',
//     import: 'default'
//   }
// )

// function Svg({ name, className }: Props) {

//   const [svgElement, setSvgElement] = useState<JSX.Element | null>(null)

//   useEffect(() => {

//     async function loadSvg(nameProps?: string) {

//       try {

//         const path = `../../assets/icons/${nameProps}.svg`

//         const loader = icons[path]

//         if (!loader) {

//           console.error(`SVG "${nameProps}" not found`)

//           if (nameProps !== 'cookie') return loadSvg('cookie')

//           setSvgElement(null)

//           return

//         }

//         const svgText = await loader() as string

//         const parser = new DOMParser()

//         const doc = parser.parseFromString(svgText, 'image/svg+xml')

//         const svg = doc.querySelector('svg')

//         if (!svg) {

//           console.error(`SVG "${nameProps}" não possui elemento <svg>`)

//           setSvgElement(null)

//           return

//         }

//         // Props do elemento <svg>
//         const svgProps: Record<string, any> = {}

//         for (const attr of svg.attributes) {

//           let key = attr.name

//           // Converte atributos SVG para nomes aceitos pelo React
//           const attributeMap: Record<string, string> = {
//             'class': 'className',
//             'class-name': 'className',
//             'fill-rule': 'fillRule',
//             'clip-rule': 'clipRule',
//             'stroke-width': 'strokeWidth',
//             'stroke-linecap': 'strokeLinecap',
//             'stroke-linejoin': 'strokeLinejoin',
//             'stroke-miterlimit': 'strokeMiterlimit',
//             'stroke-dasharray': 'strokeDasharray',
//             'stroke-dashoffset': 'strokeDashoffset',
//             'fill-opacity': 'fillOpacity',
//             'stroke-opacity': 'strokeOpacity',
//             'stop-color': 'stopColor',
//             'stop-opacity': 'stopOpacity',
//             'fill': 'fill',
//             'viewBox': 'viewBox',
//             'xmlns': 'xmlns'
//           }

//           key = attributeMap[key] || key

//           svgProps[key] = attr.value
//         }

//         // Sobrescreve a classe do SVG
//         // if (className) svgProps.className = className

//         // Se houver uma classe existente, adiciona a nova classe à lista de classes
//         if (className) svgProps.className = [ svgProps.className, className ].filter(Boolean).join(' ')
        

//         // Filhos do SVG
//         const children: JSX.Element[] = []

//         svg.childNodes.forEach((node, index) => {

//           if (node.nodeType !== Node.ELEMENT_NODE)  return

//           const element = node as Element

//           const childProps: Record<string, any> = {}

//           for (const attr of element.attributes) {

//             const attributeMap: Record<string, string> = {
//               'class': 'className',
//               'fill-rule': 'fillRule',
//               'clip-rule': 'clipRule',
//               'stroke-width': 'strokeWidth',
//               'stroke-linecap': 'strokeLinecap',
//               'stroke-linejoin': 'strokeLinejoin',
//               'stroke-miterlimit': 'strokeMiterlimit',
//               'stroke-dasharray': 'strokeDasharray',
//               'stroke-dashoffset': 'strokeDashoffset',
//               'fill-opacity': 'fillOpacity',
//               'stroke-opacity': 'strokeOpacity',
//               'stop-color': 'stopColor',
//               'stop-opacity': 'stopOpacity'
//             }

//             const key = attributeMap[attr.name] || attr.name

//             childProps[key] = attr.value

//           }

//           children.push(React.createElement(element.tagName, { ...childProps, key: index }))

//         })

//         const element = React.createElement('svg', svgProps, ...children)

//         setSvgElement(element)

//       } catch (error) {

//         console.error(`Erro ao carregar SVG "${nameProps}":`,error )

//         setSvgElement(null)
        
//       }
//     }

//     loadSvg(name)

//   }, [name, className])

//   return svgElement
// }

// export default Svg


import React, {
  useEffect,
  useState,
  type JSX
} from 'react'

interface Props {
  name: string
  className?: string
  [key: string]: any
}

const icons = import.meta.glob(
  '../../assets/icons/*.svg',
  {
    query: '?raw',
    import: 'default'
  }
)

const attributeMap: Record<string, string> = {
  // Geral
  'class': 'className',
  'class-name': 'className',

  // SVG
  'fill-rule': 'fillRule',
  'clip-rule': 'clipRule',

  'stroke-width': 'strokeWidth',
  'stroke-linecap': 'strokeLinecap',
  'stroke-linejoin': 'strokeLinejoin',
  'stroke-miterlimit': 'strokeMiterlimit',
  'stroke-dasharray': 'strokeDasharray',
  'stroke-dashoffset': 'strokeDashoffset',

  'fill-opacity': 'fillOpacity',
  'stroke-opacity': 'strokeOpacity',

  'stop-color': 'stopColor',
  'stop-opacity': 'stopOpacity',

  'font-family': 'fontFamily',
  'font-size': 'fontSize',
  'font-style': 'fontStyle',
  'font-weight': 'fontWeight',

  'text-anchor': 'textAnchor',
  'letter-spacing': 'letterSpacing',
  'word-spacing': 'wordSpacing',

  'enable-background': 'enableBackground',

  // SVG 2 / XML
  'xml:space': 'xmlSpace',
  'xml:lang': 'xmlLang',
  'xmlns:xlink': 'xmlnsXlink',
  'xlink:href': 'xlinkHref'
}

function parseStyle(style: string) {

  const result: Record<string, string> = {}

  style.split(';').forEach(rule => {

    const [property, ...valueParts] = rule.split(':')

    if (!property || valueParts.length === 0) {
      return
    }

    const value = valueParts
      .join(':')
      .trim()

    if (!value) {
      return
    }

    const camelProperty = property
      .trim()
      .replace(
        /-([a-z])/g,
        (_, char) => char.toUpperCase()
      )

    result[camelProperty] = value
  })

  return result
}

function convertAttributes(
  element: Element
): Record<string, any> {

  const props: Record<string, any> = {}

  for (const attr of element.attributes) {

    let key = attr.name
    let value: any = attr.value

    /*
     * React espera:
     *
     * style={{
     *   animation: 'spin 1s linear infinite'
     * }}
     *
     * e não:
     *
     * style="animation: spin..."
     */
    if (key === 'style') {
      value = parseStyle(value)
    }

    key = attributeMap[key] || key

    props[key] = value
  }

  return props
}

function convertElement(
  element: Element,
  key: string | number
): JSX.Element {

  const props = convertAttributes(element)

  props.key = key

  const children: JSX.Element[] = []

  element.childNodes.forEach((node, index) => {

    /*
     * Ignora:
     *
     * - texto
     * - comentários
     * - whitespace
     *
     * e processa somente elementos.
     */
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return
    }

    children.push(
      convertElement(
        node as Element,
        `${key}-${index}`
      )
    )
  })

  return React.createElement(
    element.tagName,
    props,
    ...children
  )
}

function Svg({
  name,
  className
}: Props) {

  const [svgElement, setSvgElement] =
    useState<JSX.Element | null>(null)

  useEffect(() => {

    let cancelled = false

    async function loadSvg(
      nameProps: string
    ): Promise<void> {

      try {

        const path =
          `../../assets/icons/${nameProps}.svg`

        const loader = icons[path]

        /*
         * SVG não encontrado
         */
        if (!loader) {

          console.error(
            `SVG "${nameProps}" not found`
          )

          /*
           * Tenta carregar cookie como fallback.
           */
          if (nameProps !== 'cookie') {
            return loadSvg('cookie')
          }

          if (!cancelled) {
            setSvgElement(null)
          }

          return
        }

        const svgText = await loader() as string

        /*
         * Se o componente desmontou ou
         * recebeu outro nome enquanto
         * o SVG carregava, não atualiza o estado.
         */
        if (cancelled) {
          return
        }

        const parser = new DOMParser()

        const doc = parser.parseFromString(
          svgText,
          'image/svg+xml'
        )

        /*
         * Verifica erro de parsing.
         */
        const parserError =
          doc.querySelector('parsererror')

        if (parserError) {

          console.error(
            `Erro ao fazer parse do SVG "${nameProps}"`
          )

          setSvgElement(null)

          return
        }

        const svg = doc.querySelector('svg')

        if (!svg) {

          console.error(
            `SVG "${nameProps}" não possui elemento <svg>`
          )

          setSvgElement(null)

          return
        }

        /*
         * Converte os atributos do <svg>.
         */
        const svgProps =
          convertAttributes(svg)

        /*
         * Mantém a classe original do SVG
         * e adiciona a classe recebida.
         *
         * Exemplo:
         *
         * SVG:
         * class="spinner"
         *
         * Component:
         * className="w-5 h-5"
         *
         * Resultado:
         * class="spinner w-5 h-5"
         */
        if (className) {

          svgProps.className = [
            svgProps.className,
            className
          ]
            .filter(Boolean)
            .join(' ')
        }

        /*
         * Converte TODOS os elementos
         * dentro do <svg> recursivamente.
         *
         * Isso preserva estruturas como:
         *
         * <svg>
         *   <g>
         *     <g>
         *       <path />
         *     </g>
         *   </g>
         *
         * além de:
         *
         * <defs>
         * <linearGradient>
         * <clipPath>
         * <mask>
         * <filter>
         * <use>
         */
        const children: JSX.Element[] = []

        svg.childNodes.forEach((node, index) => {

          if (node.nodeType !== Node.ELEMENT_NODE) {
            return
          }

          children.push(
            convertElement(
              node as Element,
              index
            )
          )
        })

        /*
         * Cria o <svg> final.
         */
        const element = React.createElement(
          'svg',
          svgProps,
          ...children
        )

        if (!cancelled) {
          setSvgElement(element)
        }

      } catch (error) {

        console.error(
          `Erro ao carregar SVG "${nameProps}":`,
          error
        )

        if (!cancelled) {
          setSvgElement(null)
        }
      }
    }

    loadSvg(name)

    /*
     * Evita atualizar o estado depois
     * que o componente foi desmontado.
     */
    return () => {
      cancelled = true
    }

  }, [name, className])

  return svgElement
}

export default Svg