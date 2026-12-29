# Forge

A Flutter app that teaches GPU programming, CUDA, Triton, LLM optimisation,
the maths behind modern AI models, and game engines (Unity and Unreal).

## What's inside

- **Course:** 13 modules and 42 topics, each with a hook, key notes, a deep dive, and a 3-question quiz.
- **Feed:** a short-video style feed in course order, with bundled animated lesson videos and random recall questions about videos you've already seen.
- **Offline:** all course content and videos are bundled in the app.

## Project layout

- `lib/` - Flutter app (screens, widgets, models, services).
- `content/` - course source written as JavaScript modules. Run `node content/build.mjs` to regenerate `assets/course/`.
- `assets/course/` - generated course JSON used by the app and the video renderer.
- `video/` - Remotion project that renders the lesson videos into `assets/videos/`.
- `test/` - Flutter tests.

## Build and run

```bash
flutter pub get
flutter test
flutter run
```

To regenerate the course JSON after editing `content/`:

```bash
node content/build.mjs
```

To render the lesson videos (needs Node.js and Google Chrome):

```bash
cd video
npm install
npm run render
```

## Status

Early-to-intermediate material. It is not a complete curriculum, and it does not replace hands-on practice or graduate-level study.
