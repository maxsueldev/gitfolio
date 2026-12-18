interface IInputProps {
  placeholder: string;
  value: string;
  className?: string;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
}

// Input usado para buscar usuário e buscar projeto(s)
const Input = ({ placeholder, value, className, onChange }: IInputProps) => {
  return (
    <input
      className={`py-2 px-5 w-full rounded-xl bg-white text-muted-foreground border border-border placeholder-muted-foreground ${className}`}
      type="text"
      placeholder={placeholder}
      value={value}
      onChange={onChange}
    />
  );
};

export default Input;
