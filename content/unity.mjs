import {text, heading, code, math, q, topic, module_} from './dsl.mjs';

export default module_(
  'unity',
  'Unity Pro Track',
  'Learn the Unity editor, C# scripting and GPU-friendly rendering, from first scene to compute shaders.',
  [
    topic(
      'unity1',
      'Unity editor and C# basics',
      'Scenes, GameObjects and the C# you need to script them.',
      [
        text('Unity organises a game as scenes made of GameObjects. Each GameObject has components, and you add behaviour by writing C# scripts that derive from MonoBehaviour and attach to a GameObject.'),
        code('using UnityEngine;\n\npublic class Spinner : MonoBehaviour {\n    public float speed = 90f;          // shows in the Inspector\n\n    void Update() {\n        transform.Rotate(0f, speed * Time.deltaTime, 0f);\n    }\n}', 'csharp'),
        math('rotation per frame = speed × Δt', 'Time.deltaTime makes the motion frame-rate independent: 90°/s at any FPS.'),
      ],
      [
        q('What base class must a script use to attach to a GameObject and receive Unity callbacks?', ['MonoBehaviour', 'Object', 'Scene', 'Camera'], 0, 'MonoBehaviour gives access to lifecycle methods such as Start and Update.'),
        q('Why multiply by Time.deltaTime?', ['To make motion frame-rate independent', 'To change the colour', 'To save memory', 'It is optional with no effect'], 0, 'Scaling by the time since the last frame keeps speed the same at any frame rate.'),
        q('Which method runs once per frame?', ['Update', 'Awake only', 'OnDestroy', 'Build'], 0, 'Update runs every frame; Start runs once before the first Update.'),
      ],
      {points: ['Scenes hold GameObjects with components', 'Scripts derive from MonoBehaviour', 'Multiply by Time.deltaTime for smooth motion'], code: 'transform.Rotate(0f, speed * Time.deltaTime, 0f);'},
    ),
    topic(
      'unity2',
      'Lifecycle, physics and coroutines',
      'Run code at the right time: Awake, Start, Update, FixedUpdate and LateUpdate.',
      [
        text('Unity calls your methods in a fixed order. Awake runs first, then Start before the first frame. Update runs every frame for input and logic. FixedUpdate runs at a fixed time step and is where you should apply physics forces. LateUpdate runs after all Updates, which suits cameras that follow a target.'),
        code('using UnityEngine;\n\npublic class Mover : MonoBehaviour {\n    Rigidbody body;\n    void Awake() { body = GetComponent<Rigidbody>(); }\n    void FixedUpdate() {\n        body.AddForce(Vector3.forward * 10f);   // physics belongs in FixedUpdate\n    }\n}', 'csharp'),
        math('physics step = fixed Δt (default 0.02 s = 50 Hz)', 'Physics runs on the fixed step, so forces should not depend on the frame rate.'),
      ],
      [
        q('Where should physics forces be applied?', ['Update', 'FixedUpdate', 'OnGUI', 'Awake'], 1, 'FixedUpdate runs on the fixed physics step, so results do not depend on frame rate.'),
        q('Which method runs after all Update calls in a frame?', ['LateUpdate', 'Awake', 'Start', 'OnApplicationQuit'], 0, 'LateUpdate is the usual place for camera follow logic.'),
        q('Which method runs once before the first frame and after Awake?', ['Start', 'FixedUpdate', 'LateUpdate', 'OnDisable'], 0, 'Start runs once, before the first Update.'),
      ],
      {points: ['Awake, then Start, then Update each frame', 'FixedUpdate runs on a fixed physics step', 'LateUpdate runs after all Updates'], formula: 'physics step = 0.02 s'},
    ),
    topic(
      'unity3',
      'Compute shaders and GPU work in Unity',
      'Run parallel work on the GPU from Unity with compute shaders.',
      [
        text('A compute shader runs general-purpose parallel code on the GPU, outside the normal draw pipeline. You write it in HLSL, group threads with [numthreads], and launch groups from C#. This is the bridge between Unity and the CUDA ideas from earlier modules.'),
        code('// Compute shader (HLSL)\n#pragma kernel Brighten\nRWTexture2D<float4> Result;\n\n[numthreads(8, 8, 1)]\nvoid Brighten(uint3 id : SV_DispatchThreadID) {\n    Result[id.xy] = Result[id.xy] * 1.2;\n}\n\n// C# side\n// int groups = Mathf.CeilToInt(width / 8f);\n// shader.Dispatch(kernel, groups, groups, 1);', 'hlsl'),
        math('groups = ⌈size / numthreads⌉ per dimension', 'Each [numthreads] group maps onto a CUDA-style block: the same coverage maths as Module 1.'),
      ],
      [
        q('What does [numthreads(8, 8, 1)] define?', ['The threads in one group', 'The number of textures', 'The shader colour', 'The frame rate'], 0, 'It sets how many threads run in each thread group.'),
        q('How many groups cover a 1001-wide texture with 8-wide groups?', ['125', '126', '1000', '8'], 1, 'ceil(1001 / 8) = 126 groups. The last group is partly outside the texture, so the shader must bounds-check.'),
        q('Where does a compute shader run?', ['Only on the CPU', 'On the GPU, outside the normal draw pipeline', 'In the Inspector', 'In the editor only'], 1, 'Compute shaders run general parallel work on the GPU.'),
      ],
      {points: ['Compute shaders run parallel work on the GPU', '[numthreads] sets the thread group size', 'Dispatch enough groups to cover the data'], formula: 'groups = ⌈size / 8⌉'},
    ),
  ],
);
