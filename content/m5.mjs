import {text, heading, code, math, q, topic, module_} from './dsl.mjs';

export default module_(
  'm5',
  'Module 5: Triton',
  'Write GPU kernels in Python with Triton, from a vector add to autotuned matmul.',
  [
    topic(
      'm5t1',
      'The Triton programming model',
      'Triton programs work on blocks of data, not single threads.',
      [
        text('Triton lets you write GPU kernels in Python. Unlike CUDA, you do not reason about individual threads. You write a program that handles a block of elements, and Triton maps the block onto threads and registers for you.'),
        code('import triton\nimport triton.language as tl\n\n@triton.jit\ndef add_kernel(x_ptr, y_ptr, out_ptr, n, BLOCK: tl.constexpr):\n    pid = tl.program_id(axis=0)                  # which block am I?\n    offs = pid * BLOCK + tl.arange(0, BLOCK)     # element offsets\n    mask = offs < n                              # guard the tail\n    x = tl.load(x_ptr + offs, mask=mask)\n    y = tl.load(y_ptr + offs, mask=mask)\n    tl.store(out_ptr + offs, x + y, mask=mask)', 'python'),
        heading('Launching'),
        code('grid = lambda meta: (triton.cdiv(n, meta["BLOCK"]),)\nadd_kernel[grid](x, y, out, n, BLOCK=1024)', 'python'),
        math('programs = ⌈N / BLOCK⌉', 'BLOCK is a compile-time constant (tl.constexpr), so Triton can specialise the code for it.'),
      ],
      [
        q('What is the basic unit of work in a Triton kernel?', ['A single thread', 'A program that operates on a block of elements', 'A warp of 32 threads only', 'A CPU core'], 1, 'Triton programs operate on blocks of data; the compiler maps them onto threads.'),
        q('What does tl.program_id(0) return?', ['The GPU model', 'The index of this program along axis 0', 'The number of elements', 'The thread index inside a warp'], 1, 'It identifies which block of work this program instance handles.'),
        q('Why does the mask matter in add_kernel?', ['It speeds up the add', 'It stops the last block reading or writing past the array end', 'It converts floats to ints', 'It is only for debugging'], 1, 'When N is not a multiple of BLOCK, the final block would otherwise run off the end of the arrays.'),
      ],
      {points: ['Triton kernels work on blocks of elements', 'tl.program_id picks this block', 'A mask guards the tail of the array'], code: 'offs = pid * BLOCK + tl.arange(0, BLOCK)'},
    ),
    topic(
      'm5t2',
      'Writing a fused softmax in Triton',
      'Fuse several passes into one kernel to cut memory traffic.',
      [
        text('Softmax on a row needs a max, then exponentials, then a sum, then a division. Done naively, each step reads and writes memory. A fused kernel loads the row once, does everything in registers and writes once. Fewer memory passes means a faster kernel.'),
        code('@triton.jit\ndef softmax_kernel(out_ptr, in_ptr, n_cols, BLOCK: tl.constexpr):\n    row = tl.program_id(0)\n    cols = tl.arange(0, BLOCK)\n    mask = cols < n_cols\n    x = tl.load(in_ptr + row * n_cols + cols, mask=mask, other=-float("inf"))\n    x = x - tl.max(x, axis=0)          # subtract max for numerical stability\n    num = tl.exp(x)\n    y = num / tl.sum(num, axis=0)\n    tl.store(out_ptr + row * n_cols + cols, y, mask=mask)', 'python'),
        math('softmax(x)_i = exp(x_i − max x) / Σ_j exp(x_j − max x)', 'Subtracting the max does not change the result but stops exp from overflowing.'),
      ],
      [
        q('Why subtract the row maximum before exp in softmax?', ['To make the output sum to 2', 'To avoid overflow in exp without changing the result', 'To sort the row', 'To convert to integers'], 1, 'exp(x − m) / Σ exp(x_j − m) equals the original softmax, but the exponents stay small.'),
        q('What is the main benefit of fusing softmax into one kernel?', ['It removes the need for a mask', 'It reads and writes the row fewer times', 'It uses more memory', 'It runs on the CPU'], 1, 'Fewer passes over global memory means less bandwidth used, and memory-bound kernels speed up.'),
        q('Which Triton call reduces a block to one value?', ['tl.load', 'tl.max or tl.sum', 'tl.store', 'tl.constexpr'], 1, 'tl.max and tl.sum reduce a block along an axis.'),
      ],
      {points: ['Naive softmax makes several memory passes', 'Fused: load once, compute in registers, store once', 'Subtract the max for numerical stability'], formula: 'softmax(x)_i = exp(x_i − max) / Σ exp(x_j − max)'},
    ),
    topic(
      'm5t3',
      'Tiled matmul and autotuning',
      'Write a blocked matrix multiply and let Triton search for the fastest tile sizes.',
      [
        text('A matmul kernel loads tiles of A and B, accumulates a tile of C, and loops over the K dimension. Tile sizes change speed a lot, and the best value depends on the GPU. The @triton.autotune decorator tries several configurations and keeps the fastest.'),
        code('@triton.autotune(\n    configs=[\n        triton.Config({"BM": 128, "BN": 128, "BK": 32}, num_warps=4),\n        triton.Config({"BM": 64,  "BN": 64,  "BK": 32}, num_warps=2),\n    ],\n    key=["M", "N", "K"],\n)\n@triton.jit\ndef matmul_kernel(a, b, c, M, N, K, BM: tl.constexpr, BN: tl.constexpr, BK: tl.constexpr):\n    pid_m = tl.program_id(0)\n    pid_n = tl.program_id(1)\n    rm = pid_m * BM + tl.arange(0, BM)\n    rn = pid_n * BN + tl.arange(0, BN)\n    rk = tl.arange(0, BK)\n    acc = tl.zeros((BM, BN), dtype=tl.float32)\n    for k in range(0, K, BK):\n        a_tile = tl.load(a + rm[:, None] * K + (k + rk)[None, :], mask=(rm[:, None] < M) & ((k + rk)[None, :] < K), other=0.0)\n        b_tile = tl.load(b + (k + rk)[:, None] * N + rn[None, :], mask=((k + rk)[:, None] < K) & (rn[None, :] < N), other=0.0)\n        acc += tl.dot(a_tile, b_tile)\n    tl.store(c + rm[:, None] * N + rn[None, :], acc, mask=(rm[:, None] < M) & (rn[None, :] < N))', 'python'),
        math('FLOPs for C = A·B (M×K by K×N) = 2·M·N·K', 'Use this to convert measured time into TFLOP/s and compare with the peak.'),
      ],
      [
        q('What does @triton.autotune do?', ['Compiles the kernel to CPU code', 'Benchmarks several configurations and keeps the fastest', 'Removes masks', 'Converts the matrix to int8'], 1, 'Autotune tries each configuration for the given key and caches the best.'),
        q('How many FLOPs does an M×K by K×N matmul need?', ['M·N·K', '2·M·N·K', 'M + N + K', '2·M·N'], 1, 'Each output element needs K multiply-adds, which is 2K FLOPs per element over M·N elements.'),
        q('Why is tl.dot useful in the matmul kernel?', ['It loads data from disk', 'It maps the tile product onto fast matrix units', 'It sorts the tiles', 'It replaces the loop'], 1, 'tl.dot uses tensor-core style matrix instructions when the shapes and types allow.'),
      ],
      {points: ['Load tiles of A and B, accumulate a tile of C', 'Tile sizes change speed and depend on the GPU', 'Autotune searches configurations automatically'], formula: 'FLOPs = 2·M·N·K'},
    ),
  ],
);
