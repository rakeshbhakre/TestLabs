import { useState, useRef } from 'react';
import usePIMStore from '/src/store/pimStore';
import { Card, CardContent, Typography, Box, Button, LinearProgress, Alert } from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { useSnackbar } from 'notistack';

export function ModelUpload() {
  const { setModel, setModelLoading, isModelLoading } = usePIMStore();
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);
  const { enqueueSnackbar } = useSnackbar();

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = async (file) => {
    if (!file.name.toLowerCase().endsWith('.glb')) {
      enqueueSnackbar('Please select a GLB file', { variant: 'error' });
      return;
    }

    setModelLoading(true);

    try {
      const url = URL.createObjectURL(file);

      // Create a basic model object - the GLBViewer will analyze it
      const model = {
        id: Date.now().toString(),
        name: file.name.replace('.glb', ''),
        geometry: {
          totalSurfaceArea: 0,
          totalVolume: 0,
          componentCount: 0,
          materialDistribution: { concrete: 0, steel: 0, glass: 0, other: 0 },
          structuralComplexityScore: 0,
          boundingBox: { width: 0, height: 0, depth: 0 },
        },
        meshes: [],
        uploadedAt: new Date(),
      };

      // The GLBViewer will call onAnalysisComplete to update the model with real data
      setModel(model, url);

      enqueueSnackbar('Model uploaded successfully', { variant: 'success' });
    } catch (error) {
      console.error('Upload error:', error);
      enqueueSnackbar('Failed to upload model', { variant: 'error' });
    } finally {
      setModelLoading(false);
    }
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" mb={2}>Model Upload</Typography>

        <Box
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          sx={{
            border: '2px dashed',
            borderColor: dragActive ? 'primary.main' : 'grey.300',
            borderRadius: 2,
            p: 4,
            textAlign: 'center',
            bgcolor: dragActive ? 'primary.50' : 'grey.50',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            '&:hover': {
              borderColor: 'primary.main',
              bgcolor: 'primary.50',
            },
          }}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".glb"
            onChange={handleFileSelect}
            style={{ display: 'none' }}
          />

          <CloudUploadIcon sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
          <Typography variant="h6" mb={1}>
            {dragActive ? 'Drop your GLB file here' : 'Upload Infrastructure Model'}
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={2}>
            Drag and drop a GLB file or click to browse
          </Typography>
          <Button variant="outlined" size="small">
            Choose File
          </Button>
        </Box>

        {isModelLoading && (
          <Box mt={2}>
            <Typography variant="body2" mb={1}>Processing model...</Typography>
            <LinearProgress />
          </Box>
        )}

        <Alert severity="info" sx={{ mt: 2 }}>
          <Typography variant="body2">
            Upload a GLB (GL Transmission Format Binary) file containing your infrastructure model.
            The system will automatically analyze geometry, materials, and structural complexity.
          </Typography>
        </Alert>
      </CardContent>
    </Card>
  );
}