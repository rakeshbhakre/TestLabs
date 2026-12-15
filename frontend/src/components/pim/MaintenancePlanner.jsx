import usePIMStore from '/src/store/pimStore';
import { Card, CardContent, Typography, Box, Chip, List, ListItem, ListItemText, Divider } from '@mui/material';
import EngineeringIcon from '@mui/icons-material/Engineering';
import ScheduleIcon from '@mui/icons-material/Schedule';
import GroupIcon from '@mui/icons-material/Group';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';

export function MaintenancePlanner() {
  const { maintenance } = usePIMStore();

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return 'error';
      case 'high': return 'warning';
      case 'medium': return 'info';
      default: return 'default';
    }
  };

  return (
    <Card>
      <CardContent>
        <Box display="flex" alignItems="center" gap={1} mb={3}>
          <EngineeringIcon color="primary" />
          <Typography variant="h6">Maintenance Plan</Typography>
        </Box>

        {/* Plan Summary */}
        <Box display="grid" gridTemplateColumns="repeat(auto-fit, minmax(150px, 1fr))" gap={2} mb={3}>
          <Box display="flex" alignItems="center" gap={1}>
            <ScheduleIcon color="action" />
            <Box>
              <Typography variant="body2" color="text.secondary">Duration</Typography>
              <Typography variant="h6">{maintenance.estimatedDuration} days</Typography>
            </Box>
          </Box>

          <Box display="flex" alignItems="center" gap={1}>
            <GroupIcon color="action" />
            <Box>
              <Typography variant="body2" color="text.secondary">Workforce</Typography>
              <Typography variant="h6">{maintenance.workforceSize} workers</Typography>
            </Box>
          </Box>

          <Box display="flex" alignItems="center" gap={1}>
            <AttachMoneyIcon color="action" />
            <Box>
              <Typography variant="body2" color="text.secondary">Labor Cost</Typography>
              <Typography variant="h6">{formatCurrency(maintenance.totalCost)}</Typography>
            </Box>
          </Box>
        </Box>

        {/* Priority Tasks */}
        {maintenance.priorityTasks.length > 0 && (
          <>
            <Typography variant="subtitle1" mb={2}>Priority Tasks</Typography>
            <List>
              {maintenance.priorityTasks.map((task, index) => (
                <div key={task.id}>
                  <ListItem sx={{ px: 0, py: 1 }}>
                    <ListItemText
                      primary={
                        <Box display="flex" alignItems="center" justifyContent="space-between">
                          <Typography variant="body2" fontWeight="medium">
                            {task.name}
                          </Typography>
                          <Chip
                            label={task.priority}
                            color={getPriorityColor(task.priority)}
                            size="small"
                            sx={{ textTransform: 'capitalize' }}
                          />
                        </Box>
                      }
                      secondary={
                        <Box display="flex" justifyContent="space-between" alignItems="center" mt={0.5}>
                          <Typography variant="caption" color="text.secondary">
                            {task.requiredSkills.join(', ')}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {task.estimatedHours}h estimated
                          </Typography>
                        </Box>
                      }
                    />
                  </ListItem>
                  {index < maintenance.priorityTasks.length - 1 && <Divider />}
                </div>
              ))}
            </List>
          </>
        )}

        {maintenance.priorityTasks.length === 0 && (
          <Box textAlign="center" py={4}>
            <Typography variant="body2" color="text.secondary">
              No maintenance tasks required at this time
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}