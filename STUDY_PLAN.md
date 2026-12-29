# GPU Academy: 12-Month Study Plan

**Starts:** January 2027. **Goal:** be able to write, measure and optimise GPU kernels and LLM inference, and read and reproduce research at a working level by the end of 2027. Mastery across every subject takes years; this plan gets you to a solid, employable base and a clear route beyond it.

## Weekly rhythm (about 11 hours a week)

- **Weekdays (5 × 75 min):**
  - 20 min: read the topic in the app.
  - 10 min: watch the topic's video.
  - 15 min: answer the quiz and re-read every explanation you got wrong.
  - 30 min: type the code from the lesson, change it, and time it.
- **Weekend (2 × 2 hours):** one project block from the phase milestones below.
- **Sunday (30 min):** review the last 2 weeks of wrong answers (spaced repetition) and write one paragraph in your log: what you built, what surprised you, what is still unclear.

**Rules**
1. Do not move on from a topic until you score 70% or more on its quiz.
2. Every optimisation claim needs a timing table: baseline, change, result, and the GPU model.
3. Check every kernel against a CPU reference before timing it.

## Phase 1: GPU foundations and CUDA (January to February)

**Modules:** 1, 2, 3.

| Week | Focus | Deliverable |
|---|---|---|
| 1 | GPU vs CPU, throughput, roofline basics | Written note: why matmul is compute-bound and an add is memory-bound |
| 2 | Thread hierarchy, global index maths | Kernel that prints each thread's (block, thread, global) index |
| 3 | First kernel, host and device memory | Vector add, checked against the CPU result |
| 4 | Timing with CUDA events, error checking | Table of kernel time and effective bandwidth for N = 10⁶ to 10⁹ |
| 5 | Memory coalescing | Coalesced vs strided copy benchmark with bandwidth numbers |
| 6 | Shared memory and tiling | Tiled matmul, checked against CPU, with speedup over naive |
| 7 | Bank conflicts and occupancy | Padded vs unpadded shared tile timing |
| 8 | Review and mini project | Write a 1-page report on your fastest matmul and why it is fast |

**Phase milestone:** a matmul kernel that is correct, timed, and at least 5× faster than the naive version on your GPU.

## Phase 2: Profiling and Triton (March to April)

**Modules:** 4, 5.

| Week | Focus | Deliverable |
|---|---|---|
| 9 | Roofline model maths | Plot your kernels on a roofline and label the limit |
| 10 | Nsight Systems and Nsight Compute | Profile one kernel and list its top two bottlenecks |
| 11 | Streams and overlap | Overlapped vs serial copy and compute timings |
| 12 | Triton model: vector add | Triton vector add, tested against PyTorch |
| 13 | Fused softmax in Triton | Fused softmax vs unfused, timed across row sizes |
| 14 | Tiled matmul and autotuning | Autotuned Triton matmul with TFLOP/s against cuBLAS |
| 15 | Triton benchmark report | Short report comparing your Triton kernels with library baselines |
| 16 | Review and mini project | Fix one kernel you got wrong and document the cause |

**Phase milestone:** a fused Triton softmax, with correctness checks and a benchmark table against the unfused version.

## Phase 3: Quantization and hand-written kernels (May to June)

**Modules:** 6, 7.

| Week | Focus | Deliverable |
|---|---|---|
| 17 | Number formats: FP32, FP16, BF16, INT8, FP8 | Table of bytes per parameter for a 7B model at each format |
| 18 | Quantization maths | Quantize a random matrix to INT8 by hand, measure the max error |
| 19 | KV cache and memory budgets | Script that computes KV cache size for any model config |
| 20 | FlashAttention ideas | Written explanation of the online softmax with a worked example |
| 21 | Parallel reduction | Block sum kernel, checked and timed for 2²⁰ elements |
| 22 | Tensor cores and mixed precision | Mixed-precision matmul with FP32 accumulation, error vs FP32 reported |
| 23 | Fused bias + GELU | Fused kernel, with the memory traffic saved measured |
| 24 | Review and mini project | INT8 quantized matmul kernel, with accuracy and speed against FP32 |

**Phase milestone:** a quantized matmul kernel with a stated accuracy loss and a measured speedup.

## Phase 4: The maths behind architectures (July to August)

**Modules:** 8, 11.

| Week | Focus | Deliverable |
|---|---|---|
| 25 | Linear algebra, matmul FLOPs | Hand-count FLOPs for one transformer block |
| 26 | Gradients and the chain rule | Derive the gradient of y = Wx by hand, then check it numerically |
| 27 | Softmax Jacobian | Implement softmax backward and compare with autograd |
| 28 | Attention gradients | Implement attention backward and gradient-check it |
| 29 | Diffusion forward process | Simulate the noising schedule and plot signal vs noise |
| 30 | The diffusion ELBO and loss | Write the simple MSE loss and explain its link to the bound |
| 31 | SGD convergence | Reproduce the 1/√T rate on a toy convex problem |
| 32 | Review and mini project | Write a 2-page derivation of one result you can prove |

**Phase milestone:** a gradient-checked attention backward pass, and a written derivation you can explain without notes.

## Phase 5: Advanced systems and LLM inference (September to October)

**Modules:** 10, plus the deeper topics you add.

| Week | Focus | Deliverable |
|---|---|---|
| 33 | Mixed-precision training | Small training run with loss scaling, compared with FP32 |
| 34 | All-reduce maths | Calculate and plot traffic per GPU vs number of GPUs |
| 35 | Production libraries | Call cuBLAS and benchmark it against your own matmul |
| 36 | Profiling a small LLM | Measure tokens per second and where the time goes |
| 37 | Quantizing a small LLM | Quantize one model to INT8 or INT4, measure perplexity and speed |
| 38 | KV cache optimisation | Measure memory and speed with and without the cache |
| 39 | Capstone build | Pick one bottleneck and optimise it end to end |
| 40 | Capstone report | Timing table, accuracy check, and what you would do next |

**Phase milestone:** an LLM inference benchmark with one measured optimisation and an accuracy check.

## Phase 6: Research and specialisation (November to December)

**Modules:** 9, plus one engine track (Unity or Unreal).

| Week | Focus | Deliverable |
|---|---|---|
| 41 | Reading a paper critically | Critical review of one paper, with its main claim and evidence |
| 42 | Designing ablations | Ablation plan for a claim from that paper |
| 43 | Reproducing a result | Rerun one experiment from the paper with seeds and error bars |
| 44 | Writing up | Draft a 4-page report of your reproduction |
| 45 | Engine track: foundations | Build a small scene; script it with the engine's core loop |
| 46 | Engine track: physics or materials | Add one interactive feature |
| 47 | Engine track: GPU effects | Add a compute shader or particle effect and measure its cost |
| 48 | Final review | Revise the report and choose your next year's focus |

**Phase milestone:** a reproduced result with error bars, a written report, and one small engine prototype.

## Checkpoints

- **End of February:** a correct, timed matmul that beats the naive version by 5× or more.
- **End of April:** a Triton kernel with a benchmark against a baseline.
- **End of June:** a quantized kernel with measured accuracy loss and speedup.
- **End of August:** gradient-checked attention backward.
- **End of October:** a measured LLM inference optimisation.
- **End of December:** a reproduced research result and a written report.

If you fall behind, keep the order and stretch the phase. Do not skip the checks, because they are the parts that build real skill.

## What's not in the app yet

- Capstone projects with automated acceptance tests (Phase 5 deliverables are currently guided by this plan, not by the app).
- Architecture-design lessons on state-space and linear-attention models.
- Full Unity and Unreal tracks beyond the foundation topics. For Phase 6, expect to use the engines' official tutorials alongside the app.
