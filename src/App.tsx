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

  // GPS dot movement synced with stats - FIXED TIMER LOGIC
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
        setSessionStats(prev => {
          let jumpTriggered = false
          let newMaxAirTime = prev.maxAirTime
          let jumpCount = prev.jumps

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
          const newSpeed = Math.max(prev.maxSpeed, Math.floor(20 + Math.random() * 25))

          return {
            duration: elapsed,
            jumps: jumpCount,
            maxAirTime: newMaxAirTime,
            distance: totalDistance,
            calories: Math.floor(elapsed * 4.5),
            maxSpeed: newSpeed
          }
        })
      }, 100) // Update every 100ms for smooth movement
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [screen]) // FIXED: Only depend on screen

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

  // Global styles with animations - ENHANCED
  const globalStyles = `
    @import url('https://fonts.googleapis.com/css2?family=Splash&family=Poppins:wght@400;600;700;800&display=swap');

    @keyframes pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.5; transform: scale(1.1); }
    }

    @keyframes buttonPulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.05); }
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
      from { transform: translateY(0) translateX(0) rotate(0deg); opacity: 0.25; }
      50% { opacity: 0.40; }
      to { transform: translateY(-100px) translateX(${Math.random() * 80 - 40}px) rotate(180deg); opacity: 0; }
    }

    @keyframes lightStreak {
      from { transform: translateX(-300px); opacity: 0; }
      50% { opacity: 0.12; }
      to { transform: translateX(300px); opacity: 0; }
    }

    @keyframes glowPulse {
      0%, 100% { opacity: 0.30; transform: scale(1); }
      50% { opacity: 0.50; transform: scale(1.15); }
    }

    @keyframes confettiFall {
      from { transform: translateY(-50px) rotate(0deg); opacity: 1; }
      to { transform: translateY(150px) rotate(360deg); opacity: 0; }
    }

    @keyframes jumpPulse {
      0%, 100% { transform: scale(1) rotate(0deg); opacity: 0.8; }
      50% { transform: scale(2.0) rotate(45deg); opacity: 1; }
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
    background: 'radial-gradient(ellipse at center, #080b1e 0%, #0d1220 100%)',
    color: 'white',
    padding: '2rem',
    position: 'relative' as const,
    overflow: 'hidden'
  }

  // Background layer components - ENHANCED VISIBILITY
  const tireTreadPattern = {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 75px, #0f1428 75px, #0f1428 78px)',
    opacity: 0.18,
    pointerEvents: 'none' as const,
    zIndex: 1
  }

  const bikeWatermark = (rotation: number = 15) => ({
    position: 'absolute' as const,
    top: '50%',
    left: '50%',
    width: '600px',
    height: '600px',
    transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
    opacity: 0.12,
    pointerEvents: 'none' as const,
    zIndex: 2
  })

  const orangeGlowTopRight = {
    position: 'absolute' as const,
    top: '-150px',
    right: '-150px',
    width: '500px',
    height: '500px',
    background: 'radial-gradient(circle, rgba(255, 107, 53, 0.15) 0%, transparent 70%)',
    filter: 'blur(100px)',
    pointerEvents: 'none' as const,
    zIndex: 3
  }

  const orangeGlowBottomLeft = {
    position: 'absolute' as const,
    bottom: '-150px',
    left: '-150px',
    width: '450px',
    height: '450px',
    background: 'radial-gradient(circle, rgba(255, 107, 53, 0.10) 0%, transparent 70%)',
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
    background: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 400 400\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' /%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\' opacity=\'0.15\'/%3E%3C/svg%3E")',
    pointerEvents: 'none' as const,
    mixBlendMode: 'soft-light' as const,
    opacity: 0.15,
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

          {/* Orange glow bottom left */}
          <div style={orangeGlowBottomLeft} />

          {/* Floating dust particles - ENHANCED */}
          {[...Array(12)].map((_, i) => {
            const size = 4 + Math.random() * 3
            const duration = 20 + Math.random() * 15
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  width: `${size}px`,
                  height: `${size}px`,
                  borderRadius: '50%',
                  background: '#ff6b35',
                  left: `${10 + i * 8}%`,
                  bottom: '0',
                  animation: `dustFloat ${duration}s ease-in-out infinite`,
                  animationDelay: `${i * 1.5}s`,
                  opacity: 0.25 + Math.random() * 0.15,
                  pointerEvents: 'none',
                  zIndex: 4,
                  filter: 'blur(1px)'
                }}
              />
            )
          })}

          {/* Topographic contour lines - ENHANCED */}
          <svg style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            width: '600px',
            height: '600px',
            transform: 'translate(-50%, -50%)',
            opacity: 0.15,
            pointerEvents: 'none',
            zIndex: 2
          }} viewBox="0 0 600 600">
            <ellipse cx="300" cy="300" rx="200" ry="150" stroke="#12192d" strokeWidth="2" fill="none"/>
            <ellipse cx="300" cy="300" rx="250" ry="200" stroke="#12192d" strokeWidth="2" fill="none"/>
            <ellipse cx="300" cy="300" rx="300" ry="250" stroke="#12192d" strokeWidth="2" fill="none"/>
            <ellipse cx="300" cy="300" rx="350" ry="300" stroke="#12192d" strokeWidth="2" fill="none"/>
            <ellipse cx="300" cy="300" rx="400" ry="350" stroke="#12192d" strokeWidth="2" fill="none"/>
          </svg>

          {/* Animated horizontal light streak - ENHANCED */}
          <div style={{
            position: 'absolute',
            top: '50%',
            left: 0,
            width: '300px',
            height: '120px',
            background: 'linear-gradient(90deg, transparent, rgba(255, 107, 53, 0.12), transparent)',
            animation: 'lightStreak 10s ease-in-out infinite',
            filter: 'blur(50px)',
            pointerEvents: 'none',
            zIndex: 5
          }} />

          {/* Engine rev waveform - ENHANCED */}
          <svg style={{
            position: 'absolute',
            bottom: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '200px',
            height: '30px',
            opacity: 0.25,
            pointerEvents: 'none',
            zIndex: 5
          }} viewBox="0 0 200 30">
            {[...Array(20)].map((_, i) => {
              const height = Math.random() * 15
              return (
                <rect
                  key={i}
                  x={i * 10}
                  y={15 - height / 2}
                  width="5"
                  height={height}
                  fill="#1f2a52"
                />
              )
            })}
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
            {/* Logo section - SPLASH FONT */}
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
                fontSize: '56px',
                fontWeight: '400',
                margin: 0,
                fontFamily: "'Splash', cursive",
                background: 'linear-gradient(135deg, #ff6b35 0%, #ffb899 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                textShadow: '0 0 30px rgba(255, 107, 53, 0.6)',
                letterSpacing: '2px'
              }}>
                MotoLog
              </h1>
            </div>

            <p style={{
              fontSize: '0.97rem',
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
                fontSize: '20px',
                fontWeight: '700',
                fontFamily: "'Splash', cursive",
                padding: '0',
                height: '56px',
                border: 'none',
                borderRadius: '14px',
                cursor: 'pointer',
                textTransform: 'uppercase',
                letterSpacing: '1.5px',
                background: 'linear-gradient(135deg, #ff6b35 0%, #ff8556 100%)',
                color: 'white',
                width: '100%',
                marginBottom: '1rem',
                boxShadow: '0 4px 16px rgba(255, 107, 53, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
                transition: 'all 0.2s ease',
                animation: 'buttonPulse 1.5s ease-in-out infinite',
                position: 'relative',
                overflow: 'hidden',
                willChange: 'transform'
              }}
              onMouseDown={(e) => {
                e.currentTarget.style.transform = 'scale(0.96)'
              }}
              onMouseUp={(e) => {
                e.currentTarget.style.transform = 'scale(1)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(255, 107, 53, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.2)'
                e.currentTarget.style.transform = 'translateY(-3px)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 16px rgba(255, 107, 53, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.2)'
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
              {/* Shine effect */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: '-100%',
                width: '50%',
                height: '100%',
                background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.05), transparent)',
                transform: 'skewX(-20deg)'
              }} />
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

          {/* Orange glow bottom left */}
          <div style={orangeGlowBottomLeft} />

          {/* Grid pattern - ENHANCED */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: 'repeating-linear-gradient(0deg, #151937 0px, #151937 1px, transparent 1px, transparent 50px), repeating-linear-gradient(90deg, #151937 0px, #151937 1px, transparent 1px, transparent 50px)',
            opacity: 0.20,
            pointerEvents: 'none',
            zIndex: 2
          }} />

          {/* Floating dust particles - ENHANCED */}
          {[...Array(12)].map((_, i) => {
            const size = 4 + Math.random() * 3
            const duration = 20 + Math.random() * 15
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  width: `${size}px`,
                  height: `${size}px`,
                  borderRadius: '50%',
                  background: '#ff6b35',
                  left: `${10 + i * 8}%`,
                  bottom: '0',
                  animation: `dustFloat ${duration}s ease-in-out infinite`,
                  animationDelay: `${i * 1.5}s`,
                  opacity: 0.25 + Math.random() * 0.15,
                  pointerEvents: 'none',
                  zIndex: 4,
                  filter: 'blur(1px)'
                }}
              />
            )
          })}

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
            {/* Recording indicator with pulsing glow - ENHANCED */}
            <div style={{
              position: 'absolute',
              top: '-1rem',
              right: '0',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              {/* Pulsing orange glow - MUCH STRONGER */}
              <div style={{
                position: 'absolute',
                top: '50%',
                right: '0',
                width: '250px',
                height: '50px',
                background: 'radial-gradient(ellipse, rgba(255, 107, 53, 0.30), transparent)',
                transform: 'translateY(-50%)',
                animation: 'glowPulse 2s ease-in-out infinite',
                filter: 'blur(20px)',
                pointerEvents: 'none'
              }} />
              <div style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                background: '#ff3b30',
                animation: 'pulse 1s ease-in-out infinite',
                position: 'relative'
              }} />
              <span style={{
                fontSize: '20px',
                fontWeight: '400',
                fontFamily: "'Splash', cursive",
                color: '#ff6b35',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                position: 'relative',
                textShadow: '0 0 15px rgba(255, 107, 53, 0.8)'
              }}>
                SESSION IN PROGRESS
              </span>
            </div>

            {/* Stats Grid - ENHANCED CARDS */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '12px',
              marginBottom: '12px',
              marginTop: '3rem'
            }}>
              {/* Duration Card */}
              <div style={{
                background: '#13172e',
                padding: '14px',
                borderRadius: '8px',
                border: '2px solid #2d4365',
                minWidth: '150px',
                minHeight: '90px',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.4), inset 0 -1px 2px rgba(255, 255, 255, 0.02), 0 0 0 1px rgba(255, 107, 53, 0.1)'
              }}>
                <div style={{
                  fontSize: '11px',
                  color: '#6b7280',
                  marginBottom: '6px',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  fontWeight: '800',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)'
                }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="1.5" style={{ filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.3))' }}>
                    <circle cx="12" cy="12" r="10"/>
                    <polyline points="12 6 12 12 16 14"/>
                  </svg>
                  DURATION
                </div>
                <div style={{
                  width: '85%',
                  height: '1px',
                  background: '#1f2945',
                  opacity: 0.3,
                  margin: '8px 0'
                }} />
                <div style={{
                  fontSize: '30px',
                  fontWeight: '800',
                  color: '#ffffff',
                  fontVariantNumeric: 'tabular-nums',
                  fontFamily: "'Courier New', monospace",
                  minWidth: '120px',
                  textShadow: '0 2px 6px rgba(0, 0, 0, 0.5), 0 0 20px rgba(255, 107, 53, 0.15)'
                }}>
                  {formatTime(sessionStats.duration)}
                </div>
              </div>

              {/* Jumps Card */}
              <div style={{
                background: '#13172e',
                padding: '14px',
                borderRadius: '8px',
                border: '2px solid #2d4365',
                minWidth: '150px',
                minHeight: '90px',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.4), inset 0 -1px 2px rgba(255, 255, 255, 0.02), 0 0 0 1px rgba(255, 107, 53, 0.1)'
              }}>
                <div style={{
                  fontSize: '11px',
                  color: '#6b7280',
                  marginBottom: '6px',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  fontWeight: '800',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)'
                }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="1.5" style={{ filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.3))' }}>
                    <path d="M2 20 L8 14 L12 18 L22 8"/>
                  </svg>
                  JUMPS
                </div>
                <div style={{
                  width: '85%',
                  height: '1px',
                  background: '#1f2945',
                  opacity: 0.3,
                  margin: '8px 0'
                }} />
                <div style={{
                  fontSize: '30px',
                  fontWeight: '800',
                  color: '#ffffff',
                  fontVariantNumeric: 'tabular-nums',
                  minWidth: '60px',
                  textShadow: '0 2px 6px rgba(0, 0, 0, 0.5), 0 0 20px rgba(255, 107, 53, 0.15)'
                }}>
                  {sessionStats.jumps}
                </div>
              </div>

              {/* Max Air Time Card */}
              <div style={{
                background: '#13172e',
                padding: '14px',
                borderRadius: '8px',
                border: '2px solid #2d4365',
                minWidth: '150px',
                minHeight: '90px',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.4), inset 0 -1px 2px rgba(255, 255, 255, 0.02), 0 0 0 1px rgba(255, 107, 53, 0.1)'
              }}>
                <div style={{
                  fontSize: '11px',
                  color: '#6b7280',
                  marginBottom: '6px',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  fontWeight: '800',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)'
                }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="1.5" style={{ filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.3))' }}>
                    <path d="M12 2 L15 8 L22 9 L17 14 L18 21 L12 18 L6 21 L7 14 L2 9 L9 8 Z"/>
                  </svg>
                  MAX AIR TIME
                </div>
                <div style={{
                  width: '85%',
                  height: '1px',
                  background: '#1f2945',
                  opacity: 0.3,
                  margin: '8px 0'
                }} />
                <div style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: '4px'
                }}>
                  <span style={{
                    fontSize: '30px',
                    fontWeight: '800',
                    color: '#ffffff',
                    fontVariantNumeric: 'tabular-nums',
                    minWidth: '60px',
                    textShadow: '0 2px 6px rgba(0, 0, 0, 0.5), 0 0 20px rgba(255, 107, 53, 0.15)'
                  }}>
                    {sessionStats.maxAirTime.toFixed(1)}
                  </span>
                  <span style={{
                    fontSize: '19px',
                    color: '#9ca3af',
                    fontWeight: '700'
                  }}>s</span>
                </div>
              </div>

              {/* Distance Card */}
              <div style={{
                background: '#13172e',
                padding: '14px',
                borderRadius: '8px',
                border: '2px solid #2d4365',
                minWidth: '150px',
                minHeight: '90px',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.4), inset 0 -1px 2px rgba(255, 255, 255, 0.02), 0 0 0 1px rgba(255, 107, 53, 0.1)'
              }}>
                <div style={{
                  fontSize: '11px',
                  color: '#6b7280',
                  marginBottom: '6px',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  fontWeight: '800',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)'
                }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="1.5" style={{ filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.3))' }}>
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                    <circle cx="12" cy="10" r="3"/>
                  </svg>
                  DISTANCE
                </div>
                <div style={{
                  width: '85%',
                  height: '1px',
                  background: '#1f2945',
                  opacity: 0.3,
                  margin: '8px 0'
                }} />
                <div style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: '4px'
                }}>
                  <span style={{
                    fontSize: '30px',
                    fontWeight: '800',
                    color: '#ffffff',
                    fontVariantNumeric: 'tabular-nums',
                    minWidth: '70px',
                    textShadow: '0 2px 6px rgba(0, 0, 0, 0.5), 0 0 20px rgba(255, 107, 53, 0.15)'
                  }}>
                    {sessionStats.distance.toFixed(1)}
                  </span>
                  <span style={{
                    fontSize: '19px',
                    color: '#9ca3af',
                    fontWeight: '700'
                  }}>mi</span>
                </div>
              </div>

              {/* Max Speed Card */}
              <div style={{
                background: '#13172e',
                padding: '14px',
                borderRadius: '8px',
                border: '2px solid #2d4365',
                minWidth: '150px',
                minHeight: '90px',
                overflow: 'hidden',
                transition: 'all 0.3s ease',
                gridColumn: '1 / -1',
                boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.4), inset 0 -1px 2px rgba(255, 255, 255, 0.02), 0 0 0 1px rgba(255, 107, 53, 0.1)'
              }}>
                <div style={{
                  fontSize: '11px',
                  color: '#6b7280',
                  marginBottom: '6px',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  fontWeight: '800',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)'
                }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="#6b7280" style={{ filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.3))' }}>
                    <path d="M13 2L3 14h8l-1 8 10-12h-8l1-8z"/>
                  </svg>
                  MAX SPEED
                </div>
                <div style={{
                  width: '85%',
                  height: '1px',
                  background: '#1f2945',
                  opacity: 0.3,
                  margin: '8px 0'
                }} />
                <div style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: '4px'
                }}>
                  <span style={{
                    fontSize: '30px',
                    fontWeight: '800',
                    color: '#ffffff',
                    fontVariantNumeric: 'tabular-nums',
                    minWidth: '60px',
                    textShadow: '0 2px 6px rgba(0, 0, 0, 0.5), 0 0 20px rgba(255, 107, 53, 0.15)'
                  }}>
                    {sessionStats.maxSpeed}
                  </span>
                  <span style={{
                    fontSize: '19px',
                    color: '#9ca3af',
                    fontWeight: '700'
                  }}>mph</span>
                </div>
              </div>
            </div>

            {/* GPS Track Visualization - ENHANCED */}
            <div style={{
              background: 'radial-gradient(ellipse at center, #151937 0%, #0e1228 100%)',
              padding: '14px',
              borderRadius: '8px',
              border: '2px solid #2d4365',
              marginBottom: '12px',
              height: '240px',
              position: 'relative',
              overflow: 'hidden',
              boxShadow: 'inset 0 2px 4px rgba(0, 0, 0, 0.4), inset 0 -1px 2px rgba(255, 255, 255, 0.02), 0 0 30px rgba(255, 107, 53, 0.08)'
            }}>
              {/* Corner brackets - ENHANCED */}
              <div style={{
                position: 'absolute',
                top: '10px',
                left: '10px',
                width: '24px',
                height: '24px',
                borderTop: '3px solid rgba(255, 107, 53, 0.45)',
                borderLeft: '3px solid rgba(255, 107, 53, 0.45)',
                pointerEvents: 'none'
              }} />
              <div style={{
                position: 'absolute',
                top: '10px',
                right: '10px',
                width: '24px',
                height: '24px',
                borderTop: '3px solid rgba(255, 107, 53, 0.45)',
                borderRight: '3px solid rgba(255, 107, 53, 0.45)',
                pointerEvents: 'none'
              }} />
              <div style={{
                position: 'absolute',
                bottom: '10px',
                left: '10px',
                width: '24px',
                height: '24px',
                borderBottom: '3px solid rgba(255, 107, 53, 0.45)',
                borderLeft: '3px solid rgba(255, 107, 53, 0.45)',
                pointerEvents: 'none'
              }} />
              <div style={{
                position: 'absolute',
                bottom: '10px',
                right: '10px',
                width: '24px',
                height: '24px',
                borderBottom: '3px solid rgba(255, 107, 53, 0.45)',
                borderRight: '3px solid rgba(255, 107, 53, 0.45)',
                pointerEvents: 'none'
              }} />

              {/* Dirt texture background - ENHANCED */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                opacity: 0.08,
                backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 15px, #0f1428 15px, #0f1428 16px), repeating-linear-gradient(90deg, transparent, transparent 15px, #0f1428 15px, #0f1428 16px)',
                pointerEvents: 'none'
              }} />

              <div style={{
                fontSize: '11px',
                color: '#6b7280',
                marginBottom: '10px',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                fontWeight: '800',
                textShadow: '0 1px 2px rgba(0, 0, 0, 0.5)'
              }}>
                GPS TRACK
              </div>

              <svg
                width="100%"
                height="190"
                viewBox="0 0 300 190"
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

                {/* Glow effect behind track - ENHANCED */}
                <ellipse
                  cx="150"
                  cy="95"
                  rx="100"
                  ry="60"
                  fill="none"
                  stroke="rgba(255, 107, 53, 0.8)"
                  strokeWidth="12"
                  style={{ filter: 'blur(12px)' }}
                />

                {/* Inner racing line - ENHANCED */}
                <path
                  d="M 60 95 Q 60 55, 150 55 Q 240 55, 240 95 Q 240 135, 150 135 Q 60 135, 60 95 Z"
                  fill="none"
                  stroke="rgba(255, 107, 53, 0.60)"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />

                {/* Main track oval - ENHANCED */}
                <path
                  ref={ovalPathRef}
                  d="M 50 95 Q 50 45, 150 45 Q 250 45, 250 95 Q 250 145, 150 145 Q 50 145, 50 95 Z"
                  fill="none"
                  stroke="#ff7545"
                  strokeWidth="5"
                  strokeLinecap="round"
                  style={{
                    filter: 'drop-shadow(0 0 10px rgba(255, 107, 53, 0.8)) drop-shadow(0 0 20px rgba(255, 107, 53, 0.4))',
                    willChange: 'transform'
                  }}
                  onLoad={(e) => {
                    const path = e.currentTarget as SVGPathElement
                    if (path) {
                      pathLengthRef.current = path.getTotalLength()
                    }
                  }}
                />

                {/* Checkered flag at start/finish - ENHANCED */}
                <g transform="translate(50, 95)">
                  <rect x="-8" y="-10" width="5" height="5" fill="#ffffff" opacity="0.9"/>
                  <rect x="-3" y="-10" width="5" height="5" fill="#2a3048" opacity="0.9"/>
                  <rect x="-8" y="-5" width="5" height="5" fill="#2a3048" opacity="0.9"/>
                  <rect x="-3" y="-5" width="5" height="5" fill="#ffffff" opacity="0.9"/>
                </g>

                {/* Jump markers with glow - ENHANCED */}
                {jumpPositions.map((offset, i) => {
                  const angle = offset * Math.PI * 2
                  const rx = 100
                  const ry = 60
                  const x = 150 + rx * Math.cos(angle)
                  const y = 95 + ry * Math.sin(angle)

                  // Check if dot is near this jump for pulse effect
                  const distanceToJump = Math.abs(dotPosition - offset)
                  const isNearJump = distanceToJump < 0.02

                  return (
                    <g key={i}>
                      {/* Glow behind jump marker - ENHANCED */}
                      <circle
                        cx={x}
                        cy={y}
                        r={isNearJump ? 12 : 8}
                        fill="#ff6b35"
                        opacity="0.5"
                        style={{
                          filter: 'blur(6px)',
                          willChange: 'transform'
                        }}
                      />
                      {/* Jump marker - ENHANCED */}
                      <circle
                        cx={x}
                        cy={y}
                        r="5"
                        fill="#ff6b35"
                        opacity="0.9"
                        style={{
                          animation: isNearJump ? 'jumpPulse 0.3s ease-in-out' : 'none',
                          filter: 'drop-shadow(0 0 6px rgba(255, 107, 53, 0.9))',
                          transform: isNearJump ? 'scale(1.8)' : 'scale(1)',
                          transformOrigin: `${x}px ${y}px`,
                          willChange: 'transform'
                        }}
                      />
                    </g>
                  )
                })}

                {/* Moving dot with trailing glow - ENHANCED */}
                <g>
                  {/* Calculate dot position based on dotPosition state */}
                  {(() => {
                    const angle = dotPosition * Math.PI * 2
                    const rx = 100
                    const ry = 60
                    const x = 150 + rx * Math.cos(angle)
                    const y = 95 + ry * Math.sin(angle)

                    return (
                      <>
                        {/* Trailing glow - BIGGER */}
                        <circle cx={x} cy={y} r="10" fill="rgba(255, 107, 53, 0.2)" style={{ filter: 'blur(6px)' }} />
                        {/* Main dot - WHITE with orange border */}
                        <circle cx={x} cy={y} r="6" fill="#ffffff" stroke="#ff6b35" strokeWidth="3" style={{ willChange: 'transform' }} />
                      </>
                    )
                  })()}
                </g>
              </svg>
            </div>

            {/* Stop Button - SPLASH FONT */}
            <button
              onClick={handleStopSession}
              style={{
                fontSize: '20px',
                fontWeight: '700',
                fontFamily: "'Splash', cursive",
                padding: '0',
                height: '56px',
                border: 'none',
                borderRadius: '14px',
                cursor: 'pointer',
                textTransform: 'uppercase',
                letterSpacing: '1.5px',
                background: '#ff3b30',
                color: 'white',
                width: '100%',
                boxShadow: '0 4px 16px rgba(255, 59, 48, 0.45)',
                transition: 'all 0.2s ease',
                willChange: 'transform'
              }}
              onMouseDown={(e) => {
                e.currentTarget.style.transform = 'scale(0.96)'
              }}
              onMouseUp={(e) => {
                e.currentTarget.style.transform = 'scale(1)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(255, 59, 48, 0.6)'
                e.currentTarget.style.transform = 'translateY(-3px)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 16px rgba(255, 59, 48, 0.45)'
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

  // Complete screen - ENHANCED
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

        {/* Checkered flag pattern - ENHANCED */}
        <svg style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          opacity: 0.14,
          pointerEvents: 'none',
          zIndex: 2
        }} viewBox="0 0 800 800">
          <defs>
            <pattern id="checker" width="32" height="32" patternUnits="userSpaceOnUse">
              <rect width="16" height="16" fill="#0f1428"/>
              <rect x="16" width="16" height="16" fill="transparent"/>
              <rect y="16" width="16" height="16" fill="transparent"/>
              <rect x="16" y="16" width="16" height="16" fill="#0f1428"/>
            </pattern>
          </defs>
          <rect width="800" height="800" fill="url(#checker)" />
        </svg>

        {/* Orange light rays behind stats - ENHANCED */}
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
                width: '80px',
                height: '300px',
                background: 'linear-gradient(to bottom, transparent, rgba(255, 107, 53, 0.15), transparent)',
                transform: `translate(-50%, -50%) rotate(${angle}deg)`,
                transformOrigin: 'center',
                filter: 'blur(30px)'
              }}
            />
          ))}
        </div>

        {/* Orange glow top right */}
        <div style={orangeGlowTopRight} />

        {/* Orange glow bottom left */}
        <div style={orangeGlowBottomLeft} />

        {/* Success halo - green radial glow - ENHANCED */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          width: '500px',
          height: '500px',
          background: 'radial-gradient(circle, rgba(74, 222, 128, 0.12) 0%, transparent 70%)',
          transform: 'translate(-50%, -50%)',
          filter: 'blur(60px)',
          pointerEvents: 'none',
          zIndex: 4
        }} />

        {/* Confetti particles - ENHANCED */}
        {showConfetti && [...Array(30)].map((_, i) => {
          const size = 8 + Math.random() * 6
          const colors = ['#ff6b35', '#ff8556', '#ffffff', '#ffd700']
          const color = colors[Math.floor(Math.random() * colors.length)]
          const isRounded = Math.random() > 0.5

          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                width: `${size}px`,
                height: `${size}px`,
                borderRadius: isRounded ? '50%' : '0',
                background: color,
                left: `${Math.random() * 100}%`,
                top: '-50px',
                animation: `confettiFall ${1.5 + Math.random()}s ease-out forwards`,
                animationDelay: `${Math.random() * 0.5}s`,
                pointerEvents: 'none',
                zIndex: 11
              }}
            />
          )
        })}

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
          {/* Header badge with bounce animation - ENHANCED */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '10px 20px',
            borderRadius: '24px',
            background: 'rgba(74, 222, 128, 0.12)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            boxShadow: '0 0 20px rgba(16, 185, 129, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
            margin: '0 auto 2rem auto',
            justifyContent: 'center',
            animation: 'bounceIn 0.6s ease-out, pulse 2s ease-in-out infinite 1s'
          }}>
            <span style={{ fontSize: '20px' }}>✅</span>
            <span style={{
              fontSize: '24px',
              fontFamily: "'Splash', cursive",
              color: '#10b981',
              textTransform: 'uppercase',
              letterSpacing: '2px',
              fontWeight: '400'
            }}>
              SESSION COMPLETE
            </span>
          </div>

          {/* RIDE SUMMARY label */}
          <div style={{
            fontSize: '11px',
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

          {/* Stats Summary with gradient background - ENHANCED */}
          <div style={{
            background: 'linear-gradient(180deg, #151937 0%, #0d1025 100%)',
            padding: '18px',
            borderRadius: '8px',
            border: '1px solid #2d4365',
            marginBottom: '16px',
            boxShadow: '0 0 30px rgba(255, 107, 53, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.05)'
          }}>
            <div style={{
              display: 'grid',
              gap: '14px'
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
                    paddingBottom: i < 5 ? '14px' : '0',
                    borderBottom: i < 5 ? '1px solid #1f2937' : 'none',
                    animation: `slideIn 0.5s ease-out ${stat.delay}s both`
                  }}
                >
                  <span style={{
                    color: '#6b7280',
                    fontSize: '15px',
                    fontWeight: '600'
                  }}>{stat.label}</span>
                  <span style={{
                    fontSize: '22px',
                    fontWeight: '800',
                    color: stat.color || '#ffffff',
                    fontVariantNumeric: 'tabular-nums'
                  }}>{stat.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons - ALL IDENTICAL STYLE WITH SPLASH FONT */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            marginBottom: '12px'
          }}>
            <button
              onClick={handleShare}
              style={{
                fontSize: '20px',
                fontWeight: '700',
                fontFamily: "'Splash', cursive",
                padding: '0',
                height: '56px',
                border: 'none',
                borderRadius: '14px',
                cursor: 'pointer',
                textTransform: 'uppercase',
                letterSpacing: '1.5px',
                background: 'linear-gradient(135deg, #ff6b35 0%, #ff8556 100%)',
                color: 'white',
                width: 'calc(100% - 32px)',
                margin: '0 16px',
                boxShadow: '0 4px 16px rgba(255, 107, 53, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
                transition: 'all 0.2s ease',
                position: 'relative',
                overflow: 'hidden',
                willChange: 'transform'
              }}
              onMouseDown={(e) => {
                e.currentTarget.style.transform = 'scale(0.96)'
              }}
              onMouseUp={(e) => {
                e.currentTarget.style.transform = 'scale(1)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(255, 107, 53, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.2)'
                e.currentTarget.style.transform = 'translateY(-3px)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 16px rgba(255, 107, 53, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.2)'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              {/* Shine effect */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: '-100%',
                width: '50%',
                height: '100%',
                background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.05), transparent)',
                transform: 'skewX(-20deg)'
              }} />
              SHARE SESSION
            </button>

            <button
              onClick={handleReplay}
              style={{
                fontSize: '20px',
                fontWeight: '700',
                fontFamily: "'Splash', cursive",
                padding: '0',
                height: '56px',
                border: 'none',
                borderRadius: '14px',
                cursor: 'pointer',
                textTransform: 'uppercase',
                letterSpacing: '1.5px',
                background: 'linear-gradient(135deg, #ff6b35 0%, #ff8556 100%)',
                color: 'white',
                width: 'calc(100% - 32px)',
                margin: '0 16px',
                boxShadow: '0 4px 16px rgba(255, 107, 53, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
                transition: 'all 0.2s ease',
                position: 'relative',
                overflow: 'hidden',
                willChange: 'transform'
              }}
              onMouseDown={(e) => {
                e.currentTarget.style.transform = 'scale(0.96)'
              }}
              onMouseUp={(e) => {
                e.currentTarget.style.transform = 'scale(1)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(255, 107, 53, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.2)'
                e.currentTarget.style.transform = 'translateY(-3px)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 16px rgba(255, 107, 53, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.2)'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              {/* Shine effect */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: '-100%',
                width: '50%',
                height: '100%',
                background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.05), transparent)',
                transform: 'skewX(-20deg)'
              }} />
              VIEW REPLAY
            </button>

            <button
              onClick={() => setScreen('start')}
              style={{
                fontSize: '20px',
                fontWeight: '700',
                fontFamily: "'Splash', cursive",
                padding: '0',
                height: '56px',
                border: 'none',
                borderRadius: '14px',
                cursor: 'pointer',
                textTransform: 'uppercase',
                letterSpacing: '1.5px',
                background: 'linear-gradient(135deg, #ff6b35 0%, #ff8556 100%)',
                color: 'white',
                width: 'calc(100% - 32px)',
                margin: '0 16px',
                boxShadow: '0 4px 16px rgba(255, 107, 53, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
                transition: 'all 0.2s ease',
                position: 'relative',
                overflow: 'hidden',
                willChange: 'transform'
              }}
              onMouseDown={(e) => {
                e.currentTarget.style.transform = 'scale(0.96)'
              }}
              onMouseUp={(e) => {
                e.currentTarget.style.transform = 'scale(1)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(255, 107, 53, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.2)'
                e.currentTarget.style.transform = 'translateY(-3px)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 16px rgba(255, 107, 53, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.2)'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              {/* Shine effect */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: '-100%',
                width: '50%',
                height: '100%',
                background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.05), transparent)',
                transform: 'skewX(-20deg)'
              }} />
              START NEW SESSION
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

export default App
