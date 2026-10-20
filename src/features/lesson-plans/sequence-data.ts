import { exampleLessonPlans, type LessonPlan } from "./data";

export type SequenceLesson = LessonPlan & { thumbnail: string };
export type Sequence = { id: string; title: string; description: string; lessonCount: number; updatedAt: string; levels: string[]; grammars: string[]; tags: string[]; plans: SequenceLesson[]; thumbnails: string[] };

const definitions = [
  {
    "id": "sports",
    "title": "Talking About Sports",
    "description": "Practice sports vocabulary, abilities and preferences in one ready-to-use speaking lesson.",
    "planIds": [
      "sports"
    ]
  },
  {
    "id": "routines",
    "title": "Everyday Routines",
    "description": "Build from daily schedules to free-time habits and shared preferences across three connected lessons.",
    "planIds": [
      "sequence-routines-1",
      "sequence-routines-2",
      "sequence-routines-3"
    ]
  },
  {
    "id": "travel",
    "title": "Travel and Getting Around",
    "description": "Follow a six-lesson journey from choosing a destination and booking a trip to directions, hotel requests and travel stories.",
    "planIds": [
      "sequence-travel-1",
      "sequence-travel-2",
      "sequence-travel-3",
      "sequence-travel-4",
      "sequence-travel-5",
      "sequence-travel-6"
    ]
  },
  {
    "id": "food",
    "title": "From Market to Table",
    "description": "Buy ingredients, order politely at a café and explain a favorite recipe in a practical three-lesson sequence.",
    "planIds": [
      "food-market",
      "food-ordering",
      "food-recipe"
    ]
  },
  {
    "id": "work",
    "title": "Confident at Work",
    "description": "Meet a new team, agree on a project plan and write a helpful request email with a clear progression from speaking to writing.",
    "planIds": [
      "work-introductions",
      "work-meetings",
      "work-email"
    ]
  },
  {
    "id": "nature",
    "title": "A Greener Neighborhood",
    "description": "Discuss everyday habits, compare transport choices and present a realistic community campaign.",
    "planIds": [
      "nature-choices",
      "nature-comparison",
      "nature-campaign"
    ]
  },
  {
    "id": "health",
    "title": "Everyday Wellbeing",
    "description": "Describe a balanced routine, exchange friendly suggestions and set an achievable everyday habit goal.",
    "planIds": [
      "health-routines",
      "health-advice",
      "health-goals"
    ]
  }
];

const plansById = new Map(exampleLessonPlans.map(plan => [plan.id, plan]));
export const sequences: Sequence[] = definitions.map(({ planIds, ...definition }) => {
  const plans = planIds.map(id => {
    const plan = plansById.get(id);
    if (!plan || plan.status !== "Published" || !plan.thumbnail) throw new Error(`Sequence lesson is unavailable: ${id}`);
    return { ...plan, thumbnail: plan.thumbnail };
  });
  const distinct = (key: "levels" | "grammars" | "tags") => [...new Set(plans.flatMap(plan => plan[key]))];
  return { ...definition, plans, lessonCount: plans.length, updatedAt: "2026-10-20", levels: distinct("levels"), grammars: distinct("grammars"), tags: distinct("tags"), thumbnails: [...new Set(plans.map(plan => plan.thumbnail))].slice(0, 3) };
});
