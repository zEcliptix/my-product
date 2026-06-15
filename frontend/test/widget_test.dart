import 'package:flutter_test/flutter_test.dart';
import 'package:my_product_frontend/main.dart';

void main() {
  testWidgets('renders the app shell after initialization', (tester) async {
    await tester.pumpWidget(MyProductApp(firebaseInitialization: Future.value()));
    await tester.pumpAndSettle();

    expect(find.text('Flutter + Firebase is ready'), findsOneWidget);
    expect(find.text('Add sign-in flow next'), findsOneWidget);
  });
}
