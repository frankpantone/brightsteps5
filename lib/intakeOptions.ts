export const HELP_TYPE_OPTIONS = [
  { value: "detox", label: "Detox" },
  { value: "inpatient", label: "Inpatient rehab" },
  { value: "outpatient", label: "Outpatient treatment" },
  { value: "meetings", label: "Meetings / support groups" },
  { value: "emotional_support", label: "Emotional support" },
  { value: "family_support", label: "Family support" },
  { value: "not_sure", label: "I'm not sure yet" },
];

export const SUBSTANCE_OPTIONS = [
  { value: "alcohol", label: "Alcohol" },
  { value: "opioids", label: "Opioids" },
  { value: "stimulants", label: "Stimulants" },
  { value: "cannabis", label: "Cannabis" },
  { value: "benzodiazepines", label: "Benzodiazepines" },
  { value: "multiple", label: "More than one" },
  { value: "prefer_not_to_say", label: "Prefer not to say" },
];

export const URGENCY_OPTIONS = [
  { value: "today", label: "I need help today" },
  { value: "this_week", label: "This week" },
  { value: "exploring", label: "Exploring options" },
];

export const INSURANCE_OPTIONS = [
  { value: "private", label: "Private insurance" },
  { value: "medicaid", label: "Medicaid" },
  { value: "medicare", label: "Medicare" },
  { value: "none", label: "No insurance" },
  { value: "not_sure", label: "Not sure" },
  { value: "prefer_not_to_say", label: "Prefer not to say" },
];

export const TRANSPORTATION_OPTIONS = [
  { value: "have_transportation", label: "I have transportation" },
  { value: "need_help", label: "I need help getting there" },
  { value: "not_sure", label: "Not sure" },
];

const toMap = (options: { value: string; label: string }[]) =>
  Object.fromEntries(options.map((o) => [o.value, o.label]));

export const INTAKE_LABELS = {
  help_type: toMap(HELP_TYPE_OPTIONS),
  substance_type: toMap(SUBSTANCE_OPTIONS),
  urgency: toMap(URGENCY_OPTIONS),
  insurance_type: toMap(INSURANCE_OPTIONS),
  transportation_need: toMap(TRANSPORTATION_OPTIONS),
} as const;

export function intakeLabel(
  field: keyof typeof INTAKE_LABELS,
  value: string | null | undefined
): string {
  if (!value) return "—";
  return INTAKE_LABELS[field][value] ?? value;
}
