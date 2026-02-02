import { useState, useEffect, useRef } from 'react'

type Screen = 'start' | 'active' | 'complete'

interface SessionStats {
  duration: number
  jumps: number
  maxAirTime: number
  distance: number
  calories: number
  maxSpeed: number
}

interface GPSPoint {
  x: number
  y: number
}

function App() {
  const [screen, setScreen] = useState<Screen>('start')
  const [sessionStats, setSessionStats] = useState<SessionStats>({
    duration: 0,
    jumps: 0,
    maxAirTime: 0,
    distance: 0,
    calories: 0,
    maxSpeed: 0
  })
  const [gpsTrack, setGpsTrack] = useState<GPSPoint[]>([])
  const [showConfetti, setShowConfetti] = useState(false)
  const [dotPosition, setDotPosition] = useState(0)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const startTimeRef = useRef<number>(0)
  const ovalPathRef = useRef<SVGPathElement | null>(null)
  const pathLengthRef = useRef<number>(0)
  const lastJumpPositionRef = useRef<number>(-1)
  const lapCountRef = useRef<number>(0)

  // Jump marker positions (8 jumps around the track)
  const jumpPositions = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875]

  // GPS dot movement synced with stats
  useEffect(() => {
    if (screen === 'active') {
      console.log('Session started')
      startTimeRef.current = Date.now()

      intervalRef.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000)

        // Move dot around track (one lap = 12 seconds, 0.5 miles per lap)
        const newDotPosition = (elapsed % 12) / 12
        setDotPosition(newDotPosition)

        // Calculate distance based on laps completed
        const currentLap = Math.floor(elapsed / 12)
        const lapProgress = newDotPosition
        const totalDistance = (currentLap + lapProgress) * 0.5 // 0.5 miles per lap

        // Check if dot is near a jump marker
        let jumpTriggered = false
        let newMaxAirTime = sessionStats.maxAirTime
        let jumpCount = sessionStats.jumps

        for (let i = 0; i < jumpPositions.length; i++) {
          const jumpPos = jumpPositions[i]
          const distance = Math.abs(newDotPosition - jumpPos)

          // If within 0.02 of a jump position and we haven't counted this jump yet
          if (distance < 0.02 && lastJumpPositionRef.current !== jumpPos) {
            jumpTriggered = true
            lastJumpPositionRef.current = jumpPos
            jumpCount += 1
            const airTime = 1.5 + Math.random() * 3.5 // 1.5 - 5.0 seconds
            newMaxAirTime = Math.max(newMaxAirTime, airTime)
            break
          }
        }

        // Reset last jump position when dot has moved far enough
        if (lastJumpPositionRef.current >= 0) {
          const distanceFromLastJump = Math.abs(newDotPosition - lastJumpPositionRef.current)
          if (distanceFromLastJump > 0.05) {
            lastJumpPositionRef.current = -1
          }
        }

        // Update speed as dot moves (20-45 mph range)
        const newSpeed = Math.max(sessionStats.maxSpeed, Math.floor(20 + Math.random() * 25))

        setSessionStats(prev => ({
          duration: elapsed,
          jumps: jumpCount,
          maxAirTime: newMaxAirTime,
          distance: totalDistance,
          calories: Math.floor(elapsed * 4.5),
          maxSpeed: newSpeed
        }))
      }, 100) // Update every 100ms for smooth movement
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [screen, sessionStats.maxAirTime, sessionStats.maxSpeed, sessionStats.jumps])

  // Trigger confetti on complete screen
  useEffect(() => {
    if (screen === 'complete') {
      setShowConfetti(true)
      setTimeout(() => setShowConfetti(false), 2000)
    }
  }, [screen])

  const handleStartSession = () => {
    console.log('Starting new session')
    setSessionStats({
      duration: 0,
      jumps: 0,
      maxAirTime: 0,
      distance: 0,
      calories: 0,
      maxSpeed: 0
    })
    setGpsTrack([])
    setDotPosition(0)
    lastJumpPositionRef.current = -1
    lapCountRef.current = 0
    setScreen('active')
  }

  const handleStopSession = () => {
    console.log('Session stopped', sessionStats)
    setScreen('complete')
  }

  const handleShare = () => {
    console.log('Sharing session', sessionStats)
    alert('Session shared! 🎉')
  }

  const handleReplay = () => {
    console.log('Viewing replay')
    alert('Replay feature coming soon! 🎬')
  }

  const formatTime = (seconds: number): string => {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = seconds % 60
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  // Global styles with animations
  const globalStyles = `
    @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700;800&display=swap');

    @keyframes pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.5; transform: scale(1.1); }
    }

    @keyframes buttonPulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.02); }
    }

    @keyframes wobble {
      0%, 100% { transform: rotate(-5deg); }
      50% { transform: rotate(5deg); }
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes slideIn {
      from { opacity: 0; transform: translateX(-20px); }
      to { opacity: 1; transform: translateX(0); }
    }

    @keyframes bounceIn {
      0% { transform: scale(0); }
      50% { transform: scale(1.1); }
      100% { transform: scale(1); }
    }

    @keyframes speedLines {
      from { transform: translateX(-100px); opacity: 0; }
      50% { opacity: 0.15; }
      to { transform: translateX(100px); opacity: 0; }
    }

    @keyframes scaleIn {
      from { opacity: 0; transform: scale(0.96); }
      to { opacity: 1; transform: scale(1); }
    }

    @keyframes dustFloat {
      from { transform: translateY(0) translateX(0); opacity: 0.1; }
      50% { opacity: 0.15; }
      to { transform: translateY(-100px) translateX(20px); opacity: 0; }
    }

    @keyframes lightStreak {
      from { transform: translateX(-200px); opacity: 0; }
      50% { opacity: 0.02; }
      to { transform: translateX(200px); opacity: 0; }
    }

    @keyframes glowPulse {
      0%, 100% { opacity: 0.15; transform: scale(1); }
      50% { opacity: 0.25; transform: scale(1.1); }
    }

    @keyframes confettiFall {
      from { transform: translateY(-50px) rotate(0deg); opacity: 1; }
      to { transform: translateY(150px) rotate(360deg); opacity: 0; }
    }

    @keyframes jumpPulse {
      0%, 100% { transform: scale(1); opacity: 0.8; }
      50% { transform: scale(1.3); opacity: 1; }
    }

    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      padding: 0;
      overflow-x: hidden;
    }
  `

  const containerBase = {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: "'Poppins', system-ui, -apple-system, sans-serif",
    background: 'radial-gradient(ellipse at center, #0a0e27 0%, #0d1220 100%)',
    color: 'white',
    padding: '2rem',
    position: 'relative' as const,
    overflow: 'hidden'
  }

  // Background layer components
  const tireTreadPattern = {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 80px, #0f1428 80px, #0f1428 82px)',
    opacity: 0.08,
    pointerEvents: 'none' as const,
    zIndex: 1
  }

  const bikeWatermark = (rotation: number = 15) => ({
    position: 'absolute' as const,
    top: '50%',
    left: '50%',
    width: '500px',
    height: '500px',
    transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
    opacity: 0.04,
    pointerEvents: 'none' as const,
    zIndex: 2
  })

  const orangeGlowTopRight = {
    position: 'absolute' as const,
    top: '-100px',
    right: '-100px',
    width: '400px',
    height: '400px',
    background: 'radial-gradient(circle, rgba(255, 107, 53, 0.03) 0%, transparent 70%)',
    filter: 'blur(100px)',
    pointerEvents: 'none' as const,
    zIndex: 3
  }

  const noiseTexture = {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 400 400\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' /%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\' opacity=\'0.05\'/%3E%3C/svg%3E")',
    pointerEvents: 'none' as const,
    mixBlendMode: 'overlay' as const,
    opacity: 0.05,
    zIndex: 8
  }

  const vignetteOverlay = {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'radial-gradient(ellipse at center, transparent 0%, rgba(0, 0, 0, 0.3) 100%)',
    pointerEvents: 'none' as const,
    zIndex: 9
  }

  if (screen === 'start') {
    return (
      <>
        <style>{globalStyles}</style>
        <div style={containerBase}>
          {/* Tire tread pattern */}
          <div style={tireTreadPattern} />

          {/* Bike watermark */}
          <svg style={bikeWatermark(15)} viewBox="0 0 500 500" fill="#0f1428">
            <ellipse cx="250" cy="250" rx="200" ry="120" />
            <circle cx="180" cy="260" r="60" />
            <circle cx="320" cy="260" r="60" />
            <rect x="220" y="180" width="60" height="100" />
          </svg>

          {/* Orange glow top right */}
          <div style={orangeGlowTopRight} />

          {/* Floating dust particles */}
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                width: '3px',
                height: '3px',
                borderRadius: '50%',
                background: '#ff6b35',
                left: `${10 + i * 8}%`,
                bottom: '0',
                animation: `dustFloat ${15 + i * 2}s ease-in-out infinite`,
                animationDelay: `${i * 1.5}s`,
                opacity: 0.1,
                pointerEvents: 'none',
                zIndex: 4
              }}
            />
          ))}

          {/* Topographic contour lines */}
          <svg style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            opacity: 0.03,
            pointerEvents: 'none',
            zIndex: 2
          }} viewBox="0 0 800 800">
            <path d="M 100 200 Q 200 180, 300 200 T 500 200 Q 600 220, 700 200"
                  stroke="#0f1428" strokeWidth="1" fill="none"/>
            <path d="M 80 300 Q 180 280, 280 300 T 480 300 Q 580 320, 680 300"
                  stroke="#0f1428" strokeWidth="1" fill="none"/>
            <path d="M 120 400 Q 220 380, 320 400 T 520 400 Q 620 420, 720 400"
                  stroke="#0f1428" strokeWidth="1" fill="none"/>
            <path d="M 90 500 Q 190 480, 290 500 T 490 500 Q 590 520, 690 500"
                  stroke="#0f1428" strokeWidth="1" fill="none"/>
          </svg>

          {/* Animated horizontal light streak */}
          <div style={{
            position: 'absolute',
            top: '50%',
            left: 0,
            width: '200px',
            height: '100px',
            background: 'linear-gradient(90deg, transparent, rgba(255, 107, 53, 0.02), transparent)',
            animation: 'lightStreak 10s ease-in-out infinite',
            filter: 'blur(30px)',
            pointerEvents: 'none',
            zIndex: 5
          }} />

          {/* Engine rev waveform */}
          <svg style={{
            position: 'absolute',
            bottom: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '200px',
            height: '30px',
            opacity: 0.06,
            pointerEvents: 'none',
            zIndex: 5
          }} viewBox="0 0 200 30">
            {[...Array(20)].map((_, i) => (
              <rect key={i} x={i * 10} y={15 - Math.random() * 10} width="6" height={Math.random() * 15} fill="#1a2440" />
            ))}
          </svg>

          {/* Noise texture */}
          <div style={noiseTexture} />

          {/* Vignette */}
          <div style={vignetteOverlay} />

          <div style={{
            textAlign: 'center',
            maxWidth: '400px',
            animation: 'fadeIn 0.4s ease-out',
            position: 'relative',
            zIndex: 10
          }}>
            {/* Logo section */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.75rem',
              marginBottom: '3rem'
            }}>
              <span style={{
                fontSize: '32px',
                display: 'inline-block',
                animation: 'wobble 2s ease-in-out infinite',
                filter: 'drop-shadow(0 4px 8px rgba(255, 107, 53, 0.3))'
              }}>🏍️</span>
              <h1 style={{
                fontSize: '2.5rem',
                fontWeight: '800',
                margin: 0,
                background: 'linear-gradient(135deg, #ff6b35 0%, #ffa94d 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                filter: 'drop-shadow(0 0 30px rgba(255, 107, 53, 0.4))',
                letterSpacing: '1px'
              }}>
                MotoLog
              </h1>
            </div>

            <p style={{
              fontSize: '0.9rem',
              color: '#8892b0',
              marginBottom: '0.5rem',
              textTransform: 'uppercase',
              letterSpacing: '2px',
              fontWeight: '600'
            }}>
              Ready to ride
            </p>

            {/* Thin horizontal line */}
            <div style={{
              width: '40%',
              height: '1px',
              background: '#1f2937',
              margin: '0 auto 2rem auto'
            }} />

            <button
              onClick={handleStartSession}
              style={{
                fontSize: '18px',
                fontWeight: '700',
                padding: '0',
                height: '54px',
                border: 'none',
                borderRadius: '12px',
                cursor: 'pointer',
                fontFamily: "'Poppins', system-ui, sans-serif",
                textTransform: 'uppercase',
                letterSpacing: '1px',
                background: 'linear-gradient(135deg, #ff6b35 0%, #ff8556 100%)',
                color: 'white',
                width: '100%',
                marginBottom: '1rem',
                boxShadow: '0 4px 12px rgba(255, 107, 53, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
                transition: 'all 0.2s ease',
                animation: 'buttonPulse 2s ease-in-out infinite',
                position: 'relative',
                overflow: 'hidden'
              }}
              onMouseDown={(e) => {
                e.currentTarget.style.transform = 'scale(0.96)'
              }}
              onMouseUp={(e) => {
                e.currentTarget.style.transform = 'scale(1)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(255, 107, 53, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
                e.currentTarget.style.transform = 'translateY(-2px)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(255, 107, 53, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              {/* Speed lines behind button text */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                overflow: 'hidden',
                pointerEvents: 'none'
              }}>
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    style={{
                      position: 'absolute',
                      top: `${20 + i * 15}%`,
                      left: 0,
                      width: '100px',
                      height: '1px',
                      background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent)',
                      animation: `speedLines ${2 + i * 0.3}s ease-in-out infinite`,
                      animationDelay: `${i * 0.4}s`
                    }}
                  />
                ))}
              </div>
              <span style={{ position: 'relative', zIndex: 1 }}>START SESSION</span>
            </button>

            {/* Tiny pill tag below button */}
            <div style={{
              textAlign: 'center',
              marginTop: '0.5rem'
            }}>
              <span style={{
                display: 'inline-block',
                padding: '4px 12px',
                border: '1px solid rgba(156, 163, 175, 0.2)',
                borderRadius: '12px',
                fontSize: '10px',
                color: '#9ca3af',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                fontWeight: '600'
              }}>
                MOTOCROSS SESSION TRACKER
              </span>
            </div>
          </div>
        </div>
      </>
    )
  }

  if (screen === 'active') {
    return (
      <>
        <style>{globalStyles}</style>
        <div style={containerBase}>
          {/* Tire tread pattern */}
          <div style={tireTreadPattern} />

          {/* Bike watermark */}
          <svg style={bikeWatermark(15)} viewBox="0 0 500 500" fill="#0f1428">
            <ellipse cx="250" cy="250" rx="200" ry="120" />
            <circle cx="180" cy="260" r="60" />
            <circle cx="320" cy="260" r="60" />
            <rect x="220" y="180" width="60" height="100" />
          </svg>

          {/* Orange glow top right */}
          <div style={orangeGlowTopRight} />

          {/* Grid pattern behind stat cards */}
          <svg style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            opacity: 0.03,
            pointerEvents: 'none',
            zIndex: 2
          }} viewBox="0 0 800 800">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#11162d" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="800" height="800" fill="url(#grid)" />
          </svg>

          {/* Floating dust particles */}
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                width: '3px',
                height: '3px',
                borderRadius: '50%',
                background: '#ff6b35',
                left: `${10 + i * 8}%`,
                bottom: '0',
                animation: `dustFloat ${15 + i * 2}s ease-in-out infinite`,
                animationDelay: `${i * 1.5}s`,
                opacity: 0.1,
                pointerEvents: 'none',
                zIndex: 4
              }}
            />
          ))}

          {/* Noise texture */}
          <div style={noiseTexture} />

          {/* Vignette */}
          <div style={vignetteOverlay} />

          <div style={{
            width: '100%',
            maxWidth: '500px',
            position: 'relative',
            zIndex: 10
          }}>
            {/* Recording indicator with pulsing glow */}
            <div style={{
              position: 'absolute',
              top: '-1rem',
              right: '0',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              {/* Pulsing orange glow */}
              <div style={{
                position: 'absolute',
                top: '50%',
                right: '0',
                width: '200px',
                height: '40px',
                background: 'radial-gradient(ellipse, rgba(255, 107, 53, 0.15), transparent)',
                transform: 'translateY(-50%)',
                animation: 'glowPulse 2s ease-in-out infinite',
                filter: 'blur(15px)',
                pointerEvents: 'none'
              }} />
              <div style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: '#ff3b30',
                animation: 'pulse 1s ease-in-out infinite',
                position: 'relative'
              }} />
              <span style={{
                fontSize: '14px',
                fontWeight: '700',
                color: '#ff6b35',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                position: 'relative'
              }}>
                SESSION IN PROGRESS
              </span>
            </div>

            {/* Stats Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '12px',
              marginBottom: '12px',
              marginTop: '3rem'
            }}>
              {/* Duration Card */}
              <div style={{
                background: '#151937',
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid #2a3048',
                minWidth: '150px',
                minHeight: '80px',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                boxShadow: 'inset 0 1px 3px rgba(0, 0, 0, 0.3)'
              }}>
                <div style={{
                  fontSize: '11px',
                  color: '#6b7280',
                  marginBottom: '8px',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  fontWeight: '700',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"/>
                    <polyline points="12 6 12 12 16 14"/>
                  </svg>
                  Duration
                </div>
                <div style={{
                  fontSize: '28px',
                  fontWeight: '700',
                  color: '#ffffff',
                  fontVariantNumeric: 'tabular-nums',
                  fontFamily: "'Courier New', monospace",
                  minWidth: '120px'
                }}>
                  {formatTime(sessionStats.duration)}
                </div>
              </div>

              {/* Jumps Card */}
              <div style={{
                background: '#151937',
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid #2a3048',
                minWidth: '150px',
                minHeight: '80px',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                boxShadow: 'inset 0 1px 3px rgba(0, 0, 0, 0.3)'
              }}>
                <div style={{
                  fontSize: '11px',
                  color: '#6b7280',
                  marginBottom: '8px',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  fontWeight: '700',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2">
                    <path d="M2 20 L8 14 L12 18 L22 8"/>
                  </svg>
                  Jumps
                </div>
                <div style={{
                  fontSize: '28px',
                  fontWeight: '700',
                  color: '#ffffff',
                  fontVariantNumeric: 'tabular-nums',
                  minWidth: '60px'
                }}>
                  {sessionStats.jumps}
                </div>
              </div>

              {/* Max Air Time Card */}
              <div style={{
                background: '#151937',
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid #2a3048',
                minWidth: '150px',
                minHeight: '80px',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                boxShadow: 'inset 0 1px 3px rgba(0, 0, 0, 0.3)'
              }}>
                <div style={{
                  fontSize: '11px',
                  color: '#6b7280',
                  marginBottom: '8px',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  fontWeight: '700',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2">
                    <path d="M12 2 L15 8 L22 9 L17 14 L18 21 L12 18 L6 21 L7 14 L2 9 L9 8 Z"/>
                  </svg>
                  Max Air Time
                </div>
                <div style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: '4px'
                }}>
                  <span style={{
                    fontSize: '28px',
                    fontWeight: '700',
                    color: '#ffffff',
                    fontVariantNumeric: 'tabular-nums',
                    minWidth: '60px'
                  }}>
                    {sessionStats.maxAirTime.toFixed(1)}
                  </span>
                  <span style={{
                    fontSize: '18px',
                    color: '#9ca3af'
                  }}>s</span>
                </div>
              </div>

              {/* Distance Card */}
              <div style={{
                background: '#151937',
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid #2a3048',
                minWidth: '150px',
                minHeight: '80px',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                boxShadow: 'inset 0 1px 3px rgba(0, 0, 0, 0.3)'
              }}>
                <div style={{
                  fontSize: '11px',
                  color: '#6b7280',
                  marginBottom: '8px',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  fontWeight: '700',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                    <circle cx="12" cy="10" r="3"/>
                  </svg>
                  Distance
                </div>
                <div style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: '4px'
                }}>
                  <span style={{
                    fontSize: '28px',
                    fontWeight: '700',
                    color: '#ffffff',
                    fontVariantNumeric: 'tabular-nums',
                    minWidth: '70px'
                  }}>
                    {sessionStats.distance.toFixed(1)}
                  </span>
                  <span style={{
                    fontSize: '18px',
                    color: '#9ca3af'
                  }}>mi</span>
                </div>
              </div>

              {/* Max Speed Card */}
              <div style={{
                background: '#151937',
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid #2a3048',
                minWidth: '150px',
                minHeight: '80px',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                gridColumn: '1 / -1',
                boxShadow: 'inset 0 1px 3px rgba(0, 0, 0, 0.3)'
              }}>
                <div style={{
                  fontSize: '11px',
                  color: '#6b7280',
                  marginBottom: '8px',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  fontWeight: '700',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"/>
                    <polyline points="12 7 12 12 15 15"/>
                  </svg>
                  Max Speed
                </div>
                <div style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: '4px'
                }}>
                  <span style={{
                    fontSize: '28px',
                    fontWeight: '700',
                    color: '#ffffff',
                    fontVariantNumeric: 'tabular-nums',
                    minWidth: '60px'
                  }}>
                    {sessionStats.maxSpeed}
                  </span>
                  <span style={{
                    fontSize: '18px',
                    color: '#9ca3af'
                  }}>mph</span>
                </div>
              </div>
            </div>

            {/* GPS Track Visualization */}
            <div style={{
              background: '#151937',
              padding: '12px',
              borderRadius: '8px',
              border: '1px solid #2a3048',
              marginBottom: '12px',
              height: '220px',
              position: 'relative',
              overflow: 'hidden',
              boxShadow: 'inset 0 1px 3px rgba(0, 0, 0, 0.3), 0 0 30px rgba(255, 107, 53, 0.05)'
            }}>
              {/* Corner brackets */}
              <div style={{
                position: 'absolute',
                top: '8px',
                left: '8px',
                width: '12px',
                height: '12px',
                borderTop: '2px solid rgba(255, 107, 53, 0.3)',
                borderLeft: '2px solid rgba(255, 107, 53, 0.3)',
                pointerEvents: 'none'
              }} />
              <div style={{
                position: 'absolute',
                top: '8px',
                right: '8px',
                width: '12px',
                height: '12px',
                borderTop: '2px solid rgba(255, 107, 53, 0.3)',
                borderRight: '2px solid rgba(255, 107, 53, 0.3)',
                pointerEvents: 'none'
              }} />
              <div style={{
                position: 'absolute',
                bottom: '8px',
                left: '8px',
                width: '12px',
                height: '12px',
                borderBottom: '2px solid rgba(255, 107, 53, 0.3)',
                borderLeft: '2px solid rgba(255, 107, 53, 0.3)',
                pointerEvents: 'none'
              }} />
              <div style={{
                position: 'absolute',
                bottom: '8px',
                right: '8px',
                width: '12px',
                height: '12px',
                borderBottom: '2px solid rgba(255, 107, 53, 0.3)',
                borderRight: '2px solid rgba(255, 107, 53, 0.3)',
                pointerEvents: 'none'
              }} />

              {/* Dirt texture background */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                opacity: 0.02,
                backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 15px, #0f1428 15px, #0f1428 16px), repeating-linear-gradient(90deg, transparent, transparent 15px, #0f1428 15px, #0f1428 16px)',
                pointerEvents: 'none'
              }} />

              <div style={{
                fontSize: '11px',
                color: '#6b7280',
                marginBottom: '8px',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                fontWeight: '700'
              }}>
                GPS Track
              </div>

              <svg
                width="100%"
                height="180"
                viewBox="0 0 300 180"
                style={{ display: 'block' }}
              >
                <defs>
                  <filter id="glow">
                    <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
                    <feMerge>
                      <feMergeNode in="coloredBlur"/>
                      <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                  </filter>
                </defs>

                {/* Glow effect behind track */}
                <ellipse
                  cx="150"
                  cy="90"
                  rx="100"
                  ry="60"
                  fill="none"
                  stroke="rgba(255, 107, 53, 0.3)"
                  strokeWidth="8"
                  style={{ filter: 'blur(8px)' }}
                />

                {/* Inner racing line */}
                <path
                  d="M 60 90 Q 60 50, 150 50 Q 240 50, 240 90 Q 240 130, 150 130 Q 60 130, 60 90 Z"
                  fill="none"
                  stroke="rgba(255, 107, 53, 0.15)"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />

                {/* Main track oval */}
                <path
                  ref={ovalPathRef}
                  d="M 50 90 Q 50 40, 150 40 Q 250 40, 250 90 Q 250 140, 150 140 Q 50 140, 50 90 Z"
                  fill="none"
                  stroke="#ff6b35"
                  strokeWidth="3"
                  strokeLinecap="round"
                  filter="url(#glow)"
                  onLoad={(e) => {
                    const path = e.currentTarget as SVGPathElement
                    if (path) {
                      pathLengthRef.current = path.getTotalLength()
                    }
                  }}
                />

                {/* Checkered flag at start/finish */}
                <g transform="translate(50, 90)">
                  <rect x="-6" y="-8" width="4" height="4" fill="#ffffff" opacity="0.8"/>
                  <rect x="-2" y="-8" width="4" height="4" fill="#2a3048" opacity="0.8"/>
                  <rect x="-6" y="-4" width="4" height="4" fill="#2a3048" opacity="0.8"/>
                  <rect x="-2" y="-4" width="4" height="4" fill="#ffffff" opacity="0.8"/>
                </g>

                {/* Jump markers with glow */}
                {jumpPositions.map((offset, i) => {
                  const angle = offset * Math.PI * 2
                  const rx = 100
                  const ry = 60
                  const x = 150 + rx * Math.cos(angle)
                  const y = 90 + ry * Math.sin(angle)

                  // Check if dot is near this jump for pulse effect
                  const distanceToJump = Math.abs(dotPosition - offset)
                  const isNearJump = distanceToJump < 0.02

                  return (
                    <g key={i}>
                      {/* Glow behind jump marker */}
                      <circle
                        cx={x}
                        cy={y}
                        r="6"
                        fill="#ff6b35"
                        opacity="0.3"
                        style={{ filter: 'blur(4px)' }}
                      />
                      {/* Jump marker */}
                      <circle
                        cx={x}
                        cy={y}
                        r="3"
                        fill="#ff6b35"
                        opacity="0.8"
                        style={{
                          animation: isNearJump ? 'jumpPulse 0.3s ease-in-out' : 'none'
                        }}
                      />
                    </g>
                  )
                })}

                {/* Moving dot with trailing glow */}
                <g>
                  {/* Calculate dot position based on dotPosition state */}
                  {(() => {
                    const angle = dotPosition * Math.PI * 2
                    const rx = 100
                    const ry = 60
                    const x = 150 + rx * Math.cos(angle)
                    const y = 90 + ry * Math.sin(angle)

                    return (
                      <>
                        <circle cx={x} cy={y} r="8" fill="rgba(255, 107, 53, 0.3)" filter="blur(4px)" />
                        <circle cx={x} cy={y} r="5" fill="white" stroke="#ff6b35" strokeWidth="2" />
                      </>
                    )
                  })()}
                </g>
              </svg>
            </div>

            {/* Stop Button */}
            <button
              onClick={handleStopSession}
              style={{
                fontSize: '18px',
                fontWeight: '700',
                padding: '0',
                height: '54px',
                border: 'none',
                borderRadius: '12px',
                cursor: 'pointer',
                fontFamily: "'Poppins', system-ui, sans-serif",
                textTransform: 'uppercase',
                letterSpacing: '1px',
                background: '#ff3b30',
                color: 'white',
                width: '100%',
                boxShadow: '0 4px 12px rgba(255, 59, 48, 0.4)',
                transition: 'all 0.2s ease'
              }}
              onMouseDown={(e) => {
                e.currentTarget.style.transform = 'scale(0.96)'
              }}
              onMouseUp={(e) => {
                e.currentTarget.style.transform = 'scale(1)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(255, 59, 48, 0.6)'
                e.currentTarget.style.transform = 'translateY(-2px)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(255, 59, 48, 0.4)'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              STOP SESSION
            </button>
          </div>
        </div>
      </>
    )
  }

  // Complete screen
  return (
    <>
      <style>{globalStyles}</style>
      <div style={containerBase}>
        {/* Tire tread pattern */}
        <div style={tireTreadPattern} />

        {/* Bike watermark */}
        <svg style={bikeWatermark(15)} viewBox="0 0 500 500" fill="#0f1428">
          <ellipse cx="250" cy="250" rx="200" ry="120" />
          <circle cx="180" cy="260" r="60" />
          <circle cx="320" cy="260" r="60" />
          <rect x="220" y="180" width="60" height="100" />
        </svg>

        {/* Checkered flag pattern */}
        <svg style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          opacity: 0.05,
          pointerEvents: 'none',
          zIndex: 2
        }} viewBox="0 0 800 800">
          <defs>
            <pattern id="checker" width="40" height="40" patternUnits="userSpaceOnUse">
              <rect width="20" height="20" fill="#0f1428"/>
              <rect x="20" width="20" height="20" fill="transparent"/>
              <rect y="20" width="20" height="20" fill="transparent"/>
              <rect x="20" y="20" width="20" height="20" fill="#0f1428"/>
            </pattern>
          </defs>
          <rect width="800" height="800" fill="url(#checker)" />
        </svg>

        {/* Orange light rays behind stats */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          width: '600px',
          height: '600px',
          transform: 'translate(-50%, -50%)',
          pointerEvents: 'none',
          zIndex: 3
        }}>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                width: '2px',
                height: '300px',
                background: 'linear-gradient(to bottom, transparent, rgba(255, 107, 53, 0.04), transparent)',
                transform: `translate(-50%, -50%) rotate(${angle}deg)`,
                transformOrigin: 'center'
              }}
            />
          ))}
        </div>

        {/* Orange glow top right */}
        <div style={orangeGlowTopRight} />

        {/* Success halo - green radial glow */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          width: '500px',
          height: '500px',
          background: 'radial-gradient(circle, rgba(74, 222, 128, 0.08) 0%, transparent 70%)',
          transform: 'translate(-50%, -50%)',
          filter: 'blur(60px)',
          pointerEvents: 'none',
          zIndex: 4
        }} />

        {/* Confetti particles */}
        {showConfetti && [...Array(30)].map((_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              width: `${4 + Math.random() * 6}px`,
              height: `${4 + Math.random() * 6}px`,
              borderRadius: i % 3 === 0 ? '0' : '50%',
              background: i % 2 === 0 ? '#ff6b35' : '#ffffff',
              left: `${Math.random() * 100}%`,
              top: '-50px',
              animation: `confettiFall ${1.5 + Math.random()}s ease-out forwards`,
              animationDelay: `${Math.random() * 0.5}s`,
              pointerEvents: 'none',
              zIndex: 11
            }}
          />
        ))}

        {/* Noise texture */}
        <div style={noiseTexture} />

        {/* Vignette */}
        <div style={vignetteOverlay} />

        <div style={{
          width: '100%',
          maxWidth: '500px',
          position: 'relative',
          zIndex: 10,
          animation: 'scaleIn 0.4s ease-out'
        }}>
          {/* Header badge with bounce animation */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '8px 16px',
            borderRadius: '20px',
            background: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            boxShadow: '0 0 20px rgba(16, 185, 129, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
            margin: '0 auto 2rem auto',
            display: 'flex',
            justifyContent: 'center',
            animation: 'bounceIn 0.6s ease-out'
          }}>
            <span style={{ fontSize: '18px' }}>✅</span>
            <span style={{
              fontSize: '1.1rem',
              color: '#10b981',
              textTransform: 'uppercase',
              letterSpacing: '2px',
              fontWeight: '700'
            }}>
              SESSION COMPLETE
            </span>
          </div>

          {/* RIDE SUMMARY label */}
          <div style={{
            fontSize: '10px',
            color: '#9ca3af',
            textTransform: 'uppercase',
            letterSpacing: '1.5px',
            fontWeight: '700',
            marginBottom: '8px',
            paddingBottom: '4px',
            borderBottom: '1px solid #1f2937',
            width: 'fit-content'
          }}>
            RIDE SUMMARY
          </div>

          {/* Stats Summary with gradient background */}
          <div style={{
            background: 'linear-gradient(to bottom, #151937 0%, #0f1229 100%)',
            padding: '16px',
            borderRadius: '8px',
            border: '1px solid #2a3048',
            marginBottom: '12px',
            boxShadow: 'inset 0 1px 3px rgba(0, 0, 0, 0.3), 0 0 30px rgba(74, 222, 128, 0.1)'
          }}>
            <div style={{
              display: 'grid',
              gap: '12px'
            }}>
              {[
                { label: 'Total Duration', value: formatTime(sessionStats.duration), delay: 0 },
                { label: 'Total Jumps', value: sessionStats.jumps.toString(), color: '#ff6b35', delay: 0.1 },
                { label: 'Max Air Time', value: `${sessionStats.maxAirTime.toFixed(1)}s`, color: '#ff6b35', delay: 0.2 },
                { label: 'Distance', value: `${sessionStats.distance.toFixed(1)} mi`, delay: 0.3 },
                { label: 'Max Speed', value: `${sessionStats.maxSpeed} mph`, delay: 0.4 },
                { label: 'Calories', value: sessionStats.calories.toString(), delay: 0.5 }
              ].map((stat, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingBottom: i < 5 ? '12px' : '0',
                    borderBottom: i < 5 ? '1px solid #1f2937' : 'none',
                    animation: `slideIn 0.5s ease-out ${stat.delay}s both`
                  }}
                >
                  <span style={{
                    color: '#6b7280',
                    fontSize: '14px',
                    fontWeight: '600'
                  }}>{stat.label}</span>
                  <span style={{
                    fontSize: '20px',
                    fontWeight: '700',
                    color: stat.color || '#ffffff',
                    fontVariantNumeric: 'tabular-nums'
                  }}>{stat.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons - ALL THREE IDENTICAL STYLE */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            marginBottom: '12px'
          }}>
            <button
              onClick={handleShare}
              style={{
                fontSize: '18px',
                fontWeight: '700',
                padding: '0',
                height: '54px',
                border: 'none',
                borderRadius: '12px',
                cursor: 'pointer',
                fontFamily: "'Poppins', system-ui, sans-serif",
                textTransform: 'uppercase',
                letterSpacing: '1px',
                background: 'linear-gradient(135deg, #ff6b35 0%, #ff8556 100%)',
                color: 'white',
                width: 'calc(100% - 32px)',
                margin: '0 16px',
                boxShadow: '0 4px 12px rgba(255, 107, 53, 0.4)',
                transition: 'all 0.2s ease'
              }}
              onMouseDown={(e) => {
                e.currentTarget.style.transform = 'scale(0.96)'
              }}
              onMouseUp={(e) => {
                e.currentTarget.style.transform = 'scale(1)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(255, 107, 53, 0.6)'
                e.currentTarget.style.transform = 'translateY(-2px)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(255, 107, 53, 0.4)'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              SHARE SESSION
            </button>

            <button
              onClick={handleReplay}
              style={{
                fontSize: '18px',
                fontWeight: '700',
                padding: '0',
                height: '54px',
                border: 'none',
                borderRadius: '12px',
                cursor: 'pointer',
                fontFamily: "'Poppins', system-ui, sans-serif",
                textTransform: 'uppercase',
                letterSpacing: '1px',
                background: 'linear-gradient(135deg, #ff6b35 0%, #ff8556 100%)',
                color: 'white',
                width: 'calc(100% - 32px)',
                margin: '0 16px',
                boxShadow: '0 4px 12px rgba(255, 107, 53, 0.4)',
                transition: 'all 0.2s ease'
              }}
              onMouseDown={(e) => {
                e.currentTarget.style.transform = 'scale(0.96)'
              }}
              onMouseUp={(e) => {
                e.currentTarget.style.transform = 'scale(1)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(255, 107, 53, 0.6)'
                e.currentTarget.style.transform = 'translateY(-2px)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(255, 107, 53, 0.4)'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              VIEW REPLAY
            </button>

            <button
              onClick={() => setScreen('start')}
              style={{
                fontSize: '18px',
                fontWeight: '700',
                padding: '0',
                height: '54px',
                border: 'none',
                borderRadius: '12px',
                cursor: 'pointer',
                fontFamily: "'Poppins', system-ui, sans-serif",
                textTransform: 'uppercase',
                letterSpacing: '1px',
                background: 'linear-gradient(135deg, #ff6b35 0%, #ff8556 100%)',
                color: 'white',
                width: 'calc(100% - 32px)',
                margin: '0 16px',
                boxShadow: '0 4px 12px rgba(255, 107, 53, 0.4)',
                transition: 'all 0.2s ease'
              }}
              onMouseDown={(e) => {
                e.currentTarget.style.transform = 'scale(0.96)'
              }}
              onMouseUp={(e) => {
                e.currentTarget.style.transform = 'scale(1)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(255, 107, 53, 0.6)'
                e.currentTarget.style.transform = 'translateY(-2px)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(255, 107, 53, 0.4)'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              START NEW SESSION
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

export default App
