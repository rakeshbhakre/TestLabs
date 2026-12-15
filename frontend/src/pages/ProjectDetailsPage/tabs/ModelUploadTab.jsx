// ProjectDetailsPage/tabs/ModelUploadTab.jsx
import { useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  LinearProgress,
  Alert,
  alpha,
  Paper,
} from '@mui/material'
import { CloudUpload, CheckCircle, FileUpload } from '@mui/icons-material'
import { useSnackbar } from 'notistack'
import ModelViewer from '../../../components/ModelViewer/ModelViewer'
import { uploadModel } from '../../../api/endpoints'
import useProjectStore from '../../../store/useProjectStore'

export default function ModelUploadTab({ project, onNext }) {
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [file, setFile] = useState(null)
  const { enqueueSnackbar } = useSnackbar()
  const updateProject = useProjectStore((state) => state.updateProject)

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0]
    if (selectedFile) {
      if (!selectedFile.name.match(/\.(glb|gltf)$/i)) {
        enqueueSnackbar('Please select a .glb or .gltf file', { variant: 'error' })
        return
      }
      setFile(selectedFile)
    }
  }

  const handleUpload = async () => {
    if (!file) {
      enqueueSnackbar('Please select a file first', { variant: 'warning' })
      return
    }

    setUploading(true)
    setUploadProgress(0)

    try {
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + 10
        })
      }, 200)

      const response = await uploadModel(project._id, file)
      clearInterval(progressInterval)
      setUploadProgress(100)

      await updateProject(project._id, {
        assetModelId: response.data.assetModelId,
        file: response.data.file,
      })

      enqueueSnackbar('Model uploaded successfully', { variant: 'success' })
      setFile(null)

      await new Promise((resolve) => setTimeout(resolve, 100))

      if (onNext) {
        setTimeout(() => {
          onNext('analysis')
        }, 500)
      }
    } catch (error) {
      enqueueSnackbar(error.message || 'Failed to upload model', { variant: 'error' })
    } finally {
      setUploading(false)
      setTimeout(() => setUploadProgress(0), 1000)
    }
  }

  return (
    <Box>
      {/* Upload Section */}
      <Card sx={{ mb: 4, overflow: 'visible' }}>
        <CardContent sx={{ p: 4 }}>
          <Box sx={{ display: 'flex', alignItems: 'start', gap: 2, mb: 4 }}>
            <Box
              sx={{
                p: 1.5,
                borderRadius: 2,
                bgcolor: (theme) => alpha(theme.palette.primary.main, 0.1),
              }}
            >
              <CloudUpload sx={{ fontSize: 28, color: 'primary.main' }} />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h5" fontWeight={700} gutterBottom>
                Upload 3D Model
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Upload a 3D model file (.glb or .gltf) to begin analysis and estimation
              </Typography>
            </Box>
          </Box>

          {!project.assetModelId && (
            <Paper
              variant="outlined"
              sx={{
                p: 6,
                textAlign: 'center',
                borderStyle: 'dashed',
                borderWidth: 2,
                borderColor: file ? 'primary.main' : 'divider',
                bgcolor: (theme) => alpha(theme.palette.primary.main, file ? 0.05 : 0),
                transition: 'all 0.2s',
              }}
            >
              <FileUpload sx={{ fontSize: 64, color: 'text.secondary', mb: 2, opacity: 0.5 }} />
              <Typography variant="h6" fontWeight={600} gutterBottom>
                {file ? file.name : 'Select a file to upload'}
              </Typography>
              {file && (
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </Typography>
              )}
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 3 }}>
                <Button
                  variant="outlined"
                  component="label"
                  size="large"
                  disabled={uploading}
                  sx={{ minWidth: 140 }}
                >
                  Choose File
                  <input type="file" hidden accept=".glb,.gltf" onChange={handleFileChange} />
                </Button>
                <Button
                  variant="contained"
                  size="large"
                  onClick={handleUpload}
                  disabled={!file || uploading}
                  sx={{ minWidth: 140 }}
                >
                  {uploading ? 'Uploading...' : 'Upload'}
                </Button>
              </Box>
            </Paper>
          )}

          {uploading && (
            <Box sx={{ mt: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  Uploading model...
                </Typography>
                <Typography variant="body2" fontWeight={600} color="primary">
                  {uploadProgress}%
                </Typography>
              </Box>
              <LinearProgress variant="determinate" value={uploadProgress} sx={{ height: 8, borderRadius: 4 }} />
            </Box>
          )}

          {project.assetModelId && (
            <Alert
              severity="success"
              icon={<CheckCircle />}
              sx={{ mt: 3 }}
            >
              Model uploaded successfully. You can now proceed to analysis.
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Model Viewer */}
      {project.assetModelId && project.file && (
        <>
          <ModelViewer file={`/api/model-file/${project.assetModelId}`} assetModelId={project.assetModelId} />

          <Box sx={{ mt: 4, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            <Button variant="outlined" size="large" onClick={() => setFile(null)}>
              Upload Different Model
            </Button>
            <Button variant="contained" size="large" onClick={() => onNext('analysis')}>
              Proceed to Analysis →
            </Button>
          </Box>
        </>
      )}
    </Box>
  )
}