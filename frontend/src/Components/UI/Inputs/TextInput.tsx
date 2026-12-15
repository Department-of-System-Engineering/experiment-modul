import { useState } from "react";

export interface TextInputProps {
  regularInput: boolean;
  id: string;
  type?: string;
  row?: number;
  required?: boolean;
  placeholder: string;
  value?: string;
  onChange?: (value: string) => void;
}

const TextInput = ({
  regularInput,
  id,
  type,
  row,
  required,
  placeholder,
  value,
  onChange,
}: TextInputProps) => {
  const [internal, setInternal] = useState<string>("");
  const controlled = value !== undefined && onChange !== undefined;

  return regularInput ? (
    <input
      id={id}
      type={type}
      value={controlled ? value : internal}
      required={required}
      placeholder={placeholder}
      onChange={(e) =>
        controlled ? onChange(e.target.value) : setInternal(e.target.value)
      }
      className="min-h-[44px] px-[12px] py-[0] border-[1px] border-[solid] border-[#C3C9D1] rounded-[8px] [font:inherit] text-[15px] text-[#1B1F24]"
    />
  ) : (
    <textarea
      id={id}
      rows={row}
      value={controlled ? value : internal}
      required={required}
      placeholder={placeholder}
      onChange={(e) =>
        controlled ? onChange(e.target.value) : setInternal(e.target.value)
      }
      className="px-[12px] py-[10px] border-[1px] border-[solid] border-[#C3C9D1] rounded-[8px] [font:inherit] text-[15px] text-[#5B6470] resize-y"
    />
  );
};

export default TextInput;
