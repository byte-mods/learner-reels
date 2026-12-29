import 'package:flutter/material.dart';

import '../models/course.dart';
import '../services/progress.dart';
import '../widgets/lesson_video.dart';
import '../widgets/quiz.dart';

class TopicScreen extends StatelessWidget {
  final Topic topic;
  const TopicScreen({super.key, required this.topic});

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(title: Text(topic.title)),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Text('Video lesson', style: theme.textTheme.titleMedium),
          const SizedBox(height: 8),
          LessonVideo(topicId: topic.id),
          const SizedBox(height: 16),
          for (final block in topic.lesson) _renderBlock(context, block),
          const SizedBox(height: 24),
          Text('Check your understanding', style: theme.textTheme.headlineSmall),
          const SizedBox(height: 4),
          Text(
            'Answer every question. You pass with ${(Progress.passMark * 100).round()}% or more.',
            style: theme.textTheme.bodyMedium,
          ),
          QuizWidget(
            questions: topic.quiz,
            onFinished: (fraction) => _onQuizFinished(context, fraction),
          ),
          const SizedBox(height: 32),
        ],
      ),
    );
  }

  void _onQuizFinished(BuildContext context, double fraction) {
    final passed = fraction >= Progress.passMark;
    if (passed) {
      Progress.instance.markComplete(topic.id);
    }
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(
          passed
              ? 'Topic passed. Well done!'
              : 'Review the explanations above and try again to pass.',
        ),
      ),
    );
  }

  Widget _renderBlock(BuildContext context, LessonBlock block) {
    final theme = Theme.of(context);
    switch (block) {
      case TextBlock(:final text):
        return Padding(
          padding: const EdgeInsets.only(bottom: 12),
          child: Text(text, style: theme.textTheme.bodyLarge?.copyWith(height: 1.5)),
        );
      case HeadingBlock(:final text):
        return Padding(
          padding: const EdgeInsets.only(top: 8, bottom: 8),
          child: Text(text, style: theme.textTheme.titleMedium),
        );
      case CodeBlock(:final code, :final language):
        return Container(
          width: double.infinity,
          margin: const EdgeInsets.only(bottom: 12),
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            color: const Color(0xFF1E1E2E),
            borderRadius: BorderRadius.circular(8),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(language, style: const TextStyle(color: Colors.white54, fontSize: 12)),
              const SizedBox(height: 4),
              SelectableText(
                code,
                style: const TextStyle(
                  fontFamily: 'Menlo',
                  fontSize: 13,
                  color: Color(0xFFCDD6F4),
                  height: 1.4,
                ),
              ),
            ],
          ),
        );
      case MathBlock(:final formula, :final note):
        return Container(
          width: double.infinity,
          margin: const EdgeInsets.only(bottom: 12),
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
            color: theme.colorScheme.secondaryContainer,
            borderRadius: BorderRadius.circular(8),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              SelectableText(
                formula,
                style: const TextStyle(fontFamily: 'Menlo', fontSize: 14, height: 1.5),
              ),
              if (note.isNotEmpty) ...[
                const SizedBox(height: 6),
                Text(note, style: theme.textTheme.bodySmall),
              ],
            ],
          ),
        );
    }
  }
}
