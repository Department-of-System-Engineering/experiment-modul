import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { createSession, getExperiment } from "../../context/experiment-api";
import { getQuestionnaires } from "../../context/questionnaire-api";
import type { Experiment } from "../../context/types";
// import type { Questionnaire } from "../../context/questionnaire-api";
import Label from "../UI/Tags/Label";
import Spinner from "../UI/Spinner";

const StartExperiment = () => {
  const { t } = useLanguage();
  const { param: experimentId } = useParams<{ param: string }>();
  const navigate = useNavigate();

  const [pseudonym, setPseudonym] = useState("");
  const [language, setLanguage] = useState<"hu" | "en">("hu");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [experiment, setExperiment] = useState<Experiment | null>(null);
  const [availableLanguages, setAvailableLanguages] = useState<string[]>([
    "hu",
    "en",
  ]);

  useEffect(() => {
    if (!experimentId) return;
    void (async () => {
      const exp = await getExperiment(experimentId);
      setExperiment(exp);

      try {
        const allQuestionnaires = await getQuestionnaires();
        const langs = exp.questionnaires
          .map((q) => {
            const qd = allQuestionnaires.find(
              (qd) => qd.id === q.questionnaire_id,
            );
            return qd?.versions.at(-1)?.languages ?? ["hu", "en"];
          })
          .reduce(
            (acc, langs) => acc.filter((l) => langs.includes(l)),
            ["hu", "en"],
          );
        setAvailableLanguages(langs);
        if (!langs.includes(language)) setLanguage(langs[0] as "hu" | "en");
      } catch {
        // If the questionnaire module is unavailable, the language will remain hu/en
      }
    })();
  }, [experimentId]);

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (!experimentId || !pseudonym.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const session = await createSession(experimentId, {
        participant_pseudonym: pseudonym.trim(),
        language,
      });
      void navigate(`/session/${session.id}/info`, {
        state: { language: language },
      });
    } catch {
      setError("Hiba történt az indítás során.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="min-h-[720px] bg-[#F4F5F7] font-['IBM_Plex_Sans',_system-ui,_sans-serif] text-[#1B1F24]">
      <main className="max-w-[640px] mx-[auto] my-[0] px-[24px] py-[40px] flex flex-col gap-[24px]">
        <form onSubmit={handleSubmit} className="flex flex-col gap-[24px]">
          <section className="bg-[#FFFFFF] border-[1px] border-[solid] border-[#D9DDE3] rounded-[12px] p-[24px] flex flex-col gap-[20px]">
            <div className="flex flex-col gap-[4px]">
              <div className="text-[13px] text-[#5B6470]">
                {t("experiment")}
              </div>
              <div className="text-[18px] font-semibold">
                {experiment?.name}
              </div>
              <div className="text-[14px] text-[#3D4550]">
                {t("information")} → {t("consent")} →{" "}
                {experiment?.questionnaires
                  .toSorted((a, b) => a.position - b.position)
                  .map((q) => q.questionnaire_id)
                  .join(" → ")}
              </div>
            </div>
            <div className="flex flex-col gap-[8px]">
              {Label("pseudonym", t("pseudonym"))}
              <input
                id="pseudonym"
                type="text"
                value={pseudonym}
                onChange={(e) => setPseudonym(e.target.value)}
                required
                className="min-h-[44px] px-[12px] border-[1px] border-[solid] border-[#C3C9D1] rounded-[8px] [font:inherit] text-[15px] text-[#1B1F24]"
              />
            </div>
            <div className="flex flex-col gap-[8px]">
              {Label("language", t("selectLanguage"))}
              <select
                id="language"
                value={language}
                onChange={(e) => setLanguage(e.target.value as "hu" | "en")}
                className="min-h-[44px] px-[10px] border-[1px] border-[solid] border-[#C3C9D1] rounded-[8px] [font:inherit] text-[15px] bg-[#FFFFFF]"
              >
                {availableLanguages.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            {error && <p className="text-[14px] text-[#B42318]">{error}</p>}
          </section>
          <div className="flex justify-end gap-[12px]">
            <button
              type="button"
              onClick={() => void navigate("/")}
              className="inline-flex items-center min-h-[44px] px-[20px] border-[1px] border-[solid] border-[#C3C9D1] rounded-[8px] bg-[#FFFFFF] text-[#1B1F24] text-[15px] font-medium"
            >
              {t("cancel")}
            </button>
            <button
              type="submit"
              disabled={loading || !pseudonym.trim()}
              className="inline-flex items-center min-h-[44px] px-[24px] rounded-[8px] bg-[#2457C5] text-[#FFFFFF] text-[15px] font-medium disabled:opacity-50"
            >
              {t("startSession")}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default StartExperiment;
