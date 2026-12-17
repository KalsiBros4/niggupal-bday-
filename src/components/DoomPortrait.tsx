import type { DifficultyLevel } from '../types/chess'

interface DoomPortraitProps {
  difficulty: DifficultyLevel
  variant?: 'hero' | 'avatar'
}

/**
 * Renders a distinct comic-book SVG portrait of Doctor Doom
 * tailored to each difficulty tier's persona.
 */
export function DoomPortrait({ difficulty, variant = 'hero' }: DoomPortraitProps) {
  const isAvatar = variant === 'avatar'

  const renderArtwork = () => {
    switch (difficulty) {
      case 1200:
        // DOOMBOT SENTRY: Mechanical automaton with visor & antennae
        return (
          <svg viewBox="0 0 140 140" className="doom-svg-portrait" aria-hidden="true">
            <defs>
              <radialGradient id="sentryGlow" cx="50%" cy="55%" r="55%">
                <stop offset="0%" stopColor="#48d9a4" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#10150f" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="140" height="140" fill="url(#sentryGlow)" />
            {/* Antennae */}
            <line x1="34" y1="42" x2="26" y2="18" stroke="#89988d" strokeWidth="3" />
            <circle cx="26" cy="16" r="4" fill="#48d9a4" />
            <line x1="106" y1="42" x2="114" y2="18" stroke="#89988d" strokeWidth="3" />
            <circle cx="114" cy="16" r="4" fill="#48d9a4" />
            {/* Robotic chassis / hood */}
            <path d="M26,136 L34,54 L52,30 L88,30 L106,54 L114,136 Z" fill="#2c3532" stroke="#48d9a4" strokeWidth="2.5" />
            {/* Steel faceplate */}
            <polygon points="44,44 96,44 102,98 70,118 38,98" fill="#6f7c78" stroke="#141816" strokeWidth="2.5" />
            {/* Rivets */}
            <circle cx="50" cy="52" r="2" fill="#202624" />
            <circle cx="90" cy="52" r="2" fill="#202624" />
            <circle cx="46" cy="92" r="2" fill="#202624" />
            <circle cx="94" cy="92" r="2" fill="#202624" />
            {/* Glowing cyclops visor */}
            <rect x="46" y="64" width="48" height="10" rx="2" fill="#101815" stroke="#222" strokeWidth="1.5" />
            <rect x="50" y="67" width="40" height="4" fill="#48f5b8" />
            {/* Vent grille */}
            <line x1="54" y1="88" x2="86" y2="88" stroke="#1f2523" strokeWidth="3" />
            <line x1="56" y1="95" x2="84" y2="95" stroke="#1f2523" strokeWidth="3" />
            <line x1="58" y1="102" x2="82" y2="102" stroke="#1f2523" strokeWidth="3" />
          </svg>
        )

      case 1500:
        // IRON CAPTAIN: Heavy armored commander with tactical scanner & crimson trim
        return (
          <svg viewBox="0 0 140 140" className="doom-svg-portrait" aria-hidden="true">
            <defs>
              <radialGradient id="captainGlow" cx="50%" cy="55%" r="55%">
                <stop offset="0%" stopColor="#d8b75d" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#10150f" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="140" height="140" fill="url(#captainGlow)" />
            {/* Armored pauldrons */}
            <path d="M12,138 L24,96 L50,88 L90,88 L116,96 L128,138 Z" fill="#2b3029" stroke="#d8b75d" strokeWidth="2.5" />
            {/* War helm */}
            <path d="M36,96 L40,36 L70,22 L100,36 L104,96 Z" fill="#3a4536" stroke="#d8b75d" strokeWidth="2.5" />
            {/* Faceplate with battle scar */}
            <polygon points="46,44 94,44 98,94 70,114 42,94" fill="#8b8e80" stroke="#181b16" strokeWidth="2.5" />
            <line x1="52" y1="50" x2="64" y2="78" stroke="#2d302a" strokeWidth="2" />
            {/* Left eye + Right tactical red scanner */}
            <polygon points="50,62 64,65 62,69 50,67" fill="#f3e6ad" />
            <circle cx="82" cy="65" r="7" fill="#181818" stroke="#e34a3b" strokeWidth="2" />
            <circle cx="82" cy="65" r="3" fill="#ff5442" />
            {/* Heavy jaw plate */}
            <rect x="53" y="84" width="34" height="14" fill="#5e6357" stroke="#1d201a" strokeWidth="2" />
            <line x1="60" y1="84" x2="60" y2="98" stroke="#1d201a" strokeWidth="2" />
            <line x1="70" y1="84" x2="70" y2="98" stroke="#1d201a" strokeWidth="2" />
            <line x1="80" y1="84" x2="80" y2="98" stroke="#1d201a" strokeWidth="2" />
          </svg>
        )

      case 1800:
        // LATVERIAN GENERAL: Classic Sovereign Doom in green hood & iron mask
        return (
          <svg viewBox="0 0 140 140" className="doom-svg-portrait" aria-hidden="true">
            <defs>
              <radialGradient id="generalGlow" cx="50%" cy="55%" r="55%">
                <stop offset="0%" stopColor="#9bc44a" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#10150f" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="140" height="140" fill="url(#generalGlow)" />
            {/* Classic green cloak & hood */}
            <path d="M18,138 L32,48 L70,18 L108,48 L122,138 Z" fill="#23371c" stroke="#9bc44a" strokeWidth="2.5" />
            {/* Gold cloak clasps */}
            <circle cx="38" cy="112" r="6" fill="#d8b75d" stroke="#1a1f15" strokeWidth="2" />
            <circle cx="102" cy="112" r="6" fill="#d8b75d" stroke="#1a1f15" strokeWidth="2" />
            {/* Iron mask */}
            <polygon points="46,44 94,44 100,92 70,115 40,92" fill="#a8ad99" stroke="#191d16" strokeWidth="2.5" />
            {/* Brow ridge */}
            <path d="M46,56 L70,62 L94,56" fill="none" stroke="#363b30" strokeWidth="3" />
            {/* Glowing eyes */}
            <polygon points="50,64 65,67 63,71 50,69" fill="#f3e6ad" />
            <polygon points="90,64 75,67 77,71 90,69" fill="#f3e6ad" />
            {/* Classic mouth grille */}
            <rect x="54" y="84" width="32" height="14" fill="#686d5f" stroke="#22271e" strokeWidth="2" />
            <line x1="62" y1="84" x2="62" y2="98" stroke="#22271e" strokeWidth="2" />
            <line x1="70" y1="84" x2="70" y2="98" stroke="#22271e" strokeWidth="2" />
            <line x1="78" y1="84" x2="78" y2="98" stroke="#22271e" strokeWidth="2" />
          </svg>
        )

      case 2000:
        // SUPREME DOOM: God Emperor Doom with cosmic white-gold cloak, crown runes & lightning
        return (
          <svg viewBox="0 0 140 140" className="doom-svg-portrait" aria-hidden="true">
            <defs>
              <radialGradient id="supremeGlow" cx="50%" cy="50%" r="58%">
                <stop offset="0%" stopColor="#ffe885" stopOpacity="0.55" />
                <stop offset="55%" stopColor="#9bc44a" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#10150f" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="140" height="140" fill="url(#supremeGlow)" />
            {/* Eldritch lightning */}
            <polyline points="16,44 30,56 20,72" fill="none" stroke="#9bc44a" strokeWidth="2.5" />
            <polyline points="124,44 110,56 120,72" fill="none" stroke="#ffe885" strokeWidth="2.5" />
            {/* White-gold God Emperor hood */}
            <path d="M16,138 L30,44 L70,12 L110,44 L124,138 Z" fill="#e6e1cc" stroke="#d8b75d" strokeWidth="3" />
            {/* Crown crest */}
            <polygon points="56,30 70,14 84,30 78,36 62,36" fill="#ffe066" stroke="#222" strokeWidth="1.5" />
            {/* Radiant platinum mask */}
            <polygon points="46,44 94,44 100,92 70,115 40,92" fill="#d5d8c8" stroke="#2c3325" strokeWidth="2.5" />
            {/* White-hot cosmic eyes */}
            <polygon points="50,62 65,66 63,71 49,68" fill="#ffffff" />
            <polygon points="90,62 75,66 77,71 91,68" fill="#ffffff" />
            {/* Mouth plate */}
            <rect x="54" y="84" width="32" height="14" fill="#9ea392" stroke="#22271e" strokeWidth="2" />
            <line x1="62" y1="84" x2="62" y2="98" stroke="#22271e" strokeWidth="2" />
            <line x1="70" y1="84" x2="70" y2="98" stroke="#22271e" strokeWidth="2" />
            <line x1="78" y1="84" x2="78" y2="98" stroke="#22271e" strokeWidth="2" />
          </svg>
        )
    }
  }

  if (isAvatar) {
    return <div className={`avatar doom-avatar tier-${difficulty}`}>{renderArtwork()}</div>
  }

  const stampText =
    difficulty === 1200
      ? 'UNIT\nONLINE'
      : difficulty === 1500
        ? 'HOLD\nTHE LINE'
        : difficulty === 1800
          ? 'DOOM\nIS\nINEVITABLE'
          : 'ALL\nHAIL\nSUPREME'

  return (
    <div
      className={`doom-portrait tier-${difficulty}`}
      aria-label={`Doctor Doom portrait for tier ${difficulty}`}
    >
      <div className="portrait-rays" />
      {renderArtwork()}
      <div className="portrait-caption">
        {difficulty === 1200
          ? 'DOOMBOT SENTRY'
          : difficulty === 1500
            ? 'IRON CAPTAIN'
            : difficulty === 1800
              ? 'THE SOVEREIGN OF LATVERIA'
              : 'GOD EMPEROR DOOM'}
      </div>
      <div className="portrait-stamp">{stampText}</div>
    </div>
  )
}
