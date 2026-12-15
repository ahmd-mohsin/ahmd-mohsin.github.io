import type { Metadata } from "next";
import { BodyDashboard } from "@/components/body/BodyDashboard";
import { Sprite, sprites } from "@/components/Sprite";

export const metadata: Metadata = {
  title: "Body — Muhammad Ahmed Mohsin",
  description:
    "Training log and body metrics from my Apple Watch. Two goals: a lean body with visible abs, and 8 miles in under an hour by the end of 2027.",
};

export default function BodyPage() {
  return (
    <main className="column body-page pb-20">
      <nav className="site-nav mb-10" aria-label="Page navigation">
        <a href="/" className="page-home-link"><span className="nav-mark">am.</span> Muhammad Ahmed Mohsin</a>
      </nav>

      <Sprite
        sheet={sprites.workAndLift}
        width={170}
        label="Pixel-art animation of me working at a desk and lifting weights"
        className="mx-auto mb-4"
      />

      <h1 className="text-center text-[2rem] sm:text-[2.5rem] font-normal leading-[1.2] mb-2">Body</h1>
      <p className="text-center text-[var(--c-muted)] mb-10">
        My goal is to get a lean body and abs. I am also on a sprint to run 8 miles in an hour by the
        end of 2027.
      </p>

      <BodyDashboard />
    </main>
  );
}
