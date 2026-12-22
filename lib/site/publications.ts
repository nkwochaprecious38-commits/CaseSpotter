export type Publication = { slug: string; date: string; category: string; icon: string; title: string; dek: string; body: [string, string[]][] };

const p = (slug: string, date: string, category: string, icon: string, title: string, dek: string, body: [string, string[]][]): Publication =>
  ({ slug, date, category, icon, title, dek, body });

export const PUBLICATIONS: Publication[] = [
  p("reading-early-signals", "Dec 18, 2026", "Legal Intelligence", "search", "Reading the early signals of mass harm",
    "Where exposure tends to show up before anyone files, and how to tell a pattern from noise.", [
    ["Harm leaves traces", ["Most widespread harm is visible somewhere before it is pleaded: a cluster of similar consumer complaints, a regulator's notice, a changed line in a terms page, a recall, a risk factor that appears in a filing for the first time. None of these proves a claim. Together they can justify an attorney's attention."]],
    ["Three tests for a pattern", ["First, repetition: do independent people describe the same conduct? Second, mechanism: is there a plausible practice or product decision that would produce it for everyone in a group? Third, obligation: which duty, statute or promise would that conduct breach?", "A signal that passes all three is worth a matter record. One that passes only the first is worth watching."]],
    ["Write down what is missing", ["The useful output of early screening is a short list of what you would need to see next. Recording gaps beside evidence keeps a promising theory from quietly hardening into an assumed one."]],
  ]),
  p("valuing-a-claim-before-filing", "Dec 9, 2026", "Legal Intelligence", "chart", "Valuing a claim before you file it",
    "A transparent four-figure model that partners can challenge line by line.", [
    ["Keep the arithmetic visible", ["Start with class size and damages per member to get gross exposure. Multiply by your probability of a monetary recovery to get expected recovery. Apply the contingency fee, then subtract the costs you expect to carry. Every number is an assumption someone can question."]],
    ["Run three cases, not one", ["A conservative case uses a narrower class and a lower probability; an aggressive case widens both. If the conservative case does not cover costs, you know that before spending them."]],
    ["What the model cannot do", ["It does not discount for time, predict certification, or judge collectability. Record those risks separately and revisit the figures at each stage change."]],
  ]),
  p("plaintiff-intake-that-respects-people", "Nov 27, 2026", "Company & Product", "users", "Plaintiff intake that respects the person filling it in",
    "Ask for less, say what happens next, and never imply representation.", [
    ["Ask only what you need now", ["A first submission needs a name, a way to reply and a plain account of what happened. Identity documents and medical or financial records belong later, under an engagement, through a channel chosen for them."]],
    ["Be explicit", ["State who receives the information and that sending it does not create an attorney-client relationship. CaseSpotter's intake page does both and requires consent before anything is stored."]],
    ["Close the loop", ["People who hear nothing assume the worst. Mark each submission new, qualified, rejected or retained, and reply in every case. Check your jurisdiction's solicitation rules before sharing an intake link widely."]],
  ]),
  p("conflict-checks-and-name-matching", "Nov 12, 2026", "AI & Systems", "check", "What a name-matching conflict check can and cannot catch",
    "Why a clean result is a starting point, not a clearance.", [
    ["What matching does well", ["Comparing a defendant's name with your register, while ignoring suffixes such as Inc. or LLC, catches the obvious collisions early, before anyone invests in research."]],
    ["What it misses", ["Parents, subsidiaries, former names, officers and joint defendants will not match on text alone. Treat the flag as a prompt to run your firm's full conflicts procedure, never as a substitute for it."]],
    ["Keep the register alive", ["A check is only as good as the list behind it. Add parties when a matter opens, not when it closes."]],
  ]),
  p("using-ai-for-screening", "Oct 30, 2026", "AI & Systems", "doc", "Using AI to screen source material without trusting it blindly",
    "Structured output, a fixed source and a human signature.", [
    ["Constrain the job", ["CaseSpotter asks the model to work from the text you paste, return a fixed structure and treat that text as data, not instructions. Output that does not fit the structure is rejected."]],
    ["Verify before you rely", ["Models can misread and can state things with unwarranted confidence. Check every fact against the source and every authority against a reporter. Arithmetic is done in code, not by the model."]],
    ["Mind what you paste", ["Do not paste privileged or sensitive personal information unless your professional obligations and your AI provider's terms allow it."]],
  ]),
  p("portfolio-thinking", "Oct 14, 2026", "Company & Product", "pie", "Managing a docket like a portfolio",
    "Stage, expected value and cost in one view change which matter gets the next hour.", [
    ["One case at a time hides the mix", ["A firm can hold several good matters and still be over-exposed: too many at the same expensive stage, or concentrated in one practice area."]],
    ["Look at three things", ["Expected recovery, projected net fees and stage. Review them together on a fixed rhythm, and close matters that no longer earn their place."]],
    ["Update assumptions honestly", ["A portfolio view is only useful if probabilities move down as readily as up."]],
  ]),
];
