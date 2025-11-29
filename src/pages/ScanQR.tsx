import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Html5Qrcode } from 'html5-qrcode'
import { supabase, type Asset } from '../lib/supabase'
import { X, Search, QrCode, Package, Camera, Loader2 } from 'lucide-react'

export default function ScanQR() {
  const navigate = useNavigate()
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const [showScanner, setShowScanner] = useState(false)
  const [manualCode, setManualCode] = useState('')
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState('')
  const [scanStatus, setScanStatus] = useState<'idle' | 'scanning' | 'found' | 'searching'>('idle')
  const [recentScans, setRecentScans] = useState<Asset[]>([])
  const [lastScannedCode, setLastScannedCode] = useState<string | null>(null)

  useEffect(() => {
    // Load recent scans from localStorage
    const saved = localStorage.getItem('recentScans')
    if (saved) {
      setRecentScans(JSON.parse(saved))
    }
  }, [])

  // Start the QR scanner
  const startScanner = async () => {
    setShowScanner(true)
    setScanStatus('scanning')
    setError('')
    setLastScannedCode(null)

    // Wait for DOM to be ready
    await new Promise(resolve => setTimeout(resolve, 100))

    try {
      const scanner = new Html5Qrcode('qr-reader')
      scannerRef.current = scanner

      await scanner.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        async (decodedText) => {
          // Prevent duplicate scans
          if (decodedText === lastScannedCode) return
          setLastScannedCode(decodedText)
          
          setScanStatus('found')
          
          // Stop scanner and search
          try {
            await scanner.stop()
          } catch (e) {
            // Ignore stop errors
          }
          
          // Auto search
          await searchByQRCode(decodedText, true)
        },
        () => {
          // QR code not found in frame - this is normal, just keep scanning
        }
      )
    } catch (err) {
      console.error('Scanner error:', err)
      setError('Failed to start camera. Please check permissions.')
      setScanStatus('idle')
    }
  }

  // Stop the scanner
  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop()
      } catch (e) {
        // Ignore
      }
      scannerRef.current = null
    }
    setShowScanner(false)
    setScanStatus('idle')
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {})
      }
    }
  }, [])

  const searchByQRCode = async (code: string, fromScanner = false) => {
    setSearching(true)
    if (fromScanner) setScanStatus('searching')
    setError('')

    try {
      // Try to find by QR code
      let { data, error } = await supabase
        .from('assets')
        .select('*')
        .eq('qr_code', code)
        .single()

      // If not found by QR code, try by ID (in case URL was scanned)
      if (error || !data) {
        // Extract ID from URL if present
        const urlMatch = code.match(/\/assets\/([a-f0-9-]+)/i)
        const searchId = urlMatch ? urlMatch[1] : code

        const result = await supabase
          .from('assets')
          .select('*')
          .eq('id', searchId)
          .single()

        data = result.data
        error = result.error
      }

      if (error || !data) {
        setError('Asset not found')
        if (fromScanner) {
          setScanStatus('idle')
          setShowScanner(false)
        }
        return
      }

      // Save to recent scans
      const newRecent = [data, ...recentScans.filter(a => a.id !== data.id)].slice(0, 5)
      setRecentScans(newRecent)
      localStorage.setItem('recentScans', JSON.stringify(newRecent))

      // Stop scanner and close modal BEFORE navigating
      if (scannerRef.current) {
        try {
          await scannerRef.current.stop()
        } catch (e) {
          // Ignore stop errors
        }
        scannerRef.current = null
      }
      setShowScanner(false)
      setScanStatus('idle')
      
      // Small delay to ensure modal is closed before navigation
      setTimeout(() => {
        navigate(`/assets/${data.id}`)
      }, 50)
    } catch (err) {
      console.error('Search error:', err)
      setError('Failed to search for asset')
      if (fromScanner) {
        setScanStatus('idle')
        setShowScanner(false)
      }
    } finally {
      setSearching(false)
    }
  }

  const handleManualSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (manualCode.trim()) {
      searchByQRCode(manualCode.trim())
    }
  }

  return (
    <div className="p-4">
      <h2 className="text-2xl text-[var(--retro-primary)] glow-text mb-4">SCAN QR CODE</h2>

      {/* Scanner Modal */}
      {showScanner && (
        <div className="fixed inset-0 bg-black z-50 flex flex-col">
          <div className="flex items-center justify-between p-4 bg-[var(--retro-dark)]">
            <button
              onClick={stopScanner}
              className="text-[var(--retro-primary)]"
            >
              <X size={28} />
            </button>
            <span className="text-[var(--retro-secondary)]">
              {scanStatus === 'scanning' && 'SCANNING...'}
              {scanStatus === 'found' && 'QR FOUND!'}
              {scanStatus === 'searching' && 'SEARCHING...'}
            </span>
            <div className="w-7" />
          </div>
          
          <div className="flex-1 flex flex-col items-center justify-center relative bg-black">
            {/* QR Scanner Container */}
            <div id="qr-reader" className="w-full max-w-md" />
            
            {/* Status Overlay */}
            {scanStatus === 'found' && (
              <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center">
                <div className="bg-green-500 text-white px-6 py-3 rounded-lg text-xl flex items-center gap-2">
                  <QrCode size={24} />
                  QR CODE DETECTED!
                </div>
              </div>
            )}
            
            {scanStatus === 'searching' && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <div className="bg-[var(--retro-dark)] text-[var(--retro-secondary)] px-6 py-3 rounded-lg text-xl flex items-center gap-2">
                  <Loader2 size={24} className="animate-spin" />
                  SEARCHING DATABASE...
                </div>
              </div>
            )}
          </div>
          
          <div className="p-4 bg-[var(--retro-dark)]">
            <p className="text-center text-[var(--retro-secondary)]">
              {scanStatus === 'scanning' && 'Point camera at QR code'}
              {scanStatus === 'found' && 'Processing...'}
              {scanStatus === 'searching' && 'Looking up asset...'}
            </p>
          </div>
        </div>
      )}

      {/* Scan Button */}
      <button
        onClick={startScanner}
        className="retro-card w-full flex flex-col items-center justify-center py-8 mb-4 hover:border-[var(--retro-accent)] transition-colors"
      >
        <div className="relative">
          <QrCode size={64} className="text-[var(--retro-primary)]" />
          <Camera size={24} className="absolute -bottom-1 -right-1 text-[var(--retro-accent)]" />
        </div>
        <span className="text-xl text-[var(--retro-secondary)] mt-2">TAP TO SCAN</span>
        <span className="text-xs text-gray-400 mt-1">Auto-detects QR codes</span>
      </button>

      {/* Manual Entry */}
      <div className="retro-card mb-4">
        <h3 className="text-lg text-[var(--retro-accent)] mb-3">MANUAL ENTRY</h3>
        <form onSubmit={handleManualSearch} className="flex gap-2">
          <input
            type="text"
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
            placeholder="Enter QR code or Asset ID"
            className="retro-input flex-1"
          />
          <button
            type="submit"
            disabled={searching}
            className="retro-btn flex items-center gap-2"
          >
            {searching ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
          </button>
        </form>
        {error && (
          <p className="text-red-400 text-sm mt-2">{error}</p>
        )}
      </div>

      {/* Recent Scans */}
      {recentScans.length > 0 && (
        <div>
          <h3 className="text-lg text-[var(--retro-accent)] mb-3">RECENT SCANS</h3>
          <div className="space-y-2">
            {recentScans.map((asset) => (
              <button
                key={asset.id}
                onClick={() => navigate(`/assets/${asset.id}`)}
                className="retro-card w-full flex items-center gap-3 p-3 text-left hover:border-[var(--retro-accent)] transition-colors"
              >
                {asset.image_url ? (
                  <img
                    src={asset.image_url}
                    alt={asset.name}
                    className="w-12 h-12 object-cover rounded border-2 border-[var(--retro-primary)]"
                  />
                ) : (
                  <div className="w-12 h-12 bg-[var(--retro-darker)] rounded border-2 border-[var(--retro-primary)] flex items-center justify-center">
                    <Package size={20} className="text-gray-500" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-[var(--retro-primary)] truncate">{asset.name}</p>
                  <p className="text-xs text-gray-400">{asset.serial_number}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
