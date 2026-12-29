import {text, heading, code, math, q, topic, module_} from './dsl.mjs';

export default module_(
  'm9',
  'Module 9: Research and Papers',
  'Read papers critically, design fair experiments, and write up results others can reproduce.',
  [
    topic(
      'm9t1',
      'Reading a paper critically',
      'Find the claim, the evidence and the gap, in that order.',
      [
        text('Read a paper in three passes. First, the abstract and figures: what is claimed? Second, the method and experiments: how is it tested? Third, the details: is the comparison fair, and are the baselines strong?\n\nAsk for every claim: what would change my mind? Which baseline is missing? Is the gain bigger than the run-to-run noise?'),
        heading('Noise check'),
        math('gain significant if  |Δ| > k · σ  (σ = std over several seeds)', 'A 0.2% gain from one seed means little. Report mean and spread over seeds.'),
      ],
      [
        q('What is the first thing to identify when reading a paper critically?', ['The author\'s city', 'The main claim', 'The font', 'The number of references'], 1, 'Know exactly what is being claimed before checking the evidence.'),
        q('Why report results across several random seeds?', ['To make the table longer', 'To separate real gains from random run-to-run noise', 'Seeds make the model bigger', 'It is never needed'], 1, 'A single run can look better by chance; the spread tells you whether a gain is real.'),
        q('Which question checks whether a comparison is fair?', ['Is the baseline strong and tuned similarly?', 'Is the paper long?', 'Is the title catchy?', 'Who funded it?'], 0, 'A gain over a weak or untuned baseline proves little.'),
      ],
      {points: ['Pass 1: the claim. Pass 2: the method. Pass 3: the details', 'Are the baselines strong and fair?', 'Report mean and spread over seeds'], formula: 'significant if |Δ| > k·σ'},
    ),
    topic(
      'm9t2',
      'Designing experiments and ablations',
      'Change one thing at a time, and remove each part of your idea to see what it contributes.',
      [
        text('A fair experiment changes one variable, holds everything else fixed, and uses the same compute budget for every method. An ablation removes one component of your method at a time. If removing a part does not hurt, that part is not doing the work you claimed.'),
        code('# Example ablation grid\nmethods = ["baseline", "+ new norm", "+ new norm + new attention", "full"]\nseeds   = [0, 1, 2]\n# report mean ± std for each method on the same eval set', 'python'),
        math('fair comparison ⇔ same data, same compute budget, same tuning effort', 'Matching compute matters: a model trained twice as long is not a fair baseline.'),
      ],
      [
        q('What does an ablation test?', ['Whether removing a component of your method hurts the result', 'The font size', 'The GPU temperature', 'Only the training speed'], 0, 'If removing a part does not change the result, that part is not contributing.'),
        q('Why should every method get the same compute budget?', ['So comparisons are fair', 'To save electricity only', 'Because budgets are required by law', 'It does not matter'], 0, 'A method trained longer can look better for the wrong reason.'),
        q('What should you change in one experiment?', ['Everything at once', 'One variable, with the rest held fixed', 'The dataset and the metric', 'The random seed only'], 1, 'Changing one variable at a time makes the cause of any difference clear.'),
      ],
      {points: ['Change one variable at a time', 'Ablate each component to see what it adds', 'Give every method the same compute'], code: 'methods = ["baseline", "+ new", "full"]'},
    ),
    topic(
      'm9t3',
      'Writing a paper and reproducibility',
      'Structure the paper, state claims precisely and release what others need to reproduce it.',
      [
        text('A research paper usually follows: problem, related work, method, experiments, discussion and limitations. Each claim in the abstract must be backed by a table or figure. State the exact setup: hardware, dataset splits, hyperparameters and the number of seeds.\n\nReproducibility means someone else can rerun your results. Share code, configs and seeds, and report what did not work too.'),
        heading('Checklist'),
        text('• Every claim has evidence\n• Baselines are tuned and fair\n• Hardware, data and hyperparameters are listed\n• Limitations are stated honestly\n• Code and configs are released'),
      ],
      [
        q('What must every claim in the abstract have?', ['A famous author', 'Backing evidence in a table or figure', 'A long title', 'A colour image'], 1, 'Unsupported claims are the most common reason papers fail review.'),
        q('What makes a result reproducible?', ['Someone else can rerun it from your code, configs and seeds', 'Only the final number is given', 'The paper is long', 'It was run once on a secret machine'], 0, 'Reproducibility needs the full setup, not only the headline result.'),
        q('Why state limitations?', ['It is required by law', 'It shows where the method does not work and builds trust', 'It makes the paper shorter', 'Reviewers never read them'], 1, 'Honest limits help readers use the method correctly.'),
      ],
      {points: ['Every claim needs evidence', 'List hardware, data and hyperparameters', 'Release code and configs so others can reproduce'], formula: 'claim ⇒ evidence'},
    ),
  ],
);
