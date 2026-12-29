import {text, heading, code, math, q, topic, module_} from './dsl.mjs';

export default module_(
  'm10',
  'Module 10: Advanced GPU Systems',
  'Mixed-precision training, collective communication across many GPUs, and the production libraries.',
  [
    topic(
      'm10t1',
      'Mixed-precision training and loss scaling',
      'Train in FP16 or BF16 while keeping FP32 master weights, and why loss scaling stops tiny gradients vanishing.',
      [
        text('Mixed-precision training keeps an FP32 copy of the weights (the master weights), runs the forward and backward passes in FP16 or BF16 for speed, and applies the update in FP32. FP16 has a small range, so small gradients underflow to zero. Loss scaling multiplies the loss by a factor S before the backward pass and divides the gradients by S afterwards.'),
        math('∇_scaled = S · ∇L   (computed in FP16)\n∇ = ∇_scaled / S   (applied to FP32 master weights)\nDynamic scaling: halve S on overflow (inf or NaN), double S after N clean steps', 'BF16 has FP32\'s exponent range, so it usually needs no loss scaling.'),
        code('scaler = torch.cuda.amp.GradScaler()\nwith torch.autocast("cuda", dtype=torch.float16):\n    loss = model(x).loss\nscaler.scale(loss).backward()\nscaler.step(optimizer)\nscaler.update()', 'python'),
      ],
      [
        q('Why keep FP32 master weights in mixed-precision training?', ['Small updates would be lost to FP16 rounding if applied in FP16', 'FP32 is faster', 'The GPU cannot store FP16', 'It removes the forward pass'], 0, 'With FP16 weights, a small update can round to zero. The FP32 copy accumulates those updates accurately.'),
        q('What problem does loss scaling solve?', ['Gradients underflowing to zero in FP16', 'The batch size is too small', 'The model is too large', 'The tokenizer is slow'], 0, 'Multiplying the loss by S moves tiny gradients into the representable FP16 range.'),
        q('Why is BF16 often used without loss scaling?', ['It has the same exponent range as FP32, so gradients rarely underflow', 'It has more mantissa bits than FP32', 'It stores weights as integers', 'It removes the backward pass'], 0, 'The 8-bit exponent of BF16 matches FP32, so the range problem mostly disappears.'),
      ],
      {points: ['Keep FP32 master weights', 'Multiply the loss by S to avoid underflow', 'BF16 usually needs no loss scaling'], formula: '∇ = (S·∇L) / S'},
    ),
    topic(
      'm10t2',
      'Collective communication: all-reduce maths',
      'Ring all-reduce moves a predictable amount of data, which lets you predict scaling.',
      [
        text('When training on many GPUs, each GPU computes gradients on its own data, and then all GPUs must sum them. This is an all-reduce. The ring algorithm splits the data into N chunks and passes them around a ring in two phases: reduce-scatter and all-gather.'),
        math('data sent per GPU = 2 × (N−1)/N × S   (S = message size)\ntime ≈ 2(N−1)/N × S / bandwidth + latency terms', 'The per-GPU traffic stays close to 2S no matter how many GPUs you add. That is why ring all-reduce scales well.'),
        text('Latency terms grow with the number of steps, so very small messages scale badly. Overlapping communication with the backward pass hides much of the cost.'),
      ],
      [
        q('In a ring all-reduce, what does the total data sent per GPU approach as N grows?', ['About 2S', 'About S/N', 'About N·S', 'Zero'], 0, '2(N−1)/N × S tends to 2S, so per-GPU traffic barely grows with the number of GPUs.'),
        q('What are the two phases of ring all-reduce?', ['Reduce-scatter then all-gather', 'Compile then run', 'Encode then decode', 'Load then store'], 0, 'Reduce-scatter gives each GPU a summed chunk; all-gather shares the complete result.'),
        q('Why does overlapping communication with the backward pass help?', ['It hides the time spent moving gradients', 'It removes the need for gradients', 'It doubles the batch size', 'It uses less memory'], 0, 'Gradients for early layers can be sent while later layers are still computing.'),
      ],
      {points: ['Each GPU sends about 2S, however many GPUs', 'Reduce-scatter, then all-gather', 'Overlap communication with the backward pass'], formula: '2(N−1)/N × S'},
    ),
    topic(
      'm10t3',
      'Using production libraries: cuBLAS, CUTLASS and NCCL',
      'Know what to call instead of writing everything yourself, and when to drop down to custom code.',
      [
        text('For production work, call tuned libraries first. cuBLAS provides matrix multiplies, cuDNN covers convolutions and attention, NCCL handles multi-GPU collectives, and CUTLASS is a template library for writing custom tensor-core kernels. Write your own kernel only when the library does not cover a fused pattern you need, and always benchmark against the library first.'),
        code('// cuBLAS SGEMM: C = alpha*A*B + beta*C (column-major)\ncublasSgemm(handle, CUBLAS_OP_N, CUBLAS_OP_N, M, N, K,\n            &alpha, dA, M, dB, K, &beta, dC, M);', 'cuda'),
        math('A library kernel is the baseline. Your custom kernel must beat it by a measured margin to justify its maintenance cost.'),
      ],
      [
        q('Which library provides multi-GPU collective operations such as all-reduce?', ['NCCL', 'cuBLAS', 'Triton', 'Nsight Systems'], 0, 'NCCL implements the collectives used in multi-GPU training.'),
        q('What should you do before writing a custom matmul kernel?', ['Benchmark the tuned library first', 'Delete the library', 'Use only CPU code', 'Skip measurement'], 0, 'Tuned libraries set a strong baseline; a custom kernel must beat it to be worth keeping.'),
        q('cuBLAS is column-major. What does that mean for the leading dimension argument?', ['It gives the stride between columns, so you must pass the matrix layout correctly', 'It is ignored', 'It sets the batch size', 'It must always be 1'], 0, 'Passing the wrong leading dimension reads the wrong elements; the layout has to match.'),
      ],
      {points: ['Call tuned libraries first', 'cuBLAS for matmul, NCCL for multi-GPU', 'Write custom kernels only when they beat the library'], code: 'cublasSgemm(handle, ...)'},
    ),
  ],
);
