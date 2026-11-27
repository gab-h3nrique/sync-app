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

function Text(props: Props) {

    return <ElementText {...props} type="text"/>

}

export default Text