import {text, heading, code, math, q, topic, module_} from './dsl.mjs';

export default module_(
  'm11',
  'Module 11: Proof-Level Maths for ML',
  'Derive the gradients, the softmax Jacobian, the diffusion ELBO and the convergence of SGD yourself.',
  [
    topic(
      'm11t1',
      'The softmax Jacobian',
      'Derive the gradient of softmax, the step every attention and classifier backward pass needs.',
      [
        text('Let p = softmax(z), so p_i = exp(z_i) / Σ_j exp(z_j). Differentiate with respect to z_j. The quotient rule gives two cases, i = j and i ≠ j, which combine into one compact formula.'),
        math('∂p_i/∂z_j = p_i (δ_ij − p_j)\nJacobian J = diag(p) − p pᵀ', 'δ_ij is 1 when i = j and 0 otherwise. The matrix J is symmetric and its rows sum to zero, because the outputs always sum to 1.'),
        heading('Derivation'),
        text('For i = j: ∂p_i/∂z_i = p_i − p_i² = p_i(1 − p_i). For i ≠ j: ∂p_i/∂z_j = −p_i p_j. Both cases match p_i(δ_ij − p_j).'),
        text('Consequence for backprop: given upstream gradient g = ∂L/∂p, the gradient to the logits is ∂L/∂z = p ⊙ (g − (gᵀp)·1). This costs O(n), with no need to form the full Jacobian.'),
      ],
      [
        q('What is ∂p_i/∂z_j for i ≠ j?', ['−p_i p_j', 'p_i p_j', 'p_i(1 − p_i)', '0'], 0, 'The shared denominator makes every off-diagonal entry −p_i p_j.'),
        q('Why do the rows of the softmax Jacobian sum to zero?', ['Because softmax outputs always sum to 1, so their total change is zero', 'Because the rows are empty', 'Because the exponent is zero', 'Because the Jacobian is diagonal'], 0, 'If the outputs sum to a constant, the sum of their derivatives is zero.'),
        q('Why can backprop through softmax avoid forming the full Jacobian?', ['The gradient to the logits can be computed as p ⊙ (g − (gᵀp)·1) in O(n)', 'The Jacobian is always the identity', 'Softmax has no gradient', 'The GPU ignores it'], 0, 'The product with the Jacobian collapses to a vector operation, saving an O(n²) matrix.'),
      ],
      {points: ['∂p_i/∂z_j = p_i(δ_ij − p_j)', 'The Jacobian is diag(p) − ppᵀ', 'Backprop needs only a vector product, O(n)'], formula: 'J = diag(p) − p pᵀ'},
    ),
    topic(
      'm11t2',
      'Gradients of attention, by hand',
      'Derive the gradients of scaled dot-product attention, so you can check any custom backward pass.',
      [
        text('Let S = QKᵀ/√d, P = softmax(S) row by row, and O = PV. Given the upstream gradient dO, the chain rule gives gradients for V, P, S and then Q and K.'),
        math('dV = Pᵀ dO\ndP = dO Vᵀ\ndS = P ⊙ (dP − rowsum(dP ⊙ P))   (softmax backward, row by row)\ndQ = dS K / √d\ndK = dSᵀ Q / √d', 'The term rowsum(dP ⊙ P) is the softmax Jacobian from the previous topic, applied row by row.'),
        text('FlashAttention recomputes P in the backward pass rather than storing it. It stores only the output and the softmax normaliser, trading some extra FLOPs for much less memory.'),
      ],
      [
        q('Which expression gives the gradient with respect to V?', ['Pᵀ dO', 'dO Vᵀ', 'dS K', 'QKᵀ'], 0, 'Since O = PV, ∂L/∂V = Pᵀ ∂L/∂O.'),
        q('What does the term rowsum(dP ⊙ P) come from?', ['The softmax Jacobian applied row by row', 'The bias', 'The learning rate', 'The tokenizer'], 0, 'It is the correction term from differentiating the softmax.'),
        q('Why does FlashAttention recompute P in the backward pass?', ['To save memory by not storing the full N×N matrix', 'Because P is random', 'To make the gradient larger', 'Because the backward pass is optional'], 0, 'Recomputing trades extra FLOPs for much less memory traffic and storage.'),
      ],
      {points: ['O = PV gives dV = Pᵀ dO', 'Softmax backward needs the row sums', 'FlashAttention recomputes P to save memory'], formula: 'dS = P ⊙ (dP − rowsum(dP ⊙ P))'},
    ),
    topic(
      'm11t3',
      'The ELBO and the diffusion training loss',
      'Derive why the diffusion loss is a variational bound on the log-likelihood.',
      [
        text('A diffusion model defines a generative model p_θ(x₀) and approximates the true posterior q(x₁:T | x₀) with a forward noising process. Jensen\'s inequality gives a lower bound on the log-likelihood, the evidence lower bound (ELBO). Rewriting the ELBO as a sum of KL divergences shows that each step compares two Gaussians.'),
        math('log p_θ(x₀) ≥ E_q[ log p(x_T) + Σ_t log p_θ(x_{t−1}|x_t)/q(x_t|x_{t−1}) ]\n= −L_T − Σ_{t>1} L_{t−1} + const\nL_{t−1} = E[ KL( q(x_{t−1}|x_t,x₀) ‖ p_θ(x_{t−1}|x_t) ) ]', 'Each KL between Gaussians has a closed form. Parameterising the mean by predicted noise turns the sum into the simple MSE loss from Module 8.'),
        text('Dropping the per-step weights gives the simple loss used in practice. It is not the exact bound, but it trains better and matches the ELBO up to weighting.'),
      ],
      [
        q('Why is the diffusion objective called a variational bound?', ['It is a lower bound on the log-likelihood, derived with Jensen\'s inequality', 'It is an upper bound on the image size', 'It is a bound on the learning rate', 'It has no mathematical meaning'], 0, 'Jensen\'s inequality gives log p ≥ E[...], so maximising the bound pushes the likelihood up.'),
        q('What is each per-step term in the ELBO comparing?', ['Two Gaussians via KL divergence', 'Two tokenizers', 'Two learning rates', 'Two GPUs'], 0, 'Each step compares the true reverse-step posterior with the learned Gaussian.'),
        q('Why is the simple MSE loss used instead of the exact weighted bound?', ['It drops per-step weights and trains better in practice', 'The exact bound is always negative', 'MSE is faster to type', 'It needs no data'], 0, 'The simplified loss gives better sample quality, even though it is not the exact bound.'),
      ],
      {points: ['Jensen gives a lower bound on log-likelihood', 'Each step is a KL between Gaussians', 'The simple loss is MSE on the noise'], formula: 'log p(x₀) ≥ ELBO = −L_T − Σ L_{t−1}'},
    ),
    topic(
      'm11t4',
      'Convergence of SGD',
      'Prove that SGD with a suitable step size converges for a convex, smooth loss, and see why the step size matters.',
      [
        text('Assume the loss L is convex and L-smooth (its gradient is L-Lipschitz). Run SGD with step size η on an unbiased gradient g_t with bounded variance σ². The standard result bounds the average suboptimality after T steps.'),
        math('E[L(x̄_T)] − L* ≤ ‖x₀ − x*‖² / (2ηT) + η σ² / 2\nWith η = ‖x₀ − x*‖ / (σ√T):  E[L(x̄_T)] − L* ≤ ‖x₀ − x*‖σ / √T', 'The first term shrinks with a large step, the second grows with it. The best step size balances the two.'),
        text('Reading the bound: doubling the number of steps T cuts the gap by √2, not 2. This is why very long training runs show diminishing returns.'),
      ],
      [
        q('In the bound, what does the term η σ² / 2 represent?', ['The noise cost from stochastic gradients, which grows with step size', 'The distance to the optimum', 'The batch size', 'Time per step'], 0, 'Larger steps amplify gradient noise, so this term increases with η.'),
        q('With η = ‖x₀ − x*‖ / (σ√T), how does the gap scale with T?', ['Like 1/√T', 'Like 1/T', 'Like T', 'It does not change'], 0, 'Plugging in gives a bound proportional to 1/√T.'),
        q('What happens to the gap if you double the number of steps T?', ['It shrinks by about √2, not 2', 'It shrinks by exactly 2', 'It doubles', 'It stays the same'], 0, 'Because the rate is 1/√T, doubling T cuts the bound by a factor of √2.'),
      ],
      {points: ['Assume convex, smooth loss and bounded variance', 'Large step: optimisation error falls; small step: noise falls', 'Best step balances the two, giving 1/√T'], formula: 'gap ≤ ‖x₀−x*‖σ / √T'},
    ),
  ],
);
