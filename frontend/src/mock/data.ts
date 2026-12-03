export type Role = "parent" | "therapist";

export interface ChildProfile {
  id: string;
  name: string;
  age: number;
  diagnosis: ("Autism" | "ADHD" | "Cerebral Palsy")[];
  sensoryPreferences: string[];
  photoConsent: boolean;
  avatarColor: "coral" | "yellow" | "sage";
  focusArea: string;
}

export const CHILDREN: ChildProfile[] = [
  {
    id: "child-1",
    name: "Aarav",
    age: 7,
    diagnosis: ["Autism"],
    sensoryPreferences: ["Low noise", "Dim lighting", "Soft textures"],
    photoConsent: true,
    avatarColor: "coral",
    focusArea: "Classroom transitions",
  },
  {
    id: "child-2",
    name: "Meher",
    age: 9,
    diagnosis: ["ADHD", "Cerebral Palsy"],
    sensoryPreferences: ["Frequent breaks", "Predictable routine"],
    photoConsent: true,
    avatarColor: "sage",
    focusArea: "Turn-taking at playground",
  },
  {
    id: "child-3",
    name: "Ishaan",
    age: 6,
    diagnosis: ["Autism", "ADHD"],
    sensoryPreferences: ["Visual schedules", "Weighted blanket cues"],
    photoConsent: false,
    avatarColor: "yellow",
    focusArea: "Doctor visit preparation",
  },
];

export interface StoryTemplate {
  id: string;
  title: string;
  scenario: string;
  description: string;
  skillArea: string;
  accent: "coral" | "yellow" | "sage";
}

export const STORY_TEMPLATES: StoryTemplate[] = [
  { id: "tpl-birthday", title: "Birthday Party", scenario: "birthday", description: "Meeting friends, blowing candles, saying thank you.", skillArea: "Social situations", accent: "coral" },
  { id: "tpl-classroom", title: "First Day in Classroom", scenario: "classroom", description: "Finding a seat, raising a hand, following instructions.", skillArea: "Classroom routine", accent: "sage" },
  { id: "tpl-doctor", title: "Doctor Visit", scenario: "doctor", description: "Waiting room, check-up steps, staying calm.", skillArea: "Medical visits", accent: "yellow" },
  { id: "tpl-transport", title: "Riding the Bus", scenario: "transport", description: "Boarding, finding a seat, getting off at the right stop.", skillArea: "Transitions", accent: "coral" },
  { id: "tpl-playground", title: "Playground Turn-Taking", scenario: "playground", description: "Waiting in line, sharing the swing, asking to join.", skillArea: "Social situations", accent: "sage" },
  { id: "tpl-grocery", title: "Grocery Store Trip", scenario: "grocery", description: "Staying close, picking items, checkout line.", skillArea: "Community outings", accent: "yellow" },
];

export interface GeneratedStory {
  id: string;
  templateId: string;
  childId: string;
  title: string;
  skillArea: string;
  createdAt: string;
  favorite: boolean;
  accent: "coral" | "yellow" | "sage";
  reaction?: string;
  thumbnail: string;
}

export const STORIES: GeneratedStory[] = [
  { id: "story-1", templateId: "tpl-classroom", childId: "child-1", title: "Aarav's First Day in Classroom", skillArea: "Classroom routine", createdAt: "2026-08-14", favorite: true, accent: "sage", reaction: "happy", thumbnail: "classroom" },
  { id: "story-2", templateId: "tpl-doctor", childId: "child-1", title: "Aarav Visits the Doctor", skillArea: "Medical visits", createdAt: "2026-08-05", favorite: false, accent: "yellow", reaction: "okay", thumbnail: "doctor" },
  { id: "story-3", templateId: "tpl-playground", childId: "child-2", title: "Meher Shares the Swing", skillArea: "Social situations", createdAt: "2026-07-28", favorite: true, accent: "sage", reaction: "happy", thumbnail: "playground" },
  { id: "story-4", templateId: "tpl-birthday", childId: "child-3", title: "Ishaan's Birthday Party", skillArea: "Social situations", createdAt: "2026-07-20", favorite: false, accent: "coral", thumbnail: "birthday" },
];

export interface VrScenario {
  id: string;
  title: string;
  setting: string;
  description: string;
  duration: string;
  accent: "coral" | "yellow" | "sage";
}

export const VR_SCENARIOS: VrScenario[] = [
  { id: "vr-classroom", title: "Classroom", setting: "School", description: "Practice sitting through a lesson and raising a hand.", duration: "10 min", accent: "sage" },
  { id: "vr-barbershop", title: "Barbershop", setting: "Salon", description: "Practice sitting in the barber chair, wearing the cape, and staying calm with spray, trimmer, and scissors.", duration: "10 min", accent: "coral" },
  { id: "vr-airport", title: "Airport", setting: "Travel", description: "Security line, boarding announcements, waiting areas.", duration: "6 min", accent: "coral" },
  { id: "vr-playground", title: "Playground", setting: "Outdoor", description: "Turn-taking, sharing equipment, group play.", duration: "5 min", accent: "sage" },
  { id: "vr-grocery", title: "Grocery Store", setting: "Community", description: "Navigating aisles, checkout line, staying with a grown-up.", duration: "5 min", accent: "yellow" },
];

export interface AtecRecord {
  date: string;
  speech: number;
  sociability: number;
  sensory: number;
  behavior: number;
}

export const ATEC_HISTORY: Record<string, AtecRecord[]> = {
  "child-1": [
    { date: "2026-03", speech: 62, sociability: 58, sensory: 50, behavior: 55 },
    { date: "2026-05", speech: 58, sociability: 52, sensory: 46, behavior: 50 },
    { date: "2026-06", speech: 54, sociability: 47, sensory: 42, behavior: 45 },
    { date: "2026-07", speech: 49, sociability: 44, sensory: 39, behavior: 41 },
    { date: "2026-08", speech: 45, sociability: 40, sensory: 35, behavior: 37 },
  ],
  "child-2": [
    { date: "2026-04", speech: 40, sociability: 55, sensory: 60, behavior: 58 },
    { date: "2026-06", speech: 37, sociability: 50, sensory: 54, behavior: 52 },
    { date: "2026-08", speech: 33, sociability: 44, sensory: 48, behavior: 46 },
  ],
  "child-3": [
    { date: "2026-05", speech: 66, sociability: 60, sensory: 55, behavior: 60 },
    { date: "2026-07", speech: 60, sociability: 55, sensory: 50, behavior: 54 },
  ],
};
// Lower ATEC score = fewer symptoms / more progress.

export interface Milestone {
  id: string;
  title: string;
  childId: string;
  earnedAt: string;
  icon: "star" | "leaf" | "sun" | "heart";
}

export const MILESTONES: Milestone[] = [
  { id: "m1", title: "First Story Watched", childId: "child-1", earnedAt: "2026-06-01", icon: "star" },
  { id: "m2", title: "3 Stories Completed", childId: "child-1", earnedAt: "2026-07-10", icon: "leaf" },
  { id: "m3", title: "First VR Session", childId: "child-1", earnedAt: "2026-07-22", icon: "sun" },
  { id: "m4", title: "5 Weeks of Check-ins", childId: "child-1", earnedAt: "2026-08-10", icon: "heart" },
  { id: "m5", title: "First Story Watched", childId: "child-2", earnedAt: "2026-05-15", icon: "star" },
];

export interface JournalEntry {
  id: string;
  author: string;
  role: Role;
  childId: string;
  date: string;
  message: string;
}

export const JOURNAL: JournalEntry[] = [
  { id: "j1", author: "Dr. Nandini Rao", role: "therapist", childId: "child-1", date: "2026-08-18", message: "Aarav responded really well to the classroom story this week - maintained eye contact during the greeting scene. Suggest trying the transport scenario next." },
  { id: "j2", author: "You", role: "parent", childId: "child-1", date: "2026-08-19", message: "Watched the doctor visit story together tonight. He said 'okay' when I asked how it felt - small step but a good one!" },
  { id: "j3", author: "Dr. Nandini Rao", role: "therapist", childId: "child-1", date: "2026-08-20", message: "Great to hear. Let's log this as steady progress in the ATEC check-in on Friday." },
];

export const CARE_TEAM = [
  { id: "t1", name: "Dr. Nandini Rao", role: "therapist" as Role, specialty: "Speech & Behavioral Therapy" },
];
