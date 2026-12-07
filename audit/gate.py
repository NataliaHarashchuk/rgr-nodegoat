"""Критерій проходження (варіант 5 ЛР6): блокувати складання за наявності секрету.

Запуск: python audit/gate.py <шлях до gitleaks.json>
Код завершення 1 блокує конвеєр, 0 пропускає.
"""
import json
import sys


def main() -> int:
    path = sys.argv[1] if len(sys.argv) > 1 else "gitleaks.json"
    with open(path, encoding="utf-8") as handle:
        findings = json.load(handle) or []
    print(f"Знахідок gitleaks: {len(findings)}")
    if findings:
        for item in findings:
            print(f"::error::Quality gate: {item['RuleID']} у {item['File']}:{item['StartLine']}")
        return 1
    print("Quality gate: пройдено")
    return 0


if __name__ == "__main__":
    sys.exit(main())
