

type Props = React.ComponentPropsWithoutRef<"hr"> | any;

export default function Hr({className, ...rest}: Props) {

    return <hr className={`${HR_CLASS} ${className || ''}`} {...rest}/>

}

const HR_CLASS = 'border-0 bg-(--border-1) min-h-px h-px w-full'