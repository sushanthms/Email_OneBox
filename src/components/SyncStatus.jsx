import React, { useState, useEffect } from 'react';
import {
  Paper,
  Typography,
  Box,
  LinearProgress,
  Chip,
  IconButton,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  PlayArrow as PlayIcon,
  Stop as StopIcon,
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
  Schedule as ScheduleIcon,
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';
import { syncApi } from '../services/api';

export const SyncStatus = () => {
  const [syncStatus, setSyncStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  useEffect(() => {
    loadSyncStatus();
  }, []);

  const loadSyncStatus = async () => {
    setLoading(true);
    try {
      const response = await syncApi.getSyncStatus();
      setSyncStatus(response.data);
      setLastRefresh(new Date());
    } catch (error) {
      console.error('Error loading sync status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStartAllSync = async () => {
    try {
      await syncApi.startSync();
      loadSyncStatus();
    } catch (error) {
      console.error('Error starting sync:', error);
    }
  };

  const handleStopAllSync = async () => {
    try {
      await syncApi.stopSync();
      loadSyncStatus();
    } catch (error) {
      console.error('Error stopping sync:', error);
    }
  };

  if (loading) {
    return (
      <Paper elevation={2} sx={{ p: 3 }}>
        <Box display="flex" justifyContent="center" alignItems="center" height={200}>
          <LinearProgress sx={{ width: '50%' }} />
        </Box>
      </Paper>
    );
  }

  if (!syncStatus) {
    return (
      <Paper elevation={2} sx={{ p: 3 }}>
        <Typography color="error">Failed to load sync status</Typography>
      </Paper>
    );
  }

  return (
    <Paper elevation={2} sx={{ p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h6">
          Sync Status
        </Typography>
        <Box display="flex" gap={1}>
          <IconButton onClick={loadSyncStatus} size="small" title="Refresh">
            <RefreshIcon />
          </IconButton>
          {syncStatus.isRunning ? (
            <Button
              variant="outlined"
              size="small"
              startIcon={<StopIcon />}
              onClick={handleStopAllSync}
            >
              Stop All
            </Button>
          ) : (
            <Button
              variant="contained"
              size="small"
              startIcon={<PlayIcon />}
              onClick={handleStartAllSync}
            >
              Start All
            </Button>
          )}
        </Box>
      </Box>

      <Box mb={3}>
        <Box display="flex" alignItems="center" gap={2} mb={2}>
          <Chip
            label={syncStatus.isRunning ? 'Syncing' : 'Idle'}
            color={syncStatus.isRunning ? 'primary' : 'default'}
            icon={syncStatus.isRunning ? <ScheduleIcon /> : <CheckIcon />}
          />
          <Typography variant="body2" color="text.secondary">
            Total Emails: {syncStatus.totalEmails.toLocaleString()}
          </Typography>
        </Box>

        {syncStatus.lastSyncAt && (
          <Typography variant="body2" color="text.secondary">
            Last sync: {formatDistanceToNow(new Date(syncStatus.lastSyncAt), { addSuffix: true })}
          </Typography>
        )}
      </Box>

      <Divider sx={{ my: 2 }} />

      <Typography variant="h6" gutterBottom>
        Account Sync Status
      </Typography>

      <List>
        {syncStatus.accounts.map((account) => (
          <ListItem key={account.accountId} divider>
            <ListItemIcon>
              {account.isSyncing ? (
                <ScheduleIcon color="primary" />
              ) : account.error ? (
                <ErrorIcon color="error" />
              ) : (
                <CheckIcon color="success" />
              )}
            </ListItemIcon>
            <ListItemText
              primary={
                <Box display="flex" alignItems="center" gap={1}>
                  <Typography variant="subtitle2">
                    {account.accountId}
                  </Typography>
                  <Chip
                    label={account.isSyncing ? 'Syncing' : 'Idle'}
                    size="small"
                    color={account.isSyncing ? 'primary' : 'default'}
                  />
                </Box>
              }
              secondary={
                <Box>
                  {account.error && (
                    <Typography variant="body2" color="error" gutterBottom>
                      Error: {account.error}
                    </Typography>
                  )}
                  {account.lastSyncAt && (
                    <Typography variant="body2" color="text.secondary">
                      Last sync: {formatDistanceToNow(new Date(account.lastSyncAt), { addSuffix: true })}
                    </Typography>
                  )}
                </Box>
              }
            />
          </ListItem>
        ))}
      </List>

      <Box mt={2}>
        <Typography variant="caption" color="text.secondary">
          Refreshed {formatDistanceToNow(lastRefresh, { addSuffix: true })}
        </Typography>
      </Box>
    </Paper>
  );
};