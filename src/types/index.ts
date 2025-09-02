export type UserLevel = "early" | "experienced";

export type Tone = "confident" | "approachable" | "visionary" | "friendly" | "bold" | "interview-ready";

export type ArchetypeKey = "builder" | "visionary" | "investigator" | "connector" | "catalyst";

export interface Archetype {
  key: ArchetypeKey;
  label: string;
  emoji: string;
  blurb: string;
}

export interface GuidedFormData {
  level: UserLevel;
  q1: string;
  q2: string;
  q3: string;
  q4: string;
  q5: string;
}

export interface GenerateRequest {
  mode: "paste" | "guided" | "resume";
  tone: Tone;
  pasteInput?: string;
  guided?: GuidedFormData;
  resumeText?: string;
  includePeerFeedback?: boolean;
}

export interface GenerateResponse {
  story60: string;
  archetype: Archetype;
  linkedinInviteNote: string;
  usage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface PeerFeedback {
  id: string;
  respondent_name?: string;
  q1: string;
  q2: string;
  q3: string;
  q4: string;
  q5: string;
  created_at: string;
}

export const ARCHETYPES: Record<ArchetypeKey, Archetype> = {
  builder: {
    key: "builder",
    label: "The Builder",
    emoji: "🛠️",
    blurb: "turns ambiguity into systems that scale"
  },
  visionary: {
    key: "visionary", 
    label: "The Visionary",
    emoji: "🌍",
    blurb: "sees around corners and rallies people to a bold future"
  },
  investigator: {
    key: "investigator",
    label: "The Investigator", 
    emoji: "🔎",
    blurb: "digs into data and user signals to find truth"
  },
  connector: {
    key: "connector",
    label: "The Connector",
    emoji: "🤝", 
    blurb: "unites people and ideas to unlock momentum"
  },
  catalyst: {
    key: "catalyst",
    label: "The Catalyst",
    emoji: "⚡",
    blurb: "ships fast, iterates, and drives change"
  }
};