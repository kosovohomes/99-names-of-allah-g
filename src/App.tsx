import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Play,
  Square,
  SkipForward,
  SkipBack,
  Volume2,
  VolumeX,
  Pause,
  Settings,
  Search,
  X,
  Sparkles,
  BookOpen,
  Heart,
  RefreshCw,
  Compass,
  Check,
  Server,
  Chrome,
  AlertCircle,
  HelpCircle,
  Clock,
  Calendar
} from "lucide-react";
import { NAMES, type NameOfAllah } from "./data/names";
import { getSyllableBreakdown } from "./utils/pronunciation";

// Global audio cache to avoid redundant ElevenLabs requests
const clientAudioCache: Record<number, string> = {};

export default function App() {
  // --- States ---
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [activeSyllableIndex, setActiveSyllableIndex] = useState<number | null>(null);
  const [autoplay, setAutoplay] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [autoIntervalSec, setAutoIntervalSec] = useState<number>(7);
  
  // Voice Status
  const [statusMode, setStatusMode] = useState<"checking" | "server" | "browser" | "error">("checking");
  const [statusText, setStatusText] = useState<string>("Initializing...");
  const [hasServerKey, setHasServerKey] = useState<boolean>(false);

  // Custom Endpoints and settings
  const [backendUrl, setBackendUrl] = useState<string>("");
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [pickerOpen, setPickerOpen] = useState<boolean>(false);
  const [welcomeOpen, setWelcomeOpen] = useState<boolean>(true);
  const [dailyBannerOpen, setDailyBannerOpen] = useState<boolean>(true);
  
  // Search state in the list panel
  const [searchQuery, setSearchQuery] = useState<string>("");
  
  // Favorites
  const [favorites, setFavorites] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem("names_favorites");
      return saved ? JSON.parse(saved) : [];
    } catch (_) {
      return [];
    }
  });

  // Display mode (Study vs. Quiz)
  const [quizMode, setQuizMode] = useState<boolean>(false);
  const [revealTranslation, setRevealTranslation] = useState<boolean>(false);

  // Tasbih practice counter
  const [tasbihCount, setTasbihCount] = useState<number>(0);
  const [tasbihTarget, setTasbihTarget] = useState<number>(33);

  // Toast notifications
  const [toast, setToast] = useState<{ message: string; visible: boolean }>({
    message: "",
    visible: false,
  });

  // Audio & Timer References
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // --- Initialize settings from localStorage ---
  useEffect(() => {
    const savedIdx = localStorage.getItem("last_active_index");
    if (savedIdx) {
      const parsed = parseInt(savedIdx, 10);
      if (!isNaN(parsed) && parsed >= 0 && parsed < NAMES.length) {
        setCurrentIndex(parsed);
      }
    }

    const savedInterval = localStorage.getItem("autoIntervalSec");
    if (savedInterval) {
      const val = parseInt(savedInterval, 10);
      if (!isNaN(val) && val >= 3 && val <= 30) {
        setAutoIntervalSec(val);
      }
    }

    const savedUrl = localStorage.getItem("backendUrl");
    if (savedUrl) {
      setBackendUrl(savedUrl);
    } else {
      setBackendUrl(`${window.location.origin}/api/tts`);
    }

    // Check backend connection
    checkBackendHealth();
  }, []);

  // Sync favorites to localStorage
  useEffect(() => {
    localStorage.setItem("names_favorites", JSON.stringify(favorites));
  }, [favorites]);

  // Keep track of active index
  useEffect(() => {
    localStorage.setItem("last_active_index", currentIndex.toString());
    setRevealTranslation(false);
    setActiveSyllableIndex(null);
  }, [currentIndex]);

  // --- Helper: toast notifications ---
  const showToast = (message: string) => {
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }
    setToast({ message, visible: true });
    toastTimeoutRef.current = setTimeout(() => {
      setToast(prev => ({ ...prev, visible: false }));
    }, 2500);
  };

  // --- Check Backend ElevenLabs Health ---
  const checkBackendHealth = async (customUrl?: string) => {
    const urlToCheck = customUrl || localStorage.getItem("backendUrl") || `${window.location.origin}/api/tts`;
    setStatusMode("checking");
    setStatusText("Verifying server...");

    try {
      const response = await fetch(urlToCheck, { method: "GET" });
      if (response.ok) {
        const data = await response.json();
        setHasServerKey(!!data.hasApiKey);
        if (data.hasApiKey) {
          setStatusMode("server");
          setStatusText("ElevenLabs voice active");
        } else {
          setStatusMode("browser");
          setStatusText("ElevenLabs not configured, using browser voice");
        }
      } else {
        setStatusMode("browser");
        setStatusText("Server offline. Using browser voice");
      }
    } catch (_) {
      setStatusMode("browser");
      setStatusText("Using offline browser voice");
    }
  };

  // --- Audio Engine ---
  const stopSpeaking = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setIsSpeaking(false);
  };

  const speakText = async (exactIndex: number) => {
    if (isMuted) return;
    stopSpeaking();

    const name = NAMES[exactIndex];
    // Formulate a beautiful narration text for ElevenLabs / browser speech synthesis
    const speechContent = `${name.tr}. The ${name.en}. ${name.story}`;

    // 1. Try Client Cache first
    if (clientAudioCache[exactIndex]) {
      playMpegAudio(clientAudioCache[exactIndex], exactIndex);
      return;
    }

    // 2. Try Fetching from local environment ElevenLabs proxy
    const activeEndpoint = backendUrl || `${window.location.origin}/api/tts`;
    
    // Quick guard to avoid network wait if we already know server doesn't have details
    if (statusMode === "server" || statusMode === "checking") {
      try {
        const res = await fetch(activeEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: speechContent }),
        });

        if (res.ok) {
          const blob = await res.blob();
          const localUrl = URL.createObjectURL(blob);
          clientAudioCache[exactIndex] = localUrl;
          playMpegAudio(localUrl, exactIndex);
          return;
        }
      } catch (e) {
        console.warn("ElevenLabs TTS proxy failed, performing fallback voice.", e);
      }
    }

    // 3. Fallback: Local Browser Speech Synthesis
    fallbackTTS(speechContent);
  };

  const playMpegAudio = (url: string, index: number) => {
    try {
      setIsSpeaking(true);
      const audio = new Audio(url);
      audioRef.current = audio;

      audio.onended = () => {
        setIsSpeaking(false);
        // Autoplay progression trigger
        if (autoplay) {
          triggerNextWithTimer();
        }
      };

      audio.onerror = () => {
        console.warn("Audio file streaming error, fallback to browser");
        delete clientAudioCache[index];
        fallbackTTS(NAMES[index].tr + ". " + NAMES[index].en);
      };

      audio.play().catch(() => {
        // Handle audio browser permission limits
        fallbackTTS(NAMES[index].tr + ". " + NAMES[index].en);
      });
    } catch (_) {
      fallbackTTS(NAMES[index].tr + ". " + NAMES[index].en);
    }
  };

  const fallbackTTS = (text: string) => {
    if (!window.speechSynthesis) {
      showToast("Audio synthesizer not supported on this device.");
      return;
    }

    setStatusMode("browser");
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.82;
    utterance.pitch = 1.05;
    utterance.lang = "en-US";

    // Select the highest quality English voice
    const voices = window.speechSynthesis.getVoices();
    const premiumVoice =
      voices.find(v => /Google UK|Samantha|Natural|Daniel/i.test(v.name) && /en/i.test(v.lang)) ||
      voices.find(v => /en/i.test(v.lang));
    
    if (premiumVoice) {
      utterance.voice = premiumVoice;
    }

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => {
      setIsSpeaking(false);
      if (autoplay) {
        triggerNextWithTimer();
      }
    };
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const speakSyllable = (syllableText: string) => {
    if (!window.speechSynthesis) return;
    
    // Stop any existing speech synthesis so that rapid triggers respond instantly
    window.speechSynthesis.cancel();
    
    // Clean Arabic glottal stops or single quotes for better English TTS pronunciation
    const cleanSyllable = syllableText
      .replace(/'/g, "")
      .replace(/`/g, "")
      .replace(/’/g, "");
    
    const utterance = new SpeechSynthesisUtterance(cleanSyllable);
    utterance.rate = 0.52; // Slower cadence for clearer phonetic parsing
    utterance.pitch = 1.08;
    utterance.lang = "en-US";

    const voices = window.speechSynthesis.getVoices();
    const premiumVoice =
      voices.find(v => /Google UK|Samantha|Natural|Daniel/i.test(v.name) && /en/i.test(v.lang)) ||
      voices.find(v => /en/i.test(v.lang));
    
    if (premiumVoice) {
      utterance.voice = premiumVoice;
    }
    
    window.speechSynthesis.speak(utterance);
  };

  // --- Handlers ---
  const handleNext = () => {
    const nextIdx = (currentIndex + 1) % NAMES.length;
    setCurrentIndex(nextIdx);
    speakText(nextIdx);
    resetTasbih();
  };

  const handlePrev = () => {
    const prevIdx = (currentIndex - 1 + NAMES.length) % NAMES.length;
    setCurrentIndex(prevIdx);
    speakText(prevIdx);
    resetTasbih();
  };

  const togglePlayState = () => {
    if (isSpeaking) {
      stopSpeaking();
    } else {
      speakText(currentIndex);
    }
  };

  // Autoplay progression interval logic
  const triggerNextWithTimer = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setTimeout(() => {
      handleNext();
    }, autoIntervalSec * 1000);
  };

  useEffect(() => {
    if (!autoplay && intervalRef.current) {
      clearTimeout(intervalRef.current);
      intervalRef.current = null;
    }
  }, [autoplay]);

  // Clean-up timers on unmount
  useEffect(() => {
    return () => {
      stopSpeaking();
      if (intervalRef.current) clearTimeout(intervalRef.current);
    };
  }, []);

  // Keyboard controls
  useEffect(() => {
    const handleKeys = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      if (settingsOpen || pickerOpen || welcomeOpen) return;

      switch (e.key) {
        case "ArrowRight":
          handleNext();
          break;
        case "ArrowLeft":
          handlePrev();
          break;
        case " ":
          e.preventDefault();
          togglePlayState();
          break;
        case "p":
        case "P":
          setAutoplay(!autoplay);
          showToast(autoplay ? "Autoplay Disabled" : "Autoplay Enabled");
          break;
        case "m":
        case "M":
          setIsMuted(!isMuted);
          showToast(isMuted ? "Unmuted" : "Muted");
          break;
        default:
          break;
      }
    };
    window.addEventListener("keydown", handleKeys);
    return () => window.removeEventListener("keydown", handleKeys);
  }, [currentIndex, isSpeaking, autoplay, isMuted, settingsOpen, pickerOpen, welcomeOpen]);

  // --- Favorites toggle ---
  const toggleFavorite = (idx: number) => {
    if (favorites.includes(idx)) {
      setFavorites(favorites.filter(id => id !== idx));
      showToast("Removed from favorites");
    } else {
      setFavorites([...favorites, idx]);
      showToast("Added to favorites ❤️");
    }
  };

  // --- Tasbih logic ---
  const incrementTasbih = () => {
    // Crisp tick vibration on every single tap for mechanical button feel
    if (navigator.vibrate) {
      navigator.vibrate(20);
    }

    setTasbihCount(prev => {
      const next = prev + 1;
      
      if (next === tasbihTarget) {
        // Celebratory target success haptic pattern: Dah-dah-daaah!
        if (navigator.vibrate) {
          navigator.vibrate([120, 80, 120, 80, 250]);
        }
        showToast(`✨ Glorious! Goal of ${tasbihTarget} completed!`);
      } else if (next % 10 === 0) {
        // Checkpoint haptic double-tap every 10 counts for eyes-free practice
        if (navigator.vibrate) {
          navigator.vibrate([50, 60, 50]);
        }
        showToast(`📿 Checkpoint: ${next} recitations`);
      }
      return next;
    });
  };

  const resetTasbih = () => {
    setTasbihCount(0);
  };

  // --- Settings Action ---
  const saveSettings = () => {
    localStorage.setItem("backendUrl", backendUrl);
    localStorage.setItem("autoIntervalSec", autoIntervalSec.toString());
    setSettingsOpen(false);
    showToast("Settings Saved successfully");
    checkBackendHealth(backendUrl);
  };

  const testServerConnection = async () => {
    showToast("🔌 Connecting to server...");
    const url = backendUrl || `${window.location.origin}/api/tts`;
    try {
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (data.hasApiKey) {
          showToast("✅ ElevenLabs API Key is verified on server!");
        } else {
          showToast("⚠️ Server OK, but ElevenLabs API Key is missing. Local voice active.");
        }
      } else {
        showToast("❌ Server connection failed. Falling back to browser voice.");
      }
    } catch (_) {
      showToast("❌ Server Offline. Using browser voice fallback.");
    }
  };

  const resetSettingsToDefault = () => {
    localStorage.removeItem("backendUrl");
    localStorage.removeItem("autoIntervalSec");
    setBackendUrl(`${window.location.origin}/api/tts`);
    setAutoIntervalSec(7);
    showToast("Reset defaults");
  };

  // --- Welcome screen start ---
  const startLearning = () => {
    setWelcomeOpen(false);
    speakText(currentIndex);
  };

  // Filter 99 Names based on search input & Favorites
  const filteredNames = NAMES.map((val, idx) => ({ ...val, originalIdx: idx })).filter(item => {
    const q = searchQuery.toLowerCase();
    const textMatch =
      item.tr.toLowerCase().includes(q) ||
      item.en.toLowerCase().includes(q) ||
      item.story.toLowerCase().includes(q) ||
      item.ar.includes(q);
    return textMatch;
  });

  // Stable, lightweight, deterministic daily selection based on current date
  const getDailyNameIndex = (): number => {
    const today = new Date();
    const start = new Date(today.getFullYear(), 0, 0);
    const diff = today.getTime() - start.getTime() + (start.getTimezoneOffset() - today.getTimezoneOffset()) * 60 * 1000;
    const oneDay = 1000 * 60 * 60 * 24;
    const dayOfYear = Math.floor(diff / oneDay);
    return dayOfYear % NAMES.length;
  };

  const getDailyDateStr = (): string => {
    const today = new Date();
    return today.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  };

  const dailyIndex = getDailyNameIndex();
  const dailyName = NAMES[dailyIndex];

  const activeName = NAMES[currentIndex];

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-[#faf4f5] via-[#f5f0f6] to-[#eceef7] text-slate-800 font-sans select-none flex flex-col overflow-x-hidden">
      
      {/* Sparkles / Ambient Skies background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
        {/* Sun/Moon */}
        <div className="absolute top-[8%] right-[10%] w-24 h-24 bg-gradient-to-br from-yellow-100 via-amber-200 to-orange-300 rounded-full shadow-[0_0_80px_rgba(251,191,36,0.35)] opacity-80" />
        
        {/* Drifting Clouds */}
        <div className="absolute top-[15%] left-[-100px] w-48 h-12 bg-white/40 rounded-full blur-[2px] anim-drift" style={{ animationDuration: "50s" }} />
        <div className="absolute top-[35%] left-[-150px] w-64 h-16 bg-white/50 rounded-full blur-[1px] anim-drift" style={{ animationDuration: "75s", animationDelay: "10s" }} />
        <div className="absolute top-[60%] left-[-120px] w-40 h-10 bg-white/30 rounded-full blur-[3px] anim-drift" style={{ animationDuration: "90s", animationDelay: "5s" }} />

        {/* Golden Sparkles */}
        <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-amber-400 rounded-full animate-ping opacity-60" style={{ animationDuration: "3s" }} />
        <div className="absolute top-1/3 right-1/4 w-3 h-3 bg-rose-400 rounded-full animate-ping opacity-40" style={{ animationDuration: "4s" }} />
        <div className="absolute bottom-1/3 left-[15%] w-2 h-2 bg-indigo-400 rounded-full animate-pulse opacity-50" style={{ animationDuration: "2.5s" }} />
      </div>

      {/* --- Main App Layout --- */}
      <div className="relative z-10 w-full max-w-7xl mx-auto flex-1 flex flex-col px-4 md:px-8 py-6">
        
        {/* Top Header navbar */}
        <header className="flex justify-between items-center mb-8 bg-white/45 backdrop-blur-md rounded-3xl p-4 border border-white/60 shadow-sm">
          <div>
            <h1 className="text-xl md:text-2xl font-bold font-display tracking-tight text-indigo-950 flex items-center gap-1">
              <span>99 Names of Allah</span>
              <Sparkles className="w-5 h-5 text-amber-500 animate-spin" style={{ animationDuration: "12s" }} />
            </h1>
            <p className="text-xs font-semibold text-rose-500 font-arabic tracking-wide">أَسْمَاءُ اللَّهِ الْحُسْنَى</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPickerOpen(true)}
              className="p-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-2xl border border-indigo-100 active:scale-95 transition-all flex items-center gap-1.5 text-xs font-bold"
              id="btnAllNames"
              title="View all 99 names"
            >
              <Compass className="w-4 h-4" />
              <span className="hidden md:inline">Browse Names</span>
            </button>
            <button
              onClick={() => setSettingsOpen(true)}
              className="p-3 bg-white/80 hover:bg-white text-slate-700 hover:text-slate-900 rounded-2xl border border-white active:scale-95 transition-all shadow-sm"
              id="btnSettings"
              title="Configure Voice Settings"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </header>
        
        {/* Daily Name of the Day Engagement Banner */}
        {dailyBannerOpen && (
          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="mb-8 p-5 bg-white/60 backdrop-blur-md rounded-3xl border border-amber-200/40 shadow-xs flex flex-col md:flex-row items-center justify-between gap-5 relative overflow-hidden group/daily"
          >
            {/* Decorative background star glow */}
            <div className="absolute -right-12 -top-12 w-28 h-28 bg-amber-200/20 rounded-full blur-2xl pointer-events-none group-hover/daily:scale-125 transition-transform duration-700" />
            
            <div className="flex items-center gap-4 text-center md:text-left flex-col md:flex-row">
              <div className="p-3 bg-amber-100/60 text-amber-700 rounded-2xl flex-shrink-0 animate-bounce" style={{ animationDuration: "3s" }}>
                <Calendar className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                  <span className="text-[10px] tracking-wider uppercase font-extrabold text-amber-800 bg-amber-100/60 px-2 py-0.5 rounded-full font-sans">
                    Today's Reflection
                  </span>
                  <span className="text-xs font-semibold text-slate-400 font-sans">
                    {getDailyDateStr()}
                  </span>
                </div>
                <h4 className="text-md md:text-lg font-bold font-display text-indigo-950 mt-1 flex items-center justify-center md:justify-start gap-1.5 flex-wrap">
                  <span>Contemplate today's Name:</span>
                  <span className="text-rose-500 font-arabic font-bold text-lg">{dailyName.ar}</span>
                  <span className="text-indigo-600 font-extrabold">{dailyName.tr}</span>
                  <span className="text-slate-500 text-xs font-medium">({dailyName.en})</span>
                </h4>
                <p className="text-xs text-slate-500 font-sans mt-0.5 max-w-xl line-clamp-1">
                  {dailyName.story}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0 w-full md:w-auto justify-end z-10">
              <button
                onClick={() => {
                  setCurrentIndex(dailyIndex);
                  speakText(dailyIndex);
                  showToast(`✨ Switched to today's Name: ${dailyName.tr}`);
                  if (navigator.vibrate) {
                    navigator.vibrate([60, 40, 100]);
                  }
                }}
                className="w-full md:w-auto px-4.5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl text-xs font-bold shadow-md shadow-amber-500/10 hover:shadow-lg hover:shadow-amber-500/20 active:scale-95 transition-all text-center cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Begin Daily Study
              </button>
              <button
                onClick={() => {
                  setDailyBannerOpen(false);
                  showToast("Daily presentation minimized");
                }}
                className="p-2.5 hover:bg-slate-100/80 rounded-xl text-slate-400 hover:text-slate-600 active:scale-95 transition-all cursor-pointer border border-transparent hover:border-slate-200"
                title="Minimize daily banner"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* Content Columns */}
        <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-10">
          
          {/* Left Column: Calligraphy Card & Translation (7/12 width) */}
          <section className="lg:col-span-7 flex flex-col justify-between gap-6" id="learningDisplay">
            
            {/* Primary Study / Display Card */}
            <div className="bg-gradient-to-br from-white/90 to-amber-50/50 backdrop-blur-md rounded-[2.5rem] border-3 border-white/90 p-8 shadow-[0_24px_48px_-12px_rgba(49,46,129,0.12)] flex-1 flex flex-col justify-between text-center relative overflow-hidden group">
              
              {/* Star ornament */}
              <div className="absolute top-6 left-6 text-2xl text-amber-300 pointer-events-none select-none">✦</div>
              <div className="absolute top-6 right-6 text-2xl text-amber-300 pointer-events-none select-none">✦</div>

              {/* Top Banner Indicator */}
              <div className="mt-2 flex justify-between items-center px-2">
                <span className="px-4 py-1 bg-amber-100 group-hover:bg-amber-200 transition-colors text-amber-800 font-bold font-display text-xs rounded-full inline-flex items-center gap-1 uppercase tracking-wider">
                  <Sparkles className="w-3 h-3 text-amber-600" />
                  Name {currentIndex + 1}
                </span>

                <button
                  onClick={() => toggleFavorite(currentIndex)}
                  className={`p-2.5 rounded-full border transition-all ${
                    favorites.includes(currentIndex)
                      ? "bg-rose-50 border-rose-200 text-rose-500 scale-110"
                      : "bg-white/80 hover:bg-rose-50 border-slate-100 hover:border-rose-100 text-slate-400 hover:text-rose-400"
                  }`}
                  title={favorites.includes(currentIndex) ? "Favorited" : "Save to Favorites"}
                >
                  <Heart className="w-4 h-4 fill-current" />
                </button>
              </div>

              {/* Deep Calligraphy Window */}
              <div className="my-8 flex flex-col items-center justify-center min-h-[160px] relative">
                
                {/* Visual Arabic Background Halo */}
                <div className="absolute w-44 h-44 rounded-full bg-amber-100/30 blur-2xl group-hover:bg-amber-200/40 transition-all duration-700 pointer-events-none" />

                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentIndex}
                    initial={{ scale: 0.88, opacity: 0, scaleY: 0.95 }}
                    animate={{ scale: 1, opacity: 1, scaleY: 1 }}
                    exit={{ scale: 1.1, opacity: 0, scaleY: 1.05 }}
                    transition={{ type: "spring", stiffness: 220, damping: 22 }}
                    className="flex flex-col items-center z-10"
                  >
                    <h2
                      className="text-6xl md:text-8xl font-bold font-arabic text-indigo-950 tracking-wider mb-6 drop-shadow-[0_2px_4px_rgba(255,255,255,0.8)] leading-[1.3] text-right"
                      dir="rtl"
                      id="nameArabic"
                    >
                      {activeName.ar}
                    </h2>
                    
                    <h3 className="text-2xl md:text-3xl font-extrabold font-display text-rose-500 tracking-tight" id="nameTransliteration">
                      {activeName.tr}
                    </h3>

                    {/* Syllable Pronunciation Breakdown Panel */}
                    <div className="mt-4 flex flex-col items-center">
                      <span className="text-[10px] uppercase tracking-widest font-extrabold text-slate-400 mb-2 flex items-center gap-1 font-sans">
                        <Sparkles className="w-3 h-3 text-amber-500 animate-pulse" />
                        Interactive Phonics (Click to Listen)
                      </span>
                      <div className="flex flex-wrap items-center justify-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-xl">
                        {getSyllableBreakdown(activeName.tr).map((syl, i) => {
                          const isHoveredOrClicked = activeSyllableIndex === i;
                          return (
                            <div key={i} className="flex items-center">
                              {i > 0 && <span className="text-slate-300 mx-1 font-bold">•</span>}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveSyllableIndex(i);
                                  speakSyllable(syl.text);
                                }}
                                onMouseEnter={() => setActiveSyllableIndex(i)}
                                className={`px-2 py-0.5 text-xs font-bold tracking-wide rounded-md transition-all duration-150 cursor-pointer flex items-center gap-0.5 ${
                                  isHoveredOrClicked
                                    ? "bg-indigo-600 text-white scale-105 shadow-sm"
                                    : "bg-white hover:bg-slate-100 text-indigo-900 border border-slate-200/60"
                                }`}
                                title={`Pronunciation: "${syl.text}" (${syl.phonetic})`}
                              >
                                {syl.text}
                                <Volume2 className={`w-2.5 h-2.5 ${isHoveredOrClicked ? "text-white" : "text-indigo-400 opacity-60"}`} />
                              </button>
                            </div>
                          );
                        })}
                      </div>

                      {/* Phonics Guide Tooltip / Explainer for current syllable */}
                      <div className="mt-2 h-14 max-w-[320px] px-2 flex flex-col items-center justify-center text-center">
                        {activeSyllableIndex !== null && getSyllableBreakdown(activeName.tr)[activeSyllableIndex] ? (
                          <div className="text-xs">
                            <span className="font-extrabold text-indigo-950 font-sans">
                              "{getSyllableBreakdown(activeName.tr)[activeSyllableIndex].text}"
                            </span>{" "}
                            <span className="text-rose-500 font-bold italic font-sans">
                              ({getSyllableBreakdown(activeName.tr)[activeSyllableIndex].phonetic})
                            </span>
                            <p className="text-slate-500 mt-0.5 text-[10px] leading-tight font-sans">
                              {getSyllableBreakdown(activeName.tr)[activeSyllableIndex].description}
                            </p>
                          </div>
                        ) : (
                          <p className="text-[10px] text-slate-400 italic font-sans leading-tight">
                            Select a syllable to view phonetic guidance & oral projection guides
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Lower Definition Box with Quiz reveal feature */}
              <div className="mt-4 bg-white/70 rounded-[1.8rem] p-6 border border-indigo-50 shadow-inner min-h-[110px] flex flex-col items-center justify-center">
                {quizMode && !revealTranslation ? (
                  <button
                    onClick={() => setRevealTranslation(true)}
                    className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full font-bold text-sm tracking-wide shadow-sm active:scale-95 transition-all"
                  >
                    Reveal Translation
                  </button>
                ) : (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentIndex}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.2 }}
                    >
                      <h4 className="text-indigo-900 font-bold font-sans text-lg tracking-wide mb-1">
                        {activeName.en}
                      </h4>
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mt-1">
                        Glorious Attributes • ﷻ
                      </p>
                    </motion.div>
                  </AnimatePresence>
                )}
              </div>

              {/* Ornament line */}
              <div className="mt-6 text-sm tracking-[0.4em] text-slate-300 font-display">ﷻ • ✦ • ﷻ</div>
            </div>

            {/* Reflection / Spiritual Story Card */}
            <div className="bg-[#fff9ea] rounded-[2rem] border border-amber-100 p-6 shadow-sm flex items-start gap-4">
              <div className="p-3 bg-amber-100 text-amber-700 rounded-2xl flex-shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h5 className="font-bold text-amber-900 text-sm font-display mb-1">Story &amp; Daily Reflection</h5>
                <p className="text-slate-700 text-sm leading-relaxed" id="storyDescription">
                  {activeName.story}
                </p>
              </div>
            </div>
            
          </section>

          {/* Right Column: Audio panel, Tasbih and settings */}
          <section className="lg:col-span-5 flex flex-col justify-between gap-6">
            
            {/* Navigational & Speech Controls Container */}
            <div className="bg-white/80 backdrop-blur-md rounded-[2.5rem] p-6 border border-white/90 shadow-md flex flex-col justify-between gap-5">
              
              <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                <span className="text-sm font-bold text-slate-600 flex items-center gap-1.5 uppercase font-display">
                  <Compass className="w-4 h-4 text-rose-500" />
                  Navigation
                </span>
                
                {/* Voice quality indicator badge */}
                <div
                  className={`px-3 py-1 text-xs font-bold rounded-full border flex items-center gap-1 ${
                    statusMode === "server"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                      : statusMode === "browser"
                      ? "bg-amber-50 border-amber-100 text-amber-700"
                      : statusMode === "error"
                      ? "bg-rose-50 border-rose-200 text-rose-600"
                      : "bg-blue-50 border-blue-200 text-blue-600"
                  }`}
                  title={statusText}
                >
                  {statusMode === "server" ? (
                    <Server className="w-3.5 h-3.5" />
                  ) : (
                    <Chrome className="w-3.5 h-3.5" />
                  )}
                  <span className="max-w-[120px] truncate">{statusMode === "server" ? "ElevenLabs Voice" : "Local Voice"}</span>
                </div>
              </div>

              {/* Primary Playback buttons */}
              <div className="flex flex-col gap-4 my-2">
                <div className="flex items-center justify-center gap-4">
                  <button
                    onClick={handlePrev}
                    className="p-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full border border-slate-200 shadow-sm active:scale-90 transition-all font-display"
                    title="Previous Name (Left Arrow)"
                  >
                    <SkipBack className="w-5 h-5" />
                  </button>

                  <button
                    onClick={togglePlayState}
                    className="p-6 bg-gradient-to-tr from-rose-500 to-indigo-600 hover:brightness-105 text-white rounded-full shadow-lg shadow-indigo-200 animate-pulse hover:animate-none scale-105 active:scale-95 transition-all border-4 border-white/90"
                    title="Play or Pause Recitation (Spacebar)"
                  >
                    {isSpeaking ? <Square className="w-7 h-7" /> : <Play className="w-7 h-7 fill-current" />}
                  </button>

                  <button
                    onClick={handleNext}
                    className="p-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full border border-slate-200 shadow-sm active:scale-90 transition-all font-display"
                    title="Next Name (Right Arrow)"
                  >
                    <SkipForward className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex items-center justify-center gap-2 text-xs font-bold text-slate-500">
                  <span className="px-3 py-1 bg-slate-100 rounded-full">Name {currentIndex + 1} of 99</span>
                </div>
              </div>

              {/* Utility toggle items inside panel */}
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
                
                {/* Autoplay toggle */}
                <button
                  onClick={() => {
                    const next = !autoplay;
                    setAutoplay(next);
                    showToast(next ? "Autoplay Enabled" : "Autoplay Disabled");
                  }}
                  className={`px-4 py-3 border rounded-2xl flex items-center justify-center gap-1.5 transition-all text-xs font-bold ${
                    autoplay
                      ? "bg-rose-50 border-rose-200 text-rose-700"
                      : "bg-slate-50 border-slate-100 hover:bg-slate-100 text-slate-600"
                  }`}
                >
                  {autoplay ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                  <span>Autoplay {autoplay ? "On" : "Off"}</span>
                </button>

                {/* Mute voice toggle */}
                <button
                  onClick={() => {
                    const next = !isMuted;
                    setIsMuted(next);
                    if (next) stopSpeaking();
                    showToast(next ? "Audio muted" : "Audio unmuted");
                  }}
                  className={`px-4 py-3 border rounded-2xl flex items-center justify-center gap-1.5 transition-all text-xs font-bold ${
                    isMuted
                      ? "bg-red-50 border-red-200 text-red-700"
                      : "bg-slate-50 border-slate-100 hover:bg-slate-100 text-slate-600"
                  }`}
                >
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  <span>Muted {isMuted ? "Yes" : "No"}</span>
                </button>

                {/* Memorization toggle */}
                <button
                  onClick={() => {
                    const next = !quizMode;
                    setQuizMode(next);
                    if (next) setRevealTranslation(false);
                    showToast(next ? "Quiz/Memorization Mode Active" : "Practice Mode Active");
                  }}
                  className={`px-4 py-3 border rounded-2xl flex items-center justify-center gap-1.5 transition-all text-xs font-bold ${
                    quizMode
                      ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                      : "bg-slate-50 border-slate-100 hover:bg-slate-100 text-slate-600"
                  }`}
                >
                  <Compass className="w-4 h-4" />
                  <span>{quizMode ? "Study Mode" : "Shield Meanings"}</span>
                </button>

                {/* Audio Status Reset */}
                <button
                  onClick={() => {
                    stopSpeaking();
                    speakText(currentIndex);
                  }}
                  className="px-4 py-3 border border-slate-100 hover:bg-slate-100 rounded-2xl flex items-center justify-center gap-1.5 transition-all text-xs font-bold text-slate-600"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Replay Sound</span>
                </button>

              </div>
            </div>

            {/* Interactive Tasbih Counter */}
            <div className="bg-gradient-to-tr from-indigo-900 to-[#1e1b4b] text-white rounded-[2.5rem] p-6 shadow-lg relative overflow-hidden flex flex-col justify-between gap-5 group">
              
              {/* background design */}
              <div className="absolute right-[-40px] bottom-[-40px] w-48 h-48 bg-indigo-800/10 rounded-full blur-xl group-hover:scale-110 transition-transform duration-700" />
              
              <div className="flex justify-between items-center">
                <div>
                  <h6 className="font-bold font-display text-sm text-indigo-200 tracking-wide">Recitation Dhikr Counter</h6>
                  <p className="text-slate-400 text-xs">Read/Recite &amp; verify memorization</p>
                </div>
                <button
                  onClick={resetTasbih}
                  className="p-2 hover:bg-white/10 rounded-xl text-slate-300 hover:text-white transition-colors"
                  title="Reset counter"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>

              {/* Big Display Click Button */}
              <div className="flex items-center justify-center gap-6">
                
                {/* Visual Tasbih Button */}
                <button
                  onClick={incrementTasbih}
                  className="w-28 h-28 bg-gradient-to-tr from-[#f472b6] to-[#a5b4fc] rounded-full active:scale-95 transition-transform flex flex-col items-center justify-center border-4 border-white/30 hover:border-white/50 cursor-pointer shadow-lg shadow-black/30 group-hover:shadow-[#f472b6]/20"
                >
                  <span className="text-3xl font-bold font-display text-white">{tasbihCount}</span>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-[#fff0f5]/85">TAP TO DHIKR</span>
                </button>

                <div className="flex flex-col gap-1.5">
                  <div className="text-xs font-semibold text-indigo-200 uppercase tracking-widest leading-none">Target Goal</div>
                  <div className="flex items-center gap-1.5">
                    {[7, 33, 99].map(num => (
                      <button
                        key={num}
                        onClick={() => {
                          setTasbihTarget(num);
                          showToast(`Counter limit adjusted to ${num}`);
                        }}
                        className={`text-xs px-2.5 py-1 font-bold rounded-lg ${
                          tasbihTarget === num
                            ? "bg-[#f472b6] text-white"
                            : "bg-white/10 hover:bg-white/15 text-slate-300"
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1 italic">
                    {tasbihCount >= tasbihTarget
                      ? "Completed successfully!"
                      : `${tasbihTarget - tasbihCount} recitations remaining`}
                  </div>
                </div>

              </div>

            </div>

          </section>

        </main>

        {/* Persistent Keyboard Shortcuts Footer */}
        <footer className="mt-8 pt-6 border-t border-indigo-100 flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-medium text-slate-500">
          <div className="flex flex-wrap justify-center items-center gap-3">
            <span className="font-bold text-indigo-950 uppercase tracking-widest text-[10px] flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
              Keyboard Shortcuts:
            </span>
            <span className="flex items-center gap-1 bg-white/70 px-2 py-1 rounded-md border border-slate-200 shadow-xs">
              <kbd className="font-mono bg-slate-100 px-1 py-0.5 rounded border border-slate-300 text-[10px]">←</kbd>
              <kbd className="font-mono bg-slate-100 px-1 py-0.5 rounded border border-slate-300 text-[10px]">→</kbd>
              <span className="text-slate-600">Prev / Next Name</span>
            </span>
            <span className="flex items-center gap-1 bg-white/70 px-2 py-1 rounded-md border border-slate-200 shadow-xs">
              <kbd className="font-mono bg-slate-100 px-1.5 py-0.5 rounded border border-slate-300 text-[10px]">Space</kbd>
              <span className="text-slate-600">Play / Pause</span>
            </span>
            <span className="flex items-center gap-1 bg-white/70 px-2 py-1 rounded-md border border-slate-200 shadow-xs">
              <kbd className="font-mono bg-slate-100 px-1.5 py-0.5 rounded border border-slate-300 text-[10px]">P</kbd>
              <span className="text-slate-600">Toggle Autoplay</span>
            </span>
            <span className="flex items-center gap-1 bg-white/70 px-2 py-1 rounded-md border border-slate-200 shadow-xs">
              <kbd className="font-mono bg-slate-100 px-1.5 py-0.5 rounded border border-slate-300 text-[10px]">M</kbd>
              <span className="text-slate-600">Mute Audio</span>
            </span>
          </div>
          <p className="text-[11px] text-slate-400 font-semibold tracking-wide flex items-center gap-1.5 font-display">
            <span>Learn & Learn Asma-ul-Husna ﷻ</span>
          </p>
        </footer>

      </div>

      {/* --- Visual Toast Overlay --- */}
      <AnimatePresence>
        {toast.visible && (
          <motion.div
            initial={{ opacity: 0, y: 30, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 20, x: "-50%" }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-800 text-white font-medium px-5 py-2.5 rounded-full shadow-xl z-[999] text-xs flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- Welcome Popover Card --- */}
      <AnimatePresence>
        {welcomeOpen && (
          <motion.div
            className="fixed inset-0 bg-slate-900/65 backdrop-blur-md z-[1000] flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-white rounded-[2.5rem] border-3 border-white/90 p-8 text-center max-w-sm w-full shadow-2xl relative overflow-hidden"
              initial={{ scale: 0.9, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 30 }}
              transition={{ type: "spring", damping: 25, stiffness: 180 }}
            >
              <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-rose-400 via-amber-300 to-indigo-500" />
              
              <div className="text-3xl text-rose-500 font-arabic font-bold tracking-wide mt-3 mb-2">ِبِسْمِ ٱللَّهِ الرَّحْمَٰنِ ٱلرَّحِيم</div>
              
              <h2 className="text-2xl font-bold font-display text-indigo-950 mb-2">99 Names of Allah</h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">
                Explore, learn and memorize the sublime names of Allah with a beautiful, natural audio voice synthesis and reflection cards.
              </p>

              <button
                onClick={startLearning}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold font-display text-base tracking-wide rounded-3xl active:scale-95 transition-all shadow-md shadow-indigo-100"
              >
                Begin Memorization 🌙
              </button>

              <p className="text-[10px] text-slate-400 mt-4 tracking-wide font-medium flex items-center justify-center gap-1 uppercase">
                <Server className="w-3.5 h-3.5" />
                No local setup required • Secure server pipeline
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- Settings Modal --- */}
      <AnimatePresence>
        {settingsOpen && (
          <motion.div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-[1000] flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setSettingsOpen(false);
            }}
          >
            <motion.div
              className="bg-white rounded-[2rem] p-6 max-w-md w-full shadow-2xl border border-slate-100"
              initial={{ scale: 0.93, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.93, opacity: 0 }}
            >
              <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
                <div className="flex items-center gap-1.5 text-indigo-950 font-bold font-display text-lg">
                  <Settings className="w-5 h-5 text-indigo-600" />
                  <span>Audio &amp; Voice Settings</span>
                </div>
                <button
                  onClick={() => setSettingsOpen(false)}
                  className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Input: TTS Endpoint */}
              <div className="mb-4">
                <div className="text-xs font-bold text-slate-700 mb-1 flex items-center gap-1 uppercase">
                  <Server className="w-3.5 h-3.5 text-rose-500" />
                  Voice API Server Proxy Endpoint
                </div>
                <input
                  type="text"
                  value={backendUrl}
                  onChange={(e) => setBackendUrl(e.target.value)}
                  placeholder="e.g. /api/tts or https://domain.com/api/tts"
                  className="w-full text-sm font-medium px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-500 focus:bg-white outline-none transition-all"
                />
                <span className="text-[10px] text-slate-400 block mt-1 leading-normal">
                  Leave default to auto-resolve. Set this if your node endpoint is hosted under a separate domain.
                </span>
              </div>

              {/* Input: Interval */}
              <div className="mb-5">
                <div className="text-xs font-bold text-slate-700 mb-1 flex items-center gap-1 uppercase">
                  <Clock className="w-3.5 h-3.5 text-indigo-500" />
                  Autoplay Progression Delay (seconds)
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="3"
                    max="15"
                    step="1"
                    value={autoIntervalSec}
                    onChange={(e) => setAutoIntervalSec(parseInt(e.target.value, 10))}
                    className="flex-1 accent-indigo-600 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                  />
                  <span className="text-sm font-bold bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-xl border border-indigo-100">
                    {autoIntervalSec}s
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
                <button
                  onClick={testServerConnection}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs transition-colors"
                >
                  🔌 Test Server
                </button>
                <button
                  onClick={resetSettingsToDefault}
                  className="px-4 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-xl font-bold text-xs transition-colors"
                >
                  ↺ Reset Defaults
                </button>
              </div>

              <button
                onClick={saveSettings}
                className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl transition-colors mt-4 text-sm font-display tracking-wide shadow-md"
              >
                Apply Changes
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- Names Picker Drawer Modal --- */}
      <AnimatePresence>
        {pickerOpen && (
          <motion.div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-[1000] flex items-center justify-end"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setPickerOpen(false);
            }}
          >
            <motion.div
              className="bg-white w-full max-w-lg h-full p-6 shadow-2xl flex flex-col justify-between"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.28, ease: "easeOut" }}
            >
              <div>
                <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
                  <div>
                    <h3 className="text-indigo-950 font-bold font-display text-lg">Browse Asma-ul-Husna</h3>
                    <p className="text-xs text-slate-400">All 99 sublime names in list view</p>
                  </div>
                  <button
                    onClick={() => setPickerOpen(false)}
                    className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Filter / Search input */}
                <div className="relative mb-5">
                  <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search name, meaning or translation..."
                    className="w-full text-sm font-medium pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-500 focus:bg-white outline-none transition-all"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Grid Content List */}
              <div className="flex-1 overflow-y-auto pr-1">
                {filteredNames.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3 pb-6">
                    {filteredNames.map((name) => {
                      const isActive = currentIndex === name.originalIdx;
                      const hasFav = favorites.includes(name.originalIdx);
                      
                      return (
                        <div
                          key={name.originalIdx}
                          onClick={() => {
                            setCurrentIndex(name.originalIdx);
                            setPickerOpen(false);
                            speakText(name.originalIdx);
                            resetTasbih();
                          }}
                          className={`p-4 rounded-[1.2rem] border transition-all text-left flex flex-col justify-between cursor-pointer group active:scale-95 ${
                            isActive
                              ? "bg-gradient-to-br from-indigo-50 to-rose-50/50 border-indigo-200 shadow-md ring-2 ring-indigo-100"
                              : "bg-slate-50/80 hover:bg-white border-slate-100 hover:border-indigo-100 hover:shadow-sm"
                          }`}
                        >
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-[10px] font-bold text-slate-400 group-hover:text-amber-500 transition-colors">
                              #{String(name.originalIdx + 1).padStart(2, "0")}
                            </span>
                            {hasFav && <Heart className="w-3 h-3 fill-rose-500 text-rose-500" />}
                          </div>

                          <div className="flex flex-col gap-1.5 mt-1">
                            <span className="text-xl font-bold font-arabic text-slate-800 group-hover:text-indigo-900 transition-colors text-right leading-none" dir="rtl">
                              {name.ar}
                            </span>
                            <span className="text-xs font-bold text-indigo-950 font-display truncated">
                              {name.tr}
                            </span>
                            <span className="text-[10px] text-slate-400 font-medium truncate">
                              {name.en}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-20 text-center">
                    <AlertCircle className="w-8 h-8 text-slate-300 mb-2 animate-bounce" />
                    <p className="text-sm font-semibold text-slate-400 leading-normal">
                      No names matching search terms.
                    </p>
                  </div>
                )}
              </div>

              {/* Selection Summary */}
              <div className="border-t border-slate-100 pt-4 mt-2">
                <div className="flex justify-between items-center text-xs font-bold text-slate-500">
                  <span>Favorites Saved: {favorites.length} names</span>
                  <button
                    onClick={() => {
                      if (favorites.length === 0) {
                        showToast("No favorited names currently!");
                        return;
                      }
                      // Find first favorite index
                      const firstFavIdx = favorites[0];
                      setCurrentIndex(firstFavIdx);
                      setPickerOpen(false);
                      speakText(firstFavIdx);
                      resetTasbih();
                    }}
                    className="text-rose-500 hover:text-rose-600 flex items-center gap-1"
                  >
                    View Favorites ❤️
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
