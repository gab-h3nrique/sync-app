import React, { useRef } from 'react'
import { Popover } from './Popover';
import ElementText from './ElementText';

// interface Props {
//     rest?: any
//     className?: string
//     style?: React.CSSProperties
//     children: React.ReactNode

// }

type Props = React.ComponentPropsWithoutRef<"p"> | any;

function Subtittle(props: Props) {

    return <ElementText {...props} type="subtittle"/>

}

export default Subtittle