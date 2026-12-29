// Feed cards: one hook and a few precise notes per topic.
// Hooks make people want to swipe; notes are the facts to remember.
// The full lesson and quiz stay as the detailed reference.
export default {
  m1t1: {
    hook: 'Why does a GPU crunch thousands of numbers at once?',
    notes: [
      'CPUs minimise latency: finish one task fast.',
      'GPUs maximise throughput: thousands of simple cores do the same operation on different data.',
      'Matrix multiplication is data-parallel, which is why GPUs run deep learning.',
    ],
  },
  m1t2: {
    hook: 'What is a warp, and why do 32 threads move as one?',
    notes: [
      'SIMT: one instruction is issued to a warp of 32 threads.',
      'Thread → warp (32) → block (up to 1024) → grid.',
      'Global index = blockIdx × blockDim + threadIdx.',
      'Branches that split a warp run serially: that is warp divergence.',
    ],
  },
  m1t3: {
    hook: 'Why is most LLM generation slow even on a fast GPU?',
    notes: [
      'Memory hierarchy, fastest to slowest: registers, shared memory, L2, HBM (global), then host memory.',
      'A memory-bound kernel takes time ≈ bytes moved / bandwidth.',
      'Token generation reads almost all weights for very few FLOPs, so bandwidth is the limit.',
    ],
  },
  m2t1: {
    hook: 'Write your first GPU function.',
    notes: [
      '__global__ marks a kernel: called from the CPU, runs on the GPU.',
      'Launch with <<<blocks, threads>>>; blocks = ⌈N / threads⌉.',
      'Guard with if (i < n): the last block usually has spare threads.',
    ],
  },
  m2t2: {
    hook: 'Why does copying data often cost more than the maths?',
    notes: [
      'GPU kernels only touch device memory: cudaMalloc, then cudaMemcpy H2D and D2H.',
      'PCIe is far slower than GPU memory, so keep data on the GPU.',
      'Bytes = count × sizeof(type).',
    ],
  },
  m2t3: {
    hook: 'How do you measure GPU speed without fooling yourself?',
    notes: [
      'Kernel launches are asynchronous: time with CUDA events and synchronise.',
      'Warm up before timing.',
      'Effective bandwidth = bytes moved / time. Compare it with the hardware peak.',
      'Always check cudaGetLastError after a launch.',
    ],
  },
  m3t1: {
    hook: 'The memory pattern that quietly wastes most of your bandwidth.',
    notes: [
      'Global memory moves data in 32–128 byte transactions.',
      'Coalesced: thread i reads element i. Strided access wastes most of each transaction.',
      'Fix the layout, or stage through shared memory.',
    ],
  },
  m3t2: {
    hook: 'How a matmul reuses each loaded value many times.',
    notes: [
      '__shared__ memory is on chip and shared by one block.',
      'Load a tile once, then reuse it TILE times.',
      '__syncthreads() before reading a tile and before overwriting it.',
    ],
  },
  m3t3: {
    hook: 'How one extra column removes shared-memory bank conflicts.',
    notes: [
      'Shared memory has 32 banks of 4 bytes each.',
      'Threads hitting one bank serialise: a bank conflict.',
      'Padding 32×32 to 32×33 shifts columns across banks.',
      'Occupancy helps hide latency, but it is not the goal on its own.',
    ],
  },
  m4t1: {
    hook: 'A graph that shows whether a kernel is limited by maths or memory.',
    notes: [
      'attainable = min(peak FLOP/s, bandwidth × intensity).',
      'Intensity = FLOPs / bytes. Below the ridge point you are memory-bound.',
      'Ridge = peak / bandwidth.',
    ],
  },
  m4t2: {
    hook: 'Stop guessing where your GPU time goes.',
    notes: [
      'Nsight Systems: the whole-program timeline, including gaps.',
      'Nsight Compute: one kernel in depth, including memory and stalls.',
      'Loop: measure, change one thing, measure again.',
    ],
  },
  m4t3: {
    hook: 'Make the GPU copy the next batch while it computes the current one.',
    notes: [
      'A stream is an in-order queue. Different streams can overlap.',
      'Async copies need pinned host memory.',
      'Pipeline time ≈ max(copy, compute) per chunk, after the first copy.',
    ],
  },
  m5t1: {
    hook: 'Write a GPU kernel in Python, without thinking about threads.',
    notes: [
      'Triton programs operate on blocks of elements, not single threads.',
      'tl.program_id picks the block; tl.arange gives the offsets.',
      'Use a mask for the tail, and a tl.constexpr for block size.',
    ],
  },
  m5t2: {
    hook: 'Fusing softmax into one kernel: read once, write once.',
    notes: [
      'softmax(x)ᵢ = exp(xᵢ − max) / Σ exp(xⱼ − max).',
      'Subtracting the max stops overflow and does not change the result.',
      'Fusion cuts memory passes, and memory-bound kernels speed up with fewer passes.',
    ],
  },
  m5t3: {
    hook: 'How Triton matmul gets close to cuBLAS speed.',
    notes: [
      'Load tiles of A and B, accumulate a tile of C, loop over K.',
      'FLOPs of an M×K by K×N matmul = 2·M·N·K.',
      '@triton.autotune picks the fastest tile sizes for your GPU.',
    ],
  },
  m6t1: {
    hook: 'A 7B model: 14 GB or 3.5 GB? It depends on one number.',
    notes: [
      'bytes = parameters × bits / 8.',
      'FP32 and BF16 share the exponent range; BF16 has fewer mantissa bits.',
      'INT8 and FP8 are the usual inference formats.',
    ],
  },
  m6t2: {
    hook: 'How to squeeze a float into 8 bits, and what it costs.',
    notes: [
      'Scale s = (max − min) / (2ᵇ − 1).',
      'q = round(x / s) + z; x̂ = s(q − z).',
      'Max rounding error ≈ s / 2. Fewer bits means a bigger step and more error.',
    ],
  },
  m6t3: {
    hook: 'Why long chats can run out of GPU memory before the model does.',
    notes: [
      'The KV cache stores keys and values for every past token.',
      'Size = 2 × layers × kv_heads × head_dim × tokens × batch × bytes.',
      'Grouped-query attention shrinks kv_heads, and the cache with it.',
    ],
  },
  m6t4: {
    hook: 'Exact attention that uses far less memory. How?',
    notes: [
      'Standard attention stores an N×N score matrix in global memory.',
      'FlashAttention tiles in shared memory and never stores the full matrix.',
      'The online softmax keeps a running max and sum, so the result is exact.',
    ],
  },
  m7t1: {
    hook: 'Sum a million numbers in 20 steps, not a million.',
    notes: [
      'Each step halves the active values: log₂(N) steps.',
      'Barriers keep shared-memory reads safe.',
      'Each block writes one partial sum; combine the partials in a second step.',
    ],
  },
  m7t2: {
    hook: 'The hardware that makes modern AI matmuls fast.',
    notes: [
      'Tensor cores do small matrix multiply-accumulates in one instruction.',
      'Inputs are low precision (FP16, BF16, FP8, INT8); accumulation is usually FP32.',
      'Use cuBLAS or CUTLASS for most large matmuls.',
    ],
  },
  m7t3: {
    hook: 'Fuse two operations and save a whole memory pass.',
    notes: [
      'Elementwise ops are memory-bound: fusing them saves reads and writes.',
      'bias[i % cols] broadcasts a per-column bias across each row.',
      'GELU ≈ 0.5x(1 + tanh(√(2/π)(x + 0.044715x³))).',
    ],
  },
  m8t1: {
    hook: 'The operation most neural networks are built from.',
    notes: [
      'A layer is y = Wx + b.',
      'x·y = ‖x‖‖y‖cos θ: dot products measure alignment.',
      'A matmul of M×K by K×N costs 2·M·N·K FLOPs.',
    ],
  },
  m8t2: {
    hook: 'How a network learns: one rule, applied layer by layer.',
    notes: [
      'Training follows the negative gradient of the loss: θ ← θ − η∇L.',
      'The chain rule multiplies local derivatives from output to input.',
      'For y = Wx: ∂L/∂W = (∂L/∂y)xᵀ and ∂L/∂x = Wᵀ(∂L/∂y).',
    ],
  },
  m8t3: {
    hook: 'How diffusion models turn noise into images.',
    notes: [
      'Forward: x_t = √ᾱ x₀ + √(1−ᾱ) ε, with ε Gaussian noise.',
      'The network learns to predict ε.',
      'Training loss = E‖ε − ε_θ(x_t, t)‖². Sampling runs the process in reverse.',
    ],
  },
  m8t4: {
    hook: 'Why attention divides by √d: a one-line proof.',
    notes: [
      'Attention = softmax(QKᵀ/√d)V.',
      'Random dot products grow like √d, so the 1/√d scale keeps softmax out of saturation.',
      'Costs about 4·N²·d FLOPs per head, and O(N²) memory for the scores.',
    ],
  },
  m9t1: {
    hook: 'How to tell a real paper result from a lucky seed.',
    notes: [
      'Read in three passes: claim, method, details.',
      'Check whether baselines are strong and tuned fairly.',
      'Report mean and spread over several seeds before trusting a gain.',
    ],
  },
  m9t2: {
    hook: 'How to prove which part of your method actually matters.',
    notes: [
      'Change one variable at a time.',
      'An ablation removes one component to see if it contributes.',
      'Give every method the same data and compute budget.',
    ],
  },
  m9t3: {
    hook: 'What makes a paper someone else can actually reproduce.',
    notes: [
      'Every claim in the abstract needs evidence in a table or figure.',
      'Report hardware, data splits, hyperparameters and seeds.',
      'Release code and configs, and state limitations honestly.',
    ],
  },
  unity1: {
    hook: 'Make an object spin in Unity with one script.',
    notes: [
      'Scenes hold GameObjects; components add behaviour.',
      'Scripts derive from MonoBehaviour.',
      'Multiply motion by Time.deltaTime so it is the same at any frame rate.',
    ],
  },
  unity2: {
    hook: 'Which Unity method should your physics code live in?',
    notes: [
      'Order: Awake, Start, then Update every frame.',
      'FixedUpdate runs on a fixed physics step (0.02 s by default).',
      'LateUpdate runs after all Updates: use it for cameras.',
    ],
  },
  unity3: {
    hook: 'Run thousands of parallel jobs on the GPU from inside Unity.',
    notes: [
      'Compute shaders run general parallel code outside the draw pipeline.',
      '[numthreads(8,8,1)] sets the group size.',
      'Dispatch ⌈size / 8⌉ groups per dimension, and bounds-check the edge.',
    ],
  },
  unreal1: {
    hook: 'Almost everything in an Unreal level is an AActor.',
    notes: [
      'Levels are made of Actors.',
      'Blueprints for speed of building; C++ for performance.',
      'UCLASS and UPROPERTY expose your C++ to the editor and Blueprints.',
    ],
  },
  unreal2: {
    hook: 'Why Unreal uses components instead of deep inheritance.',
    notes: [
      'Components give an Actor behaviour; add them instead of subclassing.',
      'GameMode sets the rules; the Pawn is the body; the Controller handles input.',
      'Create default components in the constructor with CreateDefaultSubobject.',
    ],
  },
  unreal3: {
    hook: 'How a material blends two colours with one line of maths.',
    notes: [
      'Materials are graphs of maths nodes.',
      'Lerp(a, b, t) = a + t(b − a).',
      'Dot(normal, light) gives basic diffuse shading.',
      'Overdraw costs GPU fill rate; keep layers low.',
    ],
  },
  m10t1: {
    hook: 'Why training in FP16 can silently lose your gradients.',
    notes: [
      'Keep FP32 master weights so small updates are not rounded away.',
      'Loss scaling multiplies the loss by S before the backward pass, then divides by S.',
      'BF16 has FP32\'s exponent range, so it usually needs no scaling.',
    ],
  },
  m10t2: {
    hook: 'Why adding more GPUs barely increases all-reduce traffic.',
    notes: [
      'Ring all-reduce: reduce-scatter, then all-gather.',
      'Data sent per GPU = 2(N−1)/N × S, which tends to 2S.',
      'Overlap communication with the backward pass to hide the cost.',
    ],
  },
  m10t3: {
    hook: 'The libraries that power almost all production AI kernels.',
    notes: [
      'cuBLAS: matrix multiply. NCCL: multi-GPU collectives. CUTLASS: custom tensor-core kernels.',
      'Benchmark the library first; write your own kernel only if it wins.',
      'cuBLAS is column-major: the leading dimension must match the layout.',
    ],
  },
  m11t1: {
    hook: 'Derive the gradient of softmax, the step inside attention and classifiers.',
    notes: [
      '∂pᵢ/∂zⱼ = pᵢ(δᵢⱼ − pⱼ).',
      'The Jacobian is diag(p) − ppᵀ, and its rows sum to zero.',
      'Backprop needs only a vector product: ∂L/∂z = p ⊙ (g − (gᵀp)·1).',
    ],
  },
  m11t2: {
    hook: 'The attention backward pass, derived by hand.',
    notes: [
      'O = PV gives dV = Pᵀ dO.',
      'dS = P ⊙ (dP − rowsum(dP ⊙ P)) is the softmax backward.',
      'FlashAttention recomputes P in the backward pass to save memory.',
    ],
  },
  m11t3: {
    hook: 'Why the diffusion training loss is a bound on likelihood.',
    notes: [
      'Jensen\'s inequality gives a lower bound on log-likelihood: the ELBO.',
      'Each step of the ELBO is a KL divergence between two Gaussians.',
      'The practical MSE loss drops the per-step weights and trains better.',
    ],
  },
  m11t4: {
    hook: 'Prove that SGD converges, and why the step size matters.',
    notes: [
      'For convex, smooth losses with bounded variance: the gap is ≤ ‖x₀−x*‖σ / √T.',
      'Large steps cut optimisation error but amplify noise; the best step balances them.',
      'Doubling the steps only cuts the gap by √2.',
    ],
  },
};
