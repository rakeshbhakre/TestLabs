import { AppBar as MuiAppBar, Toolbar, Typography, IconButton, Box } from '@mui/material'
import { Brightness4, Brightness7 } from '@mui/icons-material'
import { useTheme } from '../../theme/theme'
import { useNavigate } from 'react-router-dom'

export default function AppBar() {
  const { toggleMode, mode } = useTheme()
  const navigate = useNavigate()

  return (
    <MuiAppBar position="sticky" elevation={1}>
      <Toolbar>
        <Typography
          variant="h6"
          component="div"
          sx={{ flexGrow: 1, cursor: 'pointer', fontWeight: 600 }}
          onClick={() => navigate('/')}
        >
          TestLabs
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton onClick={toggleMode} color="inherit" aria-label="toggle theme">
            {mode === 'dark' ? <Brightness7 /> : <Brightness4 />}
          </IconButton>
        </Box>
      </Toolbar>
    </MuiAppBar>
  )
}

