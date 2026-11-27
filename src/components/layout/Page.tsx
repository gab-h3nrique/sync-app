import type React from "react";

interface Props {
    children: React.ReactNode;
    className?: string;
    rest?: React.ComponentProps<'main'>;
}

export default function Page(props: Props) {

    const { children, className, ...rest } = props;

    return (

        <Body>

            <div className={`page-component flex w-full h-full background-1 text-white ${className || ''}`} {...rest}>

                {children}

            </div>

        </Body>

    )

}

function Body({ children }: { children: React.ReactNode }) {

    return (

        <div className="flex w-screen h-screen background-1">

            {children}

        </div>

    )

}