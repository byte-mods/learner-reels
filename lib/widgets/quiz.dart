import 'package:flutter/material.dart';

import '../models/course.dart';

/// Multiple-choice quiz with instant feedback. Each answer is locked once
/// chosen and shows whether it was right, plus an explanation.
class QuizWidget extends StatefulWidget {
  final List<Question> questions;

  /// Called once every question is answered, with the fraction correct (0..1).
  final ValueChanged<double> onFinished;

  const QuizWidget({
    super.key,
    required this.questions,
    required this.onFinished,
  });

  @override
  State<QuizWidget> createState() => _QuizWidgetState();
}

class _QuizWidgetState extends State<QuizWidget> {
  late List<int?> _picked; // chosen option index per question, null = unanswered
  bool _reported = false;

  @override
  void initState() {
    super.initState();
    _reported = false;
    _picked = List<int?>.filled(widget.questions.length, null);
  }

  int get _correctCount {
    var n = 0;
    for (var i = 0; i < widget.questions.length; i++) {
      if (_picked[i] == widget.questions[i].answerIndex) n++;
    }
    return n;
  }

  bool get _allAnswered => _picked.every((p) => p != null);

  void _choose(int q, int option) {
    if (_picked[q] != null) return; // locked after the first answer
    setState(() => _picked[q] = option);
    if (_allAnswered && !_reported) {
      _reported = true;
      widget.onFinished(_correctCount / widget.questions.length);
    }
  }

  void _retry() {
    setState(() {
      _picked = List<int?>.filled(widget.questions.length, null);
      _reported = false;
    });
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        for (var q = 0; q < widget.questions.length; q++)
          _QuestionCard(
            index: q,
            question: widget.questions[q],
            picked: _picked[q],
            onChoose: (option) => _choose(q, option),
          ),
        if (_allAnswered) ...[
          const SizedBox(height: 8),
          Card(
            color: theme.colorScheme.primaryContainer,
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                children: [
                  Text(
                    'You got $_correctCount of ${widget.questions.length} correct',
                    style: theme.textTheme.titleMedium,
                  ),
                  const SizedBox(height: 8),
                  OutlinedButton.icon(
                    onPressed: _retry,
                    icon: const Icon(Icons.refresh),
                    label: const Text('Try again'),
                  ),
                ],
              ),
            ),
          ),
        ],
      ],
    );
  }
}

class _QuestionCard extends StatelessWidget {
  final int index;
  final Question question;
  final int? picked;
  final ValueChanged<int> onChoose;

  const _QuestionCard({
    required this.index,
    required this.question,
    required this.picked,
    required this.onChoose,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final answered = picked != null;
    final correct = picked == question.answerIndex;

    return Card(
      margin: const EdgeInsets.symmetric(vertical: 8),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              'Q${index + 1}. ${question.prompt}',
              style: theme.textTheme.titleSmall,
            ),
            const SizedBox(height: 12),
            for (var o = 0; o < question.options.length; o++)
              _OptionTile(
                label: question.options[o],
                state: _stateFor(o, answered),
                onTap: answered ? null : () => onChoose(o),
              ),
            if (answered) ...[
              const SizedBox(height: 8),
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Icon(
                    correct ? Icons.check_circle : Icons.cancel,
                    color: correct ? Colors.green : Colors.red,
                    size: 20,
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      '${correct ? 'Correct. ' : 'Not quite. '}${question.explanation}',
                      style: theme.textTheme.bodyMedium,
                    ),
                  ),
                ],
              ),
            ],
          ],
        ),
      ),
    );
  }

  _OptionState _stateFor(int option, bool answered) {
    if (!answered) return _OptionState.idle;
    if (option == question.answerIndex) return _OptionState.correct;
    if (option == picked) return _OptionState.wrong;
    return _OptionState.dimmed;
  }
}

enum _OptionState { idle, correct, wrong, dimmed }

class _OptionTile extends StatelessWidget {
  final String label;
  final _OptionState state;
  final VoidCallback? onTap;

  const _OptionTile({
    required this.label,
    required this.state,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;

    Color border = scheme.outlineVariant;
    Color? fill;
    IconData? icon;
    switch (state) {
      case _OptionState.correct:
        border = Colors.green;
        fill = Colors.green.withValues(alpha: 0.12);
        icon = Icons.check;
      case _OptionState.wrong:
        border = Colors.red;
        fill = Colors.red.withValues(alpha: 0.12);
        icon = Icons.close;
      case _OptionState.dimmed:
        fill = null;
      case _OptionState.idle:
        break;
    }

    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: InkWell(
        borderRadius: BorderRadius.circular(10),
        onTap: onTap,
        child: Container(
          width: double.infinity,
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
          decoration: BoxDecoration(
            color: fill,
            borderRadius: BorderRadius.circular(10),
            border: Border.all(color: border, width: 1.5),
          ),
          child: Row(
            children: [
              Expanded(child: Text(label)),
              if (icon != null) Icon(icon, size: 18, color: border),
            ],
          ),
        ),
      ),
    );
  }
}
