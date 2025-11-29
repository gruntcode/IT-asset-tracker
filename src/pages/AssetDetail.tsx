import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { supabase, type Asset, type AssetImage } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { 
  ArrowLeft, 
  Package, 
  Edit, 
  Trash2, 
  MapPin, 
  Tag, 
  Hash,
  Calendar,
  User,
  QrCode,
  Printer,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react'

export default function AssetDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { isAdmin } = useAuth()
  const [asset, setAsset] = useState<Asset | null>(null)
  const [loading, setLoading] = useState(true)
  const [showQR, setShowQR] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [additionalImages, setAdditionalImages] = useState<AssetImage[]>([])
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null)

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
      setAsset(data)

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
    } finally {
      setLoading(false)
    }
  }

  // Get all images (main + additional) for the gallery
  const allImages = [
    ...(asset?.image_url ? [{ id: 'main', image_url: asset.image_url }] : []),
    ...additionalImages
  ]

  const handleDelete = async () => {
    if (!asset || !confirm('Are you sure you want to delete this asset?')) return

    setDeleting(true)
    try {
      const { error } = await supabase
        .from('assets')
        .delete()
        .eq('id', asset.id)

      if (error) throw error
      navigate('/assets')
    } catch (error) {
      console.error('Error deleting asset:', error)
      alert('Failed to delete asset')
    } finally {
      setDeleting(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'bg-green-900/50 text-green-400 border-green-500'
      case 'in_use':
        return 'bg-yellow-900/50 text-yellow-400 border-yellow-500'
      case 'maintenance':
        return 'bg-red-900/50 text-red-400 border-red-500'
      case 'retired':
        return 'bg-gray-900/50 text-gray-400 border-gray-500'
      default:
        return 'bg-gray-900/50 text-gray-400 border-gray-500'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-[var(--retro-primary)] text-2xl animate-pulse">LOADING...</div>
      </div>
    )
  }

  if (!asset) {
    return (
      <div className="p-4 text-center">
        <Package size={64} className="mx-auto text-gray-500 mb-4" />
        <p className="text-xl text-gray-400">Asset not found</p>
        <button onClick={() => navigate('/assets')} className="retro-btn mt-4">
          Back to Assets
        </button>
      </div>
    )
  }

  return (
    <div className="p-4">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={() => navigate(-1)}
          className="text-[var(--retro-primary)] p-2"
        >
          <ArrowLeft size={24} />
        </button>
        <h2 className="text-xl text-[var(--retro-primary)] flex-1 truncate">{asset.name}</h2>
        <button
          onClick={() => setShowQR(true)}
          className="text-[var(--retro-accent)] p-2"
        >
          <QrCode size={24} />
        </button>
      </div>

      {/* QR Code Modal */}
      {showQR && (
        <div 
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setShowQR(false)}
        >
          <div className="retro-card text-center max-w-sm w-full" onClick={e => e.stopPropagation()}>
            <h3 className="text-xl text-[var(--retro-secondary)] mb-4">ASSET QR CODE</h3>
            <div id="qr-print-area" className="bg-white p-6 rounded inline-block">
              <QRCodeSVG
                value={`${window.location.origin}/assets/${asset.id}`}
                size={200}
                level="H"
              />
              <p className="text-black text-sm mt-3 font-bold">{asset.name}</p>
              <p className="text-gray-600 text-xs">{asset.serial_number}</p>
            </div>
            <p className="text-xs text-gray-400 mt-3">ID: {asset.qr_code}</p>
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => setShowQR(false)}
                className="retro-btn flex-1"
              >
                CLOSE
              </button>
              <button
                onClick={() => {
                  const printContent = document.getElementById('qr-print-area')
                  if (printContent) {
                    const printWindow = window.open('', '_blank')
                    if (printWindow) {
                      printWindow.document.write(`
                        <html>
                          <head>
                            <title>QR Code - ${asset.name}</title>
                            <style>
                              body {
                                display: flex;
                                justify-content: center;
                                align-items: center;
                                min-height: 100vh;
                                margin: 0;
                                font-family: Arial, sans-serif;
                              }
                              .qr-container {
                                text-align: center;
                                padding: 20px;
                                border: 2px solid #000;
                              }
                              .asset-name {
                                font-size: 18px;
                                font-weight: bold;
                                margin-top: 15px;
                              }
                              .serial {
                                font-size: 14px;
                                color: #666;
                              }
                              @media print {
                                body { margin: 0; }
                                .qr-container { border: 2px solid #000; }
                              }
                            </style>
                          </head>
                          <body>
                            <div class="qr-container">
                              ${printContent.innerHTML}
                            </div>
                            <script>
                              window.onload = function() {
                                window.print();
                                window.onafterprint = function() {
                                  window.close();
                                }
                              }
                            </script>
                          </body>
                        </html>
                      `)
                      printWindow.document.close()
                    }
                  }
                }}
                className="retro-btn retro-btn-accent flex-1 flex items-center justify-center gap-2"
              >
                <Printer size={18} />
                PRINT
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Gallery Modal */}
      {selectedImageIndex !== null && (
        <div 
          className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center"
          onClick={() => setSelectedImageIndex(null)}
        >
          <button
            onClick={() => setSelectedImageIndex(null)}
            className="absolute top-4 right-4 text-white p-2"
          >
            <X size={32} />
          </button>
          
          {selectedImageIndex > 0 && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                setSelectedImageIndex(selectedImageIndex - 1)
              }}
              className="absolute left-4 text-white p-2 bg-black/50 rounded-full"
            >
              <ChevronLeft size={32} />
            </button>
          )}
          
          <img
            src={allImages[selectedImageIndex]?.image_url}
            alt="Full size"
            className="max-w-full max-h-[90vh] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          
          {selectedImageIndex < allImages.length - 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation()
                setSelectedImageIndex(selectedImageIndex + 1)
              }}
              className="absolute right-4 text-white p-2 bg-black/50 rounded-full"
            >
              <ChevronRight size={32} />
            </button>
          )}
          
          <div className="absolute bottom-4 text-white text-sm">
            {selectedImageIndex + 1} / {allImages.length}
          </div>
        </div>
      )}

      {/* Asset Images */}
      <div className="retro-card mb-4">
        {allImages.length > 0 ? (
          <>
            {/* Main Image */}
            <img
              src={allImages[0].image_url}
              alt={asset.name}
              className="w-full h-48 object-cover rounded border-2 border-[var(--retro-primary)] cursor-pointer"
              onClick={() => setSelectedImageIndex(0)}
            />
            
            {/* Additional Images Thumbnails */}
            {allImages.length > 1 && (
              <div className="grid grid-cols-4 gap-2 mt-2">
                {allImages.slice(1).map((img, index) => (
                  <img
                    key={img.id}
                    src={img.image_url}
                    alt={`Additional ${index + 1}`}
                    className="w-full aspect-square object-cover rounded border border-[var(--retro-border)] cursor-pointer hover:border-[var(--retro-primary)]"
                    onClick={() => setSelectedImageIndex(index + 1)}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="w-full h-48 bg-[var(--retro-darker)] rounded border-2 border-[var(--retro-primary)] flex items-center justify-center">
            <Package size={64} className="text-gray-500" />
          </div>
        )}
      </div>

      {/* Status Badge */}
      <div className="flex justify-center mb-4">
        <span className={`text-lg px-4 py-2 rounded border-2 ${getStatusColor(asset.status)}`}>
          {asset.status.replace('_', ' ').toUpperCase()}
        </span>
      </div>

      {/* Asset Details */}
      <div className="retro-card space-y-4">
        <div className="flex items-center gap-3">
          <Hash size={20} className="text-[var(--retro-secondary)]" />
          <div>
            <p className="text-xs text-gray-400">SERIAL NUMBER</p>
            <p className="text-[var(--retro-primary)]">{asset.serial_number}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Tag size={20} className="text-[var(--retro-secondary)]" />
          <div>
            <p className="text-xs text-gray-400">CATEGORY</p>
            <p className="text-[var(--retro-primary)]">{asset.category.toUpperCase()}</p>
          </div>
        </div>

        {asset.location && (
          <div className="flex items-center gap-3">
            <MapPin size={20} className="text-[var(--retro-secondary)]" />
            <div>
              <p className="text-xs text-gray-400">LOCATION</p>
              <p className="text-[var(--retro-primary)]">{asset.location}</p>
            </div>
          </div>
        )}

        {asset.assigned_to && (
          <div className="flex items-center gap-3">
            <User size={20} className="text-[var(--retro-secondary)]" />
            <div>
              <p className="text-xs text-gray-400">ASSIGNED TO</p>
              <p className="text-[var(--retro-primary)]">{asset.assigned_to}</p>
            </div>
          </div>
        )}

        <div className="flex items-center gap-3">
          <Calendar size={20} className="text-[var(--retro-secondary)]" />
          <div>
            <p className="text-xs text-gray-400">ADDED ON</p>
            <p className="text-[var(--retro-primary)]">
              {new Date(asset.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>

        {asset.description && (
          <div>
            <p className="text-xs text-gray-400 mb-1">DESCRIPTION</p>
            <p className="text-gray-300">{asset.description}</p>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-3 mt-4">
        <button
          onClick={() => navigate(`/assets/${asset.id}/edit`)}
          className="retro-btn retro-btn-secondary flex-1 flex items-center justify-center gap-2"
        >
          <Edit size={18} />
          EDIT
        </button>
        {isAdmin && (
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="retro-btn flex-1 flex items-center justify-center gap-2 bg-gradient-to-b from-red-600 to-red-800 border-red-500"
          >
            <Trash2 size={18} />
            {deleting ? 'DELETING...' : 'DELETE'}
          </button>
        )}
      </div>
    </div>
  )
}
