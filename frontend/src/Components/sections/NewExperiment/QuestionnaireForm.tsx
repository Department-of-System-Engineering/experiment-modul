import type { SelectedQuestionnaire } from "../../../context/experimentTypes";
import { useLanguage } from "../../../context/LanguageContext";
import H2 from "../../UI/Tags/H2";
import QuestionnaireList from "./QuestionnaireList";
import AddQuestionnaire from "./AddQuestionnaire";

type Props = {
  selected: SelectedQuestionnaire[];
  setSelected: React.Dispatch<React.SetStateAction<SelectedQuestionnaire[]>>;
};

const QuestionnaireForm = ({ selected, setSelected }: Props) => {
  const { t } = useLanguage();

  return (
    <section className="bg-[#FFFFFF] border-[1px] border-[solid] border-[#D9DDE3] rounded-[12px] p-[24px] flex flex-col gap-[20px]">
      {H2(t("questionnaire"))}
      <p className="m-0 text-[14px] text-[#5B6470]">
        {t("questionnaireDescription")}
      </p>
      <QuestionnaireList selected={selected} setSelected={setSelected} />
      <AddQuestionnaire
        onAdd={(q) =>
          setSelected((prev) => [
            ...prev,
            { questionnaire: q, occasion: "pre" },
          ])
        }
      />
    </section>
  );
};

export default QuestionnaireForm;
