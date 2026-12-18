import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { getSession, getExperiment } from "../../context/experiment-api";
import type { Experiment } from "../../context/types";
import StepIndicator from "../UI/StepIndicator";
import Spinner from "../UI/Spinner";

const InformationScreen = () => {
  const { session_id } = useParams<{ session_id: string }>();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const location = useLocation();
  const { language, setLanguage } = useLanguage();

  const [experiment, setExperiment] = useState<Experiment | null>(null);

  useEffect(() => {
    if (!session_id) return;
    void (async () => {
      const s = await getSession(session_id);
      const exp = await getExperiment(s.experiment_id);
      setExperiment(exp);
    })();
  }, [session_id]);

  useEffect(() => {
    const state = location.state as { language: "hu" | "en" };
    if (state.language) {
      setLanguage(state.language);
    }
  }, [location.state, setLanguage]);

  if (!experiment) return <Spinner />;

  return (
    <div className="min-h-[800px] bg-[#F4F5F7] font-['IBM_Plex_Sans',_system-ui,_sans-serif] text-[#1B1F24] flex flex-col">
      <div className="max-w-[760px] w-full mx-auto px-[24px] pt-[8px] box-border">
        <StepIndicator
          steps={[
            { label: `1. ${t("information")}`, active: true },
            { label: `2. ${t("consent")}`, active: false },
            { label: `3. ${t("demographics")}`, active: false },
            { label: `4. ${t("questionnaires")}`, active: false },
          ]}
        />
      </div>
      <main className="max-w-[760px] w-full mx-auto px-[24px] py-[24px] box-border flex flex-col gap-[24px] flex-1">
        <section className="bg-[#FFFFFF] border-[1px] border-[solid] border-[#D9DDE3] rounded-[12px] p-[40px] flex flex-col gap-[20px]">
          <h1 className="m-[0] text-[30px] font-semibold">
            {t("information")}
          </h1>
          <div className="text-[18px] leading-[1.6] text-[#3D4550] min-h-[280px]">
            {experiment?.information_text ?? ""}
          </div>
        </section>
        <div className="flex justify-end">
          <button
            onClick={() =>
              void navigate(`/session/${session_id}/consent`, {
                state: { language: language },
              })
            }
            className="inline-flex items-center min-h-[52px] px-[32px] rounded-[8px] bg-[#2457C5] text-[#FFFFFF] text-[17px] font-medium"
          >
            {t("next")}
          </button>
        </div>
      </main>
    </div>
  );
};

export default InformationScreen;
