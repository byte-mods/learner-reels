import 'package:flutter_test/flutter_test.dart';
import 'package:gpu_academy/data/curriculum.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  setUpAll(() async {
    await Curriculum.load();
  });

  test('course loads from bundled assets', () {
    expect(Curriculum.modules, isNotEmpty);
    expect(Curriculum.topicCount, greaterThanOrEqualTo(30));
  });

  test('every topic has at least 3 questions and a valid answer index', () {
    for (final module in Curriculum.modules) {
      for (final topic in module.topics) {
        expect(topic.quiz.length, greaterThanOrEqualTo(3), reason: topic.id);
        for (final q in topic.quiz) {
          expect(q.answerIndex, inInclusiveRange(0, q.options.length - 1),
              reason: '${topic.id}: ${q.prompt}');
        }
      }
    }
  });

  test('topic ids are unique', () {
    final ids = [for (final m in Curriculum.modules) for (final t in m.topics) t.id];
    expect(ids.toSet().length, ids.length);
  });
}
