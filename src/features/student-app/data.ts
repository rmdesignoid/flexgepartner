export type Grammar = 'To Be - Present Tense' | 'Subject Pronouns' | 'To Be - Present Tense (Negative Form)' | 'Greetings and Farewells' | 'Vocabulary';
export type Exercise = { id: string; title: string; type: 'Presentation' | 'Pronunciation' | 'Grammar' | 'Dictation'; theme: string; skills: string[]; grammars: Grammar[] };
const be: Grammar = 'To Be - Present Tense', pronouns: Grammar = 'Subject Pronouns', negative: Grammar = 'To Be - Present Tense (Negative Form)', greetings: Grammar = 'Greetings and Farewells';
const exercise = (id: string, title: string, type: Exercise['type'], theme: string, skills: string[], grammars: Grammar[]): Exercise => ({ id, title, type, theme, skills, grammars });
const speaking = ['Speaking', 'Listening'];
export const phases = [
  { id: 'phase-1', title: 'Phase 1', objectives: ['Teach the first basic words in English', 'Teach the first simple sentences with basic English structures', 'Teach the subject pronouns', 'Teach the verb to be in the present tense'], exercises: [
    exercise('first-words', 'First Words', 'Presentation', 'Descriptions and Characteristics', speaking, [be, pronouns]),
    exercise('new-words', 'New Words', 'Presentation', 'Descriptions and Characteristics', speaking, ['Vocabulary']),
    exercise('first-sentences', 'First Sentences', 'Presentation', 'Family', speaking, [be, pronouns]),
    exercise('he-and-she', 'He and She', 'Presentation', 'Education', speaking, [pronouns]),
    exercise('lets-talk', 'Let’s Talk!', 'Pronunciation', 'Personality Traits', ['Speaking'], [pronouns]),
    exercise('hi-guys', 'Hi Guys!', 'Presentation', 'Greetings', speaking, [be, pronouns, greetings]),
    exercise('beautiful-family', 'My Beautiful Family', 'Presentation', 'Family', speaking, [be, pronouns]),
    exercise('here-again', 'Here I Am Again!', 'Presentation', 'Animals and Pets', speaking, [be, pronouns, greetings]),
    exercise('make-choice', 'Make a Choice', 'Grammar', 'Professions', ['Reading'], [be]),
    exercise('amazing-daughter', 'My Amazing Daughter', 'Presentation', 'Family', speaking, [be, pronouns]),
    exercise('am-is-are', 'Am, Is or Are?', 'Grammar', 'Family', ['Reading'], [be, pronouns]),
    exercise('test-pronunciation', 'Test Your Pronunciation', 'Pronunciation', 'Descriptions and Characteristics', ['Speaking'], [be, pronouns]),
    exercise('lets-write', 'Let’s Write', 'Dictation', 'Family', ['Writing', 'Listening'], [be, pronouns]),
  ], checkpoint: [be, pronouns, 'Vocabulary'] as Grammar[] },
  { id: 'phase-2', title: 'Phase 2', objectives: ['Teach the verb to be in the present tense — negative form', 'Review the first basic words in English, subject pronouns, and the verb to be in the present tense'], exercises: [
    exercise('word-not', 'The Word Not', 'Presentation', 'Dating Life, Love, and Relationships', speaking, [be, negative]),
    exercise('my-friends', 'These Are My Friends!', 'Presentation', 'Social Life', speaking, [be, negative]),
    exercise('practice-writing', 'Practice Your Writing', 'Dictation', 'Professions', ['Writing', 'Listening'], [negative]),
    exercise('negative-form', 'The Negative Form', 'Grammar', 'Descriptions and Characteristics', ['Reading'], [negative]),
  ], checkpoint: [negative, be, pronouns, 'Vocabulary'] as Grammar[] },
];
export const modules = [
  { id: 'module-1', title: 'Let’s Practice English!', image: '/student-app/module-1.png' },
  { id: 'module-2', title: 'More About Us', image: '/student-app/module-2.png' },
  { id: 'module-3', title: 'Greetings and Introductions', image: '/student-app/module-3.png' },
  { id: 'module-4', title: 'How Many Meals Do You Eat per Day?', image: '/student-app/module-4.png' },
];
// Counts observed in the original course charts, including video lessons and checkpoints.
export const grammarDistribution: { label: Grammar; module: number; phase1: number; phase2: number }[] = [
  { label: be, module: 12, phase1: 10, phase2: 2 }, { label: pronouns, module: 11, phase1: 11, phase2: 0 },
  { label: negative, module: 4, phase1: 0, phase2: 4 }, { label: greetings, module: 2, phase1: 2, phase2: 0 }, { label: 'Vocabulary', module: 1, phase1: 1, phase2: 0 },
];
export function phaseSelection(ids: readonly string[], selected: ReadonlySet<string>): boolean | 'indeterminate' {
  const count = ids.filter(id => selected.has(id)).length;
  return count === ids.length ? true : count ? 'indeterminate' : false;
}
export function toggleHomework(selected: ReadonlySet<string>, ids: readonly string[], checked: boolean) {
  const next = new Set(selected);
  ids.forEach(id => { if (checked) next.add(id); else next.delete(id); });
  return next;
}
