import { useState, useEffect, useRef } from 'react'

type Screen = 'start' | 'active' | 'complete'

interface SessionStats {
  duration: number
  jumps: number
  maxAirTime: number
  distance: number
  calories: number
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
    calories: 0
  })
  const [gpsTrack, setGpsTrack] = useState<GPSPoint[]>([])
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const startTimeRef = useRef<number>(0)

  // Simulate session stats
  useEffect(() => {
    if (screen === 'active') {
      console.log('Session started')
      startTimeRef.current = Date.now()

      intervalRef.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000)

        setSessionStats(prev => ({
          duration: elapsed,
          jumps: prev.jumps + (Math.random() > 0.95 ? 1 : 0),
          maxAirTime: Math.max(prev.maxAirTime, Math.random() * 5),
          distance: prev.distance + (Math.random() * 0.01),
          calories: Math.floor(elapsed * 4.5)
        }))

        // Add GPS points for track visualization
        setGpsTrack(prev => {
          const newPoint: GPSPoint = {
            x: Math.random() * 200 - 100,
            y: Math.random() * 200 - 100
          }
          return [...prev.slice(-20), newPoint]
        })
      }, 1000)
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [screen])

  const handleStartSession = () => {
    console.log('Starting new session')
    setSessionStats({
      duration: 0,
      jumps: 0,
      maxAirTime: 0,
      distance: 0,
      calories: 0
    })
    setGpsTrack([])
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

  const commonStyles = {
    container: {
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column' as const,
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: "'Poppins', system-ui, -apple-system, sans-serif",
      background: '#0a0e27',
      color: 'white',
      padding: '2rem'
    },
    button: {
      fontSize: '1.2rem',
      fontWeight: '700' as const,
      padding: '1rem 3rem',
      border: 'none',
      borderRadius: '12px',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      fontFamily: "'Poppins', system-ui, sans-serif",
      textTransform: 'uppercase' as const,
      letterSpacing: '1px'
    }
  }

  if (screen === 'start') {
    return (
      <div style={commonStyles.container}>
        <div style={{
          textAlign: 'center',
          maxWidth: '400px'
        }}>
          <p style={{
            fontSize: '0.9rem',
            color: '#8892b0',
            marginBottom: '2rem',
            textTransform: 'uppercase',
            letterSpacing: '2px'
          }}>
            Ready to ride
          </p>

          <button
            onClick={handleStartSession}
            style={{
              ...commonStyles.button,
              background: '#ff6b35',
              color: 'white',
              fontSize: '1.5rem',
              padding: '2rem 4rem',
              boxShadow: '0 8px 32px rgba(255, 107, 53, 0.4)',
              width: '100%',
              marginBottom: '4rem'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)'
              e.currentTarget.style.boxShadow = '0 12px 40px rgba(255, 107, 53, 0.6)'
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.boxShadow = '0 8px 32px rgba(255, 107, 53, 0.4)'
            }}
          >
            START SESSION
          </button>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem'
          }}>
            <span style={{ fontSize: '0.8rem' }}>🏍️</span>
            <h1 style={{
              fontSize: '2rem',
              fontWeight: '800',
              margin: 0,
              background: 'linear-gradient(135deg, #ff6b35 0%, #ffa94d 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}>
              MotoLog
            </h1>
          </div>
        </div>
      </div>
    )
  }

  if (screen === 'active') {
    return (
      <div style={commonStyles.container}>
        <div style={{
          width: '100%',
          maxWidth: '500px'
        }}>
          {/* Recording indicator */}
          <div style={{
            position: 'absolute',
            top: '2rem',
            right: '2rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <div style={{
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              background: '#ff4444',
              animation: 'pulse 1.5s ease-in-out infinite'
            }} />
            <style>
              {`
                @keyframes pulse {
                  0%, 100% { opacity: 1; transform: scale(1); }
                  50% { opacity: 0.5; transform: scale(1.2); }
                }
              `}
            </style>
          </div>

          {/* Header */}
          <h2 style={{
            fontSize: '1rem',
            color: '#ff6b35',
            textAlign: 'center',
            marginBottom: '3rem',
            textTransform: 'uppercase',
            letterSpacing: '2px',
            fontWeight: '700'
          }}>
            SESSION IN PROGRESS
          </h2>

          {/* Stats Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '1.5rem',
            marginBottom: '2rem'
          }}>
            <div style={{
              background: 'rgba(255, 255, 255, 0.05)',
              padding: '1.5rem',
              borderRadius: '16px',
              border: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
              <div style={{
                fontSize: '0.75rem',
                color: '#8892b0',
                marginBottom: '0.5rem',
                textTransform: 'uppercase',
                letterSpacing: '1px'
              }}>
                Duration
              </div>
              <div style={{
                fontSize: '2rem',
                fontWeight: '700',
                color: '#fff'
              }}>
                {formatTime(sessionStats.duration)}
              </div>
            </div>

            <div style={{
              background: 'rgba(255, 255, 255, 0.05)',
              padding: '1.5rem',
              borderRadius: '16px',
              border: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
              <div style={{
                fontSize: '0.75rem',
                color: '#8892b0',
                marginBottom: '0.5rem',
                textTransform: 'uppercase',
                letterSpacing: '1px'
              }}>
                Jumps
              </div>
              <div style={{
                fontSize: '2rem',
                fontWeight: '700',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                {sessionStats.jumps} 🚀
              </div>
            </div>

            <div style={{
              background: 'rgba(255, 255, 255, 0.05)',
              padding: '1.5rem',
              borderRadius: '16px',
              border: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
              <div style={{
                fontSize: '0.75rem',
                color: '#8892b0',
                marginBottom: '0.5rem',
                textTransform: 'uppercase',
                letterSpacing: '1px'
              }}>
                Max Air Time
              </div>
              <div style={{
                fontSize: '2rem',
                fontWeight: '700',
                color: '#ff6b35'
              }}>
                {sessionStats.maxAirTime.toFixed(1)}s
              </div>
            </div>

            <div style={{
              background: 'rgba(255, 255, 255, 0.05)',
              padding: '1.5rem',
              borderRadius: '16px',
              border: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
              <div style={{
                fontSize: '0.75rem',
                color: '#8892b0',
                marginBottom: '0.5rem',
                textTransform: 'uppercase',
                letterSpacing: '1px'
              }}>
                Distance
              </div>
              <div style={{
                fontSize: '2rem',
                fontWeight: '700',
                color: '#fff'
              }}>
                {sessionStats.distance.toFixed(1)} km
              </div>
            </div>
          </div>

          {/* GPS Track Visualization */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.05)',
            padding: '1.5rem',
            borderRadius: '16px',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            marginBottom: '2rem',
            height: '200px',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <div style={{
              fontSize: '0.75rem',
              color: '#8892b0',
              marginBottom: '1rem',
              textTransform: 'uppercase',
              letterSpacing: '1px'
            }}>
              GPS Track
            </div>
            <svg
              width="100%"
              height="150"
              viewBox="-120 -120 240 240"
              style={{ display: 'block' }}
            >
              {gpsTrack.length > 1 && (
                <polyline
                  points={gpsTrack.map(p => `${p.x},${p.y}`).join(' ')}
                  fill="none"
                  stroke="#ff6b35"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity="0.8"
                />
              )}
              {gpsTrack.length > 0 && (
                <circle
                  cx={gpsTrack[gpsTrack.length - 1].x}
                  cy={gpsTrack[gpsTrack.length - 1].y}
                  r="5"
                  fill="#ff6b35"
                >
                  <animate
                    attributeName="r"
                    values="5;8;5"
                    dur="1.5s"
                    repeatCount="indefinite"
                  />
                </circle>
              )}
            </svg>
          </div>

          {/* Stop Button */}
          <button
            onClick={handleStopSession}
            style={{
              ...commonStyles.button,
              background: '#dc2626',
              color: 'white',
              width: '100%',
              boxShadow: '0 8px 32px rgba(220, 38, 38, 0.4)'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)'
              e.currentTarget.style.boxShadow = '0 12px 40px rgba(220, 38, 38, 0.6)'
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.boxShadow = '0 8px 32px rgba(220, 38, 38, 0.4)'
            }}
          >
            STOP SESSION
          </button>
        </div>
      </div>
    )
  }

  // Complete screen
  return (
    <div style={commonStyles.container}>
      <div style={{
        width: '100%',
        maxWidth: '500px'
      }}>
        {/* Header */}
        <h2 style={{
          fontSize: '1.5rem',
          color: '#10b981',
          textAlign: 'center',
          marginBottom: '3rem',
          textTransform: 'uppercase',
          letterSpacing: '2px',
          fontWeight: '700'
        }}>
          ✅ SESSION COMPLETE
        </h2>

        {/* Stats Summary */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.05)',
          padding: '2rem',
          borderRadius: '20px',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          marginBottom: '2rem'
        }}>
          <div style={{
            display: 'grid',
            gap: '1.5rem'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingBottom: '1rem',
              borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
              <span style={{ color: '#8892b0', fontSize: '0.9rem' }}>Total Duration</span>
              <span style={{ fontSize: '1.5rem', fontWeight: '700' }}>{formatTime(sessionStats.duration)}</span>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingBottom: '1rem',
              borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
              <span style={{ color: '#8892b0', fontSize: '0.9rem' }}>Total Jumps</span>
              <span style={{ fontSize: '1.5rem', fontWeight: '700', color: '#ff6b35' }}>{sessionStats.jumps}</span>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingBottom: '1rem',
              borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
              <span style={{ color: '#8892b0', fontSize: '0.9rem' }}>Max Air Time</span>
              <span style={{ fontSize: '1.5rem', fontWeight: '700', color: '#ff6b35' }}>{sessionStats.maxAirTime.toFixed(1)}s</span>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingBottom: '1rem',
              borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
              <span style={{ color: '#8892b0', fontSize: '0.9rem' }}>Distance</span>
              <span style={{ fontSize: '1.5rem', fontWeight: '700' }}>{sessionStats.distance.toFixed(1)} km</span>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingBottom: '1rem',
              borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
              <span style={{ color: '#8892b0', fontSize: '0.9rem' }}>Best Trick</span>
              <span style={{ fontSize: '1.5rem', fontWeight: '700' }}>Whip</span>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span style={{ color: '#8892b0', fontSize: '0.9rem' }}>Calories</span>
              <span style={{ fontSize: '1.5rem', fontWeight: '700' }}>{sessionStats.calories}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{
          display: 'flex',
          gap: '1rem',
          marginBottom: '2rem'
        }}>
          <button
            onClick={handleShare}
            style={{
              ...commonStyles.button,
              background: '#ff6b35',
              color: 'white',
              flex: 1,
              boxShadow: '0 8px 32px rgba(255, 107, 53, 0.4)'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)'
              e.currentTarget.style.boxShadow = '0 12px 40px rgba(255, 107, 53, 0.6)'
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.boxShadow = '0 8px 32px rgba(255, 107, 53, 0.4)'
            }}
          >
            SHARE SESSION
          </button>

          <button
            onClick={handleReplay}
            style={{
              ...commonStyles.button,
              background: 'rgba(255, 255, 255, 0.1)',
              color: 'white',
              flex: 1,
              border: '1px solid rgba(255, 255, 255, 0.2)'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)'
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'
            }}
          >
            VIEW REPLAY
          </button>
        </div>

        {/* New Session Button */}
        <button
          onClick={() => setScreen('start')}
          style={{
            ...commonStyles.button,
            background: 'transparent',
            color: '#8892b0',
            width: '100%',
            fontSize: '0.9rem'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.color = '#fff'
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.color = '#8892b0'
          }}
        >
          START NEW SESSION
        </button>
      </div>
    </div>
  )
}

export default App
