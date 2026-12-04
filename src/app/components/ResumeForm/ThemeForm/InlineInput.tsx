interface InputProps<K extends string, V extends string> {
  label: string;
  labelClassName?: string;
  name: K;
  value?: V;
  placeholder: string;
  inputStyle?: React.CSSProperties;
  swatchColor?: string;
  onChange: (name: K, value: V) => void;
}

export const InlineInput = <K extends string>({
  label,
  labelClassName,
  name,
  value = "",
  placeholder,
  inputStyle = {},
  swatchColor,
  onChange,
}: InputProps<K, string>) => {
  return (
    <label
      className={`flex items-center gap-2 text-base font-medium text-ink ${labelClassName}`}
    >
      <span className="w-28">{label}</span>
      <input
        type="text"
        name={name}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(name, e.target.value)}
        className="w-[5rem] border-b border-rule bg-transparent text-center font-semibold leading-3 text-ink outline-none focus:border-ink"
        style={inputStyle}
      />
      {swatchColor && (
        <span
          className="h-5 w-5 rounded-[3px] ring-1 ring-ink/25"
          style={{ backgroundColor: swatchColor }}
          aria-hidden="true"
        />
      )}
    </label>
  );
};
