import { useMemo, useState } from "react";
import Icon from "./Icon";
import { Field, ScorePanel, Section, selectClass } from "./CalculatorParts";
import {
  calculatePoints,
  PASS_MARK,
  defaultInputs,
  ageOptions,
  englishOptions,
  employmentOverseasOptions,
  employmentAustralianOptions,
  qualificationOptions,
  partnerOptions,
  nominationOptions,
  additionalPointsOptions,
  type CalculatorInputs,
  type AgeBracket,
  type EnglishLevel,
  type EmploymentOverseas,
  type EmploymentAustralian,
  type Qualification,
  type PartnerStatus,
  type Nomination,
} from "../lib/points";

export default function CurrentPointsForm() {
  const [inputs, setInputs] = useState<CalculatorInputs>(defaultInputs);
  const result = useMemo(() => calculatePoints(inputs), [inputs]);

  function set<K extends keyof CalculatorInputs>(key: K, value: CalculatorInputs[K]) {
    setInputs((prev) => ({ ...prev, [key]: value }));
  }

  const breakdown = [
    { label: "Age", value: result.age },
    { label: "English", value: result.english },
    { label: "Employment", value: result.employment },
    { label: "Education", value: result.education },
    { label: "Additional", value: result.additional },
    { label: "Partner", value: result.partner },
    { label: "Nomination", value: result.nomination },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start">
      <div className="lg:col-span-8 space-y-8">
        <Section icon="person" title="Personal Background">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Field label="Age">
              <select
                className={selectClass}
                value={inputs.ageBracket}
                onChange={(e) => set("ageBracket", e.target.value as AgeBracket)}
              >
                {ageOptions.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </Field>
            <Field label="English Proficiency">
              <select
                className={selectClass}
                value={inputs.english}
                onChange={(e) => set("english", e.target.value as EnglishLevel)}
              >
                {englishOptions.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </Field>
          </div>
        </Section>

        <Section icon="work" title="Employment & Education">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <Field label="Overseas Skilled Employment (Last 10 yrs)">
              <select
                className={selectClass}
                value={inputs.employmentOverseas}
                onChange={(e) => set("employmentOverseas", e.target.value as EmploymentOverseas)}
              >
                {employmentOverseasOptions.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </Field>
            <Field label="Australian Skilled Employment (Last 10 yrs)">
              <select
                className={selectClass}
                value={inputs.employmentAustralian}
                onChange={(e) => set("employmentAustralian", e.target.value as EmploymentAustralian)}
              >
                {employmentAustralianOptions.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Educational Qualification">
            <select
              className={selectClass}
              value={inputs.qualification}
              onChange={(e) => set("qualification", e.target.value as Qualification)}
            >
              {qualificationOptions.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </Field>
        </Section>

        <Section icon="workspace_premium" title="Additional Points">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {additionalPointsOptions.map((o) => (
              <label
                key={o.key}
                className="flex items-start gap-3 p-3 border border-outline rounded-lg cursor-pointer hover:bg-surface-container-low transition-colors"
              >
                <input
                  type="checkbox"
                  className="text-primary focus:ring-primary h-4 w-4 mt-0.5"
                  checked={inputs[o.key]}
                  onChange={(e) => set(o.key, e.target.checked)}
                />
                <span>
                  <span className="font-body-md text-body-md block">{o.label} (+{o.points})</span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">{o.hint}</span>
                </span>
              </label>
            ))}
          </div>
        </Section>

        <Section icon="groups" title="Partner & Nomination">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Field label="Partner Skills">
              <select
                className={selectClass}
                value={inputs.partnerStatus}
                onChange={(e) => set("partnerStatus", e.target.value as PartnerStatus)}
              >
                {partnerOptions.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </Field>
            <div className="space-y-4">
              <label className="font-label-md text-label-md text-on-surface-variant block">
                State/Territory Nomination
              </label>
              <div className="space-y-2">
                {nominationOptions.map((o) => (
                  <label
                    key={o.value}
                    className="flex items-center p-3 border border-outline rounded-lg cursor-pointer hover:bg-surface-container-low transition-colors"
                  >
                    <input
                      type="radio"
                      className="text-primary focus:ring-primary"
                      checked={inputs.nomination === o.value}
                      onChange={() => set("nomination", o.value as Nomination)}
                    />
                    <span className="ml-3 font-body-md text-body-md">{o.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </Section>

        <p className="text-body-sm font-body-sm text-on-surface-variant text-center md:text-left">
          Source: Department of Home Affairs SkillSelect. Calculations are
          indicative only.
        </p>
      </div>

      <aside className="lg:col-span-4 lg:sticky lg:top-24">
        <ScorePanel
          total={result.total}
          breakdown={breakdown}
          verdict={result.total >= PASS_MARK ? "Meets the 65-point minimum" : "Below the 65-point minimum"}
        />

        <div className="mt-6 bg-secondary-container p-6 rounded-lg text-on-secondary-container">
          <div className="flex items-center gap-2 mb-2">
            <Icon name="info" filled />
            <h4 className="font-label-md text-label-md">Migration Tip</h4>
          </div>
          <p className="font-body-sm text-body-sm leading-relaxed">
            Many states prioritize applicants with a valid skills assessment
            and a minimum of 65 points including state nomination. Check
            current invite trends to see the likely threshold for your
            occupation.
          </p>
        </div>
      </aside>
    </div>
  );
}
