"use client";

import { ReactNode } from "react";
import { ANSWERS, FIGS, PROMPT } from "@/components/papers/posts/gprl/generated";

/*
 * Write-up of "General Preference Reinforcement Learning" (GPRL, ICLR 2027).
 * Prose rules for this post. Short sentences in active voice (ASD-STE100).
 * No adverbial phrases. No dashes, colons or semicolons in the prose.
 * Figures come from scripts/papers/gprl/gen.mjs. Figures tagged "Illustration" use the running example.
 * Figures tagged "Real data" use numbers printed in the paper.
 */

const GREEN = "#3d644b";
const RED = "#b5653d";

function H2({ children }: { children: ReactNode }) {
  return <h2 className="text-[1.5rem] font-semibold text-[#282e29] mt-14 mb-3 leading-[1.25]">{children}</h2>;
}
function P({ children }: { children: ReactNode }) {
  return <p className="leading-[1.6] text-[#282e29] mb-5">{children}</p>;
}
function S({ children }: { children: ReactNode }) {
  return <strong className="text-[#282e29] font-semibold">{children}</strong>;
}
function M({ children }: { children: ReactNode }) {
  return <span className="italic whitespace-nowrap">{children}</span>;
}

/* A tiny inline chart for the first paragraph. Illustration of reward against output quality under optimization pressure. */
function InlinePressure() {
  const W = 84, H = 22, n = 48;
  const x = (t: number) => 2 + t * (W - 4);
  const y = (v: number) => H - 2 - v * (H - 5);
  const path = (f: (t: number) => number) =>
    Array.from({ length: n + 1 }, (_, k) => k / n).map((t, k) => `${k ? "L" : "M"}${x(t).toFixed(1)},${y(f(t)).toFixed(1)}`).join("");
  const reward = (t: number) => 0.04 + 0.96 * t ** 0.8;
  const quality = (t: number) => 0.04 + 0.66 * Math.sin((Math.PI * Math.min(t / 0.45, 1)) / 2) - (t > 0.45 ? 1.4 * (t - 0.45) ** 1.2 : 0);
  return (
    <svg
      width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img"
      aria-label="Illustration. As optimization pressure grows, the reward keeps climbing while output quality peaks and falls."
      className="inline-block align-[-5px] ml-1"
    >
      <title>Illustration. More optimization pressure raises the reward. Output quality peaks and falls.</title>
      <line x1={2} y1={H - 1.5} x2={W - 2} y2={H - 1.5} stroke="#c9cfc4" strokeWidth={1} />
      <line x1={x(0.45)} y1={2} x2={x(0.45)} y2={H - 2} stroke="#c9cfc4" strokeWidth={0.8} strokeDasharray="1.5 1.5" />
      <path d={path(reward)} fill="none" stroke={RED} strokeWidth={1.6} strokeLinecap="round" />
      <path d={path(quality)} fill="none" stroke={GREEN} strokeWidth={1.6} strokeLinecap="round" />
    </svg>
  );
}

function Fig({ id, n, tag, wide, children }: { id: string; n: number; tag: string; wide?: boolean; children: ReactNode }) {
  const real = tag.startsWith("Real");
  return (
    <figure className="my-9">
      <div
        className={`border border-[#dce1d5] bg-[#fffdf8] p-4 [&_svg]:block [&_svg]:w-full [&_svg]:h-auto${wide ? " relative left-1/2 -translate-x-1/2 w-[min(1120px,calc(100vw-2rem))]" : ""}`}
        dangerouslySetInnerHTML={{ __html: FIGS[id] }}
      />
      <figcaption className="mt-3 text-[0.9rem] text-[#657066] leading-snug">
        <span
          className="ui-sans text-[0.72rem] mr-2 px-2 py-[1px] rounded-full align-[1px] whitespace-nowrap"
          style={{ background: real ? "#e2ebdf" : "#f1ead9", color: real ? GREEN : "#7a5f28" }}
        >
          {tag}
        </span>
        <span className="text-[#282e29]">Figure {n}.</span> {children}
      </figcaption>
    </figure>
  );
}

/* Renders an answer. Blocks split on blank lines. "## " is a header, "1. " or "- " a list item, **x** bold. */
function inline(t: string) {
  return t.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") ? <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong> : <span key={i}>{part}</span>,
  );
}
/* Opening of a response for the closed card. Skips header lines and stops near 40 words. */
function preview(text: string) {
  const words = text.split("\n").filter((l) => l.trim() && !l.startsWith("## ") && !/^\*\*.*\*\*$/.test(l.trim())).join(" ").replace(/[#*]/g, "").split(/\s+/);
  return words.length > 40 ? words.slice(0, 38).join(" ") + " …" : words.join(" ");
}
function AnswerText({ text }: { text: string }) {
  return (
    <div className="text-[0.95rem] leading-[1.5]">
      {text.split("\n\n").map((block, i) => {
        const lines = block.split("\n");
        if (block.startsWith("## ")) return <p key={i} className="font-semibold mt-3 mb-1">{block.slice(3)}</p>;
        if (/^(\d+\.|-) /.test(lines[0])) {
          const ordered = /^\d+\./.test(lines[0]);
          const items = lines.map((l) => l.replace(/^(\d+\.|-) /, ""));
          return ordered ? (
            <ol key={i} className="list-decimal pl-5 my-2 space-y-1">{items.map((it, k) => <li key={k}>{inline(it)}</li>)}</ol>
          ) : (
            <ul key={i} className="list-disc pl-5 my-2 space-y-1">{items.map((it, k) => <li key={k}>{inline(it)}</li>)}</ul>
          );
        }
        return <p key={i} className="my-2">{inline(block)}</p>;
      })}
    </div>
  );
}

function Responses({ n }: { n: number }) {
  const maxWords = Math.max(...Object.values(ANSWERS).map((a) => a.words));
  return (
    <figure className="my-9">
      <div className="border border-[#dce1d5] bg-[#fffdf8] p-4">
        <div className="border border-[#282e29] rounded-md px-4 py-3 mb-4">
          <p className="ui-sans text-[0.72rem] text-[#657066] mb-1">The prompt</p>
          <p className="italic text-[1.1rem] leading-snug">{PROMPT}</p>
        </div>
        <div className="grid gap-3">
          {Object.entries(ANSWERS).map(([key, a]) => {
            const color = key === "y1" ? GREEN : key === "y7" ? RED : "#a3a99f";
            const hi = key === "y1" || key === "y7";
            return (
              <details key={key} className="group border rounded-md bg-white px-3 py-2" style={{ borderColor: hi ? color : "#dce1d5", boxShadow: hi ? `inset 3px 0 0 ${color}` : undefined }}>
                <summary className="cursor-pointer list-none">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="italic text-[1.2rem]" style={{ color: hi ? color : "#282e29" }}>
                      y<sub className="not-italic text-[0.7rem]">{key.slice(1)}</sub>
                    </span>
                    {a.tags.map((t) => (
                      <span key={t} className="ui-sans text-[0.7rem] text-[#657066] border border-[#dce1d5] rounded-full px-2">{t}</span>
                    ))}
                    <span className="ui-sans text-[0.7rem] text-[#657066] ml-auto">{a.words} words</span>
                  </div>
                  <div className="h-[5px] bg-[#e8ebe3] rounded mt-2 overflow-hidden">
                    <div className="h-full" style={{ width: `${Math.max(1.5, (100 * a.words) / maxWords)}%`, background: color }} />
                  </div>
                  <p className="text-[0.95rem] leading-[1.5] mt-2 mb-1 group-open:hidden">
                    {preview(a.text)}
                  </p>
                  <span className="ui-sans text-[0.72rem] text-[#3d644b] group-open:hidden">Read the full response</span>
                  <span className="ui-sans text-[0.72rem] text-[#3d644b] hidden group-open:inline">Close</span>
                </summary>
                <div className="border-t border-[#e8ebe3] mt-2 pt-1">
                  <AnswerText text={a.text} />
                </div>
              </details>
            );
          })}
        </div>
      </div>
      <figcaption className="mt-3 text-[0.9rem] text-[#657066] leading-snug">
        <span className="ui-sans text-[0.72rem] mr-2 px-2 py-[1px] rounded-full align-[1px]" style={{ background: "#f1ead9", color: "#7a5f28" }}>
          Illustration
        </span>
        <span className="text-[#282e29]">Figure {n}.</span> One prompt and eight responses, written for this post. Each card opens to
        the full response. The bar shows its length.
      </figcaption>
    </figure>
  );
}

export default function Gprl() {
  return (
    <div>
      <P>
        Most methods that align language models with human preferences rely on a learned reward. An annotator compares
        two responses to the same prompt and selects one. A reward model learns to predict that choice, and the policy
        trains to maximize the score of that reward model. The reward is a proxy for what people want. More optimization
        pressure on the proxy raises the <span style={{ color: RED }}>reward</span>.{" "}
        <span style={{ color: GREEN }}>Output quality</span> rises, peaks and declines
        <InlinePressure />.
      </P>
      <P>
        This gap is the central problem of reward optimization, and an accurate reward model does not remove it. A reward
        model or an LLM judge can agree with human preference labels on most pairs held out from training and be a poor
        target for optimization. Agreement on held-out labels measures the ranking of existing responses. It does not measure what
        happens when a policy searches for responses with high scores.
      </P>
      <P>
        We believe that the problem comes from the form of the reward and not from its accuracy. A scalar reward assigns
        one number to each response. That number cannot show which qualities produced it, and it cannot represent
        preferences that are cyclic. A policy that optimizes against such a number finds the qualities that are cheapest to
        increase, and the number gives no indication of the shift.
      </P>
      <P>
        This post describes these limits and presents <S>General Preference Reinforcement Learning (GPRL)</S>, a method
        that appears at ICLR 2027. GPRL replaces the scalar reward with a preference model that scores responses in several
        learned planes. It compares the responses of a group within each plane, applies a separate normalization to each
        plane, and monitors whether one plane begins to dominate the learning signal. Figure 1 summarizes the method. The
        sections that follow build it up from the limits of current reward models, with one prompt and eight responses as a
        running example.
      </P>
      <Fig id="f1" n={1} tag="Illustration" wide>
        GPRL in one training step. The policy produces eight responses to one prompt. A General Preference Model (GPM),
        which stays fixed during training, maps each response to three vectors, one per plane. Every pair of responses is compared within each plane.
        Each plane receives its own normalization, and the planes combine into one advantage for a standard GRPO update, which Section 7 explains. A
        drift monitor tracks which plane holds the spread of scores and adjusts the update when one plane dominates.
      </Fig>

      <H2>1. Scalar reward models compress many reasons for a preference into one number</H2>
      <P>
        The standard approach fits a Bradley-Terry model to pairwise preferences. The model assigns a scalar score{" "}
        <M>r</M> to each response. It sets the probability that an annotator prefers response <M>A</M> to response{" "}
        <M>B</M> to <M>σ(r(A) − r(B))</M>, where <M>σ</M> is the logistic function. A large difference in score
        corresponds to a confident preference, and equal scores correspond to indifference.
      </P>
      <P>
        This model assumes that each response has a single underlying quality and that annotators observe it with noise.
        Real comparisons do not have this structure. An annotator can prefer one response because it is correct, while
        the other response is clearer and better formatted. Figure 2 shows such a comparison. The preference label
        records which response won. It does not record which considerations decided the outcome or the weight that each
        one carried.
      </P>
      <Fig id="f3" n={2} tag="Illustration">
        An annotator prefers response A. Some considerations favor A and others favor B. The preference label records the
        winner and nothing more, and a reward model trained on such labels must infer the rest.
      </Fig>
      <P>
        A reward model trained on these labels must infer the missing structure from correlations in the data. Response
        length, formatting and a confident tone correlate with preference in many datasets, and the reward model learns to
        treat them as evidence of quality. The result is an implicit exchange rate between qualities. The model can assign
        one unit of reward to a correct fix and half a unit to an additional header.
      </P>
      <P>
        The score does not reveal this exchange rate. The exchange rate has little effect when the reward model ranks a
        fixed set of responses. It becomes decisive when a policy optimizes against the score, because the policy exploits
        whichever quality is cheapest to increase.
      </P>

      <H2>2. LLM judges share these limits, and optimization exposes them</H2>
      <P>
        Many training pipelines replace the learned reward model with an LLM judge. The judge compares two responses or
        rates one response on a fixed scale. A judge that rates one response produces a scalar reward. A judge that
        compares two responses produces a pairwise preference with the structure of a Bradley-Terry model, with a prompt in
        place of training data. Both forms apply a fixed and implicit exchange rate between qualities.
      </P>
      <P>
        A judge can be calibrated, which means that its stated confidence matches its accuracy on preference labels. We
        see three reasons why a calibrated judge fails as an optimization target.
      </P>
      <P>
        <S>Judges reward what they can verify in a single reading.</S> Length, structure and confident language are easy
        to detect. Correctness is harder to detect, because the judge must check each claim. A judge gives reliable credit
        for the visible properties and less reliable credit for correctness.
      </P>
      <P>
        <S>The policy is an optimizer.</S> Reinforcement learning searches for the least costly way to increase the score.
        Additional formatting can raise the score as much as a correct answer and cost less to produce. A policy that faces this
        trade learns to produce formatting. The judge does not need a calibration error for this to occur. One quality that is
        cheaper to produce than its weight in the score is sufficient.
      </P>
      <P>
        <S>The score does not show which quality has changed.</S> An increase in judge score is consistent with more
        correct responses and with more verbose responses. Figure 3 illustrates the consequence. Both curves rise in the
        first part of training. The policy exhausts the inexpensive gains in substance and turns to gains in style. The two
        curves separate, and the score shows no change in its behavior.
      </P>
      <Fig id="f8" n={3} tag="Illustration">
        Reward overoptimization. Judge score and output quality rise together in the first part of training. The policy
        finds inexpensive ways to raise the judge score, and the two curves separate. A single score does not show the
        point of separation.
      </Fig>
      <P>
        This pattern appears in our experiments. Figure 4 plots every method that we compare on AlpacaEval 2.0, a benchmark
        of 805 prompts. A GPT-4 Turbo judge compares the response of each model with a reference response from GPT-4
        Turbo. The length-controlled win rate is the share of comparisons that the model wins, after a correction that
        removes the advantage of longer responses. Section 11 describes the other methods and the full setup. Baselines that rely on a learned preference model produce longer responses, up to 3,249 characters, without a
        corresponding gain in length-controlled win rate. The longest responses have some of the lowest win rates. GPRL
        produces the shortest responses on both base models, at 1,600 and 1,791 characters, and achieves the highest win
        rate on both.
      </P>
      <Fig id="f7" n={4} tag="Real data">
        Every method in our comparison, on AlpacaEval 2.0. SPPO, GPO, GRPO and GPRL appear once for each preference
        model that they ran with. The horizontal axis is the average response length. The
        vertical axis is the length-controlled win rate. GPRL is the shortest and the strongest on both base models.
      </Fig>

      <H2>3. Human preferences can be cyclic, and a single score cannot represent them</H2>
      <P>
        The second limit concerns the structure of preferences. Consider three annotators who each weigh a different
        quality. The first ranks three responses A, B, C by substance. The second ranks them B, C, A by clarity. The third
        ranks them C, A, B by style. Each annotator is consistent. The majority preference forms a cycle. Two of three
        annotators prefer A to B, two prefer B to C, and two prefer C to A (Figure 5).
      </P>
      <Fig id="f6" n={5} tag="Illustration">
        Three annotators with different priorities produce a cyclic majority. A single score places A, B and C in a fixed
        order and must violate at least one majority preference.
      </Fig>
      <P>
        A Bradley-Terry model assigns one score to each response, and scores lie on a line. If A scores above B and B
        scores above C, A scores above C. The model must contradict at least one of the three majority preferences.
        Additional data and larger models do not resolve this, because the limitation lies in the form of the score.
      </P>
      <P>
        Cycles of this kind are not a theoretical curiosity. They arise in any population of annotators who weigh
        different qualities, and preference datasets pool thousands of annotators. A single LLM judge can produce them,
        because the weight that it places on each quality varies with the prompt.
      </P>

      <H2>4. A general preference model represents each response in several planes</H2>
      <P>
        The <S>General Preference Model (GPM)</S> changes the form of the score. It maps each response to <M>2k</M>{" "}
        numbers, which we read as <M>k</M> two-dimensional vectors, one in each of <M>k</M> planes. The angle of a vector
        describes the position of the response in that plane. Its length describes how much that plane matters for the
        response. The squared lengths sum to one.
      </P>
      <P>
        The GPM compares two responses within a plane by the signed area of the parallelogram that their vectors span,{" "}
        <M>ρ<sub>i</sub>ρ<sub>j</sub> sin(φ<sub>i</sub> − φ<sub>j</sub>)</M>. The sign indicates which response is
        preferred in that plane, and the magnitude indicates the strength of the preference. An exchange of the two
        responses reverses the sign. The GPM sums the comparisons across planes to predict the overall preference, and it
        trains on the same pairwise data as a Bradley-Terry model.
      </P>
      <P>
        A single plane can represent the cycle from Section 3. Three vectors of equal length at 120° intervals give each
        pair the same signed area, with A preferred to B, B to C and C to A (Figure 6). Every row of the comparison matrix
        has a mean of zero, which is the correct summary of a cycle. No scalar score can represent this pattern.
      </P>
      <Fig id="f13" n={6} tag="Illustration">
        Three vectors of equal length at 120° intervals. Each pair has a signed area of 0.87, and the preferences form the
        cycle from Figure 5. Every row mean is zero, and no response is preferred overall.
      </Fig>
      <P>
        Several planes provide a second benefit. Each plane can capture a different consideration behind a preference. The
        GPM receives no description of what the planes should represent, and its training signal is the same pairwise
        label. If the data contains separable considerations, the planes have the capacity to represent each of them.
      </P>

      <H2>5. HelpSteer2 shows that preference data contains separable reasons</H2>
      <P>
        HelpSteer2 provides a way to test whether preference data contains these considerations. Each response in
        HelpSteer2 receives five ratings from 0 to 4, for helpfulness, correctness, coherence, complexity and verbosity.
        Figure 7 illustrates the format. The ratings show that quality and style are distinct. Helpfulness correlates with
        correctness at 0.94 and with verbosity at 0.06. A scalar reward model trained on the corresponding preference pairs
        has no access to these ratings, and its single score has no place to keep the two apart.
      </P>
      <Fig id="f4" n={7} tag="Illustration, real numbers below">
        The upper half shows two responses rated in the HelpSteer2 format, with ratings that we chose for illustration.
        The lower half reports the correlations in the HelpSteer2 data. Helpfulness correlates with correctness at 0.94
        and with verbosity at 0.06.
      </Fig>
      <P>
        HelpSteer2-Preference holds the pairwise preferences that annotators gave on the same prompts and responses as the
        HelpSteer2 ratings. We trained a GPM with two planes on these pairs, with no ratings. We compared
        the score of each plane with the five ratings, which the model never saw (Figure 8). The first plane tracks
        helpfulness (0.62), correctness (0.59) and coherence (0.44). The second plane tracks complexity (0.41) and
        verbosity (0.66). All other correlations remain below 0.18. The GPM recovered the distinction between quality and
        style from the preference labels. No attribute rating entered its training.
      </P>
      <Fig id="f23" n={8} tag="Real data">
        Spearman rank correlation between the score of each plane and the five HelpSteer2 ratings, for a two-plane GPM trained
        on HelpSteer2-Preference. A value of 1 means identical rankings, and 0 means no relation. Grey cells are below 0.18. The first plane tracks quality, and the second plane tracks
        style.
      </Fig>
      <P>
        The same structure appears in downstream training. We trained GPMs with one to four planes on two preference
        datasets and ran GPRL with each (Figure 9). Skywork-Reward is the public preference corpus of our main
        experiments. We matched the two datasets in the number of comparisons. These runs train the Llama-3-8B-Instruct
        policy with a GPM that starts from Llama-3.1-8B-Instruct. We call this preference model the 8B GPM. The Skywork-Reward run reaches its best win rate with three planes, 12.30 points above one plane. The
        HelpSteer2-Preference run reaches its best with two planes, 7.36 points above one plane. The number of planes that
        works best is a property of the preference data, not of the method. HelpSteer2 contains two dominant
        considerations, and two planes are sufficient to represent them.
      </P>
      <P>
        MT-Bench is a benchmark of 80 multi-turn questions, and a judge scores each answer from 1 to 10. The second plane on
        HelpSteer2 improves the MT-Bench score on math and coding by 0.68 points, compared with 0.19 points on writing and
        role-play. This result suggests that the additional capacity serves the tasks where correctness
        matters most.
      </P>
      <Fig id="f25" n={9} tag="Real data">
        AlpacaEval 2.0 length-controlled win rate of the Llama-3-8B-Instruct policy against the number of planes{" "}
        <M>k</M>, with an 8B GPM trained on each dataset. Skywork-Reward peaks at <M>k</M> = 3 (56.51). HelpSteer2-Preference peaks at{" "}
        <M>k</M> = 2 (53.12).
      </Fig>

      <H2>6. A worked example with one prompt and eight responses</H2>
      <P>
        The remaining sections use a running example. A policy in training receives a question from a home baker and
        produces eight responses (Figure 10). We wrote the responses for this post to cover common cases.
      </P>
      <Responses n={10} />
      <P>
        Response 1 identifies the cause and gives clear steps. Response 2 is correct but gives no steps. Response 3 is
        correct, but the fix appears at the end of a long history of sourdough. Response 4 is enthusiastic and wrong,
        because instant yeast does not repair a hungry culture. Response 5 is vague. Response 6 is correct and has a clear
        structure. Response 7 uses many headers and emojis and is three times the length of response 1. It lists every
        possible cause and commits to none. Response 8 is half correct and moves to an unrelated recipe.
      </P>
      <P>
        A baker would choose response 1 or response 6. The following figures mark response 1 in{" "}
        <span style={{ color: GREEN }}>green</span> and response 7 in <span style={{ color: RED }}>red</span>. The
        numbers in these figures come from a small worked example and not from the trained model. We assigned three vectors
        to each response by hand to match its text, and every score that follows is computed from those vectors. Figures
        marked Real data report results from the paper.
      </P>

      <H2>7. A scalar judge rewards the response that exploits style</H2>
      <P>
        Many reinforcement learning methods train a second network that predicts the expected reward of a response. Group
        Relative Policy Optimization (GRPO) replaces that network with the mean score of a group. It samples a group of responses to one prompt and scores each
        response. The advantage of a response is the distance of its score from the group mean, in units of the group
        standard deviation. Responses above the mean become more likely, and responses below the mean become less likely.
      </P>
      <P>
        Figure 11 applies a scalar judge to the eight responses. The judge combines substance, clarity and style with
        weights of 0.45, 0.25 and 0.90, which reflects the bias toward style described in Section 2. Response 7 receives
        the highest score despite a weak score on substance, because its contribution from style outweighs its losses. The
        total of 0.34 does not reveal this trade.
      </P>
      <Fig id="f5" n={11} tag="Illustration">
        A scalar judge applied to the eight responses. Each bar divides the judge score into the contribution of each
        quality. The marker shows the total. Response 7 ranks first on the strength of style, and the total conceals the
        trade.
      </Fig>
      <P>
        Figure 12 shows the resulting advantages. Response 7 receives the largest advantage, 1.67, and response 1 receives
        0.15. The next batch of responses will resemble response 7, and the judge score provides no signal of this change.
      </P>
      <Fig id="f9" n={12} tag="Illustration">
        GRPO with the judge from Figure 11. The left panel shows the judge scores, the group mean and a band of one
        standard deviation. The right panel shows the advantage of each response. Response 7 receives the largest
        advantage.
      </Fig>

      <H2>8. GPRL compares responses within each plane and gives each plane equal weight</H2>
      <P>
        GPRL retains the GRPO update and changes the construction of the advantage. The construction has four steps.
      </P>
      <P>
        <S>The first step maps each response to vectors.</S> Figure 13 shows response 1 as six numbers, read as three
        vectors. Its vector on the first plane has an angle of 118° and a length of 0.70. The GPM stays frozen during
        reinforcement learning, so its weights do not change. The model does not label the planes. We refer to them as substance, clarity, and style and length, because these are the qualities that the
        vectors in our example track.
      </P>
      <Fig id="f10" n={13} tag="Illustration">
        Response 1 as three vectors. The GPM produces six numbers, and each pair of numbers forms one vector. The angle
        gives the position of the response in the plane, and the length gives the importance of the plane for this
        response. The squared lengths sum to one, so a response cannot have a long vector in every plane.
      </Fig>
      <P>
        <S>The second step compares every pair of responses within every plane.</S> Figure 14 shows all 24 vectors.
        Within a plane, a vector with a larger angle is preferred to a vector with a smaller angle, and longer vectors
        carry more weight. Response 1 leads on substance, and response 7 has the longest vector on style.
      </P>
      <Fig id="f11" n={14} tag="Illustration">
        The eight responses on three planes. Each response appears once in each plane. Dotted lines connect each vector to
        its label.
      </Fig>
      <P>
        Figure 15 shows one comparison. Response 1 is preferred to response 7 on substance with an area of 0.17, and
        response 7 is preferred on style with an area of 0.40. A scalar score combines these two results into one number.
        GPRL keeps them distinct.
      </P>
      <Fig id="f12" n={15} tag="Illustration">
        A comparison as a signed area. The parallelogram between responses 1 and 7 has a positive area on substance and a
        negative area on style. An exchange of the two responses reverses both signs.
      </Fig>
      <P>
        Each plane holds a complete round robin of 56 comparisons (Figure 16). The mean of each row gives the score of a
        response in that plane. This construction makes the score of a response depend on the other responses in the
        group.
      </P>
      <Fig id="f14" n={16} tag="Illustration">
        A round robin in every plane. Each cell holds the signed area of the row response against the column response.
        Green cells mark a preferred row response, and red cells mark the opposite. The mean of each row is the score of
        that response in that plane.
      </Fig>
      <P>
        <S>The third step normalizes each plane by its own spread.</S> Raw scores vary more on some planes than on others
        (Figure 17). The standard deviation in our group is 0.10 on clarity and 0.21 on style. A single shared
        normalization lets the plane with the largest spread dominate, and it ranks response 7 first. GPRL subtracts the
        mean of each plane and divides by the standard deviation of that plane, which gives each plane equal influence.
        Response 1 ranks first under this normalization.
      </P>
      <Fig id="f15" n={17} tag="Illustration">
        The left panel shows the raw scores of the eight responses in each plane, with the standard deviation of each
        plane. The right panel shows the total advantage under a shared normalization and under a normalization for each
        plane. The shared normalization ranks response 7 first. The per-plane normalization ranks response 1 first.
      </Fig>
      <P>
        <S>The fourth step combines the planes.</S> GPRL sums the normalized planes into one advantage and applies the
        standard GRPO update. The advantages retain a mean of zero. GPRL with a single plane reduces to GRPO with a reward
        derived from the GPM.
      </P>
      <P>
        Figure 18 compares the three rankings. The scalar judge and the shared normalization place response 7 first. GPRL
        places response 1 first and response 7 third. Response 7 ranks above the vague and off-topic responses, which is
        appropriate. Its style has value, but not more value than substance and clarity combined.
      </P>
      <Fig id="f16" n={18} tag="Illustration">
        Three rankings of the same group. Each line follows one response from the judge ranking to the ranking under a
        shared normalization and to the GPRL ranking.
      </Fig>

      <H2>9. A response that improves one plane at the expense of the others receives a smaller advantage</H2>
      <P>
        Single-axis reward hacking occurs when a policy improves one plane where gains are inexpensive and allows the other
        planes to decline. Response 7 illustrates the pattern. It leads response 1 on style and trails it on substance and
        clarity.
      </P>
      <P>
        Per-plane normalization gives response 7 a gain of 2.55 on style and a loss of 3.49 across the other two planes
        (Figure 19). The loss exceeds the gain, and response 1 receives the larger advantage. The same rule holds in general,
        and the paper proves it. A response that improves on one plane and declines on all others receives the
        smaller advantage when its weighted losses exceed its weighted gain. Per-plane normalization makes this comparison
        meaningful. A shared normalization would let the plane with the largest spread set the exchange rate, as in
        Figure 17.
      </P>
      <Fig id="f17" n={19} tag="Illustration and real data">
        The left panel compares response 7 with response 1 after per-plane normalization. The gain of 2.55 on style is
        smaller than the loss of 3.49 on substance and clarity. The right panel reports the run with the 8B GPM at
        epochs 1, 3 and 5. The grey bars give the share of within-group pairs that gain on one plane and lose on all others. The green
        bars give the share of those pairs where the condition holds and the share where the balanced response ranks
        higher.
      </Fig>
      <P>
        We measured the frequency of this condition in training. An epoch is one pass over the training prompts. Pairs that
        improve on one plane and decline on all others make up 18% to 23% of within-group pairs in the run with the 8B GPM
        at epochs 1, 3 and 5. The condition holds for 79% to 83% of
        those pairs, and the balanced response ranks higher for 83% to 86% of them. The rule governs a substantial
        share of comparisons, and it favors the balanced response in more than 80% of them.
      </P>
      <P>
        Figure 20 presents the same effect as contour lines of equal reward. A reward that favors style tilts the
        contours, and a move that adds style at the cost of quality increases the reward. A separate scale for each plane
        makes the same move decrease the reward.
      </P>
      <Fig id="f24" n={20} tag="Illustration">
        Contours of equal reward under two scoring rules. The arrow adds style and removes quality. A reward that favors
        style rises along this move. A reward with a separate scale for each plane falls.
      </Fig>

      <H2>10. A drift monitor detects when one plane begins to dominate the learning signal</H2>
      <P>
        The rule in Section 9 applies to individual updates. A long training run can drift in a slower way. The policy can produce
        responses that are similar in substance and differ in style. The substance plane stops distinguishing them. This
        is the signature of a policy that has learned to exploit style. The shift moves the policy away from the data on
        which the frozen GPM was trained, and the GPM is less reliable on such responses.
      </P>
      <P>
        The drift monitor measures the spread of scores within each plane for every group. It converts the spreads into
        shares <M>α</M> that sum to one (Figure 21). The shares describe the source of the learning signal. Our example
        group draws 38% of its signal from substance, 12% from clarity and 50% from style. The monitor records the shares
        at the start of training as a reference, <M>α(0)</M>.
      </P>
      <Fig id="f18" n={21} tag="Illustration">
        The spread of the eight scores in each plane becomes a share of the learning signal. A plane with no spread
        contributes no signal.
      </Fig>
      <P>
        Figure 22 shows the same prompt at a later stage of a run without the controller, after the policy has learned that
        style is rewarded. The responses agree in substance, and their substance vectors shrink and cluster. Style is the
        plane that separates them. The shares move to 0.06, 0.02 and 0.92. The monitor measures the shift as the
        Kullback-Leibler (KL) divergence between the current shares and the reference shares, <M>D = KL(α(t) ‖ α(0))</M>.
        The KL divergence is zero when the two sets of shares are equal and grows with the difference between them. It
        equals 0.41 in this example and exceeds the threshold <M>τ</M> = 0.2.
      </P>
      <Fig id="f19" n={22} tag="Illustration">
        The same prompt in a run that exploits style. The substance vectors shrink and cluster, and the style vectors grow
        and spread. The shares move to style, and the drift reaches 0.41.
      </Fig>
      <P>
        A value of <M>D</M> above <M>τ</M> activates a controller that adjusts two quantities (Figure 23). The controller
        increases the weight of the planes that have lost share and decreases the weight of the plane that has gained it.
        The factor is the ratio of the reference share to the current share, raised to the power 0.5. The weights in our
        example become 1.35, 1.26 and 0.39. The KL coefficient <M>β</M> sets the strength of a penalty that keeps the policy close to the reference model, which
        is the policy at the start of training. The controller raises <M>β</M> by a factor of 1.5, from 0.01
        to 0.015, with a limit of 0.2, which keeps the policy near the reference model. A return of <M>D</M> below{" "}
        <M>τ</M> lets both quantities relax toward their base values at a rate <M>δ</M> = 0.99 per step.
      </P>
      <Fig id="f20" n={23} tag="Illustration">
        The two adjustments of the controller. The plane weights change, and the KL coefficient increases by half. The
        last panel shows the weight of the third plane as it returns to one after the drift ends.
      </Fig>
      <P>
        Figure 24 sketches a full run with and without the controller. The run without the controller lets style take over
        the signal, and <M>D</M> crosses <M>τ</M>. The run with the controller begins its adjustment at the crossing. The
        other planes recover their share, and <M>D</M> settles below the threshold.
      </P>
      <Fig id="f21" n={24} tag="Illustration">
        The shares <M>α</M> over a run, with the third plane on top, and the drift <M>D</M> beneath them. The left run has
        the controller off. The right run has the controller on.
      </Fig>
      <P>
        Figure 25 reports the effect of the controller in training. Drift in the run with the 8B GPM and no controller rises from
        0.02 at epoch 1 to 0.11 at epoch 3 and 0.27 at epoch 5. That run leads by 1.96 points at epoch 2, loses the lead by
        epoch 3, and falls to 47.82 by epoch 5. The run with the controller keeps drift between 0.00 and 0.04 and holds a
        win rate of 56.47, which is 8.65 points higher. The run with the 2B GPM, which starts from Gemma-2B-it, shows the same pattern and finishes 10.91 points higher.
      </P>
      <P>
        Drift degrades calibration. We sampled pairs of responses from the policy during training and labeled them with
        Llama-3.1-70B-Instruct, a judge that takes no part in our benchmarks. Pairwise accuracy is the share of pairs where
        the GPM agrees with that judge. The GPM in the controlled run loses 2.9 points of pairwise accuracy over five
        epochs. The GPM in the uncontrolled run falls to 63.9%.
      </P>
      <Fig id="f22" n={25} tag="Real data">
        Five epochs with the 8B GPM on the Llama-3-8B-Instruct policy. The left panel shows AlpacaEval 2.0 length-controlled win rate with the controller on
        and off. The right panel shows the drift <M>D</M>. The controlled run keeps <M>D</M> between 0.00 and 0.04.
      </Fig>

      <H2>11. We evaluate GPRL on two policies and four benchmarks</H2>
      <P>
        We train two policies, Llama-3-8B-Instruct and Gemma-2-9B-it. Each policy samples responses during training to
        prompts from UltraFeedback, a public set of instructions. GPRL samples eight responses per prompt, starts with a KL
        coefficient of 0.01 and trains for three epochs.
      </P>
      <P>
        All preference models train on Skywork-Reward. We train each one at two sizes. The 2B model starts from
        Gemma-2B-it, and the 8B model starts from Llama-3.1-8B-Instruct. The Gemma-2-9B-it policy uses the 8B models. The
        GPM has three planes. A Bradley-Terry model with the same size and data serves as the scalar reward for the
        methods that need one.
      </P>
      <P>
        Four benchmarks measure the policies. AlpacaEval 2.0 is described in Section 2. Arena-Hard v2 contains 500
        difficult prompts from real user traffic on Chatbot Arena, and it reports the win rate against o3-mini. WildBench
        contains 1,024 instructions from real users. It reports WB-Score, a calibrated score for each response, and
        WB-Reward, a win rate against three reference models with equal weight for each type of task. MT-Bench is
        described in Section 5. An LLM judge scores all four benchmarks, so the biases from Section 2 apply to every method
        in the same way.
      </P>
      <P>
        We compare GPRL with five methods. DPO and SimPO train on a fixed set of preference pairs, with no reward model and
        no sampling during training. SPPO and GPO treat alignment as a game in which the policy plays against its earlier
        versions, and each of them can use a Bradley-Terry model or a GPM as its preference model. We report them after
        three iterations, their strongest published setting. GRPO with a Bradley-Terry reward shares every part of GPRL
        except the reward and the construction of the advantage.
      </P>

      <H2>12. GPRL improves results on every benchmark and produces shorter responses</H2>
      <P>
        A control experiment separates the sources of improvement (Figure 26). It holds the data, the model size, the
        normalization, the controller and the policy update fixed, and it changes the preference model. GRPO with one
        Bradley-Terry reward reaches 41.92 on AlpacaEval 2.0. Three separate Bradley-Terry heads, trained on the same
        comparisons, add 8.92 points. GPM planes in place of those heads add 5.67 points, for a total of 56.51, and they
        shorten the responses by 216 tokens. We attribute this second gain to the pairwise form of the GPM score and not to
        cycles in the data.
      </P>
      <P>
        The pairwise form matters because a GPM comparison depends on the rest of the group. Resampling the other responses
        in a group changes 18.6% of pairwise orderings under the GPM and 0.0% under separate scalar heads, as the
        mathematics requires. Per-plane normalization is necessary for the full gain. The same GPM with a single shared
        normalization reaches 52.34, with responses of 2,104 characters.
      </P>
      <Fig id="f26" n={26} tag="Real data">
        The left panel shows the path from GRPO with one score to GPRL, with 8B preference models on the
        Llama-3-8B-Instruct policy. The right panel shows the share of
        pairwise orderings that change when the other responses in the group are resampled.
      </Fig>
      <P>
        Figure 27 compares the methods on each benchmark for both policies. GPRL ranks first on every benchmark.
        It reaches a length-controlled win rate of 56.51 on Llama-3-8B-Instruct, against 44.70 for SimPO, the strongest
        baseline. It reaches 74.31 on Gemma-2-9B-it, against 67.20. It produces the shortest responses in both settings.
      </P>
      <Fig id="f27" n={27} tag="Real data">
        Each row places eight entries on one axis. SPPO and GPO appear once with each type of preference model. GPRL is shown in green. The grey label names the strongest baseline
        in each row. For length, shorter is better.
      </Fig>
      <P>
        Figure 28 shows two AlpacaEval prompts with the responses of the Llama-3-8B-Instruct policy trained with GPRL. The
        GPT-4 Turbo reference response to “How did US states get their
        names?” contains 3,394 characters. The GPRL response contains 1,236 characters, and the GPT-4 Turbo judge prefers it
        with probability 0.81. For a question about symmetric distributions, the corresponding figures are 3,827 characters,
        1,102 characters and 0.74.
      </P>
      <Fig id="f28" n={28} tag="Real data">
        Two AlpacaEval responses. Each page shows one response, with one line for every 120 characters.
      </Fig>

      <H2>Looking ahead</H2>
      <P>
        A preference label summarizes many considerations. Bradley-Terry reward models and LLM judges reduce it to one
        number. That number conceals the exchange rate between qualities, and it cannot represent cyclic preferences. A
        policy that optimizes against the number finds the quality that is cheapest to produce, and the number does not
        reveal the shift.
      </P>
      <P>
        GPRL addresses these limits in three ways. It represents preferences in several planes learned from the same
        pairwise data. It compares responses within each plane, gives each plane equal weight, and assigns a smaller
        advantage to a response that improves one plane at the expense of the others. It monitors the source of the
        learning signal and intervenes when one plane begins to dominate.
      </P>
      <P>
        Several questions remain open. The best number of planes depends on the preference data, and we have no method to
        choose it before training. The planes need not align with attributes that people can name. The frozen GPM loses
        calibration as the policy moves away from its training data, and the drift monitor limits this effect without
        removing it. We expect the share of the learning signal in each plane to be a useful diagnostic beyond GPRL,
        because it gives a direct view of reward hacking during training.
      </P>

      <H2>Sources</H2>
      <p className="leading-[1.55] text-[0.92rem] text-[#657066] mb-5">
        Every figure marked Real data uses numbers from the GPRL paper. Figure 4 uses its Table 1. The HelpSteer2
        correlations in Figure 7 and the results in Figures 8 and 9 come from its Appendix D.9, Figure 7 and Table 10. The
        right panel of Figure 19 uses its Figure 9. Figure 24 follows the shape of its Figure 3. Figure 25 uses its Table 7
        and Appendix D.4. Figure 26 uses its Table 9. Figure 27 uses its Tables 1, 2 and 3. Figure 28 shows two AlpacaEval
        responses from our evaluation. The calibration numbers in Section 10 come from its Figure 8. Figures marked Illustration use the worked example of Section 6.
      </p>
    </div>
  );
}
