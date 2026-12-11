import Label from "../../UI/Tags/Label";
import TextInput from "../../UI/Inputs/TextInput";
import { useLanguage } from "../../../context/LanguageContext";

type Props = {
  name: string;
  ethics: string;
  information: string;
  onNameChange: (value: string) => void;
  onEthicsChange: (value: string) => void;
  onInformationChange: (value: string) => void;
};

const ExperimentForm = ({
  name,
  ethics,
  information,
  onNameChange,
  onEthicsChange,
  onInformationChange,
}: Props) => {
  const { t } = useLanguage();

  return (
    <section className="bg-[#FFFFFF] border-[1px] border-[solid] border-[#D9DDE3] rounded-[12px] p-[24px] flex flex-col gap-[20px]">
      <div className="flex flex-col gap-[8px]">
        {Label("name", t("experimentName"))}
        {TextInput(
          true,
          "name",
          "text",
          undefined,
          undefined,
          t("experimentNamePlaceholder"),
          name,
          onNameChange,
        )}
      </div>
      <div className="flex flex-col gap-[8px]">
        {Label("ethics", t("ethicsNumber"))}
        {TextInput(
          true,
          "ethics",
          "text",
          undefined,
          true,
          t("ethicsPlaceholder"),
          ethics,
          onEthicsChange,
        )}
        <div className="text-[13px] text-[#5B6470]">{t("required")}</div>
      </div>
      <div className="flex flex-col gap-[8px]">
        {Label("info", t("information"))}
        {TextInput(
          false,
          "info",
          undefined,
          5,
          undefined,
          t("informationPlaceholder"),
          information,
          onInformationChange,
        )}
      </div>
    </section>
  );
};

export default ExperimentForm;
