import {text, heading, code, math, q, topic, module_} from './dsl.mjs';

export default module_(
  'm7',
  'Module 7: Hand-Written Kernels',
  'Reductions, tensor cores and fused kernels written by hand in CUDA.',
  [
    topic(
      'm7t1',
      'Parallel reduction',
      'Sum a million numbers in log₂(N) steps using shared memory.',
      [
        text('A reduction combines many values into one, for example a sum. Doing it in parallel halves the number of active values each step, so N values take about log₂(N) steps.'),
        code('__global__ void blockSum(const float* in, float* out, int n) {\n    __shared__ float s[256];\n    int tid = threadIdx.x;\n    int i = blockIdx.x * blockDim.x * 2 + tid;\n    float v = 0.0f;\n    if (i < n) v += in[i];\n    if (i + blockDim.x < n) v += in[i + blockDim.x];\n    s[tid] = v;\n    __syncthreads();\n    for (int stride = blockDim.x / 2; stride > 0; stride >>= 1) {\n        if (tid < stride) s[tid] += s[tid + stride];\n        __syncthreads();\n    }\n    if (tid == 0) out[blockIdx.x] = s[0];   // one partial sum per block\n}'),
        math('steps = ⌈log₂ N⌉ inside a block', 'Each block writes one partial sum; a second launch (or atomics) combines the partials.'),
      ],
      [
        q('How many halving steps does a 256-thread block need to reduce 256 values?', ['8', '256', '2', '128'], 0, 'log₂(256) = 8 steps.'),
        q('Why is __syncthreads() inside the loop?', ['To make sure every thread has written its partial result before the next step reads it', 'To free shared memory', 'To print the result', 'It is not needed'], 0, 'Each step reads values another thread wrote in the previous step, so a barrier is required.'),
        q('Why does each block write only one value to out?', ['Global memory has no space', 'Each block computes one partial sum; combining partials is a second step', 'The GPU stores only one number', 'It is a bug'], 1, 'Blocks cannot sync with each other, so the partials are combined in a later launch or with atomics.'),
      ],
      {points: ['Halve the active values each step', 'Takes log₂(N) steps', 'Barriers make the shared-memory reads safe'], formula: 'steps = log₂ N'},
    ),
    topic(
      'm7t2',
      'Tensor cores and mixed precision',
      'Matrix units multiply small tiles in one instruction, with FP16 inputs and FP32 accumulation.',
      [
        text('Tensor cores compute a small matrix multiply-accumulate in one instruction, for example D = A×B + C on a 16×16×16 tile. Inputs are FP16, BF16, FP8 or INT8. Accumulation is usually FP32 to keep the sum accurate.'),
        math('D = A × B + C\nA: M×K, B: K×N, C and D: M×N (tile sizes depend on the instruction)', 'Tensor cores need data laid out and aligned correctly. Mismatched layouts fall back to slow paths.'),
        text('In CUDA, the WMMA API or the mma PTX instructions expose these units. Libraries such as cuBLAS and CUTLASS use them for almost all large matmuls.'),
      ],
      [
        q('What do tensor cores do?', ['Run the operating system', 'Multiply and accumulate small matrix tiles in one instruction', 'Store data on disk', 'Render graphics only'], 1, 'They accelerate matrix multiply-accumulate on small tiles.'),
        q('Why is FP32 accumulation often used with FP16 inputs?', ['FP16 cannot be multiplied', 'Summing many FP16 products loses accuracy, so the accumulator stays wider', 'FP32 is faster', 'It saves memory'], 1, 'A wider accumulator keeps rounding errors from building up across a long sum.'),
        q('What happens if matrix data is not laid out or aligned for tensor cores?', ['The result is always wrong', 'The code can fall back to a slower path', 'The GPU restarts', 'Nothing changes'], 1, 'Misaligned or unsupported layouts lose the fast path.'),
      ],
      {points: ['Tensor cores do small matrix multiply-accumulate', 'Inputs are low precision, accumulation is FP32', 'Use cuBLAS or CUTLASS for most large matmuls'], formula: 'D = A×B + C'},
    ),
    topic(
      'm7t3',
      'Writing a fused kernel by hand',
      'Fuse bias and GELU into one kernel and count the memory you save.',
      [
        text('A fused kernel does several elementwise steps in one pass. Here, bias add and GELU happen together, so the data is read once and written once instead of three times.'),
        code('__device__ float gelu(float x) {\n    // tanh approximation of GELU\n    const float k = 0.7978845608f;  // sqrt(2/pi)\n    return 0.5f * x * (1.0f + tanhf(k * (x + 0.044715f * x * x * x)));\n}\n\n__global__ void biasGelu(const float* x, const float* bias, float* y, int n, int cols) {\n    int i = blockIdx.x * blockDim.x + threadIdx.x;\n    if (i < n) y[i] = gelu(x[i] + bias[i % cols]);\n}'),
        math('GELU(x) ≈ 0.5·x·(1 + tanh(√(2/π)·(x + 0.044715·x³)))', 'Unfused: 3 passes of memory traffic. Fused: 1 read and 1 write per element.'),
      ],
      [
        q('What does fusion save in this bias + GELU example?', ['Compute FLOPs', 'Global memory reads and writes between separate kernels', 'The bias values', 'The tokenizer time'], 1, 'The intermediate results never go back to global memory.'),
        q('Why is bias[i % cols] used?', ['It broadcasts the bias across each row of length cols', 'It sorts the bias', 'It makes the kernel faster', 'It removes the bias'], 0, 'The bias has one value per column, so the column index selects it for each element of the row.'),
        q('Which GPU pattern describes this kernel?', ['Compute-bound matmul', 'Memory-bound elementwise op', 'Reduction over all rows', 'Pure CPU code'], 1, 'Elementwise ops with little arithmetic per byte are memory-bound, so fusion is the main win.'),
      ],
      {points: ['Fuse bias add and GELU into one kernel', 'One read and one write per element', 'Elementwise ops are memory-bound, so fusion helps'], formula: 'GELU(x) ≈ 0.5x(1 + tanh(√(2/π)(x + 0.044715x³)))'},
    ),
  ],
);
