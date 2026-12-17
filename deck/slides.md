---
theme: none
title: AI-driven SDLC with eval-driven delivery
transition: evidence-forward | evidence-back
favicon: ./gate.svg
canvasWidth: 1280
aspectRatio: 16/9
colorSchema: dark
routerMode: hash
fonts: { provider: none }
download: false
layout: cover
eyebrow: GitHub workshop · 40 minutes
time: 0.5
---

<p data-objective>By the end, you can take one issue from Plan to Operate on GitHub, with tests, reviews and <dfn>evals</dfn> (tests of agent work) deciding each handoff.</p>

<!--
Audience: developers who know pull requests and CI checks, plus project managers. No eval tooling experience assumed.
The five words on the bottom are the lifecycle stages; the word under each is what the check at that handoff does.
Every demo is a recording of the real GitHub-ADLC sample repo, on github.com or in the GitHub Copilot app. Nothing is mocked; where a slide shows an illustration, its tag says so.
-->

---
layout: lesson
eyebrow: Why now
title: Over 40% of pull requests now start with an agent
time: 1.25
clicks: 1
---

<Figure kind="data" note="GitHub platform data, March to September 2026">
  <AgentShare :step="$clicks" />
  <template #source>Octoverse 2026<Cite id="octoverse" /></template>
</Figure>
<p class="take">Writing code was never the hard part. Trusting what ships is.</p>

<!--
March: 17% of pull requests started with an agent. September: over 40%. That's GitHub's own data from Octoverse 2026.
Click: the same report says review is how developers shape what comes back.
So the question for this talk isn't "can agents write code". It's "what decides whether their work ships". Our answer: a check at every handoff, written before the work starts.
-->

---
layout: lesson
eyebrow: The platform
title: GitHub runs every stage, with agents in each
exportClicks: 0
time: 1.75
clicks: 5
---

<Figure kind="illustration" note="GitHub capabilities as of December 2026">
  <PlatformMap :focus="$clicks" />
  <template #source>Issue statuses<Cite id="statuses" />, Copilot app<Cite id="copilot-app" />, agentic workflows<Cite id="workflows" />, cloud agent<Cite id="cloud-agent" />, one harness<Cite id="harness" />, code review<Cite id="code-review" />, Agent Merge<Cite id="agent-merge" />, Automations<Cite id="automations" />, autofix<Cite id="autofix" /></template>
</Figure>

<!--
Click once per stage.
Plan: issues with statuses and boards, Projects in the Copilot app, and agentic workflows, Markdown instructions an agent runs in Actions, that can write the brief.
Build: the Copilot cloud agent takes an issue and opens a pull request; the same agent harness runs in the IDE, the CLI and the Copilot app. Copilot Fusion picks the models.
Review: Copilot code review, plus reviewer agents you define yourself.
Ship: GitHub Actions runs the checks; a ruleset says which checks must pass before a merge; Agent Merge watches a pull request and fixes what blocks it.
Operate: Copilot Automations run on a schedule or an event, in private or internal repositories; agentic autofix proposes fixes for code scanning alerts. Our demo repo is public, so its Operate loop runs on agentic workflows.
One issue moves left to right. Every handoff is a GitHub event: an assignment, a pull request, a check run, a new issue. Each is a place to put a check.
-->

---
layout: lesson
eyebrow: Copilot Fusion
title: Copilot Fusion already checks its own answers
time: 1.25
clicks: 1
---

<Figure kind="illustration" note="the three patterns, from GitHub Docs">
  <FusionGates :step="$clicks" />
  <template #source>About GitHub Copilot Fusion<Cite id="fusion" /></template>
</Figure>

<!--
Fusion is a model router and orchestrator. Per prompt it picks one of three patterns.
Single: one model does the task.
Cascade: an efficient model drafts, and a judge accepts the draft or escalates to a stronger model.
Critique: one model drafts while several others critique it in parallel; it revises from their combined feedback.
Click: the judge and the critics are checks deciding a handoff. That's the whole idea of this talk, applied to the lifecycle instead of one prompt.
Fusion only adds model calls when the task warrants them, so a simple task doesn't pay for a review it doesn't need. Which brings us to cost.
-->

---
layout: lesson
eyebrow: Tokenomics
title: Count credits per accepted change, not tokens
time: 1
clicks: 2
---

<Figure kind="real" note="bars: one workflow's run reports; ladder: Tokenomics Foundation">
  <Tokenomics :step="$clicks" />
  <template #source>Tokenomics Foundation<Cite id="tokenomics" />; AI credits<Cite id="credits" />; pull request #17<Cite id="pr-17" /></template>
</Figure>

<!--
Keep this brief. Copilot bills in AI credits: one credit is a cent, priced from each model's input, output and cached tokens.
The Tokenomics Foundation's ladder: cost per token is for engineers; cost per task; cost per outcome; value a CFO can defend. Token counts differ between models, so cost per token is the wrong headline.
Click 1: cost per task. One reviewer workflow on one pull request in our repo: on the auto model it reported 148 credits a run; pinned to one model, 4.86. About 30 times cheaper, and nobody measured whether the review got worse.
Click 2: the task unit to track is credits per accepted change, a change that passed every gate. A cheap run that fails review just buys a second run. Before you switch models to save credits, rerun the same eval.
The Foundation is careful here: pull requests and shipped code are outputs. The outcome rung is what changed for users, and that belongs to the business.
Token costs are often only 10 to 25 percent of the total cost of AI (Tokenomics Foundation); infrastructure, data, security, licenses and people are the rest.
-->

---
layout: lesson
eyebrow: The practice
title: "Eval-driven delivery: a check decides every handoff"
time: 1.5
clicks: 5
---

<Figure kind="illustration">
  <LoopMap mode="full" :focus="$clicks" />
  <template #source>GitHub’s <dfn>Well-Architected Framework</dfn>: an agentic engineering system defines, delivers and detects<Cite id="waf-aes" /></template>
</Figure>
<p class="take">An eval is a set of tests for an agent: fixed tasks and checks, rerun after every change.</p>

<!--
Click once per stage. Each stage has a verb: what its check does. Under each, the Well-Architected recommendation that picked the check.
Plan, measure: write acceptance criteria a check can decide.
Build, gate: an agent's pull request meets required checks before a person looks.
Review, grade: grade the reviewer agents themselves, with an eval.
Ship: a ruleset lets the checks decide the merge.
Operate, improve: failures become the next brief; change one thing and rerun. Well-Architected names detection that lags delivery as an anti-pattern.
GitHub's Well-Architected Framework calls this an agentic engineering system: define the work, deliver it, detect problems. That's how we chose what to measure and what to gate: one recommendation per stage, named on the slide. At the end we'll walk one workflow end to end the way it recommends.
-->

---
layout: demo
title: "Watch: one repo where agents plan, build and review"
time: 1.5
clicks: 6
---

<Recording id="tour" />

<!--
The sample repo, GitHub-ADLC, on github.com. Point out: the agent definitions, the agentic workflows, the evals workflow, and the issues agents filed.
This is the repo every demo uses. It's public; the link is on the sources slide.
-->

---
layout: section
chapter: 1
time: 0.25
---

<!-- Plan. Ask: who decides that an agent's work is done, and when do they decide it? -->

---
layout: lesson
step: 1
beat: statement
title: Write acceptance criteria a check can decide
time: 1.5
clicks: 2
---

<Figure kind="real" note="issue #58, written by an agentic workflow">
  <IssueBrief :step="$clicks" />
  <template #source>Well-Architected: better inputs are well-scoped issues with clear acceptance criteria<Cite id="waf-inputs" /><Cite id="issue-58" /></template>
</Figure>

<!--
This issue was written by an agent: a scheduled agentic workflow in the repo researches gaps and files briefs. It has six acceptance criteria, AC1 to AC6.
Be honest about the queue: it's the third time the workflow filed this brief, and this copy waited 32 days for someone to assign it. Agents that file work need an owner too.
Click 1: the check that decides each one. Tests decide five. AC3 also needs a reviewer: a test can pass without being the right test. None is decided by the evals check; that tests the reviewer agents, not this code.
Click 2: AC6, no edits to protected paths. Nothing enforces it yet: no required check, no code owner. Writing it down is the start; it's a check only when something enforces it.
PMs: this is where you come in. A criterion a check can decide is a criterion the agent can't argue with.
-->

---
layout: lesson
step: 1
beat: rationale
title: A checkable brief makes a fast agent PR reviewable
time: 1
clicks: 2
---

<Figure kind="real" note="pull request #60, opened by the Copilot cloud agent">
  <BriefToDiff :step="$clicks" />
  <template #source>Pull request #60<Cite id="pr-60" /></template>
</Figure>

<!--
After 32 days in the queue, we assigned #58 to Copilot. About three minutes of agent work later it had a draft pull request: three files, 38 lines added.
Click 1: each file maps to a criterion. A reviewer can check the pull request against the brief line by line instead of reverse-engineering intent.
Click 2: AC6 held, nothing protected changed, but only because the agent didn't touch those files. Nothing would have stopped it. That's the gap we'll close in Ship.
-->

---
layout: demo
step: 1
title: "Watch: an agent's brief becomes Copilot's assignment"
time: 1.25
clicks: 7
---

<Recording id="plan" />

<!-- On github.com: the brief, its acceptance criteria, and the hand-off to Copilot. -->

---
layout: lesson
step: 1
beat: check
title: Which of these criteria can a check decide?
time: 0.75
clicks: 1
---

<Check :choices="['Make the feedback flow robust','Two identical submissions create one run','Improve the code quality']" :correct="[1]">
  <Figure kind="hypothetical" note="a draft issue">
    <div class="draft" data-label><p><b>Draft issue</b> · Feedback submissions</p><ol><li>Make the feedback flow robust</li><li>Two identical submissions create one run</li><li>Improve the code quality</li></ol></div>
  </Figure>
  <template #answer><strong>Two submissions, one run.</strong> A test decides it, and the repo now has one.<Cite id="issue-62" /></template>
</Check>

<style>
.draft{width:100%;padding:22px 26px;background:var(--carbon);border:1px solid var(--border);border-radius:8px;font-size:22px}
.draft p{margin:0 0 12px;color:var(--steel)}.draft b{color:var(--paper)}
.draft ol{margin:0;padding-left:28px;display:grid;gap:10px}
</style>

<!-- Vote, then reveal. "Robust" and "quality" need a person's judgment every time. "Two identical submissions create one run" is a test. It's also real: that test fails on main right now. Copilot's fix is green and waiting for a person to merge it. That's the next chapter. -->

---
layout: section
chapter: 2
time: 0.25
---

<!-- Build. Ask: an agent opened a pull request. What has to pass before you spend your time reading it? -->

---
layout: lesson
step: 2
beat: statement
title: An agent's pull request meets a floor before a person
exportClicks: 0
time: 1.5
clicks: 2
---

<Figure kind="data" note="the ruleset on main, December 11">
  <AgentFloor :step="$clicks" />
  <template #source>Well-Architected: calibrated review on a deterministic floor<Cite id="waf-floor" />; approving the agent’s runs<Cite id="cloud-agent" /></template>
</Figure>

<!--
Bottom up. These are the gates on main today. First, the agent's workflow runs wait until a maintainer approves them; your own pull requests skip that step.
Click 1: the floor. Tests run the code: same input, same answer. The evals check tests the reviewer agents with fixed tasks and fixed checks, but an agent's answers vary run to run, so one pass is evidence, not proof.
Click 2: calibrated review. Three reviewer agents vote, 2 of 3 to block, and a person merges. The pull request stays a draft until someone marks it ready.
The Well-Architected guidance: put deterministic checks under the judgment calls, never the other way round.
-->

---
layout: lesson
step: 2
beat: rationale
title: "Same pull request: evals passed, tests failed"
exportClicks: [0, 1]
time: 1.25
clicks: 1
---

<Figure kind="real" note="pull request #61’s results, under then and now rules">
  <div class="vstack">
    <StateToggle :labels="['Then: optional','Now: required']" name="The tests check" />
    <ChecksBox :rows="[{name:'tests',status:'fail',required:$clicks >= 1,detail:'Two identical submissions forked the run',focus:true},{name:'evals',status:'pass',required:true,detail:'The reviewer agents still pass'}]" status="fail" :merge="$clicks >= 1 ? 'blocked' : 'allowed'" :title="$clicks >= 1 ? '1 required check failed' : 'Some checks were not successful'" :note="$clicks >= 1 ? 'Fix the failing check first' : 'You can still merge'" />
  </div>
  <template #source>Pull request #61<Cite id="pr-61" />; the fix, #63<Cite id="pr-63" />; required checks<Cite id="rules" /></template>
</Figure>
<p class="take">Tests check the code. Evals check the agents. You need both.</p>

<!--
Until this morning, no workflow ran the repo's tests on pull requests. The first run, on #61, failed on main's existing code: a race where two identical feedback submissions both create a successor run. It passes on Windows and fails on Linux, so nobody saw it locally.
The evals check passed on the same pull request, because evals test the reviewer agents, not the application.
Click: optional versus required. When #61 merged, tests were optional, so the failure was a warning and we merged it on purpose. Now they're required, and the same failure blocks the merge.
Worth noticing: the brief's AC4 covered a replay, one submission after another. CI found the case nobody wrote down: two at the same time, on Linux. A criterion only covers the cases it names.
What happened next: we filed the failure as issue #62 and assigned it to Copilot. Its fix, #63, passed tests on Linux in 27 seconds, so we made tests a required check beside evals. Now any pull request without the fix is blocked, which is the point.
-->

---
layout: demo
step: 2
title: "Watch: Copilot's pull request waits for approval"
time: 1.75
clicks: 7
---

<Recording id="build" />

<!--
Seven steps on github.com, signed out. The brief, Copilot's draft pull request, its commits co-authored by Copilot, three files changed, and nothing under .github.
Step 6: every check says action required. Step 7: each run waits for a maintainer. We approved them after recording; all four then passed.
-->

---
layout: lesson
step: 2
beat: check
title: "Copilot's pull request passed its evals check. Safe to merge?"
time: 0.75
clicks: 1
---

<Check :choices="['Yes: the required check passed','Not yet: evals don’t test its code','Yes, if the reviewer agents agree']" :correct="[1]">
  <Figure kind="real" note="pull request #60’s checks, before tests ran on pull requests">
    <ChecksBox :rows="[{name:'evals',status:'pass',required:true,detail:'Tests the reviewer agents'},{name:'tests',status:'unknown',required:false,detail:'No tests workflow yet',focus:true}]" status="pass" merge="allowed" title="All checks have passed" />
  </Figure>
  <template #answer><strong>Not yet.</strong> Nothing ran the agent’s code. Deterministic floor first.<Cite id="waf-floor" /></template>
</Check>

<!-- Vote, then reveal. Green doesn't mean tested. The only required check tested the reviewer agents; no check ran the code Copilot wrote. Today tests are required too, and main's own code fails them until a person merges Copilot's fix. So right now every pull request, #60 included, is blocked. That's the gate working, and the last step is a person. -->

---
layout: section
chapter: 3
time: 0.25
---

<!-- Review. Ask: if agents review agents, who checks the reviewers? -->

---
layout: lesson
step: 3
beat: statement
title: Reviewer agents found real problems; their votes didn't gate merges
time: 1.5
clicks: 4
---

<Figure kind="real" note="the repo's own pull requests">
  <ReviewRounds :step="$clicks" />
  <template #source>Pull request #17<Cite id="pr-17" />; pull request #59<Cite id="pr-59" /></template>
</Figure>

<!--
Three reviewer agents: security, performance, accessibility. Two of three block.
Click through the reviews of #17. Round 1: two block. A fix. Round 2: all three block, with new high findings such as an unpinned script from a CDN. Another fix. The small column is a rerun after a merge from main: two pass, one abstains. Last round: all pass.
They found real problems. But here their verdicts are advisory: they didn't gate the merge.
Click 4: #59. The security reviewer found a real high-severity issue, a write-capable token in the workflow. It was the only one of three to block, and two were needed. It merged with no human review.
So: how good is each reviewer? You can't tell from votes. You grade it.
-->

---
layout: lesson
step: 3
beat: rationale
title: An output check passed work the wrong agent did
time: 1
clicks: 4
---

<Figure kind="real" note="one eval task, from its tool calls">
  <FalsePass />
  <template #source><dfn>GitHub Copilot Evals</dfn>, a Copilot app plugin that runs evals: check that the delegated agent was used<Cite id="evals" /><Cite id="assets" /></template>
</Figure>

<!--
We wrote an eval for the security reviewer: four changes, two risky ones it must block and two safe ones it must pass.
Step through. The reviewer had no tool for writing files, so its save failed. The main agent then saved the verdict itself.
The file check passed: 2 of 4 tasks passed for the wrong reason.
The fix is a check on how the work was done: the main agent may not write the verdict; only the reviewer may.
-->

---
layout: lesson
step: 3
beat: rationale
title: "The fix: check the main agent's tool calls"
time: 0.75
clicks: 3
---

<Figure kind="file" note="the eval file on main, lines 33–56">
  <EvalCode />
  <template #source>Copilot Evals runs this file with <dfn>Vally</dfn>, Microsoft’s eval engine<Cite id="evals" /></template>
</Figure>

<!--
This is the real file on main, not a mock-up. Three clicks:
1 scope: parent. The check reads the main agent's tool calls, not the reviewer's.
2 required: the main agent must hand the review to the security reviewer.
3 disallowed: the main agent may not create, edit, patch or run a shell. That's meant to leave the reviewer as the only writer of the verdict.
The gap: tool names depend on the operating system. We wrote this on Windows, where the shell tool is powershell. The Actions runner is Linux, where it is bash, so in CI the main agent could still write the verdict through bash. Add bash to the list.
-->

---
layout: demo
step: 3
title: "Watch: reviewer agents on a real pull request, round by round"
time: 1.25
clicks: 7
---

<Recording id="review" />

<!--
Seven steps on github.com, signed out, on pull request #17. Round one's verdicts are minimized; the next commit fixes all three findings, and the author checked each against the code first.
Each finding names a severity and the exact file and lines. A later round cites three new problems; each is verified and fixed.
Last round: all three reviewers pass. Two of three must block to stop a change; none did, so it merged. Signed out, GitHub hides the minimized verdict tables, so we only show that they exist.
-->

---
layout: demo
step: 3
title: "Watch: grade the reviewer with an eval"
time: 1.25
clicks: 12
---

<Recording id="grade" />

<!--
Twelve steps in GitHub Copilot Evals, a plugin in the Copilot app; Vally is the engine underneath. Pause on step 6: it shows what the run may do and what it may cost, and we approve this run only.
claude-sonnet-5.5, one attempt per task, about 23 cents by the list-price estimate shown on screen. 4 of 4 passed, and in this run every file write came from the reviewer. On a Linux runner the bash gap still applies.
-->

---
layout: lesson
step: 3
beat: check
title: Your eval only checks a comment exists. Which check next?
time: 0.75
clicks: 1
---

<Check :choices="['The comment is long enough','The comment has no typos','Nothing: it exists','The agent under test posted it']" :correct="[3]">
  <Figure kind="hypothetical">
    <CommentEval />
  </Figure>
  <template #answer><strong>Who posted it.</strong> Check the tool calls, as our eval does for the verdict file.</template>
</Check>

<!-- Transfer question: a different agent, the same trap. If the main session can post the comment, an output check can't tell who did the work. -->

---
layout: section
chapter: 4
time: 0.25
---

<!-- Ship. Ask: where should the merge decision happen, and who can change the rules? -->

---
layout: lesson
step: 4
beat: statement
title: Put the checks where the merge is decided
time: 1
clicks: 1
---

<Figure kind="illustration" note="the setup in the repo">
  <ShipFlow />
  <template #source>Same rulesets for agent pull requests, no bypass<Cite id="waf-agents" /><Cite id="ci" /></template>
</Figure>
<p class="take">A pull request can edit its own eval or workflow. Next: code owners for both.<Cite id="waf-owners" /></p>

<!--
The same eval file runs in three places. Only the GitHub Actions check, required by a ruleset, decides the merge.
The framework: apply the same rulesets, reviews and scans to agent-authored pull requests, and don't add agents to bypass lists.
The gap we haven't closed: a same-repository pull request could weaken the eval or the workflow and still pass. The answer is code owners on agent and workflow files, plus a required review. That's also how AC6 from Plan would finally be enforced.
-->

---
layout: lesson
step: 4
beat: rationale
title: A job skipped by a condition reports success
exportClicks: [0, 1]
time: 1.25
clicks: 1
---

<Figure kind="illustration" note="the generated workflow, then our review commit">
  <div class="vstack">
    <StateToggle :labels="['As generated','Fails closed']" name="Evals job on a fork pull request" />
    <ChecksBox :rows="[{name:'tests',status:'pass',required:true},{name:'evals',status:$clicks >= 1 ? 'fail' : 'skip',required:true,detail:$clicks >= 1 ? 'Failed: fork pull request' : 'Skipped: counts as success',focus:true}]" :merge="$clicks >= 1 ? 'blocked' : 'allowed'" :title="$clicks >= 1 ? '1 required check failed' : 'All checks have passed'" />
  </div>
  <template #source>A skipped job reports success, even when required<Cite id="skipped" /></template>
</Figure>

<!--
The generated workflow skipped the eval job on fork pull requests, because forks don't get the secrets an eval run needs.
GitHub reports a skipped job as success, so a fork that changes the agent could merge without an eval.
Click: our review commit. The job always runs, and a step fails it on a fork pull request.
-->

---
layout: demo
step: 4
title: "Watch: generate the workflow, then require it"
time: 1.75
clicks: 14
---

<Recording id="ship" />

<!--
Fourteen steps. In Copilot Evals: Settings, CI pipeline, the merge-gate suite, triggers, then save .github/workflows/evals.yml.
On github.com: the pull request, the evals comment, the Actions job, our review commit, and the ruleset that requires the evals check.
Caveat: we enforced the ruleset immediately for the demo. On GitHub Enterprise, run it in Evaluate mode for a sprint first.
-->

---
layout: lesson
step: 4
beat: check
title: A docs-only change meets a path filter. Can it merge?
time: 0.75
clicks: 1
---

<Check :choices="['Yes: skipped counts as success','No: the required check stays pending','Yes: nothing failed']" :correct="[1]">
  <Figure kind="illustration" note="behavior from GitHub docs">
    <ChecksBox :rows="[{name:'tests',status:'pass',required:true},{name:'evals',status:$clicks >= 1 ? 'pending' : 'unknown',required:true,detail:$clicks >= 1 ? 'Expected · waiting for status' : 'Runs only for agent files',focus:true}]" :merge="$clicks >= 1 ? 'blocked' : 'unknown'" :status="$clicks >= 1 ? 'pending' : 'unknown'" :title="$clicks >= 1 ? 'Some checks haven’t completed yet' : 'Docs-only pull request'" />
  </Figure>
  <template #answer><strong>No.</strong> A workflow skipped by a path filter never reports, so its required check stays pending.<Cite id="pending" /><Cite id="waf-unfiltered" /></template>
</Check>

<!-- The trap: a job-level skip reports success, but a workflow-level path filter reports nothing. That's why both of the repo's required workflows, tests and evals, have no path filter. -->

---
layout: section
chapter: 5
time: 0.25
---

<!-- Operate. Ask: when an agent fails in production, where does that failure go? -->

---
layout: lesson
step: 5
beat: statement
title: Failing workflows file issues. Nobody owns them.
time: 1.25
clicks: 2
---

<Figure kind="real" note="the repo's issues, December 11">
  <AwIssues :step="$clicks" />
  <template #source>Agent-filed issues<Cite id="aw-issues" />; Automations improve themselves<Cite id="improve" />; issue #62<Cite id="issue-62" /></template>
</Figure>

<!--
When an agentic workflow fails, it files an issue. Fourteen so far. All open, none assigned.
Click 1: Copilot Automations can propose improvements to their own prompts, for a person to review. Not in this repo: Automations need a private or internal repository, and ours is public. Either way, improvement still needs an owner and a measure.
Click 2: close the loop. This morning's failing test became issue #62, a brief with acceptance criteria, assigned to Copilot. Operate feeds the next Plan.
-->

---
layout: lesson
step: 5
beat: rationale
title: Freeze the eval, then change one thing
time: 1
clicks: 2
---

<Figure kind="real" note="the reviewer's eval, runs four and five">
  <FreezeChange />
  <template #source>Fix the agent's configuration and keep a test that pins the fix<Cite id="waf-fix" /></template>
</Figure>
<p class="take"><dfn>Hill-climbing</dfn>: change one thing, rerun, keep it only if the score rises.<Cite id="experiment" /></p>

<!--
Run 4 is the eval with the new tool-call checks, so the two passes that came from the wrong agent now fail: 0 of 4. We freeze that eval.
Click 1: the only change, one line in the reviewer's agent file. Click 2: the same frozen eval, 0 of 4 before, 4 of 4 after.
The framework asks for three linked outputs when you find a defect: the fix, a test that pins it, and any agent configuration change.
One attempt per task, so this is a strong signal, not proof. Keep a few tasks you never tune on, and rerun before you keep a change.
-->

---
layout: demo
step: 5
title: "Watch: a failing workflow files its own issue"
time: 1.25
clicks: 6
---

<Recording id="operate" />

<!--
Six steps on github.com, signed out. The open issues that agentic workflows filed; one of them names the workflow that failed and links the failed run.
The cause: the agent hit its AI provider's rate limit. The issue's suggested next step is to assign it to an agent to debug.
The workflow ran weekly. Three September runs failed, and each filed one of these issues. Note the banner: GitHub paused the schedule after 60 days without repository activity. A loop nobody owns goes quiet on its own.
-->

---
layout: demo
step: 5
title: "Watch: compare runs before and after the change"
time: 1
clicks: 8
---

<Recording id="improve" />

<!-- Eight steps in Copilot Evals. The run that passed for the wrong reason, then Compare: before and after the agent change. Step 8: with one run each, the panel says it can't rule out chance. Say that out loud. -->

---
layout: lesson
step: 5
beat: check
title: You also reworded a task. Keep the 4 of 4?
time: 0.75
clicks: 1
---

<Check :choices="['Yes: 4 of 4 is 4 of 4','Yes, if the new wording is clearer','No: the eval changed, so rerun the frozen one']" :correct="[2]">
  <Figure kind="hypothetical">
    <TwoChanges />
  </Figure>
  <template #answer><strong>No.</strong> Scores only compare on the same eval. Rerun the frozen one with just the agent change.</template>
</Check>

<!-- If the eval needs a fix, fix it in its own pull request, rerun the baseline, then test the agent change. -->

---
layout: lesson
eyebrow: Your next step
title: "Monday: walk one workflow and list what's missing"
time: 1.5
clicks: 1
---

<Figure kind="real" note="our repo, audited the way the framework suggests">
  <WalkAudit :step="$clicks" />
  <template #source>Well-Architected: walk one workflow end to end<Cite id="waf-walk" />; <dfn>GitHub-ADLC</dfn>, the sample repo in every demo<Cite id="adlc" /></template>
</Figure>

<!--
The framework's advice: pick one real workflow and walk it end to end. For each stage, write what supports it and what's missing.
This is ours, honestly. Click: what's missing.
Ask the room: pick one workflow in your repo. Which stage has no check deciding the handoff? Start there on Monday.
PMs own the Plan row; developers own Build to Ship; whoever carries the pager owns Operate.
-->

---
layout: sources
time: 2.25
---

<!-- Questions. Every source is a link; hover for the address. The repo link points at the commit the eval demos ran on; Well-Architected links point at exact lines. -->
