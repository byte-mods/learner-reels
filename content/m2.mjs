import {text, heading, code, math, q, topic, module_} from './dsl.mjs';

export default module_(
  'm2',
  'Module 2: CUDA Basics',
  'Write, launch and time your first GPU kernels from C++.',
  [
    topic(
      'm2t1',
      'Your first CUDA kernel',
      'Write a __global__ function and launch it with <<<blocks, threads>>>.',
      [
        text('A kernel is a function that runs on the GPU. Mark it __global__, call it from the CPU (the host), and it runs once per thread. Here is vector addition:'),
        code('__global__ void vecAdd(const float* a, const float* b, float* c, int n) {\n    int i = blockIdx.x * blockDim.x + threadIdx.x;\n    if (i < n) c[i] = a[i] + b[i];   // extra threads do nothing\n}\n\n// Host side: enough blocks to cover n elements\nint threads = 256;\nint blocks  = (n + threads - 1) / threads;\nvecAdd<<<blocks, threads>>>(d_a, d_b, d_c, n);'),
        heading('Why the bounds check?'),
        text('The grid has a few more threads than n because the block count is rounded up. The if (i < n) guard stops extra threads reading or writing past the arrays.'),
      ],
      [
        q('Which qualifier marks a function that runs on the GPU and is called from the CPU?', ['__device__', '__global__', '__host__', '__shared__'], 1, '__global__ marks a kernel: launched from host code, executed on the device.'),
        q('n = 1000 and threads = 256. How many blocks are launched?', ['3', '4', '5', '256'], 1, '(1000 + 255) / 256 = 4. Four blocks give 1024 threads, so the bounds check is needed.'),
        q('What happens if the if (i < n) check is removed?', ['Nothing; out-of-range threads are ignored', 'Threads may read or write past the end of the arrays', 'The kernel runs faster', 'The compiler fixes it'], 1, 'Extra threads index past the arrays, causing invalid memory access or silent corruption.'),
      ],
      {points: ['__global__ runs on the GPU, called from the CPU', 'Launch enough blocks to cover N elements', 'Guard with if (i < n) for extra threads'], code: 'vecAdd<<<blocks, threads>>>(d_a, d_b, d_c, n);'},
    ),
    topic(
      'm2t2',
      'Host and device memory',
      'Allocate on the GPU, copy data across PCIe, and free it.',
      [
        text('CPU and GPU have separate memory. A kernel can only read and write device memory, so you copy data across the PCIe bus.'),
        code('float *d_a;\nsize_t bytes = n * sizeof(float);\ncudaMalloc(&d_a, bytes);                             // allocate on GPU\ncudaMemcpy(d_a, h_a, bytes, cudaMemcpyHostToDevice);  // CPU -> GPU\n/* ... launch kernels ... */\ncudaMemcpy(h_a, d_a, bytes, cudaMemcpyDeviceToHost);  // GPU -> CPU\ncudaFree(d_a);'),
        math('transfer time ≈ bytes / PCIe bandwidth\n1 GB at ~25 GB/s ≈ 40 ms', 'Transfers are often the bottleneck. Keep data on the GPU as long as you can.'),
        text('In real code always check the cudaError_t return values. Silent failures are common when you skip the check.'),
      ],
      [
        q('Which call copies data from CPU to GPU?', ['cudaMemcpy(..., cudaMemcpyDeviceToHost)', 'cudaMemcpy(..., cudaMemcpyHostToDevice)', 'cudaMalloc', 'cudaFree'], 1, 'cudaMemcpyHostToDevice copies from host memory to device memory.'),
        q('How many bytes do you need for 1,000 floats?', ['1,000', '2,000', '4,000', '8,000'], 2, 'bytes = n × sizeof(float) = 1000 × 4 = 4000.'),
        q('Why avoid copying data back and forth between CPU and GPU?', ['GPUs cannot store floats', 'PCIe is much slower than GPU memory access', 'It is illegal in CUDA', 'It deletes the kernel'], 1, 'PCIe bandwidth is far below GPU memory bandwidth, so each extra transfer costs compute time.'),
      ],
      {points: ['cudaMalloc allocates GPU memory', 'cudaMemcpy moves data between CPU and GPU', 'PCIe is much slower than GPU memory'], code: 'cudaMemcpy(d_a, h_a, bytes, cudaMemcpyHostToDevice);'},
    ),
    topic(
      'm2t3',
      'Timing and error checking',
      'Measure kernel time with CUDA events and catch errors properly.',
      [
        text('GPU work is asynchronous: a kernel launch returns before it finishes. To time it, record CUDA events around the launch and synchronise.'),
        code('cudaEvent_t start, stop;\ncudaEventCreate(&start);\ncudaEventCreate(&stop);\ncudaEventRecord(start);\nvecAdd<<<blocks, threads>>>(d_a, d_b, d_c, n);\ncudaEventRecord(stop);\ncudaEventSynchronize(stop);\nfloat ms = 0;\ncudaEventElapsedTime(&ms, start, stop);\n\n// Check the launch itself\ncudaError_t err = cudaGetLastError();\nif (err != cudaSuccess) printf("%s\\n", cudaGetErrorString(err));'),
        math('effective bandwidth = bytes moved / time', 'Compare this with the GPU peak to see how close your kernel is to the hardware limit.'),
        text('Always time after a warm-up run. The first launch pays one-off setup costs.'),
      ],
      [
        q('Why must you synchronise before reading a kernel time with events?', ['Kernel launches are asynchronous, so the event may be recorded too early', 'Events only work on the CPU', 'Timing needs the GPU to be off', 'Synchronise deletes the timing'], 0, 'The launch returns immediately. Waiting on the stop event makes sure the measured work is done.'),
        q('A kernel moves 2 GB in 4 ms. What is the effective bandwidth?', ['0.5 GB/s', '500 GB/s', '8 GB/s', '2000 GB/s'], 1, '2 GB / 0.004 s = 500 GB/s.'),
        q('Which call reports an error from the most recent kernel launch?', ['cudaMalloc', 'cudaGetLastError', 'cudaFree', 'cudaEventCreate'], 1, 'cudaGetLastError returns the error from the last launch so you can check the kernel was accepted.'),
      ],
      {points: ['Kernel launches are asynchronous', 'Record events around the launch', 'Check cudaGetLastError after every launch'], formula: 'bandwidth = bytes / time'},
    ),
  ],
);
