import { useId } from 'react'

export default function Input({  label, error, ...props }) {
    const generatedId = useId()
    const id = props.id ?? generatedId
    const errorId = `${id}-error`

    return (
        <label className="field" htmlFor={id}>
            {label}
            <input {...props} id={id} aria-invalid={error ? 'true' : undefined}
                aria-describedby={error ? errorId : undefined} />{
                error && <span id={errorId} className="field-error" role="alert">{error}</span>
            }
        </label>
    );
}
