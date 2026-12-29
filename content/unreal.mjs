import {text, heading, code, math, q, topic, module_} from './dsl.mjs';

export default module_(
  'unreal',
  'Unreal Pro Track',
  'Learn the Unreal Engine framework, C++ gameplay classes, and GPU particles and materials.',
  [
    topic(
      'unreal1',
      'Blueprints, C++ and the Actor model',
      'Everything in an Unreal level is an Actor. Choose Blueprints for speed and C++ for performance.',
      [
        text('Unreal levels are made of Actors. Blueprints are visual scripts that are quick to build and easy to change. C++ is faster and gives you full control. Most teams prototype in Blueprints and move hot code into C++.'),
        code('// MyActor.h\n#pragma once\n#include "GameFramework/Actor.h"\n#include "MyActor.generated.h"\n\nUCLASS()\nclass AMyActor : public AActor {\n    GENERATED_BODY()\npublic:\n    UPROPERTY(EditAnywhere, BlueprintReadWrite)\n    float Speed = 100.f;\n\n    virtual void Tick(float DeltaTime) override;\n};', 'cpp'),
        math('movement per frame = Speed × DeltaTime', 'DeltaTime keeps movement frame-rate independent, as in Unity.'),
      ],
      [
        q('What is the base class of almost every object placed in an Unreal level?', ['AActor', 'UObject only', 'UGameInstance', 'FString'], 0, 'AActor is the base class for objects that can be placed in a level.'),
        q('What do UPROPERTY and UCLASS macros do?', ['Expose types and variables to the reflection system and editor', 'Compile the shader', 'Start the engine', 'Set the window size'], 0, 'Macros register classes and properties so the editor and Blueprints can see them.'),
        q('When is C++ usually preferred over Blueprints?', ['For fast, performance-critical code', 'For drawing the UI only', 'Never', 'For setting the level name'], 0, 'C++ runs faster, so hot code is usually moved there.'),
      ],
      {points: ['Levels are made of Actors', 'Blueprints for speed, C++ for performance', 'UCLASS and UPROPERTY expose code to the editor'], code: 'UPROPERTY(EditAnywhere, BlueprintReadWrite) float Speed;'},
    ),
    topic(
      'unreal2',
      'Components and the gameplay framework',
      'Compose Actors from Components and use the GameMode, Pawn and Controller split.',
      [
        text('Behaviour is split across Components attached to an Actor: a mesh component draws, a movement component moves it. The gameplay framework splits roles: the GameMode sets the rules, the Pawn is the body, and the PlayerController handles input.'),
        code('UCLASS()\nclass AMyCharacter : public ACharacter {\n    GENERATED_BODY()\npublic:\n    AMyCharacter() {\n        // Components are created in the constructor\n        Camera = CreateDefaultSubobject<UCameraComponent>(TEXT("Camera"));\n        Camera->SetupAttachment(GetRootComponent());\n    }\n    UPROPERTY(VisibleAnywhere) UCameraComponent* Camera;\n};', 'cpp'),
        text('Composition beats deep inheritance: add a component to add a behaviour, instead of subclassing many times.'),
      ],
      [
        q('What does the GameMode do?', ['Sets the rules of the game', 'Draws the mesh', 'Stores textures', 'Compiles C++'], 0, 'The GameMode defines rules and which classes are used.'),
        q('Why use components rather than deep inheritance?', ['Behaviour can be added and mixed without a long class chain', 'Components are faster to render', 'Components remove the need for C++', 'It is required'], 0, 'Composition keeps classes small and reusable.'),
        q('Where are default components usually created?', ['In the constructor, with CreateDefaultSubobject', 'In Tick only', 'In the level file', 'In a shader'], 0, 'Constructors create default subobjects so they exist when the Actor is spawned.'),
      ],
      {points: ['Components give Actors their behaviour', 'GameMode sets the rules', 'Compose behaviours instead of deep inheritance'], code: 'Camera = CreateDefaultSubobject<UCameraComponent>(TEXT("Camera"));'},
    ),
    topic(
      'unreal3',
      'Materials and GPU particles',
      'Build materials with maths nodes and run millions of particles on the GPU with Niagara.',
      [
        text('Materials describe how a surface looks. They are graphs of nodes that combine textures and maths, such as Multiply, Lerp and Dot. Niagara is Unreal\'s particle system. GPU Niagara simulations run millions of particles on the GPU, which is the same parallel idea as CUDA.'),
        math('Lerp(a, b, t) = a + t·(b − a)\nDot(n, l) = max(0, n·l)  (diffuse lighting)', 'Lerp blends two values; the dot product of normal and light direction gives basic diffuse shading.'),
        text('Keep particle counts and overdraw in check. Every extra transparent layer costs fill rate on the GPU.'),
      ],
      [
        q('What does Lerp(a, b, t) return when t = 0.5?', ['The midpoint of a and b', 'a', 'b', 'a + b'], 0, 'a + 0.5·(b − a) is halfway between a and b.'),
        q('What does the dot product of a surface normal and a light direction give in diffuse lighting?', ['How much the surface faces the light', 'The colour', 'The texture size', 'The frame rate'], 0, 'Dot(n, l) is largest when the surface faces the light directly.'),
        q('Why keep overdraw low?', ['Each transparent layer costs GPU fill rate', 'It makes textures bigger', 'It changes the physics', 'It is only aesthetic'], 0, 'Overdraw repeats pixel work, which costs GPU time.'),
      ],
      {points: ['Materials are graphs of maths nodes', 'Lerp blends two values', 'Niagara runs millions of particles on the GPU'], formula: 'Lerp(a,b,t) = a + t(b − a)'},
    ),
  ],
);
