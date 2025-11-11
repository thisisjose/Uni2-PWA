const InputField = ({ label, type, value, onChange }) => (
    <div>
        <label>{label}</label>
        <input 
            type={type}
            value={value}
            onChange={onChange}
            aria-label={label}
        />
    </div>
);

export default InputField