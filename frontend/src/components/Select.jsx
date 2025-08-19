import styles from "./Input.module.css";

export default function Select({ 
  label, 
  error, 
  className, 
  options = [], 
  ...props 
}) {
  return (
    <div className={styles.wrapper}>
      {label && <label className={styles.label}>{label}</label>}
      
      <select 
        className={`${styles.input} ${className || ""}`} 
        {...props}
      >
        <option value="">Bitte auswählen...</option>
        {options.map((option, index) => (
          <option key={index} value={option.value || option}>
            {option.label || option}
          </option>
        ))}
      </select>
      
      {error && <div className={styles.error}>{error}</div>}
    </div>
  );
}

