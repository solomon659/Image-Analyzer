import { useState } from 'react'

function App() {
  const [imageUrl, setImageUrl] = useState(null)
  const [dimensions, setDimensions] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [isUploading, setIsUploading] = useState(false)

  async function handleImageChange(event) {
    const file = event.target.files[0]
    if (!file) return

    setImageUrl(URL.createObjectURL(file))
    setDimensions(null)
    setErrorMessage('')
    setIsUploading(true)

    const formData = new FormData()
    formData.append('file', file)

    try {
      const response = await fetch('http://127.0.0.1:8000/upload', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Upload failed.')
      }

      setDimensions(data)
    } catch (error) {
      setErrorMessage(`Upload failed: ${error.message}`)
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <main style={{ padding: '2rem', fontFamily: 'Arial, sans-serif' }}>
      <h1>My First React Image App</h1>
      <p>Select an image to preview it and get its dimensions from FastAPI.</p>

      <input
        type="file"
        accept="image/*"
        onChange={handleImageChange}
        disabled={isUploading}
      />

      {isUploading && <p>Uploading image...</p>}

      {imageUrl && (
        <img
          src={imageUrl}
          alt="Your selected image"
          style={{
            display: 'block',
            marginTop: '1rem',
            maxWidth: '100%',
            maxHeight: '400px',
          }}
        />
      )}

      {dimensions && (
        <p>
          Image size: {dimensions.width} × {dimensions.height} pixels
        </p>
      )}

      {errorMessage && <p style={{ color: 'red' }}>{errorMessage}</p>}
    </main>
  )
}

export default App