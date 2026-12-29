import {text, heading, code, math, q, topic, module_} from './dsl.mjs';

export default module_(
  'm1',
  'Module 1: GPU Foundations',
  'What a GPU is, how it thinks, and the memory it is built around.',
  [
    topic(
      'm1t1',
      'Why GPUs? CPU vs GPU',
      'A CPU has a few fast cores; a GPU has thousands of simpler ones.',
      [
        text(
          'A CPU is built to finish one complicated task quickly. It has a handful of powerful cores, large caches and sophisticated branch prediction.\n\n' +
          'A GPU is built to run the same simple operation on huge amounts of data at once. It has thousands of smaller cores that work in lockstep groups. Deep learning is mostly matrix multiplication, which is exactly that workload, so GPUs power modern LLMs and diffusion models.',
        ),
        heading('Throughput vs latency'),
        text('CPUs optimise latency: how long one task takes. GPUs optimise throughput: how many results finish per second. Hiding memory latency by running many threads at once is the central idea of GPU programming.'),
        math('Peak FLOP/s = cores × clock × FLOPs per cycle\nArithmetic intensity I = FLOPs / bytes moved', 'The roofline model (Module 4) uses I to tell whether a kernel is limited by compute or by memory bandwidth.'),
      ],
      [
        q('What is the main design goal of a GPU compared with a CPU?', ['Low latency for one complex task', 'High throughput: many simple operations in parallel', 'Large caches for branchy code', 'Running the operating system'], 1, 'GPUs trade per-thread speed for massive parallelism, so they maximise results per second.'),
        q('Why are GPUs so well suited to deep learning?', ['Neural networks are mostly sequential branching code', 'Matrix multiplication is highly data-parallel', 'GPUs have more disk space than CPUs', 'GPUs do not need memory'], 1, 'Matrix multiplies apply the same multiply-add to many independent elements, which maps onto thousands of GPU cores.'),
        q('A kernel does 2 GFLOP and moves 4 GB of data. What is its arithmetic intensity?', ['0.5 FLOP per byte', '2 FLOP per byte', '0.002 FLOP per byte', '4 FLOP per byte'], 0, 'I = 2×10⁹ / 4×10⁹ = 0.5 FLOP/byte. A low value usually means the kernel is memory-bound.'),
      ],
      {points: ['CPUs optimise latency: one task fast', 'GPUs optimise throughput: many results per second', 'Matrix multiply is data-parallel, so GPUs excel'], formula: 'I = FLOPs / bytes'},
    ),
    topic(
      'm1t2',
      'SIMT and the thread hierarchy',
      'Threads, warps, blocks and grids: how work is organised on a GPU.',
      [
        text(
          'NVIDIA GPUs use SIMT: Single Instruction, Multiple Threads. One instruction is issued for a group of threads that run it together.\n\n' +
          'Threads are grouped into a hierarchy:\n' +
          '• Thread: one lane of execution with its own registers\n' +
          '• Warp: 32 threads that execute together\n' +
          '• Block: up to 1024 threads that share fast shared memory\n' +
          '• Grid: all the blocks launched by one kernel call',
        ),
        heading('Global index'),
        code('// 1D launch: each thread gets a unique global index\nint i = blockIdx.x * blockDim.x + threadIdx.x;'),
        math('global_id = blockIdx · blockDim + threadIdx\nblocks needed = ⌈N / blockDim⌉', 'The ceiling division makes sure all N elements get a thread.'),
        text('Threads in one warp that take different branches run one after the other. This is warp divergence and it wastes cycles.'),
      ],
      [
        q('How many threads are in one warp on NVIDIA GPUs?', ['16', '32', '64', '1024'], 1, 'A warp is 32 threads executing the same instruction together. 1024 is the maximum per block.'),
        q('With blockDim.x = 256, what is the global index of thread 10 in block 3?', ['13', '778', '266', '2570'], 1, 'global = blockIdx × blockDim + threadIdx = 3 × 256 + 10 = 778.'),
        q('Why is warp divergence a performance problem?', ['It doubles the memory used by the block', 'Threads on different branches run serially, wasting cycles', 'It stops the kernel from launching', 'It slows the GPU clock permanently'], 1, 'In SIMT, a warp runs each branch path in turn while the other lanes sit idle.'),
      ],
      {points: ['Warp = 32 threads running in lockstep', 'Block = up to 1024 threads sharing memory', 'Grid = all blocks of one kernel launch'], code: 'i = blockIdx.x * blockDim.x + threadIdx.x;'},
    ),
    topic(
      'm1t3',
      'The GPU memory hierarchy',
      'Registers, shared memory, L2 cache and HBM: where data lives and how fast it moves.',
      [
        text('Fast memory is small and close to the cores. Big memory is slow and far away. Good GPU code keeps reused data as close to the cores as it can.\n\nTypical order, fastest to slowest:\n• Registers: private to a thread, fastest\n• Shared memory / L1: shared within a block, on chip\n• L2 cache: shared by the whole GPU\n• Global memory (HBM / GDDR): large, off chip, slowest\n• Host (CPU) memory across PCIe or NVLink: slowest of all'),
        heading('Bandwidth budget'),
        math('Time for a memory-bound kernel ≈ bytes moved / bandwidth\nExample: 1 GB at 1 TB/s ≈ 1 ms', 'Halving the bytes you move usually halves the time of a memory-bound kernel.'),
        text('Most LLM inference is memory-bound: each generated token reads the full weights, so bandwidth matters more than FLOPs.'),
      ],
      [
        q('Which memory is private to a single thread?', ['Global memory', 'Shared memory', 'Registers', 'L2 cache'], 2, 'Registers belong to one thread. Shared memory is shared per block, and L2 and global memory are shared across the GPU.'),
        q('A kernel moves 3 GB and the GPU has 1.5 TB/s bandwidth. About how long is the memory time?', ['0.5 ms', '2 ms', '2 s', '4.5 ms'], 1, 'Time ≈ 3 GB / 1500 GB/s = 0.002 s = 2 ms.'),
        q('Why is LLM token generation usually memory-bound?', ['Each token reads almost all the weights while doing little maths', 'The GPU cannot multiply numbers', 'The tokenizer runs on the GPU', 'It uses only registers'], 0, 'For a single token, the model reads all its weights but does few FLOPs per byte, so bandwidth is the limit.'),
      ],
      {points: ['Registers are fastest and private to a thread', 'Shared memory is on chip and shared in a block', 'Global HBM is large but slow: keep data close'], formula: 'time ≈ bytes / bandwidth'},
    ),
  ],
);
