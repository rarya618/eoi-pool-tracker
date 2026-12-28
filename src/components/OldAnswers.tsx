import { CheckRow, SelectRow } from "./AnswerRows";
import {
  additionalPointsOptions,
  ageOptions,
  calculatePoints,
  employmentAustralianOptions,
  employmentOverseasOptions,
  englishOptions,
  nominationOptions,
  partnerOptions,
  qualificationOptions,
  type CalculatorInputs,
} from "../lib/points";

export default function OldAnswers({
  inputs,
  onChange,
}: {
  inputs: CalculatorInputs;
  onChange: (patch: Partial<CalculatorInputs>) => void;
}) {
  const result = calculatePoints(inputs);
  const overseas = employmentOverseasOptions.find((o) => o.value === inputs.employmentOverseas)?.points ?? 0;
  const australian = employmentAustralianOptions.find((o) => o.value === inputs.employmentAustralian)?.points ?? 0;
  const capped = overseas + australian > result.employment;

  return (
    <>
      <SelectRow
        label="Age when invited"
        factor="age"
        points={String(result.age)}
        value={inputs.ageBracket}
        options={ageOptions}
        onChange={(ageBracket) => onChange({ ageBracket })}
      />
      <SelectRow
        label="English"
        factor="english"
        points={String(result.english)}
        value={inputs.english}
        options={englishOptions}
        onChange={(english) => onChange({ english })}
      />
      <SelectRow
        label="Skilled work outside Australia"
        hint="In the last 10 years."
        factor="work"
        points={String(overseas)}
        value={inputs.employmentOverseas}
        options={employmentOverseasOptions}
        onChange={(employmentOverseas) => onChange({ employmentOverseas })}
      />
      <SelectRow
        label="Skilled work in Australia"
        hint={
          capped
            ? `In the last 10 years. Work counts for ${result.employment} points at most, so ${overseas} + ${australian} adds ${result.employment}.`
            : "In the last 10 years."
        }
        factor="work"
        points={String(australian)}
        value={inputs.employmentAustralian}
        options={employmentAustralianOptions}
        onChange={(employmentAustralian) => onChange({ employmentAustralian })}
      />
      <SelectRow
        label="Highest qualification"
        factor="education"
        points={String(result.education)}
        value={inputs.qualification}
        options={qualificationOptions}
        onChange={(qualification) => onChange({ qualification })}
      />
      <SelectRow
        label="Partner"
        factor="partner"
        points={String(result.partner)}
        value={inputs.partnerStatus}
        options={partnerOptions}
        onChange={(partnerStatus) => onChange({ partnerStatus })}
      />
      <SelectRow
        label="Visa"
        factor="nomination"
        points={String(result.nomination)}
        value={inputs.nomination}
        options={nominationOptions}
        onChange={(nomination) => onChange({ nomination })}
      />

      <h3 className="mb-3 mt-10 text-lg font-bold">Extra points</h3>
      {additionalPointsOptions.map((o) => (
        <CheckRow
          key={o.key}
          label={o.label}
          hint={o.hint}
          points={o.points}
          checked={inputs[o.key]}
          onChange={(checked) => onChange({ [o.key]: checked })}
        />
      ))}
    </>
  );
}
