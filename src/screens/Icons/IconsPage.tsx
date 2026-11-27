import React, { Component, useState} from 'react'
import Page from '../../components/layout/Page';
import { useNavigate } from 'react-router';
import NavBar from '../../components/layout/NavBar';
import Content from '../../components/layout/Content';
import Select from '../../components/elements/Select';
import Tittle from '../../components/elements/Tittle';
import Legend from '../../components/elements/Legend';
import Subtittle from '../../components/elements/Subtittle';
import Text from '../../components/elements/Text';
import Toggle from '../../components/elements/Toggle';
import Svg from '../../components/elements/Svg';

const iconModules = import.meta.glob('../../assets/icons/*.svg')

// Exemplo de caminho: "../../assets/icons/chevron-right.svg" -> "chevron-right"
const availableIcons: string[] = Object.keys(iconModules).map((path) => path.split('/').pop()!.replace('.svg', ''))

interface Icon {
  name: string;
  svg: string;
}

export default function IconsPage() {

  const [ icons, setIcons ] = useState<string[]>(availableIcons)

  return (

    <Page>

      <NavBar/>

      <Content tittle="Ícones">

        <div className="flex flex-wrap gap-3 justify-center items-center">

          {icons.map((icon, i) => (

            <article key={i} className={`flex flex-col background-2 border-2 rounded-xl p-2 w-22 h-22 justify-center items-center gap-2`}>

              <Svg name={icon} className="h-8 w-8 fill-1"/>

              <Legend className="text-center">{ icon }</Legend>

            </article>

          ))}

        </div>
      </Content>

    </Page>

  )

}

