import { useLanguage } from "../../../context/LanguageContext";
import type { Questionnaire } from "../../../context/types";

type QuestionnaireOccasion = "pre" | "post" | "between_cycles";

interface Props {
  questionnaire: Questionnaire;
  position: number;
  occasion: QuestionnaireOccasion;
  onOccasionChange: (occasion: QuestionnaireOccasion) => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
  language: string;
}

const QuestionnaireListElement = ({
  questionnaire,
  position,
  occasion,
  onOccasionChange,
  onMoveUp,
  onMoveDown,
  onRemove,
  language,
}: Props) => {
  const { t } = useLanguage();
  const name =
    questionnaire.name[language] || questionnaire.name["en"] || "Unnamed";

  return (
    <div className="flex items-center gap-[16px] px-[16px] py-[12px] border-b-[1px] border-[#D9DDE3] flex-wrap last:border-b-0">
      <div className="w-[28px] font-semibold text-[#5B6470]">{position}.</div>
      <div className="flex-[1_1_240px] flex flex-col gap-[2px]">
        <div className="font-medium">{name}</div>
        <div className="text-[13px] text-[#5B6470]">{questionnaire.id}</div>
      </div>
      <div className="flex items-center gap-[8px]">
        <label className="text-[13px] text-[#5B6470]">{t("occasion")}</label>
        <select
          value={occasion}
          onChange={(e) =>
            onOccasionChange(
              e.target.value as "pre" | "post" | "between_cycles",
            )
          }
          className="min-h-[44px] px-[10px] border-[1px] border-[solid] border-[#C3C9D1] rounded-[8px] [font:inherit] text-[14px] bg-[#FFFFFF]"
        >
          <option value="pre">pre</option>
          <option value="post">post</option>
          <option value="between_cycles">between_cycles</option>
        </select>
      </div>
      <div className="flex gap-[4px]">
        <button
          type="button"
          aria-label="Feljebb"
          onClick={onMoveUp}
          className="w-[44px] h-[44px] border-[1px] border-[solid] border-[#C3C9D1] rounded-[8px] bg-[#FFFFFF] text-[#1B1F24] flex items-center justify-center"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M4 10l4-4 4 4" />
          </svg>
        </button>
        <button
          type="button"
          aria-label="Lejjebb"
          onClick={onMoveDown}
          className="w-[44px] h-[44px] border-[1px] border-[solid] border-[#C3C9D1] rounded-[8px] bg-[#FFFFFF] text-[#1B1F24] flex items-center justify-center"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M4 6l4 4 4-4" />
          </svg>
        </button>
        <button
          type="button"
          aria-label="Törlés"
          onClick={onRemove}
          className="w-[44px] h-[44px] border-[1px] border-[solid] border-[#C3C9D1] rounded-[8px] bg-[#FFFFFF] text-[#1B1F24] flex items-center justify-center"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M3 4h10M6 4V2.5h4V4M5 4l.6 9h4.8L11 4" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default QuestionnaireListElement;
