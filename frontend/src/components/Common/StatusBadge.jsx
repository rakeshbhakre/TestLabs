import { Chip } from '@mui/material'

const statusColors = {
  draft: { color: 'default', label: 'Draft' },
  analyzing: { color: 'info', label: 'Analyzing' },
  estimated: { color: 'success', label: 'Estimated' },
  maintenance_active: { color: 'secondary', label: 'Maintenance Active' },
}

export default function StatusBadge({ status }) {
  const config = statusColors[status] || statusColors.draft

  return (
    <Chip
      label={config.label}
      color={config.color}
      size="small"
      sx={{ fontWeight: 500 }}
    />
  )
}

