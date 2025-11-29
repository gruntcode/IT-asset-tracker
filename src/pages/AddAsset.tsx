import { useState, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import Webcam from 'react-webcam'
import { v4 as uuidv4 } from 'uuid'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { Camera, X, Save, RotateCcw } from 'lucide-react'

export default function AddAsset() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const webcamRef = useRef<Webcam>(null)
  
  const [showCamera, setShowCamera] = useState(false)
  const [capturedImage, setCapturedImage] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment')
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    serial_number: '',
    category: '',
    status: 'available' as const,
    location: '',
  })

  const videoConstraints = {
    width: 720,
    height: 720,
    facingMode: facingMode,
  }

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot()
    if (imageSrc) {
      setCapturedImage(imageSrc)
      setShowCamera(false)
    }
  }, [webcamRef])

  const toggleCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user')
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const uploadImage = async (base64Image: string): Promise<string | null> => {
    try {
      // Convert base64 to blob
      const base64Data = base64Image.split(',')[1]
      const byteCharacters = atob(base64Data)
      const byteNumbers = new Array(byteCharacters.length)
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i)
      }
      const byteArray = new Uint8Array(byteNumbers)
      const blob = new Blob([byteArray], { type: 'image/jpeg' })

      const fileName = `${uuidv4()}.jpg`
      const { error } = await supabase.storage
        .from('asset-images')
        .upload(fileName, blob)

      if (error) throw error

      const { data: { publicUrl } } = supabase.storage
        .from('asset-images')
        .getPublicUrl(fileName)

      return publicUrl
    } catch (error) {
      console.error('Error uploading image:', error)
      return null
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      let imageUrl = null
      if (capturedImage) {
        imageUrl = await uploadImage(capturedImage)
      }

      const qrCode = uuidv4()

      const { error } = await supabase.from('assets').insert({
        ...formData,
        image_url: imageUrl,
        qr_code: qrCode,
        created_by: user?.id,
      })

      if (error) throw error

      navigate('/assets')
    } catch (error: any) {
      console.error('Error creating asset:', error)
      setError(error?.message || 'Failed to create asset. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-4">
      <h2 className="text-2xl text-[var(--retro-primary)] glow-text mb-4">ADD NEW ASSET</h2>

      {/* Camera Modal */}
      {showCamera && (
        <div className="fixed inset-0 bg-black z-50 flex flex-col">
          <div className="flex items-center justify-between p-4 bg-[var(--retro-dark)]">
            <button
              onClick={() => setShowCamera(false)}
              className="text-[var(--retro-primary)]"
            >
              <X size={28} />
            </button>
            <span className="text-[var(--retro-secondary)]">TAKE PHOTO</span>
            <button
              onClick={toggleCamera}
              className="text-[var(--retro-primary)]"
            >
              <RotateCcw size={24} />
            </button>
          </div>
          <div className="flex-1 flex items-center justify-center">
            <Webcam
              ref={webcamRef}
              audio={false}
              screenshotFormat="image/jpeg"
              videoConstraints={videoConstraints}
              className="w-full max-h-[70vh] object-contain"
            />
          </div>
          <div className="p-6 flex justify-center bg-[var(--retro-dark)]">
            <button
              onClick={capture}
              className="w-20 h-20 rounded-full bg-[var(--retro-primary)] border-4 border-white flex items-center justify-center shadow-[0_0_20px_var(--retro-primary)]"
            >
              <Camera size={32} />
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-red-900/50 border-2 border-red-500 text-red-200 p-3 text-center">
            {error}
          </div>
        )}

        {/* Image Capture */}
        <div className="retro-card">
          <label className="block text-[var(--retro-secondary)] mb-2">ASSET PHOTO</label>
          {capturedImage ? (
            <div className="relative">
              <img
                src={capturedImage}
                alt="Captured"
                className="w-full h-48 object-cover rounded border-2 border-[var(--retro-primary)]"
              />
              <button
                type="button"
                onClick={() => setCapturedImage(null)}
                className="absolute top-2 right-2 bg-red-500 p-2 rounded-full"
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowCamera(true)}
              className="w-full h-48 border-3 border-dashed border-[var(--retro-primary)] rounded flex flex-col items-center justify-center gap-2 hover:bg-[var(--retro-primary)]/10 transition-colors"
            >
              <Camera size={48} className="text-[var(--retro-primary)]" />
              <span className="text-[var(--retro-secondary)]">TAP TO CAPTURE</span>
            </button>
          )}
        </div>

        {/* Form Fields */}
        <div>
          <label className="block text-[var(--retro-secondary)] mb-2">ASSET NAME *</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            className="retro-input w-full"
            placeholder="e.g., MacBook Pro 16"
            required
          />
        </div>

        <div>
          <label className="block text-[var(--retro-secondary)] mb-2">SERIAL NUMBER *</label>
          <input
            type="text"
            name="serial_number"
            value={formData.serial_number}
            onChange={handleInputChange}
            className="retro-input w-full"
            placeholder="e.g., ABC123XYZ"
            required
          />
        </div>

        <div>
          <label className="block text-[var(--retro-secondary)] mb-2">CATEGORY *</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleInputChange}
            className="retro-input w-full"
            required
          >
            <option value="">Select category</option>
            <option value="laptop">Laptop</option>
            <option value="desktop">Desktop</option>
            <option value="monitor">Monitor</option>
            <option value="keyboard">Keyboard</option>
            <option value="mouse">Mouse</option>
            <option value="phone">Phone</option>
            <option value="tablet">Tablet</option>
            <option value="printer">Printer</option>
            <option value="network">Network Equipment</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-[var(--retro-secondary)] mb-2">STATUS</label>
          <select
            name="status"
            value={formData.status}
            onChange={handleInputChange}
            className="retro-input w-full"
          >
            <option value="available">Available</option>
            <option value="in_use">In Use</option>
            <option value="maintenance">Maintenance</option>
            <option value="retired">Retired</option>
          </select>
        </div>

        <div>
          <label className="block text-[var(--retro-secondary)] mb-2">LOCATION</label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleInputChange}
            className="retro-input w-full"
            placeholder="e.g., Office 101"
          />
        </div>

        <div>
          <label className="block text-[var(--retro-secondary)] mb-2">DESCRIPTION</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            className="retro-input w-full h-24 resize-none"
            placeholder="Additional details..."
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="retro-btn retro-btn-accent w-full flex items-center justify-center gap-2"
        >
          <Save size={20} />
          {loading ? 'SAVING...' : 'SAVE ASSET'}
        </button>
      </form>
    </div>
  )
}
