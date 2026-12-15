import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  useTheme,
  useMediaQuery,
  Box,
  Divider,
  Chip,
  Typography,
} from '@mui/material'
import { useEffect, useRef } from 'react'
import {
  CloudUpload,
  Visibility,
  Analytics,
  Calculate,
  Build,
  Description,
  CheckCircle,
  Lock,
} from '@mui/icons-material'

const drawerWidth = 280

const tabs = [
  { id: 'upload', label: 'Model Upload & Viewer', icon: CloudUpload },
  { id: 'viewer', label: '3D Model Viewer', icon: Visibility },
  { id: 'analysis', label: 'Geometry Analysis', icon: Analytics },
  { id: 'estimation', label: 'BOQ & Estimation', icon: Calculate },
  { id: 'maintenance', label: 'Maintenance AI', icon: Build },
  { id: 'report', label: 'Report Export', icon: Description },
]

export default function Sidebar({ activeTab, onTabChange, open, onClose, project }) {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))
  const drawerRef = useRef(null)

  // Determine which tabs are unlocked
  const isTabUnlocked = (tabId) => {
    switch (tabId) {
      case 'upload':
        return true
      case 'viewer':
        return true
      case 'analysis':
        return true
      case 'estimation':
        return true
      case 'maintenance':
        return true
      case 'report':
        return true
      default:
        return false
    }
  }

  const isTabCompleted = (tabId) => {
    switch (tabId) {
      case 'upload':
        return !!project?.assetModelId
      case 'viewer':
        return !!project?.assetModelId
      case 'analysis':
        return !!project?.geometry
      case 'estimation':
        return !!project?.estimate
      case 'maintenance':
        return !!project?.maintenanceData
      case 'report':
        return false // Report is always available for download
      default:
        return false
    }
  }

  const drawerContent = (
    <Box sx={{ width: drawerWidth, pt: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ px: 2, mb: 3 }}>
        <Typography variant="h6" fontWeight={700} sx={{ color: 'primary.main' }}>
          Project Workflow
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Complete each step in sequence
        </Typography>
      </Box>
      
      <Divider sx={{ mb: 2 }} />

      <List sx={{ flex: 1, overflow: 'auto' }}>
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          const unlocked = isTabUnlocked(tab.id)
          const completed = isTabCompleted(tab.id)

          return (
            <ListItem key={tab.id} disablePadding>
              <ListItemButton
                selected={isActive}
                onClick={() => {
                  console.log('Tab clicked:', tab.id, 'Unlocked:', unlocked, 'Current tab:', activeTab)
                  if (unlocked) {
                    console.log('Calling onTabChange with:', tab.id)
                    onTabChange(tab.id)
                    if (isMobile) {
                      onClose()
                    }
                  }
                }}
                disabled={!unlocked}
                sx={{
                  '&.Mui-selected': {
                    backgroundColor: theme.palette.primary.main + '20',
                    borderLeft: `4px solid ${theme.palette.primary.main}`,
                  },
                  '&:hover': {
                    backgroundColor: unlocked ? theme.palette.action.hover : 'transparent',
                  },
                  '&.Mui-disabled': {
                    opacity: 0.6,
                  },
                  position: 'relative',
                  mb: 1,
                }}
              >
                <ListItemIcon sx={{ position: 'relative' }}>
                  <Icon color={isActive ? 'primary' : 'inherit'} />
                  {completed && (
                    <CheckCircle
                      sx={{
                        position: 'absolute',
                        bottom: -4,
                        right: -4,
                        width: 16,
                        height: 16,
                        color: 'success.main',
                        backgroundColor: 'background.paper',
                        borderRadius: '50%',
                      }}
                    />
                  )}
                </ListItemIcon>
                <ListItemText
                  primary={tab.label}
                  primaryTypographyProps={{
                    fontWeight: isActive ? 600 : 500,
                    fontSize: '0.9rem',
                  }}
                />
                {!unlocked && <Lock sx={{ fontSize: 16, ml: 1, opacity: 0.5 }} />}
              </ListItemButton>
            </ListItem>
          )
        })}
      </List>

      <Divider sx={{ mt: 2, mb: 2 }} />
      
      <Box sx={{ px: 2, pb: 2 }}>
        <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>
          Status
        </Typography>
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          {isTabCompleted('upload') && <Chip label="Model" size="small" color="success" variant="outlined" />}
          {isTabCompleted('analysis') && <Chip label="Geometry" size="small" color="success" variant="outlined" />}
          {isTabCompleted('estimation') && <Chip label="Estimate" size="small" color="success" variant="outlined" />}
        </Box>
      </Box>
    </Box>
  )

  if (isMobile) {
    return (
      <Drawer
        ref={drawerRef}
        anchor="left"
        open={open}
        onClose={onClose}
        ModalProps={{
          keepMounted: false,
          disableEnforceFocus: false,
        }}
        slotProps={{
          backdrop: {
            sx: { bgcolor: 'rgba(0, 0, 0, 0.5)' },
          },
        }}
      >
        {drawerContent}
      </Drawer>
    )
  }

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          borderRight: `1px solid ${theme.palette.divider}`,
          top: 64,
          height: 'calc(100vh - 64px)',
        },
      }}
    >
      {drawerContent}
    </Drawer>
  )
}