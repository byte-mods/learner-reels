import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:gpu_academy/models/course.dart';
import 'package:gpu_academy/widgets/recall_sheet.dart';

const _topic = Topic(
  id: 't',
  title: 'Test topic',
  summary: '',
  hook: '',
  notes: [],
  lesson: [],
  quiz: [],
);

const _question = Question(
  prompt: 'Threads per warp?',
  options: ['16', '32', '64', '1024'],
  answerIndex: 1,
  explanation: 'A warp is 32 threads.',
);

void main() {
  testWidgets('correct answer offers to keep swiping', (tester) async {
    var replayed = false;
    await tester.pumpWidget(MaterialApp(
      home: Scaffold(
        body: RecallSheet(topic: _topic, question: _question, onWatchAgain: () => replayed = true),
      ),
    ));
    await tester.tap(find.text('32'));
    await tester.pump();
    expect(find.text('Keep swiping'), findsOneWidget);
    expect(find.text('Watch this video again'), findsNothing);
    expect(replayed, isFalse);
  });

  testWidgets('wrong answer shows the explanation and a replay button', (tester) async {
    await tester.pumpWidget(MaterialApp(
      home: Scaffold(
        body: RecallSheet(topic: _topic, question: _question, onWatchAgain: () {}),
      ),
    ));
    await tester.tap(find.text('16'));
    await tester.pump();
    expect(find.textContaining('Not quite. A warp is 32 threads.'), findsOneWidget);
    expect(find.text('Watch this video again'), findsOneWidget);
  });
}
