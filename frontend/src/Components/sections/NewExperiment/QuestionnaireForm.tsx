import type { SelectedQuestionnaire } from "../../../context/types";
import { useLanguage } from "../../../context/LanguageContext";
import H2 from "../../UI/Tags/H2";
import QuestionnaireList from "./QuestionnaireList";
import AddQuestionnaire from "./AddQuestionnaire";

type Props = {
  selected: SelectedQuestionnaire[];
  setSelected: React.Dispatch<React.SetStateAction<SelectedQuestionnaire[]>>;
  onAdd: (questionnaire: SelectedQuestionnaire) => void;
};

const QuestionnaireForm = ({ selected, setSelected, onAdd }: Props) => {
  const { t } = useLanguage();
  const { language } = useLanguage();

  return (
    <section className="bg-[#FFFFFF] border-[1px] border-[solid] border-[#D9DDE3] rounded-[12px] p-[24px] flex flex-col gap-[20px]">
      {H2(t("questionnaire"))}
      <p className="m-0 text-[14px] text-[#5B6470]">
        {t("questionnaireDescription")}
      </p>
      <QuestionnaireList selected={selected} setSelected={setSelected} />
      <AddQuestionnaire
        language={language}
        onAdd={(q) => onAdd({ questionnaire: q, occasion: "pre" })}
      />
    </section>
  );
};

export default QuestionnaireForm;
