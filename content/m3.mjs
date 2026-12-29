import {text, heading, code, math, q, topic, module_} from './dsl.mjs';

export default module_(
  'm3',
  'Module 3: Memory and Performance',
  'Coalescing, shared-memory tiling, bank conflicts and occupancy.',
  [
    topic(
      'm3t1',
      'Memory coalescing',
      'Adjacent threads should read adjacent addresses to use bandwidth well.',
      [
        text('Global memory is read in wide transactions of 32, 64 or 128 bytes. When the 32 threads of a warp read consecutive addresses, the hardware merges them into one transaction. This is coalesced access.\n\nStrided or random access wastes most of each transaction.'),
        code('// Coalesced: thread i reads element i\nfloat x = in[i];\n\n// Strided: thread i reads element i*stride (bad)\nfloat y = in[i * stride];'),
        math('efficiency ≈ useful bytes / bytes transferred', 'Stride 1 with 4-byte floats in a warp uses 128 useful bytes per 128-byte transaction.'),
      ],
      [
        q('Which access pattern is coalesced?', ['Thread i reads in[i]', 'Thread i reads in[i * 32]', 'Thread i reads in[random()]', 'Every thread reads in[0]'], 0, 'Consecutive threads reading consecutive addresses merge into one wide transaction.'),
        q('A kernel uses a stride of 32 floats. Roughly how much of each transaction is useful?', ['All of it', 'About half', 'About 1/32', 'None of it'], 2, 'Each thread uses one float from a different line, so about 1/32 of the fetched data is useful.'),
        q('What is the best fix for a strided access pattern?', ['More threads per block', 'Change the data layout or stage data through shared memory', 'More cudaMemcpy calls', 'Turn off the GPU'], 1, 'Reordering the layout or loading a tile into shared memory restores coalesced global reads.'),
      ],
      {points: ['A warp reads consecutive addresses: one transaction', 'Strided access wastes most of each transaction', 'Fix the layout or stage data in shared memory'], code: 'float x = in[i];   // coalesced'},
    ),
    topic(
      'm3t2',
      'Shared memory and tiling',
      'Reuse data inside a block with on-chip shared memory and __syncthreads().',
      [
        text('Shared memory is fast on-chip memory shared by all threads in one block. Tiling loads a small block of a big matrix into shared memory once, so many threads reuse it instead of each reading global memory.'),
        code('#define TILE 16\n__global__ void matmulTiled(const float* A, const float* B, float* C, int N) {\n    __shared__ float As[TILE][TILE];\n    __shared__ float Bs[TILE][TILE];\n    int row = blockIdx.y * TILE + threadIdx.y;\n    int col = blockIdx.x * TILE + threadIdx.x;\n    float acc = 0.0f;\n    for (int t = 0; t < N / TILE; ++t) {\n        As[threadIdx.y][threadIdx.x] = A[row * N + t * TILE + threadIdx.x];\n        Bs[threadIdx.y][threadIdx.x] = B[(t * TILE + threadIdx.y) * N + col];\n        __syncthreads();                 // tile fully loaded\n        for (int k = 0; k < TILE; ++k) acc += As[threadIdx.y][k] * Bs[k][threadIdx.x];\n        __syncthreads();                 // done reading before overwrite\n    }\n    C[row * N + col] = acc;\n}'),
        math('global reads without tiling ≈ N³ element loads\nwith TILE×TILE tiling ≈ N³ / TILE', 'A 16×16 tile cuts global traffic by about 16×.'),
      ],
      [
        q('Who can see a __shared__ array?', ['Only one thread', 'All threads in the same block', 'All threads in the whole grid', 'The CPU'], 1, 'Shared memory is scoped to one thread block.'),
        q('Why is __syncthreads() needed after loading a tile?', ['To free the memory', 'So all threads finish writing before any thread reads', 'To copy the tile to the CPU', 'To change the tile size'], 1, 'Without the barrier, a fast thread could read a tile element a slower thread has not written.'),
        q('Roughly how much less global traffic does tiling with width TILE need?', ['The same amount', 'About TILE times less', 'About TILE² times more', 'Exactly 2 times less'], 1, 'Each loaded element is reused TILE times within the block.'),
      ],
      {points: ['__shared__ memory is visible to one block', '__syncthreads() waits for the whole tile', 'Tiling cuts global traffic by about TILE times'], code: '__shared__ float As[TILE][TILE];'},
    ),
    topic(
      'm3t3',
      'Bank conflicts and occupancy',
      'Shared memory has 32 banks; conflicts serialise access. Occupancy hides latency.',
      [
        text('Shared memory is split into 32 banks, each 4 bytes wide, and banks serve one request at a time. If threads in a warp hit different addresses in the same bank, the accesses are serialised. This is a bank conflict. A common fix is padding the array by one column.'),
        code('__shared__ float tile[32][32];      // column reads conflict\n__shared__ float tile[32][33];      // +1 padding spreads them across banks'),
        heading('Occupancy'),
        text('Occupancy is the ratio of active warps to the maximum an SM supports. Higher occupancy lets the scheduler swap in other warps while one waits for memory. It is limited by registers per thread, shared memory per block and block size.'),
        math('occupancy = active warps per SM / max warps per SM', 'High occupancy helps latency hiding but is not always the goal: sometimes more registers per thread is faster.'),
      ],
      [
        q('What does a bank conflict cause?', ['A crash', 'Serialised access to shared memory', 'Extra global memory bandwidth', 'A larger block size'], 1, 'Threads hitting the same bank are served one after another.'),
        q('Why does padding a 32×32 shared tile to 32×33 help?', ['It doubles the block size', 'It shifts columns to different banks so column access does not conflict', 'It moves data to global memory', 'It removes __syncthreads'], 1, 'The extra column changes which bank each row starts in, so a column read hits 32 different banks.'),
        q('What does high occupancy help with?', ['Hiding memory latency by switching between warps', 'Reducing the number of FLOPs', 'Removing the need for coalescing', 'Making every thread private'], 0, 'With many resident warps, the scheduler runs another warp while one waits for memory.'),
      ],
      {points: ['32 shared memory banks, 4 bytes each', 'Threads hitting one bank serialise', 'Padding by one column removes column conflicts'], code: 'float tile[32][33];   // padding'},
    ),
  ],
);
