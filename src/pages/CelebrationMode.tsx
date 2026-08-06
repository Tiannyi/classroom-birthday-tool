import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStudents, useGreetings, useAppSettings } from '../hooks/useAppStore.js';
import { getMonthName } from '../utils/dateUtils.js';
import { MONTH_COLORS } from '../types/index.js';
import confetti from 'canvas-confetti';

function playMelody(audioCtx: AudioContext) {
  const notes: [number, number][] = [
    [262,0.3],[262,0.3],[294,0.3],[262,0.3],[349,0.3],[330,0.5],
    [262,0.3],[262,0.3],[294,0.3],[262,0.3],[392,0.3],[349,0.5],
    [262,0.3],[262,0.3],[523,0.3],[440,0.3],[349,0.3],[330,0.3],[294,0.3],
    [466,0.3],[466,0.3],[440,0.3],[349,0.3],[392,0.3],[349,0.6],
  ];
  let t = audioCtx.currentTime + 0.1;
  notes.forEach(([f, d]) => {
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0.3, t); g.gain.exponentialRampToValueAtTime(0.01, t + d);
    o.connect(g); g.connect(audioCtx.destination); o.start(t); o.stop(t + d);
    t += d;
  });
}

export default function CelebrationMode() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getStudent } = useStudents();
  const { getGreetingsForStudent } = useGreetings();
  const { settings } = useAppSettings();
  const lang = settings.language;
  const student = getStudent(id || '');
  const greetings = student ? getGreetingsForStudent(student.id) : [];
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [fs, setFs] = useState(false);
  const [msgIdx, setMsgIdx] = useState(0);
  const audioRef = useRef<AudioContext | null>(null);

  const fireConfetti = useCallback(() => {
    confetti({ particleCount: 80, spread: 70, origin: { y: 0.5 } });
    confetti({ angle: 60, particleCount: 40, spread: 60, origin: { x: 0, y: 0.5 } });
    confetti({ angle: 120, particleCount: 40, spread: 60, origin: { x: 1, y: 0.5 } });
  }, []);

  useEffect(() => {
    if (!started) return;
    fireConfetti();
    const i = setInterval(fireConfetti, 3000);
    return () => clearInterval(i);
  }, [started, fireConfetti]);

  const handleStart = () => {
    setStarted(true);
    if (settings.celebrationMusic && !muted) {
      audioRef.current = new AudioContext();
      playMelody(audioRef.current);
      setPlaying(true);
    }
  };

  const handlePlayMusic = () => {
    if (audioRef.current) {
      audioRef.current.close();
    }
    audioRef.current = new AudioContext();
    playMelody(audioRef.current);
    setPlaying(true);
    setMuted(false);
  };

  const handleMute = () => {
    if (audioRef.current) {
      audioRef.current.close();
      audioRef.current = null;
    }
    setMuted(true);
    setPlaying(false);
  };

  const handleReplayConfetti = () => {
    fireConfetti();
    setTimeout(fireConfetti, 300);
    setTimeout(fireConfetti, 600);
  };

  const handleNextMessage = () => setMsgIdx(i => i + 1);

  const toggleFs = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setFs(true);
    } else {
      document.exitFullscreen();
      setFs(false);
    }
  };

  const handleExit = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    navigate('/');
  };

  useEffect(() => {
    const h = () => setFs(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', h);
    return () => document.removeEventListener('fullscreenchange', h);
  }, []);

  if (!student) return <div className="flex items-center justify-center min-h-screen"><div className="text-center"><p className="text-gray-500">{lang === 'zh' ? '学生未找到' : 'Not found'}</p></div></div>;

  const allMsgs = greetings.map(g => g.content);
  const currentMsg = allMsgs[msgIdx % (allMsgs.length || 1)];

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 overflow-hidden flex flex-col items-center justify-center text-white p-8">
      {!started ? (
        <div className="animate-bounce-in space-y-6 text-center">
          <div className="w-24 h-24 rounded-full bg-white/20 flex items-center justify-center text-4xl mx-auto mb-4" style={{ border: `3px solid ${MONTH_COLORS[student.month]}` }}>🎂</div>
          <h1 className="text-4xl md:text-6xl font-bold">{lang === 'zh' ? '🎉 生日快乐！' : '🎉 Happy Birthday!'}</h1>
          <p className="text-3xl md:text-5xl font-bold text-yellow-300">{student.displayName}</p>
          <p className="text-xl text-white/80">{getMonthName(student.month, lang)} {student.day}</p>
          <button onClick={handleStart} className="bg-white text-purple-600 px-10 py-4 rounded-2xl text-xl font-bold hover:bg-yellow-300 hover:text-purple-800 transition-all shadow-xl hover:scale-105">
            🎉 {lang === 'zh' ? '开始庆祝！' : 'Start Celebration!'}
          </button>
        </div>
      ) : (
        <div className="space-y-6 text-center z-10">
          <div className="text-6xl md:text-8xl font-bold animate-bounce-in">🎂</div>
          <h1 className="text-4xl md:text-7xl font-bold animate-slide-up">Happy Birthday!</h1>
          <p className="text-3xl md:text-6xl font-bold text-yellow-300 animate-slide-up">{student.displayName}</p>
          {currentMsg && (
            <div className="max-w-lg mx-auto bg-white/10 backdrop-blur-sm rounded-2xl p-6 animate-slide-up">
              <pre className="text-lg whitespace-pre-wrap font-sans leading-relaxed text-white/90">{currentMsg}</pre>
            </div>
          )}
        </div>
      )}

      {started && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 flex flex-wrap justify-center gap-2 z-20">
          {!playing && !muted && (
            <button onClick={handlePlayMusic} className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-xl text-sm hover:bg-white/30 transition">
              🎵 {lang === 'zh' ? '播放音乐' : 'Play Music'}
            </button>
          )}
          {playing && (
            <button onClick={handleMute} className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-xl text-sm hover:bg-white/30 transition">
              🔇 {lang === 'zh' ? '静音' : 'Mute'}
            </button>
          )}
          {muted && (
            <button onClick={handlePlayMusic} className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-xl text-sm hover:bg-white/30 transition">
              🔊 {lang === 'zh' ? '播放' : 'Play'}
            </button>
          )}
          <button onClick={handleReplayConfetti} className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-xl text-sm hover:bg-white/30 transition">
            🎊 {lang === 'zh' ? '彩纸' : 'Confetti'}
          </button>
          {allMsgs.length > 1 && (
            <button onClick={handleNextMessage} className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-xl text-sm hover:bg-white/30 transition">
              ➡️ {lang === 'zh' ? '下一条' : 'Next'}
            </button>
          )}
          <button onClick={toggleFs} className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-xl text-sm hover:bg-white/30 transition">
            {fs ? '⛶' : '⛶'} {lang === 'zh' ? (fs ? '退出全屏' : '全屏') : (fs ? 'Exit Full Screen' : 'Full Screen')}
          </button>
          <button onClick={handleExit} className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-xl text-sm hover:bg-white/30 transition">
            ✕ {lang === 'zh' ? '返回首页' : 'Dashboard'}
          </button>
        </div>
      )}
    </div>
  );
}
