import { useLanguage } from "../../../context/LanguageContext";
import type { SelectedQuestionnaire } from "../../../context/types";
import QuestionnaireListElement from "./QuestionnaireListElement";

type Props = {
  selected: SelectedQuestionnaire[];
  setSelected: React.Dispatch<React.SetStateAction<SelectedQuestionnaire[]>>;
};

const QuestionnaireList = ({ selected, setSelected }: Props) => {
  const { t } = useLanguage();
  const { language } = useLanguage();

  const handleOccasionChange = (
    index: number,
    occasion: "pre" | "post" | "between_cycles",
  ) => {
    setSelected((prev) =>
      prev.map((item, i) => (i === index ? { ...item, occasion } : item)),
    );
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    setSelected((prev) => {
      const next = [...prev];
      [next[index - 1], next[index]] = [next[index], next[index - 1]];
      return next;
    });
  };

  const handleMoveDown = (index: number) => {
    setSelected((prev) => {
      if (index === prev.length - 1) return prev;
      const next = [...prev];
      [next[index], next[index + 1]] = [next[index + 1], next[index]];
      return next;
    });
  };

  const handleRemove = (index: number) => {
    setSelected((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="flex flex-col border-[1px] border-[solid] border-[#D9DDE3] rounded-[8px]">
      {selected.length === 0 ? (
        <p className="m-0 p-[16px] text-[14px] text-[#5B6470]">
          {t("noQuestionnaires")}
        </p>
      ) : (
        selected.map((item, index) => (
          <QuestionnaireListElement
            key={`${item.questionnaire.id}-${index}`}
            questionnaire={item.questionnaire}
            position={index + 1}
            occasion={item.occasion}
            onOccasionChange={(occasion) =>
              handleOccasionChange(index, occasion)
            }
            onMoveUp={() => handleMoveUp(index)}
            onMoveDown={() => handleMoveDown(index)}
            onRemove={() => handleRemove(index)}
            language={language}
          />
        ))
      )}
    </div>
  );
};

export default QuestionnaireList;
