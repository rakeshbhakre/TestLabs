import { useState } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Box,
} from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useSnackbar } from 'notistack'
import { projectSchema } from '../../utils/validators'
import useProjectStore from '../../store/useProjectStore'
import { useNavigate } from 'react-router-dom'

const regionCodes = [
  { value: 'IN-PN', label: 'Pune, India' },
  { value: 'IN-MH', label: 'Mumbai, India' },
  { value: 'IN-DL', label: 'Delhi, India' },
  { value: 'IN-BL', label: 'Bangalore, India' },
  { value: 'IN-CH', label: 'Chennai, India' },
]

export default function CreateProjectDialog({ open, onClose }) {
  const [loading, setLoading] = useState(false)
  const addProject = useProjectStore((state) => state.addProject)
  const navigate = useNavigate()
  const { enqueueSnackbar } = useSnackbar()

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    control,
  } = useForm({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      title: '',
      description: '',
      regionCode: 'IN-PN',
      qualityTier: 'standard',
    },
    mode: 'onChange',
  })

  const fetchProjects = useProjectStore((state) => state.fetchProjects)

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      const project = await addProject(data)
      // Refresh projects list to ensure sync
      await fetchProjects()
      reset()
      onClose()
      enqueueSnackbar('Project created successfully', { variant: 'success' })
      navigate(`/dashboard/${project._id}`)
    } catch (error) {
      console.error('Error creating project:', error)
      enqueueSnackbar(error.message || 'Failed to create project', { variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    reset()
    onClose()
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogTitle>Create New Project</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            <TextField
              label="Project Title"
              fullWidth
              required
              {...register('title')}
              error={!!errors.title}
              helperText={errors.title?.message}
            />

            <TextField
              label="Description"
              fullWidth
              multiline
              rows={3}
              {...register('description')}
              error={!!errors.description}
              helperText={errors.description?.message}
            />

            <Controller
              name="regionCode"
              control={control}
              defaultValue="IN-PN"
              render={({ field }) => (
                <TextField
                  select
                  label="Region Code"
                  fullWidth
                  required
                  {...field}
                  error={!!errors.regionCode}
                  helperText={errors.regionCode?.message}
                >
                  {regionCodes.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />

            <Controller
              name="qualityTier"
              control={control}
              defaultValue="standard"
              render={({ field }) => (
                <TextField
                  select
                  label="Quality Tier"
                  fullWidth
                  required
                  {...field}
                  error={!!errors.qualityTier}
                  helperText={errors.qualityTier?.message}
                >
                  <MenuItem value="economy">Economy</MenuItem>
                  <MenuItem value="standard">Standard</MenuItem>
                  <MenuItem value="premium">Premium</MenuItem>
                </TextField>
              )}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? 'Creating...' : 'Create Project'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

