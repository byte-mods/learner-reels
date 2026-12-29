import {text, heading, code, math, q, topic, module_} from './dsl.mjs';

export default module_(
  'm6',
  'Module 6: Quantization and LLM Inference',
  'Number formats, quantization maths, KV cache sizing and efficient attention.',
  [
    topic(
      'm6t1',
      'Number formats: FP32, FP16, BF16, INT8, FP8',
      'Fewer bits means less memory and more speed, at the cost of precision.',
      [
        text('A floating-point number has a sign, an exponent (range) and a mantissa (precision). FP32 uses 8 exponent bits and 23 mantissa bits. BF16 keeps FP32\'s exponent range with only 7 mantissa bits, which is why it is popular for training. FP16 has more precision but a smaller range. INT8 and FP8 are used heavily for inference.'),
        math('bytes of weights = parameters × bits / 8\nExample: 7B parameters at FP16 = 14 GB; at INT4 = 3.5 GB', 'Smaller weights mean fewer bytes read per token, which speeds up memory-bound inference.'),
        text('Lower precision also gives higher peak throughput on tensor cores, so quantization speeds up compute too.'),
      ],
      [
        q('Which format keeps the same exponent range as FP32?', ['FP16', 'BF16', 'INT8', 'INT4'], 1, 'BF16 has the same 8-bit exponent as FP32 but fewer mantissa bits.'),
        q('How many GB do 7 billion parameters take at FP16 (2 bytes each)?', ['3.5 GB', '7 GB', '14 GB', '28 GB'], 2, '7×10⁹ × 2 bytes = 14×10⁹ bytes = 14 GB.'),
        q('What is the trade-off of lower precision?', ['Less memory but less precision', 'More precision but more memory', 'No trade-off at all', 'Slower tensor cores'], 0, 'Fewer bits store less information per value, so accuracy can drop.'),
      ],
      {points: ['FP32 and BF16 share the same exponent range', 'Bytes = parameters × bits / 8', 'Lower precision: less memory and more throughput'], formula: 'bytes = params × bits / 8'},
    ),
    topic(
      'm6t2',
      'The maths of quantization',
      'Map real values to integers with a scale and zero point, and measure the error.',
      [
        text('Affine quantization maps a real value x to an integer q using a scale s and zero point z. Dequantization maps back. The rounding error is the difference between x and the reconstructed value.'),
        math('s = (x_max − x_min) / (2^b − 1)\nz = round(−x_min / s)\nq = clamp(round(x / s) + z, 0, 2^b − 1)\nx̂ = s · (q − z)', 'b is the number of bits. The error per element is at most s/2 when no clipping happens.'),
        heading('Worked example'),
        text('Values in [−1, 3] at 8 bits (2^8 − 1 = 255): s = 4/255 ≈ 0.0157. The maximum rounding error is s/2 ≈ 0.008. Lower bits give a bigger step and more error.'),
      ],
      [
        q('What does the scale s control in affine quantization?', ['The step size between representable values', 'The number of layers', 'The sign of the value', 'The learning rate'], 0, 's is the width of each integer step in real-value units.'),
        q('Values range from −1 to 3 with 8 bits. What is the scale?', ['4/255', '255/4', '1/8', '3/8'], 0, 's = (3 − (−1)) / (2⁸ − 1) = 4/255.'),
        q('Why does using fewer bits increase quantization error?', ['The step size s gets larger, so rounding error grows', 'It removes the zero point', 'It changes the sign', 'It makes the range bigger'], 0, 'Fewer levels means a coarser grid, so each value is rounded more.'),
      ],
      {points: ['Scale s sets the step size', 'Quantize: q = round(x/s) + z', 'Fewer bits means bigger steps and more error'], formula: 'q = round(x/s) + z;  x̂ = s(q − z)'},
    ),
    topic(
      'm6t3',
      'KV cache and memory budgets',
      'Work out how much memory the attention cache needs for long contexts.',
      [
        text('During generation, each layer stores the keys and values for every past token so they are not recomputed. This KV cache grows with the sequence length and often limits how many requests you can serve at once.'),
        math('KV bytes = 2 × layers × kv_heads × head_dim × seq_len × batch × bytes_per_value', 'The factor 2 is for keys and values. Grouped-query attention reduces kv_heads and so shrinks the cache.'),
        heading('Example'),
        text('32 layers, 8 KV heads, head_dim 128, sequence 4096, batch 1, FP16 (2 bytes): 2 × 32 × 8 × 128 × 4096 × 2 ≈ 0.54 GB.'),
      ],
      [
        q('Why does the KV cache exist?', ['To store the model weights', 'To avoid recomputing keys and values for past tokens', 'To store the training data', 'To run the tokenizer'], 1, 'Caching past keys and values lets each new token attend without recomputing the whole sequence.'),
        q('Which change shrinks the KV cache the most?', ['Fewer KV heads (grouped-query attention)', 'A larger batch', 'A longer sequence', 'More layers'], 0, 'Fewer KV heads means fewer stored keys and values per token.'),
        q('Using the formula, what is 2 × 1 layer × 1 head × 64 dim × 10 tokens × 1 batch × 2 bytes?', ['2,560 bytes', '1,280 bytes', '640 bytes', '128 bytes'], 0, '2×1×1×64×10×1×2 = 2560 bytes.'),
      ],
      {points: ['The KV cache stores keys and values for past tokens', 'It grows with sequence length and batch size', 'Grouped-query attention shrinks it'], formula: '2 × L × H_kv × d × T × B × bytes'},
    ),
    topic(
      'm6t4',
      'FlashAttention and IO-aware kernels',
      'Attention is limited by memory traffic, so tile it and never write the full matrix.',
      [
        text('Standard attention builds the full N×N score matrix in global memory, which costs quadratic memory and many reads and writes. FlashAttention computes attention in tiles that fit in shared memory and uses an online softmax, so the full matrix never goes to global memory.'),
        math('Standard attention: O(N²) memory for scores\nFlashAttention: O(N) extra memory, same result', 'The output is exact, not an approximation. The speedup comes from fewer memory transfers.'),
        text('The online softmax keeps a running maximum and sum, updating them as each new tile arrives, so it can produce the exact softmax without seeing the whole row first.'),
      ],
      [
        q('What is the main cost problem in standard attention?', ['The N×N score matrix in global memory', 'The bias term', 'The LayerNorm', 'The tokenizer'], 0, 'Writing and reading the full N×N score matrix dominates memory traffic for long sequences.'),
        q('Does FlashAttention approximate the attention result?', ['Yes, heavily', 'No, it is exact but reorganised to use less memory traffic', 'Only for images', 'Only in FP8'], 1, 'The result is exact; the gain comes from IO-aware tiling.'),
        q('What does the online softmax track as tiles arrive?', ['Only the input length', 'A running maximum and running sum', 'The learning rate', 'The number of heads'], 1, 'Updating a running max and sum lets the exact softmax be built one tile at a time.'),
      ],
      {points: ['Standard attention writes an N×N matrix to memory', 'FlashAttention tiles in shared memory', 'Online softmax keeps a running max and sum'], formula: 'exact attention, O(N) extra memory'},
    ),
  ],
);
