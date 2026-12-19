import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { PASSWORD_GAME_BOARDS } from '../data/supervisorWeeklyHub';

export const PasswordGameCard: React.FC = () => {
  const [boardIdx, setBoardIdx] = useState(0);
  const board = PASSWORD_GAME_BOARDS[boardIdx];

  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [startCell, setStartCell] = useState<[number, number] | null>(null);
  const [passwordGuess, setPasswordGuess] = useState('');
  const [won, setWon] = useState(false);
  const [guessError, setGuessError] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const resetBoard = (nextIdx: number) => {
    setBoardIdx(nextIdx);
    setFoundWords([]);
    setStartCell(null);
    setPasswordGuess('');
    setWon(false);
    setGuessError(false);
    setShowHint(false);
  };

  // Cells belonging to already-found words
  const foundCellSet = useMemo(() => {
    const set = new Set<string>();
    board.placements.forEach((p) => {
      if (foundWords.includes(p.word)) {
        p.cells.forEach(([r, c]) => set.add(`${r}:${c}`));
      }
    });
    return set;
  }, [board, foundWords]);

  const remainingLetters = useMemo(() => {
    const list: string[] = [];
    for (let r = 0; r < board.rows; r++) {
      for (let c = 0; c < board.cols; c++) {
        if (!foundCellSet.has(`${r}:${c}`)) {
          list.push(board.grid[r][c]);
        }
      }
    }
    return list;
  }, [board, foundCellSet]);

  const allWordsFound = foundWords.length === board.placements.length;

  const handleCellClick = (r: number, c: number) => {
    if (won) return;

    if (!startCell) {
      setStartCell([r, c]);
      return;
    }

    const [sr, sc] = startCell;
    // Clicking the same cell again clears selection
    if (sr === r && sc === c) {
      setStartCell(null);
      return;
    }

    // Only allow straight horizontal or vertical selection
    if (sr !== r && sc !== c) {
      setStartCell([r, c]);
      return;
    }

    const selectedKeys: string[] = [];
    if (sr === r) {
      const minC = Math.min(sc, c);
      const maxC = Math.max(sc, c);
      for (let col = minC; col <= maxC; col++) {
        selectedKeys.push(`${r}:${col}`);
      }
    } else {
      const minR = Math.min(sr, r);
      const maxR = Math.max(sr, r);
      for (let row = minR; row <= maxR; row++) {
        selectedKeys.push(`${row}:${c}`);
      }
    }

    const matchedPlacement = board.placements.find((p) => {
      if (foundWords.includes(p.word)) return false;
      if (p.cells.length !== selectedKeys.length) return false;
      const pKeys = p.cells.map(([pr, pc]) => `${pr}:${pc}`).sort().join(',');
      const sKeys = [...selectedKeys].sort().join(',');
      return pKeys === sKeys;
    });

    if (matchedPlacement) {
      setFoundWords((prev) => [...prev, matchedPlacement.word]);
      setStartCell(null);
    } else {
      // Shift start to newly clicked cell for smoother UX
      setStartCell([r, c]);
    }
  };

  const handleCheckPassword = (e: React.FormEvent) => {
    e.preventDefault();
    const normalize = (s: string) =>
      s.replace(/\s+/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه');
    if (normalize(passwordGuess) === normalize(board.secretPassword)) {
      setWon(true);
      setGuessError(false);
    } else {
      setGuessError(true);
    }
  };

  return (
    <section className="glass-panel rounded-3xl p-5 sm:p-7 space-y-5 border border-violet-500/25 bg-gradient-to-br from-violet-50/70 via-white/75 to-amber-50/45">
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b glass-divider">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display font-bold text-xl text-[#0b261d] flex items-center gap-2">
              <KeyRound size={20} className="text-violet-700" />
              <span>لعبة كلمة السر الشهيرة</span>
            </h3>
            <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-lg bg-violet-500/15 text-violet-900 border border-violet-600/20">
              {board.category}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#466357]">
            اشطب الكلمات المخفية بالضغط على <strong>أول حرف وآخر حرف</strong> في كل كلمة، ثم اكتشف كلمة السر من الحروف المتبقية!
          </p>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {PASSWORD_GAME_BOARDS.map((b, idx) => (
            <button
              key={b.id}
              type="button"
              onClick={() => resetBoard(idx)}
              className={`min-h-[32px] px-3 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                idx === boardIdx
                  ? 'bg-violet-700 text-white shadow-xs'
                  : 'bg-white/75 text-[#28473b] border border-white hover:bg-white'
              }`}
            >
              مرحلة {idx + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Letter Grid (6 cols) */}
        <div className="lg:col-span-6 space-y-3">
          <div
            className="grid gap-1.5 sm:gap-2 max-w-[340px] mx-auto"
            style={{ gridTemplateColumns: `repeat(${board.cols}, minmax(0, 1fr))` }}
            dir="rtl"
          >
            {board.grid.map((row, r) =>
              row.map((ch, c) => {
                const key = `${r}:${c}`;
                const isFound = foundCellSet.has(key);
                const isStart = startCell?.[0] === r && startCell?.[1] === c;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleCellClick(r, c)}
                    className={`aspect-square rounded-2xl border-2 font-display font-extrabold text-xl sm:text-2xl flex items-center justify-center transition-all select-none cursor-pointer ${
                      isFound
                        ? 'bg-emerald-500/20 border-emerald-600/40 text-emerald-900 line-through opacity-75'
                        : isStart
                          ? 'bg-violet-700 border-violet-800 text-white shadow-md scale-105'
                          : 'bg-white/90 border-white text-[#0b261d] hover:bg-violet-50 hover:border-violet-400/50 shadow-xs'
                    }`}
                  >
                    {ch}
                  </button>
                );
              })
            )}
          </div>

          <div className="flex items-center justify-center gap-4 text-xs text-[#4a695c]">
            <span>
              {startCell
                ? 'الآن اضغط على آخر حرف في الكلمة!'
                : 'اضغط على أول حرف في إحدى الكلمات'}
            </span>
            <button
              type="button"
              onClick={() => resetBoard(boardIdx)}
              className="text-violet-800 font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw size={13} />
              <span>إعادة</span>
            </button>
          </div>
        </div>

        {/* Words List + Secret Password Guess (6 cols) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-extrabold text-[#1b3a2e]">
              <span>الكلمات المطلوبة ({board.title})</span>
              <span className="tabular-nums text-emerald-800">
                {foundWords.length} / {board.placements.length}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {board.placements.map((p) => {
                const done = foundWords.includes(p.word);
                return (
                  <span
                    key={p.word}
                    className={`px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-all ${
                      done
                        ? 'bg-emerald-500/15 border-emerald-600/30 text-emerald-900 line-through'
                        : 'bg-white/85 border-white text-[#0b261d]'
                    }`}
                  >
                    {done && <CheckCircle2 size={14} className="text-emerald-700" />}
                    <span>{p.word}</span>
                  </span>
                );
              })}
            </div>
          </div>

          {/* Remaining Letters Clue */}
          {allWordsFound && !won && (
            <div className="rounded-2xl bg-amber-50/90 border border-amber-500/35 p-3.5 space-y-2">
              <p className="text-xs font-extrabold text-amber-950 flex items-center gap-1.5">
                <Sparkles size={15} />
                <span>أحسنت! شطبت جميع الكلمات — الحروف المتبقية بالترتيب:</span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {remainingLetters.map((ch, idx) => (
                  <span
                    key={idx}
                    className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-600/30 font-display font-extrabold text-base text-amber-950 flex items-center justify-center"
                  >
                    {ch}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Secret Password Form / Victory */}
          {won ? (
            <div className="rounded-2xl bg-emerald-50/95 border border-emerald-700/30 p-5 text-center space-y-2">
              <Trophy size={30} className="mx-auto text-amber-600" />
              <p className="font-display font-extrabold text-lg text-emerald-950">
                مبروك! كشفت كلمة السر: «{board.secretPassword}»
              </p>
              <p className="text-xs text-[#355548]">
                جرّب المرحلة التالية لتحدٍّ جديد!
              </p>
              {boardIdx < PASSWORD_GAME_BOARDS.length - 1 && (
                <button
                  type="button"
                  onClick={() => resetBoard(boardIdx + 1)}
                  className="mt-2 min-h-[38px] px-5 rounded-xl bg-[#0b5d44] hover:bg-[#084c37] text-white text-xs font-extrabold cursor-pointer"
                >
                  الانتقال للمرحلة {boardIdx + 2}
                </button>
              )}
            </div>
          ) : (
            <form onSubmit={handleCheckPassword} className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-extrabold text-[#1b3a2e]">
                  ما هي كلمة السر؟
                </label>
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="text-[11px] font-bold text-violet-800 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Lightbulb size={13} />
                  <span>{showHint ? 'إخفاء التلميح' : 'تلميح'}</span>
                </button>
              </div>
              {showHint && (
                <p className="text-xs font-bold text-violet-900 bg-violet-500/12 border border-violet-500/25 rounded-xl px-3 py-2">
                  {board.passwordHint}
                </p>
              )}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={passwordGuess}
                  onChange={(e) => {
                    setPasswordGuess(e.target.value);
                    setGuessError(false);
                  }}
                  placeholder="اكتب كلمة السر هنا..."
                  className="flex-1 glass-input rounded-xl px-3.5 py-2.5 text-sm font-bold text-[#0b261d]"
                />
                <button
                  type="submit"
                  disabled={!passwordGuess.trim()}
                  className={`min-h-[42px] px-5 rounded-xl text-xs sm:text-sm font-extrabold ${
                    passwordGuess.trim()
                      ? 'bg-violet-700 hover:bg-violet-800 text-white cursor-pointer shadow-sm'
                      : 'bg-[#0b261d]/12 text-[#5b7569] cursor-not-allowed'
                  }`}
                >
                  تحقق
                </button>
              </div>
              {guessError && (
                <p className="text-xs font-bold text-rose-700">
                  ليست كلمة السر الصحيحة — جرّب مرة أخرى أو اشطب بقية الكلمات أولاً.
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
