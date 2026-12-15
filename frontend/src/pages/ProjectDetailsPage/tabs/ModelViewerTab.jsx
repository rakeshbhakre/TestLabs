import { useState } from 'react'
import {
  Box,
  Card,
  CardContent,
  Typography,
  Alert,
  Paper,
  Chip,
  Stack,
  Button,
  Divider,
  List,
  ListItem,
  ListItemText,
} from '@mui/material'
import { Visibility, Info, Download } from '@mui/icons-material'
import { useSnackbar } from 'notistack'
import ModelViewer from '../../../components/ModelViewer/ModelViewer'

export default function ModelViewerTab({ project }) {
  const { enqueueSnackbar } = useSnackbar()

  if (!project?.assetModelId) {
    return (
      <Box>
        <Card sx={{ mb: 3, bgcolor: 'warning.light', borderLeft: '4px solid', borderColor: 'warning.main' }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Info color="warning" sx={{ fontSize: 32 }} />
              <Box>
                <Typography variant="h6" fontWeight={600}>
                  Model Not Uploaded
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Please upload a 3D model first in the Model Upload & Viewer tab
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Box>
    )
  }

  return (
    <Box>
      {/* Header */}
      <Card sx={{ mb: 3, bgcolor: 'info.light', borderLeft: '4px solid', borderColor: 'info.main' }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
            <Box>
              <Typography variant="h5" fontWeight={600} gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Visibility color="info" />
                Interactive 3D Model Viewer
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Explore your uploaded 3D model with interactive visualization. Click objects to inspect their properties and details.
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Main Viewer Area */}
      <Paper sx={{ mb: 3, overflow: 'hidden', borderRadius: 2 }}>
        <Box sx={{ minHeight: 600, bgcolor: '#f5f5f5' }}>
          <ModelViewer 
            file={`/api/model-file/${project.assetModelId}`}
            assetModelId={project.assetModelId}
          />
        </Box>
      </Paper>

      {/* Features Info */}
      <Card>
      
      </Card>

      {/* Model Info */}
      <Card sx={{ mt: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            Model Information
          </Typography>
          <Divider sx={{ my: 2 }} />
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <Box sx={{ flex: 1 }}>
              <Typography variant="caption" color="text.secondary">
                Model ID
              </Typography>
              <Typography variant="body2" fontFamily="monospace" sx={{ wordBreak: 'break-all' }}>
                {project.assetModelId}
              </Typography>
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography variant="caption" color="text.secondary">
                Project Name
              </Typography>
              <Typography variant="body2" fontWeight={500}>
                {project.name}
              </Typography>
            </Box>
          </Stack>
        </CardContent>
      </Card>

      {/* Tips */}
      <Alert severity="info" sx={{ mt: 3 }}>
        <Typography variant="body2">
          <strong>💡 Tip:</strong> Use this viewer to understand your model's structure before proceeding to geometry analysis and estimation. 
          Click different objects to see their properties and get familiar with your design.
        </Typography>
      </Alert>
    </Box>
  )
}
