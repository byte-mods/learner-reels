import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Stores which topics the learner has passed and which videos they have watched.
/// Saved on the device.
class Progress extends ChangeNotifier {
  Progress._();
  static final Progress instance = Progress._();

  static const _key = 'completed_topics';
  static const _watchedKey = 'watched_topics';
  static const passMark = 0.7; // 70% of quiz questions correct to pass

  final Set<String> _completed = {};
  final Set<String> _watched = {};
  bool _loaded = false;

  bool get loaded => _loaded;

  /// Topics whose video the learner has swiped to in the feed, in the order seen.
  List<String> get watched => _watched.toList();

  Future<void> load() async {
    final prefs = await SharedPreferences.getInstance();
    _completed
      ..clear()
      ..addAll(prefs.getStringList(_key) ?? const []);
    _watched
      ..clear()
      ..addAll(prefs.getStringList(_watchedKey) ?? const []);
    _loaded = true;
    notifyListeners();
  }

  bool isComplete(String topicId) => _completed.contains(topicId);

  bool isWatched(String topicId) => _watched.contains(topicId);

  Future<void> markComplete(String topicId) async {
    if (!_completed.add(topicId)) return;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setStringList(_key, _completed.toList());
    notifyListeners();
  }

  Future<void> markWatched(String topicId) async {
    if (!_watched.add(topicId)) return;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setStringList(_watchedKey, _watched.toList());
    notifyListeners();
  }

  Future<void> reset() async {
    _completed.clear();
    _watched.clear();
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_key);
    await prefs.remove(_watchedKey);
    notifyListeners();
  }
}
