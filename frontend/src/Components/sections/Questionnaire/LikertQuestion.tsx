type Props = {
  item_id: string;
  text: string;
  scale: number;
  value: number | null;
  onChange: (item_id: string, value: number) => void;
};

const LikertQuestion = ({ item_id, text, scale, value, onChange }: Props) => {
  return (
    <div className="flex flex-col gap-[12px]">
      <p className="m-0 text-[16px] font-medium">{text}</p>
      <div className="flex gap-[8px]">
        {Array.from({ length: scale }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            onClick={() => onChange(item_id, n)}
            className={`w-[48px] h-[48px] rounded-[8px] border text-[16px] font-medium transition-colors
              ${
                value === n
                  ? "bg-[#1B1F24] text-white border-[#1B1F24]"
                  : "bg-white text-[#1B1F24] border-[#D9DDE3] hover:border-[#1B1F24]"
              }`}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
};

export default LikertQuestion;
