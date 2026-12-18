import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { confirmConsent } from "../../context/experiment-api";
import StepIndicator from "../UI/StepIndicator";
import Spinner from "../UI/Spinner";

const ConsentScreen = () => {
  const { session_id } = useParams<{ session_id: string }>();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const location = useLocation();
  const { setLanguage } = useLanguage();

  const [checked, setChecked] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const state = location.state as { language: "hu" | "en" };
    if (state.language) {
      setLanguage(state.language);
    }
  }, [location.state, setLanguage]);

  const handleNext = async () => {
    if (!session_id || !checked) return;
    setLoading(true);
    try {
      await confirmConsent(session_id);
      void navigate(`/session/${session_id}/demographics`);
    } catch {
      // stays on the page
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="min-h-[800px] bg-[#F4F5F7] font-['IBM_Plex_Sans',_system-ui,_sans-serif] text-[#1B1F24] flex flex-col">
      <div className="flex justify-end p-[16px_24px_0]">
        {/* nyelvváltó majd ide kerül */}
      </div>
      <div className="max-w-[760px] w-full mx-auto px-[24px] pt-[8px] box-border">
        <StepIndicator
          steps={[
            { label: `1. ${t("information")}`, active: false },
            { label: `2. ${t("consent")}`, active: true },
            { label: `3. ${t("demographics")}`, active: false },
            { label: `4. ${t("questionnaires")}`, active: false },
          ]}
        />
      </div>
      <main className="max-w-[760px] w-full mx-auto px-[24px] py-[24px] box-border flex flex-col gap-[24px] flex-1">
        <section className="bg-[#FFFFFF] border-[1px] border-[solid] border-[#D9DDE3] rounded-[12px] p-[40px] flex flex-col gap-[24px]">
          <h1 className="m-[0] text-[30px] font-semibold">{t("consent")}</h1>
          <p className="m-[0] text-[18px] leading-[1.6] text-[#3D4550]">
            {t("consentDescription")}
          </p>
          <label className="flex items-start gap-[14px] p-[18px_20px] border-[1px] border-[solid] border-[#C3C9D1] rounded-[10px] text-[18px] leading-[1.5] cursor-pointer">
            <input
              type="checkbox"
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
              className="w-[24px] h-[24px] mt-[2px] accent-[#2457C5] flex-none"
            />
            <span>{t("consentCheckbox")}</span>
          </label>
        </section>
        <div className="flex justify-end">
          <button
            onClick={() => void handleNext()}
            disabled={!checked || loading}
            className="inline-flex items-center min-h-[52px] px-[32px] rounded-[8px] bg-[#2457C5] text-[#FFFFFF] text-[17px] font-medium disabled:opacity-50"
          >
            {t("next")}
          </button>
        </div>
      </main>
    </div>
  );
};

export default ConsentScreen;
