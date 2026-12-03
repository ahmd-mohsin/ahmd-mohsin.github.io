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
    <main className="column pt-10 pb-20">
      <nav className="text-center mb-10">
        <a
          href="/"
          className="italic text-[1.15rem] text-[#333333] underline decoration-1 underline-offset-[0.2em] hover:text-[#0056b3]"
        >
          Muhammad Ahmed Mohsin
        </a>
      </nav>

      <Sprite
        sheet={sprites.workAndLift}
        width={242}
        label="Pixel-art animation of me working at a desk and lifting weights"
        className="mx-auto mb-6"
      />

      <h1 className="text-center text-[2rem] sm:text-[2.5rem] font-normal leading-[1.2] mb-2">Body</h1>
      <p className="text-center italic opacity-75 mb-10">
        My goal is to get a lean body and abs. I am also on a sprint to run 8 miles in an hour by the
        end of 2027.
      </p>

      <BodyDashboard />
    </main>
  );
}
