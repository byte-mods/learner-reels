import 'package:flutter/material.dart';

import '../data/curriculum.dart';
import '../models/course.dart';
import '../services/progress.dart';
import 'feed_screen.dart';
import 'topic_screen.dart';

/// Two tabs: a short-video style Feed (learn in series), and the Course list.
class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  int _tab = 0;

  @override
  Widget build(BuildContext context) {
    final showingFeed = _tab == 0;
    return Scaffold(
      appBar: showingFeed
          ? null
          : AppBar(
              title: const Text('Forge'),
              actions: [
                IconButton(
                  tooltip: 'Reset progress',
                  icon: const Icon(Icons.restart_alt),
                  onPressed: () => Progress.instance.reset(),
                ),
              ],
            ),
      body: showingFeed ? const FeedScreen() : const _CourseList(),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _tab,
        onDestinationSelected: (i) => setState(() => _tab = i),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.play_circle_outline), selectedIcon: Icon(Icons.play_circle), label: 'Feed'),
          NavigationDestination(icon: Icon(Icons.menu_book_outlined), selectedIcon: Icon(Icons.menu_book), label: 'Course'),
        ],
      ),
    );
  }
}

class _CourseList extends StatelessWidget {
  const _CourseList();

  @override
  Widget build(BuildContext context) {
    final progress = Progress.instance;
    return ListenableBuilder(
      listenable: progress,
      builder: (context, _) {
        final modules = Curriculum.modules;
        final total = Curriculum.topicCount;
        final done = modules.fold<int>(
          0,
          (n, m) => n + m.topics.where((t) => progress.isComplete(t.id)).length,
        );
        return ListView(
          padding: const EdgeInsets.all(16),
          children: [
            LinearProgressIndicator(value: total == 0 ? 0 : done / total),
            const SizedBox(height: 6),
            Text('$done of $total topics passed'),
            const SizedBox(height: 16),
            for (final module in modules) _ModuleCard(module: module),
          ],
        );
      },
    );
  }
}

class _ModuleCard extends StatelessWidget {
  final Module module;
  const _ModuleCard({required this.module});

  @override
  Widget build(BuildContext context) {
    final progress = Progress.instance;
    return Card(
      margin: const EdgeInsets.only(bottom: 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 16, 16, 4),
            child: Text(module.title, style: Theme.of(context).textTheme.titleLarge),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: Text(module.description),
          ),
          const SizedBox(height: 8),
          for (final topic in module.topics)
            ListTile(
              leading: Icon(
                progress.isComplete(topic.id) ? Icons.check_circle : Icons.radio_button_unchecked,
                color: progress.isComplete(topic.id) ? Colors.green : null,
              ),
              title: Text(topic.title),
              subtitle: Text(topic.summary),
              trailing: const Icon(Icons.chevron_right),
              onTap: () => Navigator.of(context).push(
                MaterialPageRoute<void>(builder: (_) => TopicScreen(topic: topic)),
              ),
            ),
        ],
      ),
    );
  }
}
