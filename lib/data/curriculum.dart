import 'dart:convert';

import 'package:flutter/services.dart' show rootBundle;

import '../models/course.dart';

/// Loads the course from the JSON files built from content/ (see content/build.mjs).
/// Everything is bundled in the app, so it works fully offline.
class Curriculum {
  Curriculum._();

  static List<Module> modules = const [];

  static Future<void> load() async {
    final index = jsonDecode(await rootBundle.loadString('assets/course/index.json')) as Map<String, dynamic>;
    final files = (index['modules'] as List).cast<String>();
    final loaded = <Module>[];
    for (final f in files) {
      final data = jsonDecode(await rootBundle.loadString('assets/course/$f')) as Map<String, dynamic>;
      loaded.add(Module.fromJson(data));
    }
    modules = loaded;
  }

  static int get topicCount => modules.fold(0, (n, m) => n + m.topics.length);
}
