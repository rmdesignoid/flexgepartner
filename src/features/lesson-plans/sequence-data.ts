import type { LessonPlan } from "./data";

export type SequenceLesson = LessonPlan & { thumbnail: string };
export type Sequence = { id: string; title: string; description: string; lessonCount: number; updatedAt: string; levels: string[]; grammars: string[]; tags: string[]; plans: SequenceLesson[]; thumbnails: string[] };
const sequenceRecords = [
  { id: "sports", title: "Talking About Sports", description: "Builds confidence talking about favorite sports, routines, and preferences.", lessonCount: 1, updatedAt: "2026-09-29", levels: ["A1", "A2"], grammars: ["Can / can't"], tags: ["Sports", "Speaking"], thumbnails: ["sequence-thumb-sports.png"] },
  { id: "routines", title: "Everyday Routines", description: "Connects daily habits and free-time activities across three lessons.", lessonCount: 3, updatedAt: "2026-09-29", levels: ["A1", "A2"], grammars: ["Present Simple"], tags: ["Routines", "Speaking"], thumbnails: ["sequence-thumb-sports.png", "sequence-thumb-routines.png", "sequence-thumb-travel.png"] },
  { id: "travel", title: "Travel and Getting Around", description: "Practices travel vocabulary, directions, and everyday conversations.", lessonCount: 6, updatedAt: "2026-09-29", levels: ["A2", "B1"], grammars: ["Questions", "Can / can't"], tags: ["Travel", "Vocabulary"], thumbnails: ["sequence-thumb-sports.png", "sequence-thumb-routines.png", "sequence-thumb-travel.png"] },
];

// Illustrative lesson details, using the supplied sequence thumbnail assets.
const lessons: Record<string, { title: string; goal: string; thumbnail: string }[]> = {
  sports: [{ title: "Talking About Sports", goal: "Talk about favorite sports and describe what you can do.", thumbnail: "sequence-thumb-sports.png" }],
  routines: [
    { title: "Daily Routines", goal: "Describe your daily routine and say when you do everyday activities.", thumbnail: "sequence-thumb-sports.png" },
    { title: "Free-time Activities", goal: "Talk about hobbies and how often you do activities in your free time.", thumbnail: "sequence-thumb-routines.png" },
    { title: "Talking About Preferences", goal: "Express likes and dislikes and compare preferences with a partner.", thumbnail: "sequence-thumb-travel.png" },
  ],
  travel: [
    { title: "Choosing a Destination", goal: "Compare destinations and explain where you would like to travel.", thumbnail: "sequence-thumb-sports.png" },
    { title: "Planning a Weekend Trip", goal: "Ask for recommendations and make plans for a weekend trip.", thumbnail: "sequence-thumb-routines.png" },
    { title: "Getting Around Town", goal: "Describe ways to get around town and ask about public transport.", thumbnail: "sequence-thumb-travel.png" },
    { title: "Asking for Directions", goal: "Ask for and give directions to places in a city.", thumbnail: "sequence-thumb-sports.png" },
    { title: "At the Hotel", goal: "Check in at a hotel and ask for information and assistance.", thumbnail: "sequence-thumb-routines.png" },
    { title: "Sharing Travel Experiences", goal: "Describe a past trip and share memorable travel experiences.", thumbnail: "sequence-thumb-travel.png" },
  ],
};
export const sequences: Sequence[] = sequenceRecords.map(item => ({ ...item, plans: lessons[item.id].map((lesson, index) => ({ ...lesson, id: item.id === "sports" ? "sports" : "sequence-" + item.id + "-" + (index + 1), levels: item.levels, grammars: item.grammars, tags: item.tags, status: "Published" as const, updatedAt: item.updatedAt })) }));
