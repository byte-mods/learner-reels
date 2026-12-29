import 'package:flutter/material.dart';

import '../models/course.dart';

/// A quick 4-option recall question about a video the learner has already watched.
/// Correct: a short confirmation and continue. Wrong: the explanation, and a button
/// that takes you back to that video in the feed so you see it again.
class RecallSheet extends StatefulWidget {
  final Topic topic;
  final Question question;
  final VoidCallback onWatchAgain;

  const RecallSheet({
    super.key,
    required this.topic,
    required this.question,
    required this.onWatchAgain,
  });

  @override
  State<RecallSheet> createState() => _RecallSheetState();
}

class _RecallSheetState extends State<RecallSheet> {
  int? _picked;

  bool get _answered => _picked != null;
  bool get _correct => _picked == widget.question.answerIndex;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final q = widget.question;

    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(20, 16, 20, 24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              children: [
                Icon(Icons.psychology, color: theme.colorScheme.primary),
                const SizedBox(width: 8),
                Expanded(
                  child: Text('Quick recall: ${widget.topic.title}', style: theme.textTheme.titleMedium),
                ),
              ],
            ),
            const SizedBox(height: 12),
            Text(q.prompt, style: theme.textTheme.titleLarge),
            const SizedBox(height: 12),
            for (var i = 0; i < q.options.length; i++) _option(context, i),
            if (_answered) ...[
              const SizedBox(height: 8),
              Text(
                _correct ? 'Correct. ${q.explanation}' : 'Not quite. ${q.explanation}',
                style: theme.textTheme.bodyMedium?.copyWith(height: 1.4),
              ),
              const SizedBox(height: 12),
              if (_correct)
                FilledButton(
                  onPressed: () => Navigator.of(context).pop(),
                  child: const Text('Keep swiping'),
                )
              else
                FilledButton.icon(
                  onPressed: () {
                    Navigator.of(context).pop();
                    widget.onWatchAgain();
                  },
                  icon: const Icon(Icons.replay),
                  label: const Text('Watch this video again'),
                ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _option(BuildContext context, int i) {
    final theme = Theme.of(context);
    final q = widget.question;
    Color? fill;
    Color border = theme.colorScheme.outlineVariant;
    if (_answered) {
      if (i == q.answerIndex) {
        fill = Colors.green.withValues(alpha: 0.15);
        border = Colors.green;
      } else if (i == _picked) {
        fill = Colors.red.withValues(alpha: 0.15);
        border = Colors.red;
      }
    }
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: InkWell(
        borderRadius: BorderRadius.circular(10),
        onTap: _answered ? null : () => setState(() => _picked = i),
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
          decoration: BoxDecoration(
            color: fill,
            borderRadius: BorderRadius.circular(10),
            border: Border.all(color: border, width: 1.5),
          ),
          child: Text(q.options[i]),
        ),
      ),
    );
  }
}
