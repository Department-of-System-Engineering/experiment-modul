type Step = {
  label: string;
  active: boolean;
};

type Props = {
  steps: Step[];
};

const StepIndicator = ({ steps }: Props) => {
  return (
    <ol className="m-[0] p-[0] list-none flex gap-[8px] flex-wrap text-[14px]">
      {steps.map((step) => (
        <li
          key={step.label}
          className={`px-[12px] py-[6px] rounded-[999px] ${
            step.active
              ? "bg-[#2457C5] text-[#FFFFFF] font-medium"
              : "bg-[#FFFFFF] border-[1px] border-[solid] border-[#D9DDE3] text-[#3D4550]"
          }`}
        >
          {step.label}
        </li>
      ))}
    </ol>
  );
};

export default StepIndicator;
