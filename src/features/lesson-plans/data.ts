export type LessonPlan = {
  id: string;
  title: string;
  goal: string;
  levels: string[];
  grammars: string[];
  tags: string[];
  status: "Published" | "Draft";
  updatedAt: string;
  thumbnail?: string;
  resources?: string[];
  procedures?: string;
  classSummary?: string;
  whiteboardThumbnail?: string;
  resourceNotes?: Record<string, string>;
  procedureSteps?: { title: string; duration: string; instructions: string }[];
};

// Curated demonstration content. No student or teacher records are changed.
export const exampleLessonPlans: LessonPlan[] = [
  {
    "id": "sports",
    "title": "Talking About Sports",
    "goal": "Talk about favorite sports and describe what you can do",
    "levels": [
      "A1",
      "A2"
    ],
    "grammars": [
      "Can / can't",
      "Like / dislike"
    ],
    "tags": [
      "Sports",
      "Speaking",
      "Y2",
      "L37"
    ],
    "status": "Published",
    "updatedAt": "2025-11-17",
    "thumbnail": "lesson-sports.png",
    "resources": [
      "Sports vocabulary cards",
      "Abilities interview worksheet"
    ],
    "procedures": "Warm-up: identify sports in the picture and mime familiar actions. Model can/cannot and like/dislike with examples from the class. In pairs, interview a partner about abilities and favorite sports, then recommend an activity to try together. Finish with one sentence about your partner and an exit question.",
    "classSummary": "Sports vocabulary and abilities lead into a partner interview. Learners compare interests and recommend an activity they can enjoy together.",
    "whiteboardThumbnail": "whiteboard-sports.svg",
    "resourceNotes": {
      "Sports vocabulary cards": "12 picture prompts: football, swimming, tennis and other familiar sports.",
      "Abilities interview worksheet": "Pair task: ask ‘Can you…?’ and record a partner’s answers."
    },
    "procedureSteps": [
      { "title": "Warm-up", "duration": "5 min", "instructions": "Name sports in the picture. Mime an activity for a partner to guess." },
      { "title": "Language focus", "duration": "10 min", "instructions": "Model ‘I can swim’ and ‘I like tennis’. Practice questions and short answers." },
      { "title": "Partner interview", "duration": "20 min", "instructions": "Use the worksheet to ask about abilities and preferences. Recommend a sport to try together." },
      { "title": "Wrap-up", "duration": "5 min", "instructions": "Share two facts about your partner. Exit ticket: one ability and one preference." }
    ]
  },
  {
    "id": "zoo",
    "title": "A Day at the Zoo",
    "goal": "Name animals and compare their habitats",
    "levels": [
      "A2",
      "B1"
    ],
    "grammars": [
      "Can",
      "Present Simple",
      "There is / are"
    ],
    "tags": [
      "Vocabulary",
      "Wildlife",
      "Y3",
      "L42"
    ],
    "status": "Draft",
    "updatedAt": "2025-11-22",
    "thumbnail": "lesson-wildlife.png",
    "resources": [
      "Animal picture cards",
      "Habitat comparison worksheet"
    ],
    "procedures": "Warm-up: match animals to photos of their habitats. Read short animal profiles and notice present simple verbs and there is/are. Groups design a wildlife-park route and explain where each animal lives and what it can do. Close with a short comparison of two habitats.",
    "classSummary": "Animal profiles provide a starting point for describing habitats. Learners create a wildlife-park route and explain their choices.",
    "whiteboardThumbnail": "whiteboard-zoo.svg"
  },
  {
    "id": "trip",
    "title": "Planning a Weekend Trip",
    "goal": "Ask for recommendations and make plans for the weekend",
    "levels": [
      "A1",
      "B1"
    ],
    "grammars": [
      "Going to",
      "Future plans",
      "Questions"
    ],
    "tags": [
      "Role-play",
      "Travel",
      "Y2",
      "L18"
    ],
    "status": "Published",
    "updatedAt": "2025-11-20",
    "thumbnail": "sequence-thumb-sports.png",
    "resources": [
      "Weekend destination cards",
      "Travel role-play worksheet"
    ],
    "procedures": "Warm-up: choose a favorite type of weekend destination. Model questions for recommendations and going to for future plans. Pairs plan a two-day itinerary within a simple budget and present their choices. Finish by asking another pair one follow-up question.",
    "classSummary": "Destination cards support a weekend planning task. Learners ask for recommendations, agree on an itinerary and explain their travel plans.",
    "whiteboardThumbnail": "whiteboard-trip.svg"
  },
  {
    "id": "sequence-routines-1",
    "title": "Daily Routines",
    "goal": "Describe a typical day and ask when everyday activities happen",
    "levels": [
      "A1",
      "A2"
    ],
    "grammars": [
      "Present Simple",
      "Time expressions"
    ],
    "tags": [
      "Routines",
      "Speaking"
    ],
    "status": "Published",
    "updatedAt": "2026-10-20",
    "thumbnail": "lesson-health.png",
    "resources": [
      "Daily activity picture cards",
      "My weekday timeline"
    ],
    "procedures": "Warm-up: order picture cards from morning to evening. Model present simple statements and questions with at and on. Partners complete an information gap about two daily schedules, then describe their own day. Finish with three accurate sentences about a classmate.",
    "classSummary": "Learners describe a typical day and compare schedules. A partner interview practices present simple questions and time expressions.",
    "whiteboardThumbnail": "whiteboard-sequence-routines-1.svg"
  },
  {
    "id": "sequence-routines-2",
    "title": "Free-time Activities",
    "goal": "Talk about hobbies and how often you do them",
    "levels": [
      "A1",
      "A2"
    ],
    "grammars": [
      "Adverbs of frequency",
      "Present Simple"
    ],
    "tags": [
      "Hobbies",
      "Routines",
      "Speaking"
    ],
    "status": "Published",
    "updatedAt": "2026-10-20",
    "thumbnail": "lesson-sports.png",
    "resources": [
      "Hobby survey grid",
      "Frequency adverb cards"
    ],
    "procedures": "Warm-up: match hobbies to pictures. Place frequency adverbs on a scale and model their position in a sentence. Learners survey classmates and find two shared interests. Report the results using always, sometimes and never, then write a personal free-time goal.",
    "classSummary": "Hobby prompts help learners discuss how often they do activities. They compare habits and identify shared interests.",
    "whiteboardThumbnail": "whiteboard-sequence-routines-2.svg"
  },
  {
    "id": "sequence-routines-3",
    "title": "Talking About Preferences",
    "goal": "Express likes and dislikes and suggest an activity to a partner",
    "levels": [
      "A1",
      "A2"
    ],
    "grammars": [
      "Like / dislike",
      "Verb + -ing"
    ],
    "tags": [
      "Hobbies",
      "Preferences",
      "Speaking"
    ],
    "status": "Published",
    "updatedAt": "2026-10-20",
    "thumbnail": "sequence-thumb-travel.png",
    "resources": [
      "Activity preference cards",
      "Weekend partner challenge"
    ],
    "procedures": "Warm-up: rank three free-time activities. Notice like/love/enjoy plus an -ing form in a short dialogue. Pairs exchange preferences and agree on a shared weekend activity, giving a reason for their choice. Finish with a short written invitation.",
    "classSummary": "Learners express preferences and respond to suggestions. The final conversation finds an activity both partners would enjoy.",
    "whiteboardThumbnail": "whiteboard-sequence-routines-3.svg"
  },
  {
    "id": "sequence-travel-1",
    "title": "Choosing a Destination",
    "goal": "Compare destinations and explain where you would like to travel",
    "levels": [
      "A2",
      "B1"
    ],
    "grammars": [
      "Comparatives",
      "Would like"
    ],
    "tags": [
      "Travel",
      "Decision-making"
    ],
    "status": "Published",
    "updatedAt": "2026-10-20",
    "thumbnail": "sequence-thumb-sports.png",
    "resources": [
      "Destination fact cards",
      "Trip decision grid"
    ],
    "procedures": "Warm-up: describe the places in three destination photos. Review comparative adjectives and would like. Small groups compare cost, weather and activities to choose a destination for a fictional traveler. Present a recommendation supported by two comparisons.",
    "classSummary": "Learners compare destination profiles, discuss priorities and choose a place to visit. They explain the reasons behind their choice.",
    "whiteboardThumbnail": "whiteboard-sequence-travel-1.svg"
  },
  {
    "id": "sequence-travel-2",
    "title": "Booking a Weekend Getaway",
    "goal": "Ask about availability and arrange a short trip",
    "levels": [
      "A2",
      "B1"
    ],
    "grammars": [
      "Questions",
      "Going to"
    ],
    "tags": [
      "Travel",
      "Role-play"
    ],
    "status": "Published",
    "updatedAt": "2026-10-20",
    "thumbnail": "sequence-thumb-routines.png",
    "resources": [
      "Booking information-gap cards",
      "Travel agent dialogue planner"
    ],
    "procedures": "Warm-up: list information needed before booking a trip. Identify question forms in a travel-agent dialogue. Pairs role-play an enquiry about dates, transport and accommodation, then swap roles with different constraints. Close by confirming the agreed booking details.",
    "classSummary": "A booking role-play combines questions about availability with future plans. Partners agree on dates, accommodation and transport.",
    "whiteboardThumbnail": "whiteboard-sequence-travel-2.svg"
  },
  {
    "id": "sequence-travel-3",
    "title": "Getting Around Town",
    "goal": "Describe transport options and ask about tickets",
    "levels": [
      "A2",
      "B1"
    ],
    "grammars": [
      "Questions",
      "Can / can’t"
    ],
    "tags": [
      "Travel",
      "Transport"
    ],
    "status": "Published",
    "updatedAt": "2026-10-20",
    "thumbnail": "sequence-thumb-sports.png",
    "resources": [
      "Town transport map",
      "Ticket counter role cards"
    ],
    "procedures": "Warm-up: identify common transport and compare routes. Read a simple timetable and model ticket questions with can. Partners plan a journey using a map, then role-play buying a ticket. Finish by explaining the route and total travel time.",
    "classSummary": "Learners compare ways to get around a city and practice asking about tickets. A transport information gap supports the final exchange.",
    "whiteboardThumbnail": "whiteboard-sequence-travel-3.svg"
  },
  {
    "id": "sequence-travel-4",
    "title": "Asking for Directions",
    "goal": "Ask for and give directions to places in a city",
    "levels": [
      "A2",
      "B1"
    ],
    "grammars": [
      "Imperatives",
      "Prepositions of place"
    ],
    "tags": [
      "Travel",
      "Directions"
    ],
    "status": "Published",
    "updatedAt": "2026-10-20",
    "thumbnail": "sequence-thumb-sports.png",
    "resources": [
      "Neighborhood map pair A/B",
      "Direction phrase cards"
    ],
    "procedures": "Warm-up: locate places on a neighborhood map. Model turn, go past and opposite with a short route. Partners use different maps to find missing locations by asking for directions. Close by writing and checking directions from the station to a chosen place.",
    "classSummary": "A city map supports practice with imperatives and prepositions. Partners give and follow directions to reach a destination.",
    "whiteboardThumbnail": "whiteboard-sequence-travel-4.svg"
  },
  {
    "id": "sequence-travel-5",
    "title": "At the Hotel",
    "goal": "Check in and make polite requests at a hotel",
    "levels": [
      "A2",
      "B1"
    ],
    "grammars": [
      "Could / would",
      "Questions"
    ],
    "tags": [
      "Travel",
      "Hospitality",
      "Role-play"
    ],
    "status": "Published",
    "updatedAt": "2026-10-20",
    "thumbnail": "sequence-thumb-routines.png",
    "resources": [
      "Hotel reservation cards",
      "Guest request checklist"
    ],
    "procedures": "Warm-up: brainstorm hotel facilities. Listen to a check-in dialogue and identify polite requests. Role-play check-in, asking about breakfast and requesting an extra item, changing roles for a second reservation. Finish with a brief written message to reception.",
    "classSummary": "Hotel situations provide practice with polite requests. Learners check in, ask for information and resolve a simple room request.",
    "whiteboardThumbnail": "whiteboard-sequence-travel-5.svg"
  },
  {
    "id": "sequence-travel-6",
    "title": "Sharing Travel Experiences",
    "goal": "Describe a past trip and ask follow-up questions",
    "levels": [
      "A2",
      "B1"
    ],
    "grammars": [
      "Past Simple",
      "Questions"
    ],
    "tags": [
      "Travel",
      "Storytelling"
    ],
    "status": "Published",
    "updatedAt": "2026-10-20",
    "thumbnail": "sequence-thumb-travel.png",
    "resources": [
      "Travel story prompt cards",
      "Past-tense interview planner"
    ],
    "procedures": "Warm-up: sort travel verbs into present and past forms. Read a short travel story and identify when, where and what happened. Partners interview each other about a real or imagined trip, then share a short story with the group. Close with feedback on past-tense forms and one follow-up question.",
    "classSummary": "Learners share a short travel story and ask follow-up questions. Past simple details connect with questions about life experiences.",
    "whiteboardThumbnail": "whiteboard-sequence-travel-6.svg"
  },
  {
    "id": "food-market",
    "title": "At the Farmers’ Market",
    "goal": "Ask for quantities and prices when buying ingredients",
    "levels": [
      "A1",
      "A2"
    ],
    "grammars": [
      "Countable / uncountable",
      "How much / how many"
    ],
    "tags": [
      "Food",
      "Shopping",
      "Speaking"
    ],
    "status": "Published",
    "updatedAt": "2026-10-20",
    "thumbnail": "lesson-food.png",
    "resources": [
      "Market stall price cards",
      "Shopping list information gap"
    ],
    "procedures": "Warm-up: name ingredients in a shopping basket. Sort countable and uncountable nouns and model price and quantity questions. Pairs complete shopping lists at classroom market stalls within a budget. Finish by reporting what they bought and how much they spent.",
    "classSummary": "A market role-play practices quantities, prices and ingredient vocabulary. Learners use a shopping list to complete their purchases.",
    "whiteboardThumbnail": "whiteboard-food-market.svg"
  },
  {
    "id": "food-ordering",
    "title": "Ordering at a Café",
    "goal": "Order a meal and respond politely to a server",
    "levels": [
      "A1",
      "A2"
    ],
    "grammars": [
      "Would like",
      "Can / could"
    ],
    "tags": [
      "Food",
      "Polite requests",
      "Role-play"
    ],
    "status": "Published",
    "updatedAt": "2026-10-20",
    "thumbnail": "lesson-food.png",
    "resources": [
      "Illustrated café menu",
      "Customer and server role cards"
    ],
    "procedures": "Warm-up: choose a snack from an illustrated menu. Notice would like and could I have in a short café exchange. Pairs role-play ordering food, clarifying an item and asking for the bill. Swap roles, then finish with an exit ticket containing two polite requests.",
    "classSummary": "An illustrated menu supports a customer-and-server role-play. Learners order, clarify their choices and politely ask for the bill.",
    "whiteboardThumbnail": "whiteboard-food-ordering.svg"
  },
  {
    "id": "food-recipe",
    "title": "Sharing a Favorite Recipe",
    "goal": "Explain a simple recipe in a clear sequence",
    "levels": [
      "A2"
    ],
    "grammars": [
      "Imperatives",
      "Sequencing words"
    ],
    "tags": [
      "Food",
      "Cooking",
      "Instructions"
    ],
    "status": "Published",
    "updatedAt": "2026-10-20",
    "thumbnail": "lesson-food.png",
    "resources": [
      "Recipe step cards",
      "Ingredient and method template"
    ],
    "procedures": "Warm-up: name the ingredients of a familiar dish. Put scrambled recipe steps in order and notice first, next and finally. Learners write a short no-cook recipe and explain it to a partner, who checks the sequence. Close by revising one instruction for clarity.",
    "classSummary": "Learners organize recipe steps and explain how to make a favorite dish. Partners check the ingredients and sequence of instructions.",
    "whiteboardThumbnail": "whiteboard-food-recipe.svg"
  },
  {
    "id": "work-introductions",
    "title": "Meeting Your Team",
    "goal": "Introduce yourself and ask about colleagues’ roles",
    "levels": [
      "A2",
      "B1"
    ],
    "grammars": [
      "Present Simple",
      "Questions"
    ],
    "tags": [
      "Work",
      "Introductions",
      "Speaking"
    ],
    "status": "Published",
    "updatedAt": "2026-10-20",
    "thumbnail": "lesson-work.png",
    "resources": [
      "Team profile cards",
      "First-day conversation planner"
    ],
    "procedures": "Warm-up: match job roles to responsibilities. Read employee profiles and model questions about teams and daily work. Learners circulate with role cards, introduce themselves and find colleagues who can help with a task. Finish with a short introduction of a new teammate.",
    "classSummary": "Learners introduce themselves to a new team and ask about roles. Short professional exchanges build confidence in first meetings.",
    "whiteboardThumbnail": "whiteboard-work-introductions.svg"
  },
  {
    "id": "work-meetings",
    "title": "Planning a Team Project",
    "goal": "Discuss tasks and agree on responsibilities and deadlines",
    "levels": [
      "B1"
    ],
    "grammars": [
      "Going to",
      "Should",
      "Time expressions"
    ],
    "tags": [
      "Work",
      "Collaboration",
      "Problem-solving"
    ],
    "status": "Published",
    "updatedAt": "2026-10-20",
    "thumbnail": "lesson-work.png",
    "resources": [
      "Community event project brief",
      "Task and deadline board"
    ],
    "procedures": "Warm-up: identify what makes a useful project plan. Notice language for suggestions and intentions in a short meeting. Teams plan a small community event, agree who will do each task and set deadlines. Present the plan and answer one clarification question.",
    "classSummary": "A team project scenario prompts learners to suggest ideas and agree on responsibilities. They finish by presenting a simple action plan.",
    "whiteboardThumbnail": "whiteboard-work-meetings.svg"
  },
  {
    "id": "work-email",
    "title": "Writing a Helpful Email",
    "goal": "Write a clear workplace request with an appropriate opening and closing",
    "levels": [
      "B1",
      "B2"
    ],
    "grammars": [
      "Could / would",
      "Indirect questions"
    ],
    "tags": [
      "Work",
      "Writing",
      "Polite requests"
    ],
    "status": "Published",
    "updatedAt": "2026-10-20",
    "thumbnail": "lesson-work.png",
    "resources": [
      "Email tone comparison sheet",
      "Request email checklist"
    ],
    "procedures": "Warm-up: compare two messages with different tones. Identify the purpose, request and closing in a model email. Learners draft a request for project information and peer-review clarity, politeness and next steps. Revise the message and explain one improvement.",
    "classSummary": "Learners identify the structure of a helpful work email. They write a clear request and review it for tone, purpose and next steps.",
    "whiteboardThumbnail": "whiteboard-work-email.svg"
  },
  {
    "id": "nature-choices",
    "title": "Small Changes, Greener Days",
    "goal": "Describe everyday actions that reduce waste",
    "levels": [
      "A2",
      "B1"
    ],
    "grammars": [
      "Present Simple",
      "Adverbs of frequency"
    ],
    "tags": [
      "Environment",
      "Habits",
      "Speaking"
    ],
    "status": "Published",
    "updatedAt": "2026-10-20",
    "thumbnail": "lesson-nature.png",
    "resources": [
      "Everyday eco-action cards",
      "Personal habits survey"
    ],
    "procedures": "Warm-up: identify reusable and single-use objects in a picture. Read short profiles of everyday environmental habits. Partners compare routines and choose two realistic changes for a fictional household. Finish with a personal action statement and a reason.",
    "classSummary": "Learners discuss everyday environmental habits and identify practical changes. A partner exchange turns ideas into simple suggestions.",
    "whiteboardThumbnail": "whiteboard-nature-choices.svg"
  },
  {
    "id": "nature-comparison",
    "title": "A Better Way to Travel",
    "goal": "Compare transport choices for different journeys",
    "levels": [
      "A2",
      "B1"
    ],
    "grammars": [
      "Comparatives",
      "Because"
    ],
    "tags": [
      "Environment",
      "Transport",
      "Decision-making"
    ],
    "status": "Published",
    "updatedAt": "2026-10-20",
    "thumbnail": "lesson-nature.png",
    "resources": [
      "Transport comparison fact cards",
      "Journey choice worksheet"
    ],
    "procedures": "Warm-up: describe three ways to make a short journey. Use provided fact cards to compare time, cost and environmental impact. Groups choose transport for several fictional travelers and justify each choice. Close with a short recommendation using a comparative and because.",
    "classSummary": "Transport options provide a context for comparing cost, convenience and environmental impact. Learners justify a choice for a local journey.",
    "whiteboardThumbnail": "whiteboard-nature-comparison.svg"
  },
  {
    "id": "nature-campaign",
    "title": "Our Greener Neighborhood",
    "goal": "Present a practical proposal for a greener local community",
    "levels": [
      "B1",
      "B2"
    ],
    "grammars": [
      "First Conditional",
      "Should"
    ],
    "tags": [
      "Environment",
      "Projects",
      "Presentation"
    ],
    "status": "Published",
    "updatedAt": "2026-10-20",
    "thumbnail": "lesson-nature.png",
    "resources": [
      "Neighborhood challenge brief",
      "Campaign proposal planner"
    ],
    "procedures": "Warm-up: discuss a fictional neighborhood waste problem. Notice should and first conditional statements in a model campaign. Teams propose an achievable improvement, outline actions and predict results. Present the campaign, take questions and write one revision based on feedback.",
    "classSummary": "Learners design a small neighborhood campaign. They agree on a goal, propose actions and present a persuasive invitation to participate.",
    "whiteboardThumbnail": "whiteboard-nature-campaign.svg"
  },
  {
    "id": "health-routines",
    "title": "A Balanced Day",
    "goal": "Describe daily habits related to rest, movement and meals",
    "levels": [
      "A1",
      "A2"
    ],
    "grammars": [
      "Present Simple",
      "Time expressions"
    ],
    "tags": [
      "Wellbeing",
      "Routines",
      "Speaking"
    ],
    "status": "Published",
    "updatedAt": "2026-10-20",
    "thumbnail": "lesson-health.png",
    "resources": [
      "Balanced day picture prompts",
      "Daily habits timeline"
    ],
    "procedures": "Warm-up: describe everyday activities in a park scene. Model time expressions with present simple statements. Partners compare fictional daily schedules and design a balanced day using the supplied activity cards. Finish by explaining their schedule without making medical claims.",
    "classSummary": "Fictional schedules support a discussion of rest, movement and meals. Learners compare routines and design a balanced day.",
    "whiteboardThumbnail": "whiteboard-health-routines.svg"
  },
  {
    "id": "health-advice",
    "title": "Giving Friendly Advice",
    "goal": "Make gentle suggestions about everyday wellbeing habits",
    "levels": [
      "A2",
      "B1"
    ],
    "grammars": [
      "Should / shouldn’t",
      "Could"
    ],
    "tags": [
      "Wellbeing",
      "Advice",
      "Role-play"
    ],
    "status": "Published",
    "updatedAt": "2026-10-20",
    "thumbnail": "lesson-health.png",
    "resources": [
      "Everyday situation cards",
      "Advice phrase bank"
    ],
    "procedures": "Warm-up: brainstorm ways to take a break during a busy day. Compare direct instructions with gentle suggestions using could and should. Partners use fictional situations about routines, screen breaks and free time to exchange practical suggestions. Finish by reformulating one suggestion more politely.",
    "classSummary": "Everyday situations prompt gentle suggestions about routines and free time. Learners practice offering advice with a friendly tone.",
    "whiteboardThumbnail": "whiteboard-health-advice.svg"
  },
  {
    "id": "health-goals",
    "title": "Making Time for Yourself",
    "goal": "Set a realistic personal routine goal and describe a simple plan",
    "levels": [
      "A2",
      "B1"
    ],
    "grammars": [
      "Going to",
      "Frequency expressions"
    ],
    "tags": [
      "Wellbeing",
      "Goals",
      "Speaking"
    ],
    "status": "Published",
    "updatedAt": "2026-10-20",
    "thumbnail": "lesson-health.png",
    "resources": [
      "Weekly routine planner",
      "Goal and obstacle cards"
    ],
    "procedures": "Warm-up: sort example goals into specific and vague statements. Model intentions with going to and frequency expressions. Learners create a realistic non-medical routine goal, anticipate a scheduling obstacle and discuss a small adjustment with a partner. Close with a short spoken commitment and a check-in question.",
    "classSummary": "Learners turn a broad intention into a realistic routine goal. They discuss a scheduling obstacle and plan a small adjustment.",
    "whiteboardThumbnail": "whiteboard-health-goals.svg"
  }
];

export type PlanFilters = { query: string; level: string; grammar: string; tag: string };
export type PlanSort = { key: "title" | "status"; direction: "ascending" | "descending" };
export function visibleLessonPlans(plans: LessonPlan[], filters: PlanFilters, sort?: PlanSort) {
  const query = filters.query.trim().toLocaleLowerCase("en");
  const result = plans.filter(plan => (!query || plan.title.toLocaleLowerCase("en").includes(query)) && (!filters.level || plan.levels.includes(filters.level)) && (!filters.grammar || plan.grammars.includes(filters.grammar)) && (!filters.tag || plan.tags.includes(filters.tag)));
  return sort ? result.sort((a, b) => a[sort.key].localeCompare(b[sort.key], "en") * (sort.direction === "ascending" ? 1 : -1)) : result;
}
