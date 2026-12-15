import { Suspense, useState, useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Environment, useGLTF, PerspectiveCamera, ContactShadows, GizmoHelper, GizmoViewport } from '@react-three/drei'
import {
  Box,
  Typography,
  CircularProgress,
  Paper,
  Chip,
  Stack,
  Button,
  IconButton,
  Tooltip,
  Slider,
  ToggleButton,
  ToggleButtonGroup,
  Divider,
  alpha,
  Card,
  CardContent,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Collapse,
} from '@mui/material'
import {
  Visibility,
  VisibilityOff,
  Restore,
  CenterFocusStrong,
  GridOn,
  WbSunny,
  DarkMode,
  Layers,
  ZoomIn,
  ZoomOut,
  ThreeSixty,
  Straighten,
  ColorLens,
  Settings,
  Fullscreen,
  FullscreenExit,
  PhotoCamera,
  VideoLibrary,
  ViewInAr,
  Close,
  ExpandMore,
  Timeline,
} from '@mui/icons-material'
import * as THREE from 'three'
import { formatFileSize } from '../../utils/formatters'

function Model({ url, onError, onSelect, selectedObject, onLoad, wireframe, explodeValue }) {
  const ref = useRef()
  const modelRef = useRef()
  const raycasterRef = useRef(new THREE.Raycaster())
  const mouseRef = useRef(new THREE.Vector2())
  const { camera } = useThree()
  const originalPositions = useRef(new Map())

  useEffect(() => {
    if (url) {
      fetch(url)
        .then((res) => {
          if (!res.ok) throw new Error('Failed to fetch model')
          onLoad && onLoad()
        })
        .catch((err) => {
          if (onError) onError(err)
        })
    }
  }, [url, onError, onLoad])

  const handleClick = (event) => {
    const canvas = event.target.parentElement
    const rect = canvas.getBoundingClientRect()
    mouseRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    mouseRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1

    raycasterRef.current.setFromCamera(mouseRef.current, camera)
    const intersects = raycasterRef.current.intersectObjects(modelRef.current.children, true)

    if (intersects.length > 0) {
      const clicked = intersects[0].object
      
      const details = {
        name: clicked.name || 'Unnamed Object',
        type: clicked.type,
        position: clicked.position,
        rotation: clicked.rotation,
        scale: clicked.scale,
        geometry: clicked.geometry ? {
          type: clicked.geometry.type,
          vertexCount: clicked.geometry.attributes.position?.count || 0,
          boundingBox: clicked.geometry.boundingBox,
        } : null,
        material: clicked.material ? {
          type: clicked.material.type,
          color: clicked.material.color?.getHexString?.(),
          transparent: clicked.material.transparent,
          opacity: clicked.material.opacity,
        } : null,
        uuid: clicked.uuid,
      }

      onSelect(clicked, details)
    }
  }

  try {
    const { scene } = useGLTF(url)
    
    useEffect(() => {
      modelRef.current = scene
      
      // Store original positions for explode effect
      scene.traverse((child) => {
        if (child.isMesh) {
          originalPositions.current.set(child.uuid, child.position.clone())
          if (wireframe) {
            child.material.wireframe = true
          }
        }
      })

      return () => {
        scene.traverse((child) => {
          if (child.isMesh) {
            child.material.wireframe = false
          }
        })
      }
    }, [scene, wireframe])

    // Apply explode effect
    useFrame(() => {
      if (modelRef.current && explodeValue > 0) {
        modelRef.current.traverse((child) => {
          if (child.isMesh) {
            const originalPos = originalPositions.current.get(child.uuid)
            if (originalPos) {
              const center = new THREE.Vector3()
              modelRef.current.getWorldPosition(center)
              const direction = originalPos.clone().sub(center).normalize()
              child.position.copy(originalPos).add(direction.multiplyScalar(explodeValue * 2))
            }
          }
        })
      } else if (modelRef.current && explodeValue === 0) {
        modelRef.current.traverse((child) => {
          if (child.isMesh) {
            const originalPos = originalPositions.current.get(child.uuid)
            if (originalPos) {
              child.position.copy(originalPos)
            }
          }
        })
      }
    })

    return (
      <group ref={ref} onClick={handleClick}>
        <primitive object={scene} />
      </group>
    )
  } catch (error) {
    console.error('Error loading model:', error)
    if (onError) onError(error)
    return null
  }
}

function HighlightController({ selectedObject }) {
  const prevSelectedRef = useRef(null)

  useFrame(() => {
    // Reset previous selection
    if (prevSelectedRef.current && prevSelectedRef.current !== selectedObject) {
      if (prevSelectedRef.current.material) {
        if (Array.isArray(prevSelectedRef.current.material)) {
          prevSelectedRef.current.material.forEach((mat) => {
            mat.emissive?.setHex?.(0x000000)
          })
        } else {
          prevSelectedRef.current.material.emissive?.setHex?.(0x000000)
        }
      }
    }

    // Highlight new selection
    if (selectedObject && selectedObject !== prevSelectedRef.current) {
      if (selectedObject.material) {
        if (Array.isArray(selectedObject.material)) {
          selectedObject.material.forEach((mat) => {
            mat.emissive?.setHex?.(0x2563eb)
          })
        } else {
          selectedObject.material.emissive?.setHex?.(0x2563eb)
        }
      }
    }

    prevSelectedRef.current = selectedObject
  })

  return null
}

function ModelViewerCanvas({ 
  modelUrl, 
  onLoad, 
  onError, 
  onSelect, 
  selectedObject, 
  wireframe, 
  showGrid,
  lighting,
  backgroundColor,
  explodeValue,
}) {
  return (
    <Canvas
      camera={{ position: [8, 8, 8], fov: 45 }}
      style={{ 
        width: '100%', 
        height: '100%', 
        cursor: 'pointer',
        background: backgroundColor,
      }}
      shadows
    >
      {/* Lighting Setup */}
      {lighting === 'studio' && (
        <>
          <ambientLight intensity={0.4} />
          <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
          <directionalLight position={[-10, 5, -5]} intensity={0.5} />
          <pointLight position={[0, 10, 0]} intensity={0.3} />
        </>
      )}
      {lighting === 'outdoor' && (
        <>
          <ambientLight intensity={0.6} />
          <directionalLight position={[5, 10, 7.5]} intensity={1.5} castShadow />
          <hemisphereLight skyColor="#87CEEB" groundColor="#362907" intensity={0.5} />
        </>
      )}
      {lighting === 'dramatic' && (
        <>
          <ambientLight intensity={0.2} />
          <spotLight position={[10, 15, 10]} angle={0.3} intensity={2} castShadow />
          <pointLight position={[-10, -10, -10]} intensity={0.3} color="#4a90e2" />
        </>
      )}

      <Environment preset="city" />
      
      {showGrid && (
        <>
          <gridHelper args={[20, 20, '#6366f1', '#374151']} />
          <ContactShadows 
            position={[0, -0.5, 0]} 
            opacity={0.4} 
            scale={20} 
            blur={2} 
            far={10}
          />
        </>
      )}
      
      <HighlightController selectedObject={selectedObject} />
      
      <Suspense fallback={null}>
        <Model 
          url={modelUrl} 
          onError={onError} 
          onSelect={onSelect} 
          selectedObject={selectedObject} 
          onLoad={onLoad}
          wireframe={wireframe}
          explodeValue={explodeValue}
        />
      </Suspense>
      
      <OrbitControls 
        enableDamping 
        dampingFactor={0.05} 
        autoRotate={false}
        maxPolarAngle={Math.PI / 1.5}
        minDistance={2}
        maxDistance={50}
      />

      <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
        <GizmoViewport axisColors={['#ef4444', '#10b981', '#3b82f6']} labelColor="white" />
      </GizmoHelper>
    </Canvas>
  )
}

export default function ModelViewer({ file, assetModelId }) {
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedObject, setSelectedObject] = useState(null)
  const [objectDetails, setObjectDetails] = useState(null)
  const [wireframe, setWireframe] = useState(false)
  const [showDetails, setShowDetails] = useState(false)
  const [showGrid, setShowGrid] = useState(true)
  const [lighting, setLighting] = useState('studio')
  const [backgroundColor, setBackground] = useState('linear-gradient(135deg, #1e293b 0%, #0f172a 100%)')
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [autoRotate, setAutoRotate] = useState(false)
  const [explodeValue, setExplodeValue] = useState(0)
  const [settingsAnchor, setSettingsAnchor] = useState(null)
  const [showMeasurements, setShowMeasurements] = useState(false)
  const viewerRef = useRef(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false)
    }, 2000)
    return () => clearTimeout(timer)
  }, [file])

  const handleSelectObject = (object, details) => {
    setSelectedObject(object)
    setObjectDetails(details)
    setShowDetails(true)
  }

  const handleResetView = () => {
    setSelectedObject(null)
    setObjectDetails(null)
    setShowDetails(false)
    setExplodeValue(0)
  }

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      viewerRef.current?.requestFullscreen()
      setIsFullscreen(true)
    } else {
      document.exitFullscreen()
      setIsFullscreen(false)
    }
  }

  const handleScreenshot = () => {
    // Screenshot functionality would capture canvas
    console.log('Screenshot captured')
  }

  if (!file || !assetModelId) {
    return (
      <Paper
        sx={{
          p: 6,
          textAlign: 'center',
          minHeight: 400,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: (theme) => `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
          border: '1px dashed',
          borderColor: 'divider',
        }}
      >
        <ViewInAr sx={{ fontSize: 80, color: 'text.secondary', mb: 2, opacity: 0.3 }} />
        <Typography variant="h6" color="text.secondary">
          No model uploaded yet
        </Typography>
      </Paper>
    )
  }

  const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000'
  const modelUrl = file.url || (file.storageProvider === 's3' ? file.url : `${baseURL}/api/model-file/${assetModelId}`)

  return (
    <Box sx={{ width: '100%' }}>
      {/* Advanced Header */}
      <Card sx={{ mb: 3, border: '1px solid', borderColor: 'divider' }}>
        <CardContent sx={{ p: 2.5 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor: (theme) => alpha(theme.palette.primary.main, 0.1),
                }}
              >
                <ViewInAr sx={{ fontSize: 24, color: 'primary.main' }} />
              </Box>
              <Box>
                <Typography variant="h6" fontWeight={700}>
                  {file.originalName || '3D Model Viewer'}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {formatFileSize(file.sizeBytes)} • Interactive Visualization
                </Typography>
              </Box>
            </Box>

            {/* Quick Actions */}
            <Stack direction="row" spacing={1} flexWrap="wrap">
              <Tooltip title="Screenshot">
                <IconButton size="small" onClick={handleScreenshot}>
                  <PhotoCamera fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}>
                <IconButton size="small" onClick={handleToggleFullscreen}>
                  {isFullscreen ? <FullscreenExit fontSize="small" /> : <Fullscreen fontSize="small" />}
                </IconButton>
              </Tooltip>
              <Tooltip title="Settings">
                <IconButton size="small" onClick={(e) => setSettingsAnchor(e.currentTarget)}>
                  <Settings fontSize="small" />
                </IconButton>
              </Tooltip>
              <Button
                variant="outlined"
                size="small"
                onClick={handleResetView}
                startIcon={<Restore />}
              >
                Reset
              </Button>
            </Stack>
          </Box>
        </CardContent>
      </Card>

      {/* Main Viewer Container */}
      <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', lg: 'row' } }}>
        {/* 3D Viewer */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {/* Toolbar */}
          <Paper
            sx={{
              p: 2,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 2,
              flexWrap: 'wrap',
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            {/* View Controls */}
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
              <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ mr: 1 }}>
                VIEW
              </Typography>
              <ToggleButtonGroup
                size="small"
                value={lighting}
                exclusive
                onChange={(e, val) => val && setLighting(val)}
              >
                <ToggleButton value="studio">
                  <Tooltip title="Studio Lighting">
                    <WbSunny fontSize="small" />
                  </Tooltip>
                </ToggleButton>
                <ToggleButton value="outdoor">
                  <Tooltip title="Outdoor Lighting">
                    <Layers fontSize="small" />
                  </Tooltip>
                </ToggleButton>
                <ToggleButton value="dramatic">
                  <Tooltip title="Dramatic Lighting">
                    <DarkMode fontSize="small" />
                  </Tooltip>
                </ToggleButton>
              </ToggleButtonGroup>

              <Divider orientation="vertical" flexItem sx={{ mx: 1 }} />

              <Tooltip title={showGrid ? 'Hide Grid' : 'Show Grid'}>
                <IconButton size="small" onClick={() => setShowGrid(!showGrid)} color={showGrid ? 'primary' : 'default'}>
                  <GridOn fontSize="small" />
                </IconButton>
              </Tooltip>

              <Tooltip title={wireframe ? 'Solid View' : 'Wireframe'}>
                <IconButton size="small" onClick={() => setWireframe(!wireframe)} color={wireframe ? 'primary' : 'default'}>
                  {wireframe ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                </IconButton>
              </Tooltip>

              <Tooltip title={showMeasurements ? 'Hide Measurements' : 'Show Measurements'}>
                <IconButton 
                  size="small" 
                  onClick={() => setShowMeasurements(!showMeasurements)} 
                  color={showMeasurements ? 'primary' : 'default'}
                >
                  <Straighten fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>

            {/* Explode Slider */}
            {explodeValue > 0 && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 200 }}>
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  EXPLODE
                </Typography>
                <Slider
                  size="small"
                  value={explodeValue}
                  onChange={(e, val) => setExplodeValue(val)}
                  min={0}
                  max={5}
                  step={0.1}
                  sx={{ flex: 1 }}
                />
                <Typography variant="caption" fontWeight={600} sx={{ minWidth: 30 }}>
                  {explodeValue.toFixed(1)}
                </Typography>
              </Box>
            )}
          </Paper>

          {/* Viewer */}
          <Paper
            ref={viewerRef}
            sx={{
              position: 'relative',
              overflow: 'hidden',
              height: { xs: 500, md: 600 },
              borderRadius: 2,
              background: backgroundColor,
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            {loading && !error && (
              <Box
                sx={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  zIndex: 10,
                  textAlign: 'center',
                }}
              >
                <CircularProgress size={60} thickness={4} />
                <Typography variant="body2" color="white" sx={{ mt: 2 }}>
                  Loading 3D Model...
                </Typography>
              </Box>
            )}
            
            {error ? (
              <Box
                sx={{
                  p: 4,
                  textAlign: 'center',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Typography variant="body1" color="error">
                  Failed to load model: {error?.message || 'Unknown error'}
                </Typography>
              </Box>
            ) : (
              <ModelViewerCanvas
                modelUrl={modelUrl}
                onLoad={() => setLoading(false)}
                onError={(err) => {
                  setError(err)
                  setLoading(false)
                }}
                onSelect={handleSelectObject}
                selectedObject={selectedObject}
                wireframe={wireframe}
                showGrid={showGrid}
                lighting={lighting}
                backgroundColor={backgroundColor}
                explodeValue={explodeValue}
              />
            )}
            
            {/* Controls Overlay */}
            <Box
              sx={{
                position: 'absolute',
                bottom: 16,
                left: 16,
                background: 'rgba(0, 0, 0, 0.75)',
                backdropFilter: 'blur(10px)',
                color: 'white',
                p: 2,
                borderRadius: 2,
                maxWidth: 280,
              }}
            >
              <Typography variant="caption" fontWeight={600} sx={{ display: 'block', mb: 1, color: '#60a5fa' }}>
                NAVIGATION CONTROLS
              </Typography>
              <Stack spacing={0.5}>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                  🖱️ <strong>Left Click + Drag</strong> - Rotate view
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                  🖱️ <strong>Right Click + Drag</strong> - Pan view
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                  🔍 <strong>Scroll Wheel</strong> - Zoom in/out
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.9)' }}>
                  👆 <strong>Click Object</strong> - View details
                </Typography>
              </Stack>
            </Box>

            {/* Selection Badge */}
            {selectedObject && (
              <Chip
                label={`Selected: ${objectDetails?.name || 'Object'}`}
                onDelete={handleResetView}
                color="primary"
                sx={{
                  position: 'absolute',
                  top: 16,
                  left: 16,
                  fontWeight: 600,
                  bgcolor: 'rgba(37, 99, 235, 0.9)',
                  backdropFilter: 'blur(10px)',
                }}
              />
            )}

            {/* Stats Badge */}
            {objectDetails && (
              <Box
                sx={{
                  position: 'absolute',
                  top: 16,
                  right: 16,
                  background: 'rgba(0, 0, 0, 0.75)',
                  backdropFilter: 'blur(10px)',
                  color: 'white',
                  p: 1.5,
                  borderRadius: 1.5,
                  minWidth: 180,
                }}
              >
                <Typography variant="caption" fontWeight={600} sx={{ color: '#60a5fa', display: 'block', mb: 1 }}>
                  QUICK STATS
                </Typography>
                <Typography variant="caption" sx={{ display: 'block', color: 'rgba(255,255,255,0.9)' }}>
                  Vertices: {objectDetails.geometry?.vertexCount?.toLocaleString() || 'N/A'}
                </Typography>
                <Typography variant="caption" sx={{ display: 'block', color: 'rgba(255,255,255,0.9)' }}>
                  Type: {objectDetails.type || 'N/A'}
                </Typography>
              </Box>
            )}
          </Paper>

          {/* Advanced Controls */}
          <Paper sx={{ p: 2, border: '1px solid', borderColor: 'divider' }}>
            <Stack spacing={2}>
              <Box>
                <Typography variant="caption" color="text.secondary" fontWeight={600} gutterBottom>
                  EXPLODE VIEW
                </Typography>
                <Slider
                  value={explodeValue}
                  onChange={(e, val) => setExplodeValue(val)}
                  min={0}
                  max={5}
                  step={0.1}
                  marks={[
                    { value: 0, label: 'Normal' },
                    { value: 2.5, label: 'Medium' },
                    { value: 5, label: 'Full' },
                  ]}
                  valueLabelDisplay="auto"
                />
              </Box>
            </Stack>
          </Paper>
        </Box>

        {/* Details Panel */}
        {showDetails && objectDetails && (
          <Card
            sx={{
              width: { xs: '100%', lg: 360 },
              display: 'flex',
              flexDirection: 'column',
              maxHeight: { xs: 'auto', lg: 'calc(100vh - 250px)' },
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            <CardContent sx={{ p: 0, flex: 1, overflow: 'auto' }}>
              {/* Header */}
              <Box
                sx={{
                  p: 2.5,
                  background: (theme) => `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                  color: 'white',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Box>
                  <Typography variant="h6" fontWeight={700}>
                    Object Details
                  </Typography>
                  <Typography variant="caption" sx={{ opacity: 0.9 }}>
                    {objectDetails.name}
                  </Typography>
                </Box>
                <IconButton size="small" onClick={handleResetView} sx={{ color: 'white' }}>
                  <Close fontSize="small" />
                </IconButton>
              </Box>

              {/* Content */}
              <Box sx={{ p: 2.5 }}>
                <Stack spacing={3}>
                  {/* Basic Info */}
                  <Box>
                    <Typography variant="subtitle2" fontWeight={700} gutterBottom sx={{ color: 'primary.main' }}>
                      BASIC INFORMATION
                    </Typography>
                    <Stack spacing={1.5}>
                      <Box>
                        <Typography variant="caption" color="text.secondary" fontWeight={500}>
                          Object Type
                        </Typography>
                        <Typography variant="body2" fontWeight={600}>
                          {objectDetails.type}
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="text.secondary" fontWeight={500}>
                          UUID
                        </Typography>
                        <Typography variant="body2" fontFamily="monospace" sx={{ fontSize: '0.75rem' }}>
                          {objectDetails.uuid.substring(0, 16)}...
                        </Typography>
                      </Box>
                    </Stack>
                  </Box>

                  <Divider />

                  {/* Transform */}
                  <Box>
                    <Typography variant="subtitle2" fontWeight={700} gutterBottom sx={{ color: 'primary.main' }}>
                      TRANSFORM
                    </Typography>
                    <Stack spacing={1.5}>
                      <Box>
                        <Typography variant="caption" color="text.secondary" fontWeight={500}>
                          Position (X, Y, Z)
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                          <Chip label={`X: ${objectDetails.position.x.toFixed(2)}`} size="small" variant="outlined" />
                          <Chip label={`Y: ${objectDetails.position.y.toFixed(2)}`} size="small" variant="outlined" />
                          <Chip label={`Z: ${objectDetails.position.z.toFixed(2)}`} size="small" variant="outlined" />
                        </Box>
                      </Box>
                      <Box>
                        <Typography variant="caption" color="text.secondary" fontWeight={500}>
                          Scale (X, Y, Z)
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                          <Chip label={`X: ${objectDetails.scale.x.toFixed(2)}`} size="small" variant="outlined" color="info" />
                          <Chip label={`Y: ${objectDetails.scale.y.toFixed(2)}`} size="small" variant="outlined" color="info" />
                          <Chip label={`Z: ${objectDetails.scale.z.toFixed(2)}`} size="small" variant="outlined" color="info" />
                        </Box>
                      </Box>
                    </Stack>
                  </Box>

                  {/* Geometry */}
                  {objectDetails.geometry && (
                    <>
                      <Divider />
                      <Box>
                        <Typography variant="subtitle2" fontWeight={700} gutterBottom sx={{ color: 'primary.main' }}>
                          GEOMETRY
                        </Typography>
                        <Stack spacing={1.5}>
                          <Box>
                            <Typography variant="caption" color="text.secondary" fontWeight={500}>
                              Type
                            </Typography>
                            <Typography variant="body2" fontWeight={600}>
                              {objectDetails.geometry.type}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="caption" color="text.secondary" fontWeight={500}>
                              Vertex Count
                            </Typography>
                            <Typography variant="h6" fontWeight={700} color="success.main">
                              {objectDetails.geometry.vertexCount.toLocaleString()}
                            </Typography>
                          </Box>
                        </Stack>
                      </Box>
                    </>
                  )}

                  {/* Material */}
                  {objectDetails.material && (
                    <>
                      <Divider />
                      <Box>
                        <Typography variant="subtitle2" fontWeight={700} gutterBottom sx={{ color: 'primary.main' }}>
                          MATERIAL
                        </Typography>
                        <Stack spacing={1.5}>
                          <Box>
                            <Typography variant="caption" color="text.secondary" fontWeight={500}>
                              Material Type
                            </Typography>
                            <Typography variant="body2" fontWeight={600}>
                              {objectDetails.material.type}
                            </Typography>
                          </Box>
                          {objectDetails.material.color && (
                            <Box>
                              <Typography variant="caption" color="text.secondary" fontWeight={500}>
                                Color
                              </Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 0.5 }}>
                                <Box
                                  sx={{
                                    width: 40,
                                    height: 40,
                                    backgroundColor: `#${objectDetails.material.color}`,
                                    borderRadius: 1,
                                    border: '2px solid',
                                    borderColor: 'divider',
                                    boxShadow: 2,
                                  }}
                                />
                                <Box>
                                  <Typography variant="body2" fontFamily="monospace" fontWeight={600}>
                                    #{objectDetails.material.color}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    HEX Color
                                  </Typography>
                                </Box>
                              </Box>
                            </Box>
                          )}
                          {objectDetails.material.opacity !== undefined && (
                            <Box>
                              <Typography variant="caption" color="text.secondary" fontWeight={500}>
                                Opacity
                              </Typography>
                              <Typography variant="body2" fontWeight={600}>
                                {(objectDetails.material.opacity * 100).toFixed(0)}%
                              </Typography>
                            </Box>
                          )}
                        </Stack>
                      </Box>
                    </>
                  )}
                </Stack>

                {/* Actions */}
                <Box sx={{ mt: 3 }}>
                  <Button
                    variant="outlined"
                    size="small"
                    fullWidth
                    onClick={() => {
                      const text = JSON.stringify(objectDetails, null, 2)
                      navigator.clipboard.writeText(text)
                    }}
                    startIcon={<Timeline />}
                  >
                    Copy All Details
                  </Button>
                </Box>
              </Box>
            </CardContent>
          </Card>
        )}
      </Box>

      {/* Settings Menu */}
      <Menu
        anchorEl={settingsAnchor}
        open={Boolean(settingsAnchor)}
        onClose={() => setSettingsAnchor(null)}
      >
        <MenuItem onClick={() => { setBackground('linear-gradient(135deg, #1e293b 0%, #0f172a 100%)'); setSettingsAnchor(null); }}>
          <ListItemIcon>
            <DarkMode fontSize="small" />
          </ListItemIcon>
          <ListItemText>Dark Background</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => { setBackground('linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)'); setSettingsAnchor(null); }}>
          <ListItemIcon>
            <WbSunny fontSize="small" />
          </ListItemIcon>
          <ListItemText>Light Background</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => { setBackground('linear-gradient(135deg, #667eea 0%, #764ba2 100%)'); setSettingsAnchor(null); }}>
          <ListItemIcon>
            <ColorLens fontSize="small" />
          </ListItemIcon>
          <ListItemText>Gradient Background</ListItemText>
        </MenuItem>
      </Menu>
    </Box>
  )
}