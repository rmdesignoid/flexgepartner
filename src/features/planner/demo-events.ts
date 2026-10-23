/** Browser-local simulation; never writes example classes to the calendar database. */
export const demoEventsStorageKey = 'flexge-planner-demo-events-v1';

/** Extra destinations for the usability script, isolated from real calendar data. */
export function createBulkPlanningTestEvents(reference = new Date()) {
  const base = createDemoEvents(reference);
  const template = base.find(event => event.groupName === 'A2 Group' && event.weekOffset === 1)!;
  const shortSeries = [1, 2].map(weekOffset => {
    const date = new Date(`${template.scheduledDate}T12:00:00`);
    date.setDate(date.getDate() + (6 - date.getDay()) + (weekOffset - 1) * 7);
    const scheduledDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    return { ...template, id: `planner-demo-bulk-short-${scheduledDate}`, title: 'A1 Short Course', groupName: 'A1 Short Course',
      scheduledDate, day: 6, weekOffset, startMinutes: 600, status: 'To Plan' as const, classPlanId: undefined,
      description: 'Two scheduled meetings for this short course.',
      recurrence: { ...template.recurrence, repeatDays: ['W-6'], endDate: '', seriesId: `planner-demo-bulk-short-${template.scheduledDate}` },
    };
  });
  const endDate = shortSeries[1].scheduledDate;
  return [
    { ...template, id: `planner-demo-bulk-canceled-${template.scheduledDate}`, title: 'A2 Review',
      startMinutes: 900, classStatus: 'Canceled' as const, status: 'To Plan' as const, classPlanId: undefined,
      recurrence: { ...template.recurrence, repeats: false, repeatDays: [], endsOn: false, endDate: '', seriesId: undefined },
    },
    ...shortSeries.map(event => ({ ...event, recurrence: { ...event.recurrence, endDate } })),
  ];
}

export function createDemoEvents(reference = new Date()) {
  const week = new Date(reference.getFullYear(), reference.getMonth(), reference.getDate(), 12);
  week.setDate(week.getDate() - week.getDay());
  const dateAt = (offset: number) => {
    const date = new Date(week);
    date.setDate(date.getDate() + offset);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  };
  const series = [
    { key: 'b1', title: 'B1 Class', groupName: 'B1 Group', days: [1, 3], start: 540, duration: 60, teacher: 'Mariana Costa', plan: 'b1-routines' },
    { key: 'a2', title: 'A2 Class', groupName: 'A2 Group', days: [2, 4], start: 660, duration: 60, teacher: 'André Martins', plan: 'a2-city' },
    { key: 'conversation', title: 'Conversation Lab', groupName: 'Conversation Club', days: [5], start: 870, duration: 60, teacher: 'Lucas Almeida', plan: 'conversation-city' },
    { key: 'ana', title: 'Individual class', studentName: 'Ana Beatriz Costa', days: [2], start: 960, duration: 45, teacher: 'Mariana Costa', email: 'ana.costa@email.com.br', plan: 'ana-routines' },
    { key: 'gabriel', title: 'Individual class', studentName: 'Gabriel Santos', days: [4], start: 1020, duration: 45, teacher: 'André Martins', email: 'gabriel.santos@email.com.br', plan: 'a2-feelings' },
  ];
  const events = series.flatMap(item => Array.from({ length: 6 }, (_, index) => index - 1).flatMap(weekOffset => item.days.map(day => ({
    id: `planner-demo-${dateAt(0)}-${item.key}-${dateAt(weekOffset * 7 + day)}`,
    title: item.title, groupName: item.groupName, studentName: item.studentName,
    scheduledDate: dateAt(weekOffset * 7 + day), day, weekOffset,
    startMinutes: item.start, duration: item.duration,
    color: item.studentName ? '#285d8d' : '#f97316',
    kind: item.studentName ? 'individual' as const : 'group' as const,
    status: weekOffset < 0 ? 'Taught' as const : weekOffset === 0 ? 'Planned' as const : 'To Plan' as const,
    classStatus: 'Scheduled' as const,
    classPlanId: weekOffset <= 0 ? item.plan : undefined,
    teacherNames: [item.teacher], studentEmails: item.email ? [item.email] : [],
    description: item.groupName ? `Weekly speaking practice for ${item.groupName}.` : 'Individual speaking practice and personalized feedback.',
    recurrence: { repeats: true, repeatDays: item.days.map(day => `W-${day}`), repeatInterval: 1, repeatUnit: 'Week' as const, endsOn: true, endDate: dateAt(34), seriesId: `planner-demo-${dateAt(0)}-series-${item.key}` },
  }))));
  const students = ['Camila Pereira', 'Lucas Oliveira', 'Mariana Silva', 'Rafael Souza', 'Ana Beatriz Costa', 'Gabriel Santos'];
  const oneOffs = students.map((studentName, index) => {
    const weekOffset = Math.floor(index / 2);
    const day = index % 2 === 0 ? 3 : 5;
    return {
      ...events[0], id: `planner-demo-${dateAt(0)}-one-off-${index}`, title: 'Individual class',
      kind: 'individual' as const, color: '#285d8d', groupName: undefined, studentName,
      scheduledDate: dateAt(weekOffset * 7 + day), day, weekOffset, startMinutes: 780, duration: index % 2 === 0 ? 30 : 45,
      status: 'To Plan' as const, classPlanId: undefined, studentEmails: [],
      teacherNames: [index % 2 === 0 ? 'André Martins' : 'Mariana Costa'],
      description: index % 2 === 0 ? 'Speaking assessment and learning goals.' : 'Pronunciation practice and individual feedback.',
      recurrence: { repeats: false, repeatDays: [], repeatInterval: 1, repeatUnit: 'Week' as const, endsOn: false, endDate: '', seriesId: undefined },
    };
  });
  return [...events, ...oneOffs];
}
