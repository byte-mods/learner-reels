/// A block of lesson content. Lessons are a list of these, rendered in order.
sealed class LessonBlock {
  const LessonBlock();

  factory LessonBlock.fromJson(Map<String, dynamic> j) {
    switch (j['type']) {
      case 'heading':
        return HeadingBlock(j['text'] as String);
      case 'code':
        return CodeBlock(j['code'] as String, language: (j['language'] ?? 'cuda') as String);
      case 'math':
        return MathBlock(j['formula'] as String, note: (j['note'] ?? '') as String);
      default:
        return TextBlock(j['text'] as String);
    }
  }
}

/// Plain prose paragraph.
class TextBlock extends LessonBlock {
  final String text;
  const TextBlock(this.text);
}

/// A heading inside a topic.
class HeadingBlock extends LessonBlock {
  final String text;
  const HeadingBlock(this.text);
}

/// Source code shown in a monospace box.
class CodeBlock extends LessonBlock {
  final String code;
  final String language;
  const CodeBlock(this.code, {this.language = 'cuda'});
}

/// A maths formula or key equation, shown in a highlighted box.
class MathBlock extends LessonBlock {
  final String formula;
  final String note;
  const MathBlock(this.formula, {this.note = ''});
}

/// A multiple-choice question asked after a topic.
class Question {
  final String prompt;
  final List<String> options;
  final int answerIndex;
  final String explanation;

  const Question({
    required this.prompt,
    required this.options,
    required this.answerIndex,
    required this.explanation,
  });

  factory Question.fromJson(Map<String, dynamic> j) => Question(
        prompt: j['prompt'] as String,
        options: (j['options'] as List).cast<String>(),
        answerIndex: j['answerIndex'] as int,
        explanation: j['explanation'] as String,
      );
}

/// One lesson. Every topic ends with a quiz so the learner checks understanding.
class Topic {
  final String id;
  final String title;
  final String summary;

  /// One-line question shown on the feed card to make you want to read on.
  final String hook;

  /// Short, precise facts to remember, shown on the feed card.
  final List<String> notes;
  final List<LessonBlock> lesson;
  final List<Question> quiz;

  const Topic({
    required this.id,
    required this.title,
    required this.summary,
    required this.hook,
    required this.notes,
    required this.lesson,
    required this.quiz,
  });

  factory Topic.fromJson(Map<String, dynamic> j) => Topic(
        id: j['id'] as String,
        title: j['title'] as String,
        summary: j['summary'] as String,
        hook: (j['hook'] ?? j['summary']) as String,
        notes: ((j['notes'] ?? const []) as List).cast<String>(),
        lesson: [
          for (final b in (j['lesson'] as List)) LessonBlock.fromJson(b as Map<String, dynamic>),
        ],
        quiz: [
          for (final q in (j['quiz'] as List)) Question.fromJson(q as Map<String, dynamic>),
        ],
      );
}

/// A group of related topics, e.g. "CUDA Basics".
class Module {
  final String id;
  final String title;
  final String description;
  final List<Topic> topics;

  const Module({
    required this.id,
    required this.title,
    required this.description,
    required this.topics,
  });

  factory Module.fromJson(Map<String, dynamic> j) => Module(
        id: j['id'] as String,
        title: j['title'] as String,
        description: j['description'] as String,
        topics: [
          for (final t in (j['topics'] as List)) Topic.fromJson(t as Map<String, dynamic>),
        ],
      );
}
