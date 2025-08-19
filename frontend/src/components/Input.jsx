import styles from "./Input.module.css"

export default function Input({ label, error, className, ...props }) {
    return (
        <div className={styles.wrapper}>
            {label && (
                <label className={styles.label}>
                    {label}
                </label>
            )}
            <input className={`${styles.input} ${className || ''}`} {...props} />
            {error && <div className={styles.error}>{error}</div>}
        </div>
    )
}
