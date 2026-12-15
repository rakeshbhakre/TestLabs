import { Card, CardContent, Typography, Box, Chip, Table, TableBody, TableCell, TableRow } from '@mui/material'

export default function NestedDataCard({ title, icon: Icon, data, color = 'primary' }) {
  if (!data) return null

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Icon sx={{ mr: 1, color: `${color}.main`, fontSize: 28 }} />
          <Typography variant="h6" fontWeight={600}>
            {title}
          </Typography>
        </Box>

        <Table size="small">
          <TableBody>
            {Object.entries(data).map(([key, value]) => (
              <TableRow key={key}>
                <TableCell>
                  <Typography variant="body2" color="text.secondary">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </Typography>
                </TableCell>
                <TableCell align="right">
                  <Chip 
                    label={
                      typeof value === 'object' 
                        ? JSON.stringify(value) 
                        : String(value)
                    } 
                    size="small" 
                    variant="outlined"
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
