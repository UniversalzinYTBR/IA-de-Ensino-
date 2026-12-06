"""Repetição espaçada. Palavra nova: ~5 exposições iniciais em intervalos curtos; depois revisões espaçadas."""
import time
STEPS = [0, 300, 1800, 21600, 86400, 3*86400, 7*86400, 16*86400, 35*86400, 90*86400]  # segundos até a próxima exposição
INITIAL_EXPOSURES = 5

def after_answer(step, correct, now=None):
    now = now or time.time()
    if correct:
        step = min(step + 1, len(STEPS) - 1); return step, now + STEPS[step]
    return max(0, step - 2), now + 60          # errou: volta 2 degraus e repete logo

def is_learning(step): return step < INITIAL_EXPOSURES
def mastered(step): return step >= 7
