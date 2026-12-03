import { Section } from "@/components/Section";
import { Sprite, sprites } from "@/components/Sprite";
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
    { label: "Days to the deadline", value: String(daysUntil(GOAL.deadline)) },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <Section id="hobbies" title="Hobbies">
      {/* Gym on top, soccer gaming below it; the text wraps around both. */}
      <div className="float-right ml-5 mb-2 -mt-10 flex flex-col items-center gap-3">
        <Sprite
          sheet={sprites.benchPress}
          width={150}
          label="Pixel-art animation of me bench pressing"
        />
        <Sprite
          sheet={sprites.soccerGaming}
          width={150}
          label="Pixel-art animation of me playing a soccer video game"
        />
      </div>
      <p>
        My new hobby is running and the gym. Two goals, tracked in public from my Apple Watch: a
        lean body and abs, and 8 miles in under an hour by the end of 2027.
      </p>
      <ul className="mt-4 space-y-1 text-[0.95rem]">
        {stats.map((s) => (
          <li key={s.label}>
            <span className="meta">{s.label}:</span> {s.value}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[0.95rem]">
        <a href="/body" className="link italic">
          Track me on the Body page
        </a>
      </p>
    </Section>
  );
}
