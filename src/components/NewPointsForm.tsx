import { useMemo, useState } from "react";
import Icon from "./Icon";
import { Field, ScorePanel, Section, selectClass } from "./CalculatorParts";
import { PASS_MARK } from "../lib/points";
import {
  ageOptions2027,
  calculatePoints2027,
  canClaimRegionalStudy,
  defaultInputs2027,
  educationOptions2027,
  englishOptions2027,
  partnerOptions2027,
  stateGroupOptions2027,
  visaOptions2027,
  workOptions2027,
  type Inputs2027,
  type Range,
  type Result2027,
} from "../lib/points2027";

function Select<T extends string>({
  label,
  hint,
  value,
  options,
  onChange,
}: {
  label: string;
  hint?: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <Field label={label}>
      <select className={selectClass} value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      {hint && <span className="font-body-sm text-body-sm text-on-surface-variant block">{hint}</span>}
    </Field>
  );
}

function Checkbox({
  label,
  hint,
  checked,
  disabled = false,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label
      className={`flex items-start gap-3 p-3 border border-outline rounded-lg transition-colors ${
        disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer hover:bg-surface-container-low"
      }`}
    >
      <input
        type="checkbox"
        className="text-primary focus:ring-primary h-4 w-4 mt-0.5"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span>
        <span className="font-body-md text-body-md block">{label}</span>
        <span className="font-body-sm text-body-sm text-on-surface-variant">{hint}</span>
      </span>
    </label>
  );
}

function formatRange({ min, max }: Range): string {
  return min === max ? String(min) : `${min}–${max}`;
}

function verdictFor({ ageEligible, total }: Result2027): string {
  if (!ageEligible) return "Not eligible: you must be under 45 when invited";
  if (total.min >= PASS_MARK) return `Meets the current ${PASS_MARK}-point minimum`;
  if (total.max >= PASS_MARK) return `May meet the current ${PASS_MARK}-point minimum, depending on your state's group`;
  return `Below the current ${PASS_MARK}-point minimum`;
}

export default function NewPointsForm() {
  const [inputs, setInputs] = useState<Inputs2027>(defaultInputs2027);
  const result = useMemo(() => calculatePoints2027(inputs), [inputs]);
  const regionalAvailable = canClaimRegionalStudy(inputs);

  function set<K extends keyof Inputs2027>(key: K, value: Inputs2027[K]) {
    setInputs((prev) => ({ ...prev, [key]: value }));
  }

  const breakdown = [
    { label: "Age", value: result.age },
    { label: "English", value: result.english },
    { label: "Work experience", value: result.work },
    { label: "Education & priority skills", value: result.education },
    { label: "Additional", value: result.additional },
    { label: "Partner", value: result.partner },
    { label: "Nomination", value: formatRange(result.nomination) },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start">
      <div className="lg:col-span-8 space-y-8">
        <Section icon="person" title="Personal Background">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Select
              label="Age when invited"
              value={inputs.age}
              options={ageOptions2027}
              onChange={(v) => set("age", v)}
            />
            <Select
              label="English Proficiency"
              value={inputs.english}
              options={englishOptions2027}
              onChange={(v) => set("english", v)}
            />
          </div>
        </Section>

        <Section icon="work" title="Employment & Education">
          <div className="space-y-6">
            <Select
              label="Skilled Employment (Last 10 yrs)"
              hint="At least 24 months in total in your nominated occupation or a closely related one. Extra years don't add points."
              value={inputs.work}
              options={workOptions2027}
              onChange={(v) => set("work", v)}
            />
            <Select
              label="Education or Priority Skills"
              hint="Only your highest option counts. The occupations and conditions for the priority skills requirement haven't been published yet."
              value={inputs.education}
              options={educationOptions2027}
              onChange={(v) => set("education", v)}
            />
          </div>
        </Section>

        <Section icon="flight_takeoff" title="Visa & Nomination">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <fieldset className="space-y-2">
              <legend className="font-label-md text-label-md text-on-surface-variant mb-2">Visa subclass</legend>
              {visaOptions2027.map((o) => (
                <label
                  key={o.value}
                  className="flex items-center p-3 border border-outline rounded-lg cursor-pointer hover:bg-surface-container-low transition-colors"
                >
                  <input
                    type="radio"
                    name="visa-2027"
                    className="text-primary focus:ring-primary"
                    checked={inputs.visa === o.value}
                    onChange={() => set("visa", o.value)}
                  />
                  <span className="ml-3 font-body-md text-body-md">{o.label}</span>
                </label>
              ))}
            </fieldset>
            {inputs.visa !== "189" && (
              <Select
                label="State/Territory Group"
                hint="Which states and territories fall in each group hasn't been published yet, so your score shows as a range until you pick one."
                value={inputs.stateGroup}
                options={stateGroupOptions2027}
                onChange={(v) => set("stateGroup", v)}
              />
            )}
          </div>
        </Section>

        <Section icon="workspace_premium" title="Additional Points">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Checkbox
              label="Australian study requirement (+5)"
              hint="At least 2 academic years of study in Australia, in English"
              checked={inputs.australianStudy}
              onChange={(v) => set("australianStudy", v)}
            />
            <Checkbox
              label="Study in regional Australia (+5)"
              hint="Subclass 190 and 491 only. You must meet the Australian study requirement, and have studied and lived in a regional area"
              checked={inputs.regionalStudy && regionalAvailable}
              disabled={!regionalAvailable}
              onChange={(v) => set("regionalStudy", v)}
            />
            <Checkbox
              label="Credentialled community language (+5)"
              hint="NAATI accreditation as a translator or interpreter"
              checked={inputs.communityLanguage}
              onChange={(v) => set("communityLanguage", v)}
            />
          </div>
        </Section>

        <Section icon="groups" title="Partner">
          <Select
            label="Partner Education & English"
            hint="To claim points for a partner who isn't a citizen or PR, they must be applying for the same visa and be under 45 when you're invited."
            value={inputs.partner}
            options={partnerOptions2027}
            onChange={(v) => set("partner", v)}
          />
        </Section>

        <p className="text-body-sm font-body-sm text-on-surface-variant text-center md:text-left">
          Source:{" "}
          <a
            className="text-primary underline"
            href="https://www.legislation.gov.au/F2026L01742/asmade/text"
            target="_blank"
            rel="noreferrer"
          >
            Migration Amendment (Points Test Reform) Regulations 2026
          </a>
          . Calculations are indicative only.
        </p>
      </div>

      <aside className="lg:col-span-4 lg:sticky lg:top-24">
        <ScorePanel
          total={formatRange(result.total)}
          breakdown={breakdown}
          verdict={verdictFor(result)}
        />

        <div className="mt-6 bg-secondary-container p-6 rounded-lg text-on-secondary-container">
          <div className="flex items-center gap-2 mb-2">
            <Icon name="info" filled />
            <h4 className="font-label-md text-label-md">Comparing scores</h4>
          </div>
          <p className="font-body-sm text-body-sm leading-relaxed">
            Scores under the new test aren't comparable with past round
            cutoffs, which used the current test. The {PASS_MARK}-point minimum
            is set separately and could change before July 2027.
          </p>
        </div>
      </aside>
    </div>
  );
}
