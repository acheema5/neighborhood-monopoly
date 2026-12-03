import { CheckIcon } from "./icons";

export function MerchantStepper({ steps, step }: { steps: string[]; step: number }) {
  return (
    <ol className="m-stepper" aria-label="Progress">
      {steps.map((label, i) => (
        <li key={label} className={i < step ? "m-stepper__done" : i === step ? "m-stepper__current" : ""}>
          <span className="m-stepper__dot">{i < step ? <CheckIcon /> : i + 1}</span>
          <span className="m-stepper__label">{label}</span>
        </li>
      ))}
    </ol>
  );
}
