import { CheckRow, SelectRow } from "./AnswerRows";
import { formatRange } from "../lib/gains";
import {
  ageOptions2027,
  calculatePoints2027,
  canClaimRegionalStudy,
  educationOptions2027,
  englishOptions2027,
  partnerOptions2027,
  stateGroupOptions2027,
  visaOptions2027,
  workOptions2027,
  type Inputs2027,
} from "../lib/points2027";

export default function NewAnswers({
  inputs,
  onChange,
}: {
  inputs: Inputs2027;
  onChange: (patch: Partial<Inputs2027>) => void;
}) {
  const result = calculatePoints2027(inputs);
  const regionalAvailable = canClaimRegionalStudy(inputs);
  const nominated = inputs.visa !== "189";

  return (
    <>
      <SelectRow
        label="Age when invited"
        factor="age"
        points={String(result.age)}
        value={inputs.age}
        options={ageOptions2027}
        onChange={(age) => onChange({ age })}
      />
      <SelectRow
        label="English"
        factor="english"
        points={String(result.english)}
        value={inputs.english}
        options={englishOptions2027}
        onChange={(english) => onChange({ english })}
      />
      <SelectRow
        label="Skilled work"
        hint="In the last 10 years, at least 24 months in total in your nominated occupation or a closely related one. Extra years don't add points."
        factor="work"
        points={String(result.work)}
        value={inputs.work}
        options={workOptions2027}
        onChange={(work) => onChange({ work })}
      />
      <SelectRow
        label="Education or priority skills"
        hint="Only your highest option counts. The occupations and conditions for the priority skills requirement haven't been published yet."
        factor="education"
        points={String(result.education)}
        value={inputs.education}
        options={educationOptions2027}
        onChange={(education) => onChange({ education })}
      />
      <SelectRow
        label="Partner"
        hint={
          inputs.partner === "single_or_citizen"
            ? undefined
            : "To claim points for a partner who isn't a citizen or PR, they must be applying for the same visa and be under 45 when you're invited."
        }
        factor="partner"
        points={String(result.partner)}
        value={inputs.partner}
        options={partnerOptions2027}
        onChange={(partner) => onChange({ partner })}
      />
      <SelectRow
        label="Visa"
        factor="nomination"
        points={nominated ? "" : "0"}
        value={inputs.visa}
        options={visaOptions2027}
        onChange={(visa) => onChange({ visa })}
      />
      {nominated && (
        <SelectRow
          label="State or territory group"
          hint="Which states and territories fall in each group hasn't been published yet, so your score shows as a range until you pick one."
          factor="nomination"
          points={formatRange(result.nomination)}
          value={inputs.stateGroup}
          options={stateGroupOptions2027}
          onChange={(stateGroup) => onChange({ stateGroup })}
        />
      )}

      <h3 className="mb-3 mt-10 text-lg font-bold">Extra points</h3>
      <CheckRow
        label="Australian study requirement"
        hint="At least 2 academic years of study in Australia, in English"
        points={5}
        checked={inputs.australianStudy}
        onChange={(australianStudy) => onChange({ australianStudy })}
      />
      <CheckRow
        label="Study in regional Australia"
        hint="Subclass 190 and 491 only. You must meet the Australian study requirement, and have studied and lived in a regional area"
        points={5}
        checked={inputs.regionalStudy && regionalAvailable}
        disabled={!regionalAvailable}
        onChange={(regionalStudy) => onChange({ regionalStudy })}
      />
      <CheckRow
        label="Credentialled community language"
        hint="NAATI accreditation as a translator or interpreter"
        points={5}
        checked={inputs.communityLanguage}
        onChange={(communityLanguage) => onChange({ communityLanguage })}
      />
    </>
  );
}
