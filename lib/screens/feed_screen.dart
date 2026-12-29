import 'dart:math';

import 'package:flutter/material.dart';

import '../data/curriculum.dart';
import '../models/course.dart';
import '../services/progress.dart';
import '../widgets/lesson_video.dart';
import '../widgets/recall_sheet.dart';
import 'topic_screen.dart';

/// A short-video style feed. Each card is one topic, in course order, so you
/// learn in series: swipe up for the next idea, swipe down to revisit.
class FeedScreen extends StatefulWidget {
  const FeedScreen({super.key});

  @override
  State<FeedScreen> createState() => _FeedScreenState();
}

class _FeedScreenState extends State<FeedScreen> {
  final _controller = PageController();
  final _rng = Random();
  int _current = 0;
  int _swipesSinceRecall = 0;

  List<(Module, Topic)> get _cards => [
    for (final m in Curriculum.modules)
      for (final t in m.topics) (m, t),
  ];

  @override
  void initState() {
    super.initState();
    final cards = _cards;
    if (cards.isNotEmpty) Progress.instance.markWatched(cards.first.$2.id);
  }

  void _onPage(int i) {
    setState(() => _current = i);
    Progress.instance.markWatched(_cards[i].$2.id);

    // Every few swipes, sometimes ask about a video already watched.
    _swipesSinceRecall++;
    if (_swipesSinceRecall >= 3 &&
        Progress.instance.watched.length >= 3 &&
        _rng.nextDouble() < 0.5) {
      _swipesSinceRecall = 0;
      _showRecall();
    }
  }

  void _showRecall() {
    final cards = _cards;
    final watched = Progress.instance.watched;
    final pick = watched[_rng.nextInt(watched.length)];
    final index = cards.indexWhere((c) => c.$2.id == pick);
    if (index < 0) return;
    final topic = cards[index].$2;
    if (topic.quiz.isEmpty) return;
    final question = topic.quiz[_rng.nextInt(topic.quiz.length)];

    showModalBottomSheet<void>(
      context: context,
      showDragHandle: true,
      builder: (_) => RecallSheet(
        topic: topic,
        question: question,
        onWatchAgain: () => _controller.animateToPage(
          index,
          duration: const Duration(milliseconds: 400),
          curve: Curves.easeOut,
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final cards = _cards;
    if (cards.isEmpty) {
      return const Center(child: Text('No lessons loaded yet.'));
    }
    return ListenableBuilder(
      listenable: Progress.instance,
      builder: (context, _) => PageView.builder(
        controller: _controller,
        scrollDirection: Axis.vertical,
        itemCount: cards.length,
        onPageChanged: _onPage,
        itemBuilder: (context, i) {
          final (module, topic) = cards[i];
          return _FeedCard(
            key: ValueKey(topic.id),
            index: i,
            total: cards.length,
            module: module,
            topic: topic,
            active: i == _current,
            passed: Progress.instance.isComplete(topic.id),
          );
        },
      ),
    );
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }
}

class _FeedCard extends StatelessWidget {
  final int index;
  final int total;
  final Module module;
  final Topic topic;
  final bool active;
  final bool passed;

  const _FeedCard({
    super.key,
    required this.index,
    required this.total,
    required this.module,
    required this.topic,
    required this.active,
    required this.passed,
  });

  String? get _formula {
    for (final b in topic.lesson) {
      if (b is MathBlock) return b.formula;
    }
    return null;
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final formula = _formula;

    // The card never scrolls itself, so the vertical swipe always moves the feed.
    // If the content is taller than the screen, FittedBox scales it down to fit.
    return SafeArea(
      child: LayoutBuilder(
        builder: (context, constraints) => FittedBox(
          fit: BoxFit.scaleDown,
          alignment: Alignment.topCenter,
          child: SizedBox(
            width: constraints.maxWidth,
            child: Padding(
              padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                mainAxisSize: MainAxisSize.min,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Text(
                          module.title,
                          style: theme.textTheme.labelLarge?.copyWith(
                            color: theme.colorScheme.primary,
                          ),
                        ),
                      ),
                      Text(
                        '${index + 1} / $total',
                        style: theme.textTheme.labelMedium,
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  ClipRRect(
                    borderRadius: BorderRadius.circular(16),
                    child: LessonVideo(
                      topicId: topic.id,
                      active: active,
                      loop: true,
                      showControls: true,
                    ),
                  ),
                  const SizedBox(height: 14),
                  Text(
                    topic.hook,
                    style: theme.textTheme.titleLarge?.copyWith(
                      color: theme.colorScheme.primary,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(topic.title, style: theme.textTheme.headlineSmall),
                  const SizedBox(height: 4),
                  Text(
                    topic.summary,
                    style: theme.textTheme.titleMedium?.copyWith(
                      color: theme.colorScheme.onSurfaceVariant,
                    ),
                  ),
                  const SizedBox(height: 14),
                  Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: theme.colorScheme.surfaceContainerHighest,
                      borderRadius: BorderRadius.circular(14),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Remember', style: theme.textTheme.labelLarge),
                        const SizedBox(height: 6),
                        for (final n in topic.notes)
                          Padding(
                            padding: const EdgeInsets.only(bottom: 6),
                            child: Row(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  '•  ',
                                  style: theme.textTheme.bodyLarge?.copyWith(
                                    color: theme.colorScheme.primary,
                                  ),
                                ),
                                Expanded(
                                  child: Text(
                                    n,
                                    style: theme.textTheme.bodyLarge?.copyWith(
                                      height: 1.45,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        if (formula != null) ...[
                          const SizedBox(height: 10),
                          Container(
                            width: double.infinity,
                            padding: const EdgeInsets.all(12),
                            decoration: BoxDecoration(
                              color: theme.colorScheme.secondaryContainer,
                              borderRadius: BorderRadius.circular(10),
                            ),
                            // Scrolls sideways for long formulas; the vertical swipe is unaffected.
                            child: SingleChildScrollView(
                              scrollDirection: Axis.horizontal,
                              child: SelectableText(
                                formula,
                                style: const TextStyle(
                                  fontFamily: 'Menlo',
                                  fontSize: 20,
                                  height: 1.4,
                                ),
                              ),
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),
                  const SizedBox(height: 14),
                  FilledButton.icon(
                    onPressed: () => Navigator.of(context).push(
                      MaterialPageRoute<void>(
                        builder: (_) => TopicScreen(topic: topic),
                      ),
                    ),
                    icon: Icon(passed ? Icons.check_circle : Icons.quiz),
                    label: Text(
                      passed
                          ? 'Passed: review the full lesson'
                          : 'Full lesson and 3-question quiz',
                    ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Swipe up for the next idea',
                    textAlign: TextAlign.center,
                    style: theme.textTheme.bodySmall,
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
