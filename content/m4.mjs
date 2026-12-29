import {text, heading, code, math, q, topic, module_} from './dsl.mjs';

export default module_(
  'm4',
  'Module 4: Profiling and the Roofline',
  'Find out whether a kernel is slow because of maths or memory, then prove it with a profiler.',
  [
    topic(
      'm4t1',
      'The roofline model',
      'Plot a kernel against the compute and bandwidth ceilings to see its limit.',
      [
        text('The roofline model says a kernel can never run faster than the lower of two ceilings: the peak compute rate, and the memory bandwidth multiplied by the kernel\'s arithmetic intensity.'),
        math('attainable FLOP/s = min( peak FLOP/s , bandwidth × I )\nI = FLOPs / bytes', 'Below the ridge point, the kernel is memory-bound. Above it, compute-bound.'),
        heading('Ridge point'),
        math('ridge = peak FLOP/s / bandwidth', 'Example: 60 TFLOP/s peak and 2 TB/s gives a ridge at 30 FLOP per byte.'),
        text('A matmul reuses data heavily, so it has high intensity and can be compute-bound. An elementwise add has about 1 FLOP per 12 bytes, so it is always memory-bound.'),
      ],
      [
        q('A kernel has intensity 1 FLOP/byte on a GPU with ridge point 30 FLOP/byte. Which limit applies?', ['Compute-bound', 'Memory-bound', 'Neither: it is latency-free', 'Disk-bound'], 1, 'Below the ridge point the bandwidth ceiling is the smaller one, so the kernel is memory-bound.'),
        q('Peak is 60 TFLOP/s and bandwidth is 2 TB/s. What is the ridge point?', ['30 FLOP/byte', '120 FLOP/byte', '0.03 FLOP/byte', '2 FLOP/byte'], 0, 'ridge = 60×10¹² / 2×10¹² = 30 FLOP/byte.'),
        q('Why is an elementwise add always memory-bound?', ['It has very high intensity', 'It does about one FLOP for every 12 bytes moved', 'It uses tensor cores', 'It has no memory traffic'], 1, 'Each element reads two floats and writes one, but does just one addition.'),
      ],
      {points: ['The roofline shows the lower of two ceilings', 'Low intensity means memory-bound', 'Matmul has high intensity and can be compute-bound'], formula: 'attainable = min(peak, BW × I)'},
    ),
    topic(
      'm4t2',
      'Profiling with Nsight',
      'Measure before you optimise: use Nsight Systems for the timeline and Nsight Compute for one kernel.',
      [
        text('Nsight Systems shows the whole program timeline: CPU work, kernel launches, memcpy and idle gaps. Use it to find where time goes. Nsight Compute goes deep on one kernel: memory throughput, warp stalls, occupancy and roofline position.'),
        code('# Timeline of the whole program\nnsys profile -o report ./app\n\n# Deep metrics for one kernel\nncu --set full -k vecAdd ./app'),
        heading('Optimisation loop'),
        text('1. Measure the baseline. 2. Find the bottleneck with the profiler. 3. Change one thing. 4. Measure again. Never optimise a guess.'),
      ],
      [
        q('Which tool shows a timeline of the whole program, including gaps between kernels?', ['Nsight Systems', 'Nsight Compute', 'cudaMalloc', 'A text editor'], 0, 'Nsight Systems gives the system-level timeline; Nsight Compute analyses individual kernels.'),
        q('What is the right first step before optimising?', ['Rewrite the kernel in assembly', 'Measure the baseline and find the bottleneck', 'Add more threads blindly', 'Delete the profiler'], 1, 'Without measurement you cannot know what limits the program.'),
        q('When would you reach for Nsight Compute?', ['To see the CPU clock speed', 'To inspect one kernel\'s memory throughput and warp stalls', 'To compile the code', 'To manage git branches'], 1, 'Nsight Compute reports detailed per-kernel metrics.'),
      ],
      {points: ['Nsight Systems: the whole program timeline', 'Nsight Compute: one kernel in detail', 'Measure, change one thing, measure again'], code: 'ncu --set full -k vecAdd ./app'},
    ),
    topic(
      'm4t3',
      'Streams and overlap',
      'Overlap copies and compute using CUDA streams and pinned memory.',
      [
        text('A CUDA stream is a queue of work that runs in order. Work in different streams can overlap. By splitting data into chunks and using two streams, you can copy chunk 2 to the GPU while chunk 1 computes.'),
        code('cudaStream_t s[2];\nfor (int i = 0; i < 2; ++i) cudaStreamCreate(&s[i]);\n\nfloat* h;\ncudaMallocHost(&h, bytes);      // pinned memory: needed for async copies\n\nfor (int c = 0; c < nChunks; ++c) {\n    int k = c % 2;\n    cudaMemcpyAsync(d[k], h + c * chunk, chunkBytes, cudaMemcpyHostToDevice, s[k]);\n    kernel<<<blocks, threads, 0, s[k]>>>(d[k], chunk);\n}'),
        math('time with overlap ≈ max(copy, compute) per chunk\ntime without ≈ copy + compute', 'Overlap helps most when copy and compute take similar time.'),
      ],
      [
        q('What does a CUDA stream provide?', ['A queue of work that runs in order', 'A way to store data on disk', 'A compiler', 'A faster CPU'], 0, 'Work in one stream runs in order; different streams can overlap.'),
        q('Why use pinned host memory for async copies?', ['It makes the CPU faster', 'Async copies need page-locked memory to run without blocking', 'It removes the need for cudaMalloc', 'It compresses the data'], 1, 'Pinned (page-locked) memory lets the copy engine transfer data directly while the CPU continues.'),
        q('If copy takes 4 ms and compute takes 4 ms per chunk, roughly how long do 8 overlapped chunks take?', ['64 ms', '32 ms', '36 ms', '8 ms'], 2, 'Pipelined: one copy starts it, then each stage takes max(copy, compute) = 4 ms. Total ≈ 4 + 8×4 = 36 ms, versus 64 ms without overlap.'),
      ],
      {points: ['A stream is an in-order queue of GPU work', 'Use pinned memory for async copies', 'Overlap copy and compute with two or more streams'], code: 'cudaMemcpyAsync(d, h, bytes, cudaMemcpyHostToDevice, s);'},
    ),
  ],
);
