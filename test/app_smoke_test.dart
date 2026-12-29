import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:gpu_academy/data/curriculum.dart';
import 'package:gpu_academy/screens/home_screen.dart';
import 'package:gpu_academy/services/progress.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  setUpAll(() async {
    SharedPreferences.setMockInitialValues({});
    await Curriculum.load();
    await Progress.instance.load();
  });

  testWidgets('app opens on the feed with a Feed and Course tab', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: HomeScreen()));
    await tester.pump();

    expect(find.text('Feed'), findsOneWidget);
    expect(find.text('Course'), findsOneWidget);
    // First feed card shows the first topic's title.
    expect(find.text(Curriculum.modules.first.topics.first.title), findsOneWidget);
  });

  testWidgets('course tab lists every module', (tester) async {
    await tester.pumpWidget(const MaterialApp(home: HomeScreen()));
    await tester.pump();
    await tester.tap(find.text('Course'));
    await tester.pump();

    expect(find.text(Curriculum.modules.first.title), findsOneWidget);
    final last = find.text(Curriculum.modules.last.title);
    await tester.scrollUntilVisible(last, 400, scrollable: find.byType(Scrollable).first);
    expect(last, findsOneWidget);
  });
}
