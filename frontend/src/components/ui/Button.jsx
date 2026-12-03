export default function Button({ variant = 'primary', children, ...props}){
    const btn = variant === 'secondary' ? 'btn btn-secondary' : 'btn';
    return <button className={btn} {...props}>{children}</button>;
}