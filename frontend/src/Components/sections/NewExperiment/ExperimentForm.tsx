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
        {TextInput({
          regularInput: true,
          id: "name",
          type: "text",
          placeholder: t("experimentNamePlaceholder"),
          value: name,
          onChange: onNameChange,
        })}
      </div>
      <div className="flex flex-col gap-[8px]">
        {Label("ethics", t("ethicsNumber"))}
        {TextInput({
          regularInput: true,
          id: "ethics",
          type: "text",
          required: true,
          placeholder: t("ethicsPlaceholder"),
          value: ethics,
          onChange: onEthicsChange,
        })}
        <div className="text-[13px] text-[#5B6470]">{t("required")}</div>
      </div>
      <div className="flex flex-col gap-[8px]">
        {Label("info", t("information"))}
        {TextInput({
          regularInput: false,
          id: "info",
          row: 5,
          placeholder: t("informationPlaceholder"),
          value: information,
          onChange: onInformationChange,
        })}
      </div>
    </section>
  );
};

export default ExperimentForm;
