import { useState } from 'react'

function App() {
  const [selectedFile, setSelectedFile] = useState(null)
  const [imageUrl, setImageUrl] = useState(null)
  const [previewSize, setPreviewSize] = useState(null)
  const [result, setResult] = useState(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  function handleFileChange(event) {
    const file = event.target.files[0]

    setResult(null)
    setPreviewSize(null)
    setErrorMessage('')

    if (file) {
      setSelectedFile(file)
      setImageUrl(URL.createObjectURL(file))
    } else {
      setSelectedFile(null)
      setImageUrl(null)
    }
  }

  async function analyzeImage() {
    if (!selectedFile) return

    setIsAnalyzing(true)
    setResult(null)
    setErrorMessage('')

    const formData = new FormData()
    formData.append('file', selectedFile)

    try {
      const response = await fetch('http://127.0.0.1:8000/detect', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Image analysis failed.')
      }

      setResult(data)
    } catch (error) {
      setErrorMessage(`Analysis failed: ${error.message}`)
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <main
      style={{
        minHeight: '100vh',
        width: '100%',
        boxSizing: 'border-box',
        padding: '24px',
        background: '#e5e7eb',
        color: '#1f2937',
        fontFamily: 'Arial, sans-serif',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <section
        style={{
          width: '100%',
          maxWidth: '620px',
          boxSizing: 'border-box',
          padding: '24px',
          background: '#fff',
          borderRadius: '10px',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
        }}
      >
        <h1 style={{ textAlign: 'center', color: '#172554' }}>
          Upload Your Image
        </h1>

        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          disabled={isAnalyzing}
          style={{ width: '100%', boxSizing: 'border-box' }}
        />

        {selectedFile && (
          <>
            <h2 style={{ textAlign: 'center', color: '#172554' }}>
              Selected Image
            </h2>

            <div style={{ textAlign: 'center' }}>
              <p>Filename: {selectedFile.name}</p>

              {previewSize && (
                <p>
                  Dimensions: {previewSize.width} × {previewSize.height} pixels
                </p>
              )}

              <img
                src={imageUrl}
                alt="Selected image preview"
                onLoad={(event) =>
                  setPreviewSize({
                    width: event.currentTarget.naturalWidth,
                    height: event.currentTarget.naturalHeight,
                  })
                }
                style={{
                  display: 'block',
                  maxWidth: '100%',
                  maxHeight: '280px',
                  margin: '16px auto',
                  borderRadius: '6px',
                  objectFit: 'contain',
                }}
              />

              <button
                onClick={analyzeImage}
                disabled={isAnalyzing}
                style={{
                  padding: '10px 20px',
                  border: '0',
                  borderRadius: '5px',
                  background: '#172554',
                  color: '#fff',
                  cursor: isAnalyzing ? 'wait' : 'pointer',
                }}
              >
                {isAnalyzing ? 'Analyzing...' : 'Analyze Image'}
              </button>
            </div>
          </>
        )}

        {errorMessage && (
          <p style={{ color: '#b42318' }}>{errorMessage}</p>
        )}

        {result && (
          <section
            style={{
              marginTop: '24px',
              padding: '16px',
              borderRadius: '8px',
              background: '#edf4ff',
            }}
          >
            <h2 style={{ color: '#172554' }}>Backend Analysis Results</h2>
            <p>Filename: {result.filename}</p>
            <p>Width: {result.width} pixels</p>
            <p>Height: {result.height} pixels</p>
            <p>Channels: {result.channels}</p>

            <h2 style={{ color: '#172554' }}>YOLO Detection Results</h2>
            <p>Total objects detected: {result.total_objects}</p>

            {result.detections.length === 0 ? (
              <p>No objects detected.</p>
            ) : (
              <ul>
                {result.detections.map((detection, index) => (
                  <li key={`${detection.name}-${index}`}>
                    <strong>{detection.name}</strong> —{' '}
                    {(detection.confidence * 100).toFixed(2)}% confidence
                  </li>
                ))}
              </ul>
            )}

            <h3 style={{ color: '#172554' }}>Detection Image</h3>
            <img
              src={result.annotated_image}
              alt="Image with YOLO detection boxes and labels"
              style={{
                display: 'block',
                maxWidth: '100%',
                maxHeight: '400px',
                margin: '16px auto',
                borderRadius: '6px',
                objectFit: 'contain',
              }}
            />

            <p style={{ color: '#217a45', fontWeight: 'bold' }}>
              Image uploaded and analyzed successfully
            </p>
          </section>
        )}
      </section>
    </main>
  )
}

export default App