import type { Metadata } from "next";
import { ReactNode } from "react";
import { FIGS } from "@/components/papers/tacr/figs.generated";

/*
 * Project page for "Teaching Agents to Code Reliably" (ICLR 2027).
 * Prose rules. Short sentences in active voice. No adverbial phrases. No dashes, colons or semicolons in the prose.
 * Figures come from scripts/papers/tacr/gen.mjs. Each caption names its source.
 */

const TITLE = "Teaching Agents to Code Reliably";
const DESCRIPTION =
  "Coding agents gain little from extra attempts when they search one site and trust their own tests. We teach the policy to search more locations and to write tests that catch wrong patches. On 270 held-out SWE-bench Verified issues, pass@1 rises from 31.9% to 43.0%.";

export const metadata: Metadata = {
  title: `${TITLE} · ICLR 2027`,
  description: DESCRIPTION,
  openGraph: { type: "article", title: TITLE, description: DESCRIPTION, url: "/teaching-agents/", siteName: "Muhammad Ahmed Mohsin", images: [{ url: "/og/teaching-agents-cover.jpg", width: 1200, height: 630, alt: TITLE }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/og/teaching-agents-cover.jpg"], creator: "@ahmedmohsin7338" },
};

const GREEN = "#3d644b";

const authors = [
  { name: "Muhammad Ahmed Mohsin", aff: "1,*", href: "https://ahmd-mohsin.github.io" },
  { name: "Myeongsoo Kim", aff: "2" },
  { name: "Kangrui Ruan", aff: "2" },
  { name: "Shweta Garg", aff: "2" },
  { name: "Varun Kumar", aff: "2" },
  { name: "Murali Krishna Ramanathan", aff: "2" },
];

const links = [
  { label: "Paper", href: "https://arxiv.org/pdf/2610.03984" },
  { label: "arXiv", href: "https://arxiv.org/abs/2610.03984" },
  { label: "OpenReview", href: "https://openreview.net/forum?id=RMYW3cs1PU" },
  { label: "BibTeX", href: "#bibtex" },
];

const stats = [
  { value: "43.0%", label: "pass@1 on held-out issues", from: "from 31.9%" },
  { value: "60.7%", label: "issues with a correct fix in 8 attempts", from: "from 46.7%" },
  { value: "12.6%", label: "wrong repairs accepted by the agent’s tests", from: "from 30.0%" },
  { value: "52.8%", label: "resolved by search alone at 48% of the steps", from: "eight samples reach 46.8%" },
];

const BIBTEX = `@inproceedings{mohsin2027teaching,
  title     = {Teaching Agents to Code Reliably},
  author    = {Mohsin, Muhammad Ahmed and Kim, Myeongsoo and Ruan, Kangrui and
               Garg, Shweta and Kumar, Varun and Ramanathan, Murali Krishna},
  booktitle = {International Conference on Learning Representations (ICLR)},
  year      = {2027}
}`;

function H2({ id, kicker, children }: { id?: string; kicker: string; children: ReactNode }) {
  return (
    <div id={id} className="mt-20 mb-5 scroll-mt-6">
      <p className="ui-sans text-[0.72rem] tracking-[0.12em] uppercase text-[var(--c-muted)] mb-2">{kicker}</p>
      <h2 className="text-[1.75rem] sm:text-[2.1rem] font-normal leading-[1.15]">{children}</h2>
    </div>
  );
}
function P({ children }: { children: ReactNode }) {
  return <p className="leading-[1.65] text-[1.08rem] mb-5 max-w-[46rem]">{children}</p>;
}
function S({ children }: { children: ReactNode }) {
  return <strong className="font-semibold">{children}</strong>;
}
function Fig({ id, n, tag, children, wide }: { id: string; n: number; tag: string; children: ReactNode; wide?: boolean }) {
  const real = tag.startsWith("Real") || tag.startsWith("Paper") || tag.startsWith("OpenReview");
  return (
    <figure className={`my-10 ${wide ? "" : "max-w-[60rem]"}`}>
      <div className="border border-[#dce1d5] bg-[#fffdf8] rounded-md p-4 sm:p-5 [&_svg]:block [&_svg]:w-full [&_svg]:h-auto" dangerouslySetInnerHTML={{ __html: FIGS[id] }} />
      <figcaption className="mt-3 text-[0.93rem] text-[#657066] leading-snug max-w-[46rem]">
        <span className="ui-sans text-[0.7rem] mr-2 px-2 py-[2px] rounded-full align-[1px] whitespace-nowrap" style={{ background: real ? "#e2ebdf" : "#f1ead9", color: real ? GREEN : "#7a5f28" }}>
          {tag}
        </span>
        <span className="text-[#282e29]">Figure {n}.</span> {children}
      </figcaption>
    </figure>
  );
}

export default function TeachingAgentsPage() {
  return (
    <main className="pb-24">
      <div className="mx-auto w-full max-w-[68rem] px-5 sm:px-8">
        <nav className="site-nav" aria-label="Page navigation">
          <a href="/" className="page-home-link"><span className="nav-mark">am.</span> Muhammad Ahmed Mohsin</a>
        </nav>

        {/* hero */}
        <header className="pt-10 sm:pt-16 pb-6 text-center">
          <p className="ui-sans inline-block text-[0.75rem] tracking-[0.14em] uppercase px-3 py-1 rounded-full mb-6" style={{ background: "#e2ebdf", color: GREEN }}>ICLR 2027</p>
          <h1 className="text-[2.6rem] sm:text-[3.6rem] font-normal leading-[1.05] mb-6">{TITLE}</h1>
          <p className="text-[1.15rem] leading-relaxed max-w-[48rem] mx-auto">
            {authors.map((a, i) => (
              <span key={a.name} className="whitespace-nowrap">
                {a.href ? <a href={a.href} className="link">{a.name}</a> : a.name}
                <sup className="text-[0.7em] text-[var(--c-muted)] ml-[1px]">{a.aff}</sup>
                {i < authors.length - 1 ? ", " : ""}
              </span>
            ))}
          </p>
          <p className="text-[1rem] text-[var(--c-muted)] mt-2">
            <sup>1</sup>Stanford University&nbsp;&nbsp;&nbsp;<sup>2</sup>AWS AI Labs
          </p>
          <p className="text-[0.85rem] text-[var(--c-muted)] mt-1 italic"><sup>*</sup>Work done during an internship at AWS AI Labs</p>
          <div className="flex flex-wrap justify-center gap-3 mt-8">
            {links.map((l) => (
              <a key={l.label} href={l.href} className="ui-sans text-[0.9rem] px-5 py-2.5 rounded-full border transition-colors"
                style={l.label === "Paper" ? { background: GREEN, color: "#fffdf8", borderColor: GREEN } : { borderColor: "#c9d2c4", color: GREEN }}
                {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {l.label}
              </a>
            ))}
          </div>
        </header>

        <p className="text-center text-[1.2rem] sm:text-[1.3rem] leading-relaxed max-w-[50rem] mx-auto mt-6">
          Extra attempts help a coding agent under two conditions. They must produce a correct fix, and the agent must tell
          which fix is correct. We teach a single policy to search more locations and to write tests that catch its own wrong patches.
        </p>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-10">
          {stats.map((s) => (
            <div key={s.value} className="border border-[#dce1d5] bg-[#fffdf8] rounded-md px-4 py-4">
              <p className="ui-sans text-[1.9rem] font-semibold leading-none" style={{ color: GREEN }}>{s.value}</p>
              <p className="text-[0.95rem] leading-snug mt-2">{s.label}</p>
              <p className="ui-sans text-[0.75rem] text-[var(--c-muted)] mt-1">{s.from}</p>
            </div>
          ))}
        </div>
        <p className="ui-sans text-[0.75rem] text-[var(--c-muted)] mt-3 text-center">
          Qwen3-Coder-30B-A3B with mini-SWE-agent, on 270 SWE-bench Verified issues held out from all training.
        </p>

        <Fig id="teaser" n={1} tag="Illustration, real numbers" wide>
          The two behaviours that we train. The base agent sends every attempt to the file where the error shows. The trained
          agent reads further, reproduces the bug and edits the file that holds the defect. A shallow test accepts wrong
          versions of a patch. The trained test checks the required outputs and catches every wrong version. The location
          counts come from eight samples on the held-out issues.
        </Fig>

        {/* motivation */}
        <H2 id="motivation" kicker="Motivation">More attempts do not make an agent more reliable</H2>
        <P>
          A coding agent reads a repository, runs commands, edits files and submits a patch. Inference compute lets it try
          several times. Two separate things decide whether those tries pay off. <S>Coverage</S> asks whether any attempt
          produced a correct fix. <S>Selection</S> asks whether the agent returns a correct fix when one exists. More samples
          help neither when every sample makes the same mistake, or when the agent cannot tell a right patch from a wrong one.
        </P>
        <Fig id="coverage" n={2} tag="Illustration, real numbers">
          Coverage and selection on eight attempts. The base agent finds one correct candidate and returns a wrong one,
          because its own tests accept the wrong patch. The trained agent spreads its attempts and returns a correct
          candidate. The percentages are oracle pass@8 and Selected@8 on the held-out issues.
        </Fig>
        <P>
          We ran a diagnostic on all 500 SWE-bench Verified issues with one backbone and one scaffold. It points to three
          behaviours that waste compute. Attempts return to the same site. Different problem-solving methods solve different
          issues, and no single run reaches their union. Tests that the agent writes for its own patch accept many wrong
          patches.
        </P>
        <Fig id="failures" n={3} tag="Paper, Section 2.1 and Appendix A.1">
          Three behaviours that limit test-time scaling. The union of eight method preambles reaches 61.0% of the issues,
          which shows that the agent can generate many more correct fixes than a single strategy surfaces.
        </Fig>

        {/* initial results */}
        <H2 id="search" kicker="First finding">Execution feedback makes search cheaper and more accurate</H2>
        <P>
          The diagnostic compares nine test-time procedures at equal backbone and scaffold. Planning locations up front loses
          to blind retries. Banning a location after it fails helps. The best procedure lets the agent’s own execution results
          decide where to spend the next attempt.
        </P>
        <Fig id="diagnostic" n={4} tag="Paper, Table 1">
          Accuracy against cost for every procedure in the diagnostic. An issue counts as resolved when any attempt of the
          procedure resolves it. Differential verification is the most accurate procedure at one of the lowest costs per
          solved issue.
        </Fig>
        <P>
          <S>Differential verification</S> pairs up to eight locations with repair approaches. It runs the agent’s own
          reproduction on the patched tree and on the same tree with the patch reverted. A fix that fails without the patch
          and passes with it has changed the behaviour that the reproduction measures. A reproduction that passes on both trees
          never touched the bug, so the search prunes that location. A confirmed differential stops the search.
        </P>
        <Fig id="dvs" n={5} tag="Illustration, real numbers" wide>
          Differential verification on one issue. The search runs cells in order, scores each candidate from two runs of the
          reproduction, and stops at the first confirmed differential. The two numbers on the left are the measured result on
          all 500 Verified issues.
        </Fig>
        <Fig id="dvsAblation" n={6} tag="Paper, Appendix B.11">
          Each component removed in turn. The reverted-tree run carries the gain. Without it, accuracy falls to the level of
          eight independent samples. Early stopping changes cost and leaves accuracy unchanged.
        </Fig>

        {/* method */}
        <H2 id="method" kicker="Approach">Teach the behaviours to the policy and remove the scaffold</H2>
        <P>
          A search scaffold works at inference, and the agent must run it every time. We move the behaviours into the weights.
          Weighted supervised fine-tuning teaches the policy to explore. A reinforcement objective teaches it to verify. At
          inference the trained policy runs with the plain scaffold and no search procedure.
        </P>
        <Fig id="pipeline" n={7} tag="Paper, Sections 2 and 3.1" wide>
          The pipeline and the data split. All training data comes from 230 issues. The 270 evaluation issues never enter
          training. Ninety of them come from repositories with no training issue at all.
        </Fig>
        <P>
          <S>Weighted SFT.</S> The diagnostic produces 5,061 trajectories from the 230 training issues. Each trajectory gets a
          weight. Resolved trajectories weigh the most. Trajectories that recover by moving to a new location get extra weight,
          and short trajectories get a small bonus. The policy learns to search wider without learning to wander.
        </P>
        <Fig id="sftWeights" n={8} tag="Illustration, rule from the paper">
          Training weights for five example trajectories. The weight multiplies the quality tier, an exploration factor and an
          efficiency factor that favours short trajectories. Each bar of coloured blocks is one trajectory.
        </Fig>
        <P>
          <S>Mutation RL.</S> In each rollout the policy writes a patch and a test. A harness rewrites the patch into wrong
          versions with deterministic operators and a frozen model that is distinct from the policy. Wrong patches from other
          rollouts of the same issue join them. A wrong version counts as caught when an assertion fails on it. A crash
          earns nothing. Each catch is worth the weight of its fault class, and the reward splits that worth among the
          assertions that catch it. An assertion that catches what others miss earns the most.
        </P>
        <Fig id="killMatrix" n={9} tag="OpenReview, author response" wide>
          The kill matrix of one real training rollout. Rows are the eight wrong versions of the agent’s patch, coloured by
          fault class. Columns are the six assertions of the agent’s test. Each coloured cell shows the share of a catch that
          the assertion earns. The bottom rows give the total credit of each assertion and its share of the bonus.
        </Fig>
        <P>
          Patch correctness dominates the reward. The verification, edit and process terms span at most 2.6 points, which is
          less than the 3.0 for a correct patch. Every correct rollout outranks every incorrect one. The extra terms decide the
          order inside each class.
        </P>
        <Fig id="reward" n={10} tag="Paper, Section 2.3">
          Reward ranges for correct and incorrect rollouts. The gap between the two ranges guarantees that a better test cannot
          make up for a wrong patch.
        </Fig>

        {/* results */}
        <H2 id="results" kicker="Results">Both coverage and selection improve</H2>
        <P>
          On the 270 held-out issues, SFT raises pass@1 from 31.9% to 35.2%. RL raises it to 43.0%, with a standard deviation
          of 0.7 over three seeds. A correct fix appears among eight attempts for 60.7% of the issues, against 46.7% for the
          base policy. The agent returns a correct fix for 50.5%, against 33.5%. Selection efficiency rises from 0.72 to 0.83,
          so the verifier picks a correct candidate in more of the cases where one exists.
        </P>
        <Fig id="headline" n={11} tag="Paper, Tables 3 and 7">
          Results on the 270 held-out SWE-bench Verified issues. pass@1 uses one greedy attempt. Oracle pass@8 counts issues
          with a correct candidate among eight. Selected@8 counts issues where the agent’s own tests pick a correct candidate.
        </Fig>
        <P>
          <S>The policy carries most of the scaffold.</S> We ran both policies with and without differential verification on
          the same held-out issues. At a matched budget of 4.3 million input tokens per issue, four samples of the trained policy
          resolve 47.4%. The base policy with the full search scaffold resolves 45.2%. One greedy attempt of the trained policy
          recovers 83% of the scaffold gain at 22% of its steps. The two compound, and the trained policy with the scaffold
          reaches 57.4%.
        </P>
        <Fig id="scaffold" n={12} tag="OpenReview, author response">
          Resolution against agent-steps per issue for the base and the trained policy, under one greedy attempt, repeated
          samples and differential verification. The dashed box marks the matched-budget comparison.
        </Fig>
        <P>
          <S>The tests separate right repairs from wrong ones.</S> We scored every policy’s tests on one frozen bank of 4,563
          labelled repairs for the held-out issues, with 513 correct candidates. The labels stay hidden from the policies. The
          RL verifier rejects 87.4% of wrong repairs and accepts 80.0% of correct ones. Both sides improve, so the gain does not
          come from rejecting everything.
        </P>
        <Fig id="bank" n={13} tag="Paper, Table 4">
          Verifier accuracy on the frozen candidate bank. False acceptance of wrong repairs falls from 30.0% for the base
          policy to 12.6% after RL. Correctness-only RL reaches 78.0% rejection, a third of the way from SFT to the full objective.
        </Fig>
        <P>
          <S>Generation and verification each help.</S> We swapped the trained generator and the trained verifier into the base
          system one at a time. A better verifier alone adds 4.6 points. A better generator alone adds 6.6 points. Their
          interaction is close to zero, so neither depends on the other.
        </P>
        <Fig id="swap" n={14} tag="Paper, Table 15">
          The generator and verifier swap. Each cell runs one greedy attempt per issue with up to three revisions. The trained
          verifier changes which patch the loop returns.
        </Fig>

        {/* analysis */}
        <H2 id="analysis" kicker="Analysis">What the training changes</H2>
        <P>
          After SFT the agent reads more files before its first edit, changes fewer lines and makes fewer edits to test files. Its
          eight samples cover 1.98 distinct locations, against 1.41 for the base model. After RL its median test holds 11
          assertions, against none before training, and covers three of five fault classes.
        </P>
        <Fig id="behaviour" n={15} tag="Paper, Tables 2 and 7">
          Changes in search and test-writing behaviour. Search measures compare the base and SFT policies on Verified. Test
          measures compare the base policy with the RL policy on the held-out issues.
        </Fig>
        <P>
          Every reward control starts from one SFT checkpoint with matched issues, updates and rollouts. Correctness alone
          reaches 39.6%. A scalar verification reward adds a little. Assertion credit carries the rest of the gain, and its
          placement matters. Uniform credit and shuffled credit of the same total mass both fall short of attributed credit.
        </P>
        <Fig id="credit" n={16} tag="Paper, Table 5b">
          Reward controls. The prior mutation-RL row reimplements an earlier test-generation reward in our harness at the same
          budget.
        </Fig>
        <P>
          A verifier trained on one family of errors could learn that family and nothing else. We moved the source of wrong repairs away
          from training while we held the issues fixed. Rejection falls from 91.0% on familiar operators to 74.0% on real wrong
          repairs from other agents. The margin over SFT holds at 11 to 12 points, and the verifier accepts 78% of correct
          alternatives throughout.
        </P>
        <Fig id="errorSource" n={17} tag="Paper, Table 16">
          Rejection of wrong repairs by error source, on a bank frozen across checkpoints. The dashed line is the RL verifier’s
          acceptance of correct alternatives that edit a location outside the gold patch.
        </Fig>

        {/* generalisation */}
        <H2 id="transfer" kicker="Generalisation">The gains hold beyond the training issues</H2>
        <P>
          The RL gain over SFT is the same on held-out issues from unseen repositories as on the training issues themselves.
          The objective teaches a skill that carries over to new code. On SWE-bench Pro, which shares no repository with training, pass@1
          rises from 15.7% to 20.2%. On SWE-PolyBench it rises from 24.2% to 31.8%. Both training stages help at 7B, 14B and
          30B.
        </P>
        <Fig id="exposure" n={18} tag="Paper, Tables 5a and 6">
          The pass@1 gain of RL over SFT by exposure to training. Issues from repositories that never appear in training gain
          7.8 points.
        </Fig>
        <Fig id="transfer" n={19} tag="Paper, Tables 6 and 14">
          Transfer suites at 30B and the effect of model scale. DeepSWE asks for new features with up to 115 fail-to-pass
          tests. No policy resolves a full task there, though SFT raises the tasks with partial progress from 17 to 21 of 113.
        </Fig>

        {/* takeaways */}
        <H2 id="takeaways" kicker="Summary">Takeaways</H2>
        <ol className="list-decimal pl-6 space-y-4 max-w-[46rem] text-[1.08rem] leading-[1.6] marker:text-[var(--c-muted)]">
          <li><S>Reliability needs coverage and selection.</S> Extra attempts raise neither when every attempt repeats one mistake or when the agent trusts a test that accepts its own wrong patch.</li>
          <li><S>Execution feedback is the best guide for search.</S> Running the agent’s reproduction on the patched and the reverted tree resolves 52.8% of Verified issues at 48.1% of the steps that eight samples use.</li>
          <li><S>Search behaviour can be trained.</S> Weighted SFT on search trajectories spreads eight attempts across 1.98 locations instead of 1.41 and raises pass@1 from 31.9% to 35.2%.</li>
          <li><S>Verification can be trained against manufactured errors.</S> Crediting the assertions that catch wrong versions of a patch raises pass@1 to 43.0% and cuts false acceptance from 30.0% to 12.6%.</li>
          <li><S>The policy carries most of the scaffold.</S> At a matched budget the trained policy with no search beats the base policy with search, 47.4% against 45.2%. The two compound to 57.4%.</li>
          <li><S>The gains transfer.</S> RL gains 7.8 points on repositories never seen in training. pass@1 rises on SWE-bench Pro and SWE-PolyBench, and both training stages help at 7B, 14B and 30B.</li>
        </ol>

        {/* bibtex */}
        <H2 id="bibtex" kicker="Citation">BibTeX</H2>
        <pre className="text-[0.85rem] leading-relaxed bg-[#fffdf8] border border-[#dce1d5] rounded-md p-5 overflow-x-auto"><code>{BIBTEX}</code></pre>

        <p className="ui-sans text-[0.8rem] text-[var(--c-muted)] mt-12 max-w-[46rem]">
          Figures marked Illustration use a constructed example. All other figures report numbers from the paper or from the
          author response on OpenReview, which the camera-ready version includes.
        </p>
      </div>
    </main>
  );
}
