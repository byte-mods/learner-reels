import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:gpu_academy/models/course.dart';
import 'package:gpu_academy/widgets/quiz.dart';

const _questions = [
  Question(
    prompt: 'Threads per warp?',
    options: ['16', '32'],
    answerIndex: 1,
    explanation: 'A warp is 32 threads.',
  ),
  Question(
    prompt: 'Copy direction?',
    options: ['H2D', 'D2H'],
    answerIndex: 0,
    explanation: 'H2D copies host to device.',
  ),
];

void main() {
  testWidgets('wrong answer shows explanation and locks the question', (tester) async {
    double? score;
    await tester.pumpWidget(MaterialApp(
      home: Scaffold(
        body: QuizWidget(questions: _questions, onFinished: (s) => score = s),
      ),
    ));

    await tester.tap(find.text('16')); // wrong for Q1
    await tester.pump();
    expect(find.textContaining('Not quite. A warp is 32 threads.'), findsOneWidget);

    await tester.tap(find.text('32')); // second tap on locked question is ignored
    await tester.pump();
    expect(score, isNull); // quiz not finished yet

    await tester.tap(find.text('H2D')); // correct for Q2
    await tester.pump();
    expect(find.textContaining('Correct. H2D copies'), findsOneWidget);
    expect(find.text('You got 1 of 2 correct'), findsOneWidget);
    expect(score, 0.5);
  });

  testWidgets('try again resets all answers', (tester) async {
    await tester.pumpWidget(MaterialApp(
      home: Scaffold(
        body: QuizWidget(questions: _questions, onFinished: (_) {}),
      ),
    ));
    await tester.tap(find.text('32'));
    await tester.tap(find.text('H2D'));
    await tester.pump();
    await tester.tap(find.text('Try again'));
    await tester.pump();
    expect(find.textContaining('Correct.'), findsNothing);
    expect(find.textContaining('Not quite.'), findsNothing);
  });
}
