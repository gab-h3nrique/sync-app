import type React from "react";
import Subtittle from "../elements/Subtittle";
import Button from "../elements/Button";
import { useNavigate } from "react-router";

interface Props {
    tittle?: string;
    children?: React.ReactNode;
    className?: string;
    rest?: React.ComponentProps<'div'>;
}

interface PropsHeader {
    tittle: string;
    className?: string;
    rest?: React.ComponentProps<'div'>;
}

function Content(props: Props) {

    const { tittle, children, className, ...rest } = props;

    return (

        <div className={`content-component flex w-full h-full overflow-y-auto overflow-x-hidden`}>

            <div className={`content-body flex flex-1 flex-col min-w-0 w-full p-3 gap-3 ${className || ''}`} {...rest}>

                {tittle && <Content.header tittle={tittle} />}

                {children}

            </div>

        </div>

    )

}

function Header(props: PropsHeader) {

    const navigate = useNavigate()

    const { tittle, className, ...rest } = props;

    return (


        <div className={`flex items-center gap-2 ${className || ''}`} {...rest}>

            <Button type="2" icon="chevron-left" className="border-none! p-0!" onClick={() => navigate(-1)} aria-label="Voltar"/>

            <Subtittle>{tittle}</Subtittle>

        </div>

    )

}

Content.header = Header

export default Content