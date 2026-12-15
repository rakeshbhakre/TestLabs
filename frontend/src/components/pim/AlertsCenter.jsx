import usePIMStore from '/src/store/pimStore';
import { Card, CardContent, Typography, Box, Chip, Button, List, ListItem, ListItemIcon, ListItemText, Divider } from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import ErrorIcon from '@mui/icons-material/Error';
import WarningIcon from '@mui/icons-material/Warning';
import InfoIcon from '@mui/icons-material/Info';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

export function AlertsCenter() {
  const { alerts } = usePIMStore();

    const getSeverityConfig = (severity) => {
    switch (severity) {
      case 'critical':
        return {
          icon: ErrorIcon,
          color: 'error',
          bgColor: 'error.light',
          chipColor: 'error'
        };
      case 'high':
        return {
          icon: WarningIcon,
          color: 'warning',
          bgColor: 'warning.light',
          chipColor: 'warning'
        };
      case 'medium':
        return {
          icon: InfoIcon,
          color: 'info',
          bgColor: 'info.light',
          chipColor: 'secondary'
        };
      default:
        return {
          icon: CheckCircleIcon,
          color: 'success',
          bgColor: 'success.light',
          chipColor: 'default'
        };
    }
  };

  return (
    <Card>
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
          <Box display="flex" alignItems="center" gap={1}>
            <NotificationsIcon color="primary" />
            <Typography variant="h6">Predictive Alerts</Typography>
          </Box>
          {alerts.length > 0 && (
            <Chip label={alerts.length} color="error" size="small" />
          )}
        </Box>

        <Box sx={{ maxHeight: 300, overflow: 'auto' }}>
          {alerts.length === 0 ? (
            <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" py={4}>
              <CheckCircleIcon sx={{ fontSize: 48, color: 'success.main', mb: 1 }} />
              <Typography variant="h6" color="success.main">All Systems Normal</Typography>
              <Typography variant="body2" color="text.secondary">
                No critical alerts detected
              </Typography>
            </Box>
          ) : (
            <List>
              {alerts.map((alert, index) => {
                const config = getSeverityConfig(alert.severity);
                const Icon = config.icon;

                return (
                  <div key={alert.id}>
                    <ListItem sx={{ px: 0, py: 2 }}>
                      <ListItemIcon>
                        <Box sx={{ p: 1, borderRadius: 1, bgcolor: config.bgColor }}>
                          <Icon sx={{ color: `${config.color}.main` }} />
                        </Box>
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Box display="flex" alignItems="center" justifyContent="space-between">
                            <Typography variant="body2" fontWeight="medium">
                              {alert.title}
                            </Typography>
                            <Chip
                              label={alert.severity}
                              color={config.chipColor}
                              size="small"
                              sx={{ textTransform: 'capitalize' }}
                            />
                          </Box>
                        }
                        secondary={
                          <Box>
                            <Typography variant="body2" color="text.secondary" mb={1}>
                              {alert.description}
                            </Typography>
                            <Box display="flex" alignItems="center" justifyContent="space-between">
                              <Typography variant="caption" color="text.secondary">
                                {alert.component}
                              </Typography>
                              <Button
                                variant="text"
                                size="small"
                                endIcon={<ChevronRightIcon />}
                                sx={{ minWidth: 'auto', p: 0 }}
                              >
                                Action
                              </Button>
                            </Box>
                          </Box>
                        }
                      />
                    </ListItem>
                    {index < alerts.length - 1 && <Divider />}
                  </div>
                );
              })}
            </List>
          )}
        </Box>
      </CardContent>
    </Card>
  );
}