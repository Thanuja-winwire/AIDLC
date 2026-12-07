def grade(correct_indexes: list[int], answers: list[int]) -> tuple[int, int]:
    """Returns (score, total): the number of correct answers and the number of questions.

    Missing or out-of-range answers count as wrong.
    """
    total = len(correct_indexes)
    score = sum(1 for i, correct in enumerate(correct_indexes) if i < len(answers) and answers[i] == correct)
    return score, total


def percent(score: int, total: int) -> int:
    return round(100 * score / total) if total else 0
