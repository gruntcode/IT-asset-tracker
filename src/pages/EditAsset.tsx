import { useEffect, useState, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Webcam from 'react-webcam'
import { v4 as uuidv4 } from 'uuid'
import { supabase, type Asset, type AssetImage } from '../lib/supabase'
import { ArrowLeft, Save, Camera, X, RotateCcw, Trash2, ImagePlus } from 'lucide-react'

export default function EditAsset() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const webcamRef = useRef<Webcam>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [showCamera, setShowCamera] = useState(false)
  const [capturedImage, setCapturedImage] = useState<string | null>(null)
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null)
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment')
  const [additionalImages, setAdditionalImages] = useState<AssetImage[]>([])
  const [newAdditionalImages, setNewAdditionalImages] = useState<string[]>([])
  const [cameraMode, setCameraMode] = useState<'main' | 'additional'>('main')
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    serial_number: '',
    category: '',
    status: 'available' as Asset['status'],
    location: '',
    assigned_to: '',
  })

  const videoConstraints = {
    width: 720,
    height: 720,
    facingMode: facingMode,
  }

  useEffect(() => {
    if (id) fetchAsset()
  }, [id])

  const fetchAsset = async () => {
    try {
      const { data, error } = await supabase
        .from('assets')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error
      if (data) {
        setFormData({
          name: data.name,
          description: data.description || '',
          serial_number: data.serial_number,
          category: data.category,
          status: data.status,
          location: data.location || '',
          assigned_to: data.assigned_to || '',
        })
        setExistingImageUrl(data.image_url)
      }

      // Fetch additional images
      const { data: images } = await supabase
        .from('asset_images')
        .select('*')
        .eq('asset_id', id)
        .order('created_at', { ascending: true })

      if (images) {
        setAdditionalImages(images)
      }
    } catch (error) {
      console.error('Error fetching asset:', error)
      setError('Failed to load asset')
    } finally {
      setLoading(false)
    }
  }

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot()
    if (imageSrc) {
      if (cameraMode === 'main') {
        setCapturedImage(imageSrc)
      } else {
        setNewAdditionalImages(prev => [...prev, imageSrc])
      }
      setShowCamera(false)
    }
  }, [webcamRef, cameraMode])

  const openCameraForMain = () => {
    setCameraMode('main')
    setShowCamera(true)
  }

  const openCameraForAdditional = () => {
    setCameraMode('additional')
    setShowCamera(true)
  }

  const removeNewAdditionalImage = (index: number) => {
    setNewAdditionalImages(prev => prev.filter((_, i) => i !== index))
  }

  const deleteExistingImage = async (imageId: string) => {
    try {
      const { error } = await supabase
        .from('asset_images')
        .delete()
        .eq('id', imageId)

      if (error) throw error
      setAdditionalImages(prev => prev.filter(img => img.id !== imageId))
    } catch (error) {
      console.error('Error deleting image:', error)
    }
  }

  const toggleCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user')
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const uploadImage = async (base64Image: string): Promise<string | null> => {
    try {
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
    setSaving(true)

    try {
      let imageUrl = existingImageUrl
      if (capturedImage) {
        imageUrl = await uploadImage(capturedImage)
      }

      const { error } = await supabase
        .from('assets')
        .update({
          ...formData,
          image_url: imageUrl,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)

      if (error) throw error

      // Upload and save additional images
      for (const base64Image of newAdditionalImages) {
        const uploadedUrl = await uploadImage(base64Image)
        if (uploadedUrl) {
          await supabase.from('asset_images').insert({
            asset_id: id,
            image_url: uploadedUrl,
          })
        }
      }

      navigate(`/assets/${id}`)
    } catch (error: any) {
      console.error('Error updating asset:', error)
      setError(error?.message || 'Failed to update asset')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-[var(--retro-primary)] text-2xl animate-pulse">LOADING...</div>
      </div>
    )
  }

  return (
    <div className="p-4">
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

      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={() => navigate(-1)}
          className="text-[var(--retro-primary)] p-2"
        >
          <ArrowLeft size={24} />
        </button>
        <h2 className="text-xl text-[var(--retro-primary)]">EDIT ASSET</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-red-900/50 border-2 border-red-500 text-red-200 p-3 text-center">
            {error}
          </div>
        )}

        {/* Image Section */}
        <div className="retro-card">
          <label className="block text-[var(--retro-secondary)] mb-2">ASSET PHOTO</label>
          {capturedImage ? (
            <div className="relative">
              <img
                src={capturedImage}
                alt="New capture"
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
          ) : existingImageUrl ? (
            <div className="relative">
              <img
                src={existingImageUrl}
                alt="Current"
                className="w-full h-48 object-cover rounded border-2 border-[var(--retro-primary)]"
              />
              <button
                type="button"
                onClick={openCameraForMain}
                className="absolute bottom-2 right-2 bg-[var(--retro-primary)] p-2 rounded-full"
              >
                <Camera size={20} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={openCameraForMain}
              className="w-full h-48 border-3 border-dashed border-[var(--retro-primary)] rounded flex flex-col items-center justify-center gap-2 hover:bg-[var(--retro-primary)]/10 transition-colors"
            >
              <Camera size={48} className="text-[var(--retro-primary)]" />
              <span className="text-[var(--retro-secondary)]">TAP TO CAPTURE</span>
            </button>
          )}
        </div>

        {/* Additional Images Section */}
        <div className="retro-card">
          <label className="block text-[var(--retro-secondary)] mb-2">ADDITIONAL PHOTOS</label>
          
          {/* Existing additional images */}
          <div className="grid grid-cols-3 gap-2 mb-3">
            {additionalImages.map((img) => (
              <div key={img.id} className="relative aspect-square">
                <img
                  src={img.image_url}
                  alt="Additional"
                  className="w-full h-full object-cover rounded border border-[var(--retro-border)]"
                />
                <button
                  type="button"
                  onClick={() => deleteExistingImage(img.id)}
                  className="absolute top-1 right-1 bg-red-500 p-1 rounded-full"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
            
            {/* New additional images (not yet saved) */}
            {newAdditionalImages.map((img, index) => (
              <div key={`new-${index}`} className="relative aspect-square">
                <img
                  src={img}
                  alt="New"
                  className="w-full h-full object-cover rounded border-2 border-[var(--retro-accent)]"
                />
                <button
                  type="button"
                  onClick={() => removeNewAdditionalImage(index)}
                  className="absolute top-1 right-1 bg-red-500 p-1 rounded-full"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
            
            {/* Add more button */}
            <button
              type="button"
              onClick={openCameraForAdditional}
              className="aspect-square border-2 border-dashed border-[var(--retro-primary)] rounded flex flex-col items-center justify-center gap-1 hover:bg-[var(--retro-primary)]/10 transition-colors"
            >
              <ImagePlus size={24} className="text-[var(--retro-primary)]" />
              <span className="text-[var(--retro-secondary)] text-xs">ADD</span>
            </button>
          </div>
        </div>

        <div>
          <label className="block text-[var(--retro-secondary)] mb-2">ASSET NAME *</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            className="retro-input w-full"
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
          />
        </div>

        <div>
          <label className="block text-[var(--retro-secondary)] mb-2">ASSIGNED TO</label>
          <input
            type="text"
            name="assigned_to"
            value={formData.assigned_to}
            onChange={handleInputChange}
            className="retro-input w-full"
            placeholder="User name or ID"
          />
        </div>

        <div>
          <label className="block text-[var(--retro-secondary)] mb-2">DESCRIPTION</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            className="retro-input w-full h-24 resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="retro-btn retro-btn-accent w-full flex items-center justify-center gap-2"
        >
          <Save size={20} />
          {saving ? 'SAVING...' : 'SAVE CHANGES'}
        </button>
      </form>
    </div>
  )
}
