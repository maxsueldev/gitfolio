interface IInputProps {
  placeholder: string;
  value: string;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
}

const Input = ({ placeholder, value, onChange }: IInputProps) => {
  return (
    <input
      className="py-1 px-5 w-full rounded-xl bg-white text-muted-foreground border border-border placeholder-muted-foreground"
      type="text"
      placeholder={placeholder}
      value={value}
      onChange={onChange}
    />
  );
};

export default Input;
