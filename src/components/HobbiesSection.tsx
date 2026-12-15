import { Section } from "@/components/Section";
import runsFile from "@/data/health/runs.json";
import bodyFile from "@/data/health/body.json";
import { GOAL, type BodyFile, type RunsFile, daysUntil, fmtPace, longestRun, paceOf, sortByDate, trend } from "@/lib/health";

const runs = sortByDate((runsFile as RunsFile).runs);
const daily = sortByDate((bodyFile as BodyFile).daily);

/** Running and the gym, with a few live numbers from the Body page. */
export function HobbiesSection() {
  const lastRun = runs[runs.length - 1];
  const longest = longestRun(runs);
  const rhr = trend(daily, "resting_hr");
  const weight = trend(daily, "weight_lb");

  const stats: { label: string; value: string }[] = [
    lastRun && { label: "Last run", value: `${lastRun.distance_mi.toFixed(1)} mi at ${fmtPace(paceOf(lastRun))}/mi` },
    longest && { label: "Longest run", value: `${longest.distance_mi.toFixed(1)} mi` },
    rhr && { label: "Resting heart rate", value: `${rhr.last.resting_hr} bpm` },
    weight && { label: "Weight", value: `${weight.last.weight_lb} lb` },
    { label: "Days to the goal", value: String(daysUntil(GOAL.deadline)) },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <Section id="hobbies" title="Beyond research">
      <div className="rounded-sm border border-[var(--c-rule)] bg-[var(--c-surface)] p-5 sm:p-7">
        <p className="max-w-[65ch] text-[18px] leading-relaxed">
          My new hobby is running and the gym. Two goals, tracked in public from my Apple Watch: a
          lean body and abs, and 8 miles in under an hour by the end of 2027.
        </p>
        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-[var(--c-rule)] py-5 sm:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="ui-sans text-[14px] text-[var(--c-muted)]">{s.label}</dt>
              <dd className="mt-1 text-[22px] leading-snug">{s.value}</dd>
            </div>
          ))}
        </dl>
        <p className="ui-sans mt-5 text-[14px]">
          <a href="/body" className="link">Follow the training log</a>
        </p>
      </div>
    </Section>
  );
}
