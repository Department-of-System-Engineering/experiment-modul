import { useState, useEffect } from "react";
import { useLanguage } from "../../../context/LanguageContext";
import { getQuestionnaires } from "../../../context/questionnaire-api";
import type { Questionnaire } from "../../../context/types";

type Props = {
  language: string;
  onAdd: (questionnaire: Questionnaire) => void;
};

const AddQuestionnaire = ({ language, onAdd }: Props) => {
  const { t } = useLanguage();
  const [questionnaires, setQuestionnaires] = useState<Questionnaire[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");

  useEffect(() => {
    void (async () => {
      try {
        const data = await getQuestionnaires();
        setQuestionnaires(data);
        if (data.length > 0) {
          setSelectedId(data[0].id);
        }
      } catch (error) {
        console.error("Error fetching questionnaires:", error);
      }
    })();
  }, []);

  const handleAdd = () => {
    const questionnaire = questionnaires.find((q) => q.id === selectedId);
    if (questionnaire) onAdd(questionnaire);
  };

  return (
    <div className="flex items-end gap-[12px] flex-wrap">
      <div className="flex-[1_1_320px] flex flex-col gap-[8px]">
        <label htmlFor="add" className="text-[14px] font-medium">
          {t("addQuestionnaire")}
        </label>
        <select
          id="add"
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="min-h-[44px] px-[10px] border-[1px] border-[solid] border-[#C3C9D1] rounded-[8px] [font:inherit] text-[14px] bg-[#FFFFFF]"
        >
          {questionnaires.length === 0 ? (
            <option>{t("selectFromQuestionnaireModule")}</option>
          ) : (
            questionnaires.map((q) => (
              <option key={q.id} value={q.id}>
                {q.name[language] ?? q.name["en"] ?? q.id}
              </option>
            ))
          )}
        </select>
      </div>
      <button
        type="button"
        className="min-h-[44px] px-[20px] border-[1px] border-[solid] border-[#2457C5] rounded-[8px] bg-[#FFFFFF] text-[#2457C5] [font:inherit] text-[15px] font-medium"
        onClick={handleAdd}
        disabled={!selectedId}
      >
        {t("addQuestionnaire2")}
      </button>
    </div>
  );
};

export default AddQuestionnaire;
