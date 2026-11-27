import React, { useRef, useState } from 'react'
import Text from './Text'
import Svg from './Svg'
import { Popover } from './Popover' // Importa nosso portal genérico

const SELECT_CLASS = 'flex background-2 border-1 py-1.5 px-2.5 gap-2 rounded-[.6rem] button-effect relative cursor-pointer'

export interface Props {
  value?: any
  onSelect?: (value: any) => void
  onChange?: (value: any) => void
  onOpen?: (v?: any) => any
  onClose?: (v?: any) => any
  options: any[]
  multiple?: boolean

  placeholder?: string
  className?: string
  style?: React.CSSProperties
  disabled?: boolean

  startIconName?: string
  labelName?: string
  legendName?: string
  valueName?: string
  icon?: string
}

const returnLabel = (option: any, labelName?: string) => labelName ? option[labelName] : option

const verifySelected = (value: any, option: any, valueName?: string) => valueName ? option[valueName] == value : option == value

function verifyMultpleSelected(value: any, option: any, valueName?: string) {

  const currentValue = Array.isArray(value) ? value : []

  return valueName ? currentValue.some((v: any) => v == option[valueName]) : currentValue.some((v:any) => v == option)

}

function isSelected(value: any, option: any, valueName?: string, multiple?: boolean) {

  if(!multiple) return verifySelected(value, option, valueName)

  return verifyMultpleSelected(value, option, valueName)

}

const handleValue = (option: any, valueName?: string) => valueName ? option[valueName] : option

function handleMultipleValue(value: any, option: any, valueName?: string) {

  const currentArray: any[] = Array.isArray(value) ? value : []

  const optionValue = handleValue(option, valueName)

  const exists = currentArray.some((v: any) => v == optionValue)

  if(!exists) return [...currentArray, optionValue]

  return currentArray.filter((v: any) => v != optionValue)

} 

const returnValue = (value: any, option: any, valueName?: string, multiple?: boolean) => multiple ? handleMultipleValue(value, option, valueName) : handleValue(option, valueName)














export default function Select(props: Props) {

  const { value, onSelect, onChange, onOpen, onClose, options, multiple, className, style, placeholder, disabled, labelName, valueName, icon, ...rest } = props

  const [isOpen, setIsOpen] = useState(false)
  const triggerRef = useRef<HTMLDivElement>(null)

  function handleClose() {

    if(disabled) return

    if (onClose) onClose()
      
    setIsOpen(false)

  }

  function handleOpen() {

    if(disabled) return

    if (onOpen) onOpen()
      
    setIsOpen(true)

  }

  const handleOpenClose = () => isOpen ? handleClose() : handleOpen()

  function handleSelectOption(option: any) {

    if (onChange) onChange(option)

    if (onSelect) onSelect(option)

    if (!multiple) handleClose()

  }

  const returnLabel = () => {

    if(!value) return null

    if(!multiple) {

      const option = options.find((option: any) => isSelected(value, option, valueName, multiple))

      return option ? handleValue(option, labelName) : null

    }

    const selectedOptions = options.filter((option: any) => isSelected(value, option, valueName, multiple))

    return selectedOptions.map((option: any) => handleValue(option, labelName)).join(', ')

  }

  return (

    <>
    
      <article ref={triggerRef} onClick={handleOpenClose} className={`${SELECT_CLASS} ${className}`} style={style} {...rest}>

        <Text className="truncate">{returnLabel() || placeholder || '. . .'}</Text>
        {/* <Text className={`truncate ${isSelected(value, option, valueName, multiple) ? 'text-color-1' : 'text-1'}`}>{ returnLabel(option, labelName) }</Text> */}

        <Svg name="chevron-down" className={`duration-150 fill-1 h-5 w-5 ${isOpen ? '-rotate-180' : ''}`} />
          
      </article>

      {/* Uso do Nosso Popover Genérico */}
      {/* matchTriggerWidth faz as opções terem no mínimo o mesmo tamanho do botão */}
      <Popover isOpen={isOpen} onClose={handleClose} triggerRef={triggerRef} matchTriggerWidth >

        <OptionsList {...props} onChange={handleSelectOption}/>

      </Popover>

    </>

  )

}

const OPTIONS_CLASS = 'w-40 max-h-60 border-1 background-2 rounded-2xl p-2 overflow-y-auto shadow-xl flex flex-col gap-1'

const ITEM_OPTION_CLASS = 'flex flex-1 gap-2 cursor-pointer rounded-xl p-2 text-white button-effect'

// Componente simples só pra renderizar a lista
function OptionsList(props: Props) {

  const { value, onChange, options, multiple, className, style, placeholder, disabled, labelName, valueName, icon, ...rest } = props

  function select(option: any) {

    const result = returnValue(value, option, valueName, multiple)

    if (onChange) onChange(result)

  }

  return (

    <div className={OPTIONS_CLASS}>

      {options?.map((option: any, index: number) => (

        <div key={index} onClick={() => select(option)} className={ITEM_OPTION_CLASS}>

          <Text className={`truncate ${isSelected(value, option, valueName, multiple) ? 'text-color-1' : 'text-1'}`}>{ returnLabel(option, labelName) }</Text>

          {icon && <Svg name={icon} className={`ml-auto h-5 w-5 ${isSelected(value, option, valueName, multiple) ? 'fill-color-1' : 'fill-1'}`} />}

          {!icon && isSelected(value, option, valueName, multiple) && <Svg name="square-check" className="ml-auto h-5 w-5 fill-color-1" />}

        </div>

      ))}

    </div>

  )

}





