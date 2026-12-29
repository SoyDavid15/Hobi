// Rebuild four weeks at a time, staying below the iOS pending-notification limit.
export function alertPlan(now: Date, hour: string, reminder: string, completed: boolean) {
  const jobs = [];
  for (let i = completed ? 1 : 0; i < 28; i++) {
    const times = reminder > hour ? [hour, reminder] : [hour];
    for (const [index, time] of times.entries()) {
      const [h, m] = time.split(':').map(Number);
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, h, m);
      if (date > now) jobs.push({ date, identifier: 'hobi-' + date.getTime(), reminder: index === 1 });
    }
  }
  return jobs;
}
