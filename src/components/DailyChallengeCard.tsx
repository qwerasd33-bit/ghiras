import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Gamepad2,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Star,
} from 'lucide-react';
import { useGhiras } from '../context/GhirasContext';
import {
  DAILY_CHALLENGE_POINTS,
  getDailyChallenge,
} from '../data/dailyChallenges';
import { getLocalDateKey } from '../data/seerahQuestions';
import { Student } from '../types/ghiras';

interface DailyChallengeCardProps {
  student: Student;
}

function deterministicShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = Math.abs(seed) || 1;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const DailyChallengeCard: React.FC<DailyChallengeCardProps> = ({ student }) => {
  const { dailyChallengeCompleted, completeDailyChallenge } = useGhiras();
  const dateKey = getLocalDateKey();
  const challenge = useMemo(() => getDailyChallenge(), []);
  const completionKey = `${student.id}:${dateKey}`;
  const isCompleted = Boolean(dailyChallengeCompleted[completionKey]);

  const [showHint, setShowHint] = useState(false);

  // Riddle state
  const [riddlePick, setRiddlePick] = useState<number | null>(null);
  const [riddleWrong, setRiddleWrong] = useState(false);

  // Scramble state
  const scrambledLetters = useMemo(() => {
    if (challenge.kind !== 'scramble') return [];
    const chars = Array.from(challenge.targetWord).map((ch, idx) => ({
      id: `${idx}-${ch}`,
      ch,
    }));
    const shuffled = deterministicShuffle(chars, dateKey.length + challenge.id.length * 17);
    // Avoid returning the exact solved order
    if (shuffled.map((c) => c.ch).join('') === challenge.targetWord && shuffled.length > 1) {
      return [...shuffled.slice(1), shuffled[0]];
    }
    return shuffled;
  }, [challenge, dateKey]);
  const [pickedTileIds, setPickedTileIds] = useState<string[]>([]);
  const [scrambleWrong, setScrambleWrong] = useState(false);

  // Memory state
  const memoryDeck = useMemo(() => {
    if (challenge.kind !== 'memory') return [];
    const doubled = challenge.pairs.flatMap((p) => [
      { uid: `${p.id}-a`, pairId: p.id, label: p.label, symbol: p.symbol },
      { uid: `${p.id}-b`, pairId: p.id, label: p.label, symbol: p.symbol },
    ]);
    return deterministicShuffle(doubled, challenge.id.length * 31 + 7);
  }, [challenge]);
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [busy, setBusy] = useState(false);

  const handleRiddleCheck = () => {
    if (challenge.kind !== 'riddle' || riddlePick === null) return;
    if (riddlePick === challenge.correctOptionIndex) {
      setRiddleWrong(false);
      completeDailyChallenge(student.id, challenge.id, challenge.title);
    } else {
      setRiddleWrong(true);
    }
  };

  const handlePickScrambleTile = (tileId: string) => {
    if (challenge.kind !== 'scramble' || isCompleted) return;
    if (pickedTileIds.includes(tileId)) {
      setPickedTileIds((prev) => prev.filter((id) => id !== tileId));
      setScrambleWrong(false);
      return;
    }
    const next = [...pickedTileIds, tileId];
    setPickedTileIds(next);
    setScrambleWrong(false);

    if (next.length === scrambledLetters.length) {
      const formed = next
        .map((id) => scrambledLetters.find((t) => t.id === id)?.ch ?? '')
        .join('');
      if (formed === challenge.targetWord) {
        completeDailyChallenge(student.id, challenge.id, challenge.title);
      } else {
        setScrambleWrong(true);
      }
    }
  };

  const handleFlipCard = (uid: string, pairId: string) => {
    if (challenge.kind !== 'memory' || isCompleted || busy) return;
    if (flippedUids.includes(uid) || matchedPairIds.includes(pairId)) return;

    const nextFlipped = [...flippedUids, uid];
    setFlippedUids(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const [firstUid, secondUid] = nextFlipped;
      const first = memoryDeck.find((c) => c.uid === firstUid);
      const second = memoryDeck.find((c) => c.uid === secondUid);
      if (first && second && first.pairId === second.pairId) {
        const nextMatched = [...matchedPairIds, first.pairId];
        setMatchedPairIds(nextMatched);
        setFlippedUids([]);
        if (nextMatched.length === challenge.pairs.length) {
          completeDailyChallenge(student.id, challenge.id, challenge.title);
        }
      } else {
        setBusy(true);
        window.setTimeout(() => {
          setFlippedUids([]);
          setBusy(false);
        }, 650);
      }
    }
  };

  const kindLabel =
    challenge.kind === 'riddle'
      ? 'لغز ذكي'
      : challenge.kind === 'scramble'
        ? 'لعبة ترتيب الحروف'
        : 'لعبة ذاكرة سريعة';

  return (
    <section className="glass-panel rounded-3xl p-6 sm:p-7 space-y-4 border border-sky-500/25 bg-gradient-to-br from-sky-50/75 via-white/75 to-emerald-50/55">
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3.5 border-b glass-divider">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display font-bold text-xl text-[#0b261d] flex items-center gap-2">
              <Gamepad2 size={20} className="text-sky-700" />
              <span>التحدي اليومي: {challenge.title}</span>
            </h3>
            <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-lg bg-sky-500/15 text-sky-900 border border-sky-600/20">
              {kindLabel}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#466357]">
            نشاط سريع وممتع يتجدد كل يوم
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1 text-xs font-extrabold px-3 py-1 rounded-xl border tabular-nums shrink-0 ${
            isCompleted
              ? 'bg-emerald-600 text-white border-emerald-700'
              : 'bg-sky-500/15 text-sky-950 border-sky-600/25'
          }`}
        >
          {isCompleted ? (
            <>
              <CheckCircle2 size={14} />
              <span>مكتمل (+{DAILY_CHALLENGE_POINTS})</span>
            </>
          ) : (
            <>
              <Star size={13} className="fill-sky-500 text-sky-600" />
              <span>+{DAILY_CHALLENGE_POINTS} نقطة</span>
            </>
          )}
        </span>
      </div>

      {isCompleted ? (
        <div className="rounded-2xl bg-emerald-50/90 border border-emerald-700/25 p-4 flex items-start gap-3">
          <Sparkles size={20} className="text-emerald-700 shrink-0 mt-0.5" />
          <div className="space-y-1 text-sm">
            <p className="font-extrabold text-emerald-950">
              رائع! أنجزت تحدي اليوم وحصلت على +{DAILY_CHALLENGE_POINTS} نقطة.
            </p>
            <p className="text-xs sm:text-sm text-[#28473b] leading-relaxed">
              {challenge.explanation}
            </p>
            <p className="text-[11px] font-bold text-emerald-800">
              انتظر تحدياً جديداً غداً بإذن الله!
            </p>
          </div>
        </div>
      ) : challenge.kind === 'riddle' ? (
        <div className="space-y-3.5">
          <p className="font-display font-bold text-base sm:text-lg text-[#0b261d] leading-relaxed">
            {challenge.prompt}
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            {challenge.options.map((opt, idx) => {
              const picked = riddlePick === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setRiddlePick(idx);
                    setRiddleWrong(false);
                  }}
                  className={`min-h-[44px] px-3.5 py-2.5 rounded-xl border text-sm font-bold transition-all cursor-pointer ${
                    picked
                      ? 'bg-sky-600/15 border-sky-700 text-[#0b261d]'
                      : 'bg-white/85 border-[#0b261d]/10 text-[#28473b] hover:bg-white'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {riddleWrong && (
            <p className="text-xs font-bold text-amber-900 bg-amber-500/15 border border-amber-600/25 rounded-xl px-3 py-2">
              ليست الإجابة الصحيحة — جرّب خياراً آخر أو اضغط «تلميح».
            </p>
          )}

          {showHint && (
            <p className="text-xs font-bold text-sky-900 bg-sky-500/12 border border-sky-600/20 rounded-xl px-3 py-2 flex items-center gap-1.5">
              <Lightbulb size={14} className="shrink-0" />
              <span>{challenge.hint}</span>
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="text-xs font-bold text-sky-800 hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <HelpCircle size={14} />
              <span>{showHint ? 'إخفاء التلميح' : 'أحتاج تلميحاً'}</span>
            </button>
            <button
              type="button"
              disabled={riddlePick === null}
              onClick={handleRiddleCheck}
              className={`min-h-[40px] px-5 rounded-xl text-xs sm:text-sm font-extrabold transition-all ${
                riddlePick !== null
                  ? 'bg-sky-700 hover:bg-sky-800 text-white cursor-pointer shadow-sm'
                  : 'bg-[#0b261d]/12 text-[#5b7569] cursor-not-allowed'
              }`}
            >
              تحقق من الحل
            </button>
          </div>
        </div>
      ) : challenge.kind === 'scramble' ? (
        <div className="space-y-4">
          <div className="rounded-xl bg-white/80 border border-sky-600/20 px-4 py-3 text-xs sm:text-sm font-bold text-[#1b3a2e]">
            التلميح: {challenge.hint}
          </div>

          {/* Formed word slots */}
          <div className="flex flex-wrap items-center justify-center gap-2 min-h-[52px]">
            {Array.from({ length: scrambledLetters.length }).map((_, idx) => {
              const tileId = pickedTileIds[idx];
              const tile = scrambledLetters.find((t) => t.id === tileId);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => tile && handlePickScrambleTile(tile.id)}
                  className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl border-2 font-display font-extrabold text-lg flex items-center justify-center transition-all ${
                    tile
                      ? 'bg-[#0b5d44] text-white border-[#0b5d44] cursor-pointer hover:opacity-90'
                      : 'bg-white/60 border-dashed border-sky-600/35 text-transparent'
                  }`}
                >
                  {tile?.ch ?? '•'}
                </button>
              );
            })}
          </div>

          {/* Letter pool */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {scrambledLetters.map((tile) => {
              const used = pickedTileIds.includes(tile.id);
              return (
                <button
                  key={tile.id}
                  type="button"
                  disabled={used}
                  onClick={() => handlePickScrambleTile(tile.id)}
                  className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl border font-display font-extrabold text-lg flex items-center justify-center transition-all ${
                    used
                      ? 'bg-[#0b261d]/8 border-transparent text-[#5b7569]/40 cursor-not-allowed'
                      : 'bg-white hover:bg-sky-50 border-sky-600/30 text-[#0b261d] shadow-xs cursor-pointer active:scale-95'
                  }`}
                >
                  {tile.ch}
                </button>
              );
            })}
          </div>

          {scrambleWrong && (
            <p className="text-xs font-bold text-amber-900 bg-amber-500/15 border border-amber-600/25 rounded-xl px-3 py-2 text-center">
              ترتيب قريب! اضغط على الحروف لإعادة ترتيبها بالشكل الصحيح.
            </p>
          )}

          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => {
                setPickedTileIds([]);
                setScrambleWrong(false);
              }}
              className="text-xs font-bold text-sky-800 hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw size={13} />
              <span>إعادة ترتيب الحروف</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between text-xs font-bold text-[#375549]">
            <span>{challenge.subtitle}</span>
            <span className="tabular-nums">المحاولات: {moves}</span>
          </div>

          <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
            {memoryDeck.map((card) => {
              const isMatched = matchedPairIds.includes(card.pairId);
              const isFlipped = isMatched || flippedUids.includes(card.uid);
              return (
                <button
                  key={card.uid}
                  type="button"
                  onClick={() => handleFlipCard(card.uid, card.pairId)}
                  className={`aspect-square rounded-2xl border-2 flex flex-col items-center justify-center p-1.5 transition-all cursor-pointer select-none ${
                    isMatched
                      ? 'bg-emerald-500/20 border-emerald-600 text-emerald-950 scale-[0.98]'
                      : isFlipped
                        ? 'bg-white border-sky-600 text-[#0b261d] shadow-sm'
                        : 'bg-gradient-to-br from-sky-700 to-[#0b5d44] border-white/40 text-white hover:opacity-95'
                  }`}
                >
                  {isFlipped ? (
                    <>
                      <span className="text-lg sm:text-xl leading-none">{card.symbol}</span>
                      <span className="text-[10px] sm:text-xs font-extrabold mt-1 text-center leading-tight">
                        {card.label}
                      </span>
                    </>
                  ) : (
                    <span className="text-lg font-extrabold opacity-80">؟</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
