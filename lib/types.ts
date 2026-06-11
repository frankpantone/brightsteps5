export type Profile = {
  id: string;
  email: string | null;
  first_name: string | null;
  role: "user" | "admin";
  zip_code: string | null;
  city: string | null;
  state: string | null;
  created_at: string;
};

export type IntakeForm = {
  id: string;
  user_id: string;
  help_type: string | null;
  substance_type: string | null;
  urgency: string | null;
  insurance_type: string | null;
  transportation_need: string | null;
  notes: string | null;
  created_at: string;
};

export type ResourceType =
  | "detox"
  | "inpatient"
  | "outpatient"
  | "mat"
  | "meeting"
  | "crisis";

export type Resource = {
  id: string;
  name: string;
  type: ResourceType;
  address: string | null;
  city: string | null;
  state: string | null;
  zip_code: string | null;
  phone: string | null;
  website: string | null;
  accepts_medicaid: boolean;
  accepts_medicare: boolean;
  accepts_private_insurance: boolean;
  low_cost: boolean;
  notes: string | null;
  created_at: string;
};

export const RESOURCE_TYPE_LABELS: Record<ResourceType, string> = {
  detox: "Detox",
  inpatient: "Inpatient rehab",
  outpatient: "Outpatient",
  mat: "MAT (medication-assisted)",
  meeting: "Support meetings",
  crisis: "Crisis center",
};

export type PlanItem = {
  id: string;
  text: string;
  done: boolean;
};

export type PlanSection = {
  id: string;
  title: string;
  items: PlanItem[];
};

export type PlanJson = {
  sections: PlanSection[];
  immediate_next_step: string;
  treatment_options: string[];
  what_to_prepare: string[];
  transportation_plan: string;
  timeline: string;
  questions_to_ask: string[];
};

export type RecoveryPlan = {
  id: string;
  user_id: string;
  title: string | null;
  plan_json: PlanJson | null;
  summary: string | null;
  created_at: string;
  updated_at: string;
};

export type ChatMessage = {
  id: string;
  session_id: string;
  role: "user" | "assistant" | "system";
  content: string;
  created_at: string;
};

export type ChatSession = {
  id: string;
  user_id: string;
  agent: "kai" | "nia";
  created_at: string;
};

export type SafetyFlag = {
  id: string;
  user_id: string | null;
  session_id: string | null;
  flag_type: string | null;
  message: string | null;
  severity: "low" | "medium" | "high" | "critical" | null;
  created_at: string;
};
