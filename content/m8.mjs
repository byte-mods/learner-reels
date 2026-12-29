import {text, heading, code, math, q, topic, module_} from './dsl.mjs';

export default module_(
  'm8',
  'Module 8: Architecture and Maths',
  'The linear algebra, calculus and probability behind transformers and diffusion models, and how to design and check a new block.',
  [
    topic(
      'm8t1',
      'Linear algebra you need',
      'Matrices, dot products, norms and why matmul is the core operation.',
      [
        text('Almost every neural network is a chain of matrix multiplies and nonlinearities. A layer maps an input vector x to y = Wx + b, where W is the weight matrix. A dot product measures alignment; a matmul is many dot products at once.'),
        math('(AB)_ij = Σ_k A_ik · B_kj\nx · y = Σ_i x_i y_i = ‖x‖ ‖y‖ cos θ\n‖x‖₂ = √(Σ_i x_i²)', 'The cosine form explains why attention scores with larger dot products pull some tokens together.'),
        heading('Why this matters for speed'),
        text('A matmul of M×K by K×N costs 2MNK FLOPs, so bigger matrices make the GPU work harder per byte. This is why batching improves throughput.'),
      ],
      [
        q('What is the shape of the product of a 3×4 matrix and a 4×5 matrix?', ['3×5', '4×4', '3×4', '5×3'], 0, 'Inner dimensions match (4), and the result has the outer dimensions 3×5.'),
        q('If two vectors are orthogonal, what is their dot product?', ['1', '−1', '0', 'Their norms'], 2, 'x·y = ‖x‖‖y‖cos θ, and cos 90° = 0.'),
        q('How many FLOPs does a 1024×1024 by 1024×1024 matmul need?', ['1024³ FLOPs', '2 × 1024³ FLOPs', '1024² FLOPs', '4 × 1024² FLOPs'], 1, '2MNK with M = N = K = 1024 gives 2 × 1024³.'),
      ],
      {points: ['A layer is y = Wx + b', 'Dot product: x·y = ‖x‖‖y‖cos θ', 'Matmul costs 2MNK FLOPs'], formula: '(AB)_ij = Σ_k A_ik B_kj'},
    ),
    topic(
      'm8t2',
      'Calculus: gradients and the chain rule',
      'How training computes gradients, and why backpropagation is the chain rule applied layer by layer.',
      [
        text('Training minimises a loss L by moving the weights against its gradient. The chain rule lets you compute the gradient of a composed function by multiplying local derivatives, which is exactly backpropagation.'),
        math('∂L/∂x = ∂L/∂y · ∂y/∂x\nFor y = Wx:  ∂L/∂W = (∂L/∂y) xᵀ,   ∂L/∂x = Wᵀ (∂L/∂y)\nUpdate: θ ← θ − η ∇L', 'The matrix forms are what GPUs compute during the backward pass, so they are matmuls too.'),
        text('Gradient descent moves a step size η against the slope. Too large a step diverges; too small is slow. Adam tracks running averages of the gradient and its square.'),
      ],
      [
        q('What is the chain rule used for in backpropagation?', ['Sorting the data', 'Computing gradients of composed functions from local derivatives', 'Choosing the tokenizer', 'Reducing memory'], 1, 'Multiplying local derivatives layer by layer gives the gradient of the whole network.'),
        q('For y = Wx, what is ∂L/∂x in terms of ∂L/∂y?', ['Wᵀ(∂L/∂y)', '(∂L/∂y)xᵀ', 'W(∂L/∂y)', '∂L/∂y'], 0, 'The gradient flowing to the input is the transpose of W times the upstream gradient.'),
        q('What happens if the learning rate η is too large?', ['Training may diverge', 'The gradient becomes zero', 'The loss is always optimal', 'Nothing'], 0, 'Steps that overshoot the minimum can make the loss grow instead of shrink.'),
      ],
      {points: ['Training follows the gradient of the loss', 'The chain rule composes local derivatives', 'Backward pass = matmuls with transposes'], formula: 'θ ← θ − η∇L'},
    ),
    topic(
      'm8t3',
      'Probability and the diffusion forward process',
      'Diffusion models add Gaussian noise over time and learn to reverse it.',
      [
        text('A diffusion model defines a forward process that gradually adds Gaussian noise to data x₀ over T steps. With a schedule of ᾱ_t values, you can jump straight to any step t in closed form. A neural network learns to predict the noise, and sampling runs the process in reverse.'),
        math('x_t = √ᾱ_t · x₀ + √(1 − ᾱ_t) · ε,   ε ~ N(0, I)\nTraining loss: L = E‖ε − ε_θ(x_t, t)‖²', 'The loss is a simple mean-squared error on the noise. This is the DDPM objective in its simplest form.'),
        text('Sampling takes many small denoising steps. Faster samplers reuse the same model with fewer steps, trading a little quality for speed.'),
      ],
      [
        q('What does the network learn to predict in a standard DDPM?', ['The clean image directly, always', 'The noise ε that was added', 'The text prompt', 'The learning rate'], 1, 'The simplest objective is predicting the added noise, with a mean-squared error loss.'),
        q('In x_t = √ᾱ_t x₀ + √(1−ᾱ_t) ε, what happens to x_t as t grows and ᾱ_t falls toward 0?', ['It approaches pure noise', 'It approaches x₀', 'It becomes zero', 'It stops changing'], 0, 'As ᾱ_t goes to 0, the signal term vanishes and x_t becomes Gaussian noise.'),
        q('Why can training jump to a random step t in closed form?', ['Because the forward noise process has a closed form for any t', 'Because the model has no weights', 'Because t is always 1', 'Because data is discrete'], 0, 'The product of the per-step noise factors gives the ᾱ_t formula, so no iteration is needed.'),
      ],
      {points: ['Forward process adds Gaussian noise', 'x_t mixes the clean image and noise', 'The network learns to predict the noise'], formula: 'x_t = √ᾱ x₀ + √(1−ᾱ) ε'},
    ),
    topic(
      'm8t4',
      'Designing and checking a new block',
      'Write down the maths of a block, count its cost, and argue it is correct.',
      [
        text('To design a new architecture, start from the maths. Write the forward function, its shapes and its cost. Then check three things: does it compute what you intend, is its cost acceptable, and does it train stably?'),
        heading('Attention example'),
        math('Attention(Q,K,V) = softmax(QKᵀ / √d) V\nCost: ≈ 4·N²·d FLOPs per head (two matmuls), and O(N²) memory for the scores', 'The 1/√d scale keeps the dot products from growing with the dimension, which keeps the softmax from saturating.'),
        heading('Proof sketch'),
        text('To argue correctness, show that each step preserves the property you care about. For example, the softmax output is a probability distribution because its entries are positive and sum to 1. For stability, show the gradients stay bounded under your scaling.'),
      ],
      [
        q('Why is the 1/√d scale in attention?', ['To keep dot products from growing with the dimension, which would saturate the softmax', 'To remove the values', 'To make the output integer', 'It is optional and has no purpose'], 0, 'Dot products of random vectors grow like √d, so scaling keeps the softmax in a useful range.'),
        q('Roughly how many FLOPs do the two matmuls in attention need per head?', ['N·d', '4·N²·d', 'N²', '2·d'], 1, 'QKᵀ and softmax(·)V each cost about 2N²d FLOPs.'),
        q('Why is the output of softmax a valid probability distribution?', ['Its entries are positive and sum to 1', 'It is always 0 or 1', 'It has no sum', 'It depends on the learning rate'], 0, 'exp makes entries positive, and dividing by the sum makes them add to 1.'),
      ],
      {points: ['Write the forward function and its shapes', 'Count the FLOPs and memory cost', 'Check correctness and stability'], formula: 'softmax(QKᵀ/√d)V'},
    ),
  ],
);
