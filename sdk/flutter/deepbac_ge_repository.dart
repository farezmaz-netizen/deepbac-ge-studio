import 'dart:convert';
import 'package:flutter/services.dart' show rootBundle;

/// Loads the complete Management & Economics (شعبة تسيير واقتصاد) bundle
/// from `assets/data/deepbac-ge-all.json`.
class DeepBacGeRepository {
  static const String defaultAssetPath = 'assets/data/deepbac-ge-all.json';

  static Future<Map<String, dynamic>> loadBundle({
    String assetPath = defaultAssetPath,
  }) async {
    final raw = await rootBundle.loadString(assetPath);
    return jsonDecode(raw) as Map<String, dynamic>;
  }

  static Future<List<Map<String, dynamic>>> loadSubjects({
    String assetPath = defaultAssetPath,
  }) async {
    final bundle = await loadBundle(assetPath: assetPath);
    final curriculum = bundle['curriculum'] as Map<String, dynamic>;
    final list = curriculum['subjects'] as List<dynamic>;
    return list.cast<Map<String, dynamic>>();
  }

  static Future<List<Map<String, dynamic>>> loadPastExams({
    String? subjectKey,
    String assetPath = defaultAssetPath,
  }) async {
    final bundle = await loadBundle(assetPath: assetPath);
    final exams = bundle['exams'] as Map<String, dynamic>;
    final list = (exams['corePastExams'] as List<dynamic>)
        .cast<Map<String, dynamic>>();
    if (subjectKey == null) return list;
    return list.where((e) => e['subjectKey'] == subjectKey).toList();
  }

  /// Official Algerian BAC 2027 rule (Decision 186):
  /// truncate to 2 decimals without rounding (9.996 -> 9.99).
  static double truncate2(double value) {
    return ((value + 1e-12) * 100).floor() / 100.0;
  }

  static Map<String, dynamic> calculateBacAverage({
    required List<Map<String, dynamic>> subjects,
    required Map<String, double?> marks,
    double? peMark,
    bool peExempt = false,
    double? tamazightMark,
    bool tamazightEnabled = false,
  }) {
    double totalPoints = 0;
    int enteredCoef = 0;
    int totalCoef = 0;

    for (final s in subjects) {
      final key = s['key'] as String;
      final coef = s['coefficient'] as int;
      totalCoef += coef;
      final m = marks[key];
      if (m != null) {
        totalPoints += m.clamp(0, 20) * coef;
        enteredCoef += coef;
      }
    }

    if (!peExempt) {
      totalCoef += 1;
      if (peMark != null) {
        totalPoints += peMark.clamp(0, 20);
        enteredCoef += 1;
      }
    }

    double tamBonus = 0;
    if (tamazightEnabled && tamazightMark != null && tamazightMark > 10) {
      tamBonus = (tamazightMark.clamp(0, 20) - 10) * 2;
      totalPoints += tamBonus;
    }

    final avg = enteredCoef > 0 ? truncate2(totalPoints / enteredCoef) : null;
    return {
      'totalPoints': truncate2(totalPoints),
      'enteredCoef': enteredCoef,
      'totalCoef': totalCoef,
      'tamazightBonus': tamBonus,
      'average': avg,
    };
  }
}
