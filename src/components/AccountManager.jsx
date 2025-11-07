import React, { useState } from 'react';
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  IconButton,
  Chip,
  Box,
  Alert,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  PlayArrow as PlayIcon,
  Stop as StopIcon,
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
} from '@mui/icons-material';
import { accountApi, syncApi } from '../services/api';

export const AccountManager = ({ accounts, onAccountsChange }) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    provider: 'gmail',
    host: '',
    port: 993,
    secure: true,
  });
  const [testingConnection, setTestingConnection] = useState(null);
  const [testResult, setTestResult] = useState(null);

  const handleAdd = () => {
    setEditingAccount(null);
    setFormData({
      name: '',
      email: '',
      password: '',
      provider: 'gmail',
      host: '',
      port: 993,
      secure: true,
    });
    setDialogOpen(true);
  };

  const handleEdit = (account) => {
    setEditingAccount(account);
    setFormData({
      name: account.name,
      email: account.email,
      password: '', // Don't populate password for security
      provider: account.provider,
      host: account.host,
      port: account.port,
      secure: account.secure,
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      if (editingAccount) {
        await accountApi.updateAccount(editingAccount.id, formData);
      } else {
        await accountApi.createAccount(formData);
      }
      setDialogOpen(false);
      onAccountsChange();
    } catch (error) {
      console.error('Error saving account:', error);
      setTestResult({ success: false, message: 'Failed to save account' });
    }
  };

  const handleDelete = async (accountId) => {
    if (window.confirm('Are you sure you want to delete this account?')) {
      try {
        await accountApi.deleteAccount(accountId);
        onAccountsChange();
      } catch (error) {
        console.error('Error deleting account:', error);
      }
    }
  };

  const handleTestConnection = async (accountId) => {
    setTestingConnection(accountId);
    setTestResult(null);
    try {
      await accountApi.testConnection(accountId);
      setTestResult({ success: true, message: 'Connection successful!' });
    } catch (error) {
      setTestResult({ success: false, message: 'Connection failed. Please check your settings.' });
    } finally {
      setTestingConnection(null);
    }
  };

  const handleSyncToggle = async (accountId, isSyncing) => {
    try {
      if (isSyncing) {
        await syncApi.stopSync(accountId);
      } else {
        await syncApi.startSync(accountId);
      }
      onAccountsChange();
    } catch (error) {
      console.error('Error toggling sync:', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'syncing':
        return 'primary';
      case 'error':
        return 'error';
      default:
        return 'default';
    }
  };

  const getProviderDefaults = (provider) => {
    switch (provider) {
      case 'gmail':
        return { host: 'imap.gmail.com', port: 993 };
      case 'outlook':
        return { host: 'outlook.office365.com', port: 993 };
      case 'yahoo':
        return { host: 'imap.mail.yahoo.com', port: 993 };
      default:
        return { host: '', port: 993 };
    }
  };

  const handleProviderChange = (provider) => {
    const defaults = getProviderDefaults(provider);
    setFormData({
      ...formData,
      provider,
      host: defaults.host,
      port: defaults.port,
    });
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          Account Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleAdd}
        >
          Add Account
        </Button>
      </Box>

      {testResult && (
        <Alert 
          severity={testResult.success ? 'success' : 'error'}
          sx={{ mb: 2 }}
          onClose={() => setTestResult(null)}
        >
          {testResult.message}
        </Alert>
      )}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Provider</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Last Sync</TableCell>
              <TableCell>Active</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {accounts.map((account) => (
              <TableRow key={account.id}>
                <TableCell>{account.name}</TableCell>
                <TableCell>{account.email}</TableCell>
                <TableCell>
                  <Chip label={account.provider} size="small" />
                </TableCell>
                <TableCell>
                  <Chip
                    label={account.syncStatus}
                    color={getStatusColor(account.syncStatus)}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  {account.lastSyncAt
                    ? new Date(account.lastSyncAt).toLocaleString()
                    : 'Never'}
                </TableCell>
                <TableCell>
                  <Switch
                    checked={account.isActive}
                    onChange={(e) =>
                      accountApi.updateAccount(account.id, { isActive: e.target.checked })
                    }
                  />
                </TableCell>
                <TableCell align="right">
                  <IconButton
                    size="small"
                    onClick={() => handleSyncToggle(account.id, account.syncStatus === 'syncing')}
                    title={account.syncStatus === 'syncing' ? 'Stop sync' : 'Start sync'}
                  >
                    {account.syncStatus === 'syncing' ? <StopIcon /> : <PlayIcon />}
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => handleTestConnection(account.id)}
                    disabled={testingConnection === account.id}
                    title="Test connection"
                  >
                    {testingConnection === account.id ? (
                      <CircularProgress size={20} />
                    ) : (
                      <CheckIcon />
                    )}
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => handleEdit(account)}
                    title="Edit"
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => handleDelete(account.id)}
                    color="error"
                    title="Delete"
                  >
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingAccount ? 'Edit Account' : 'Add Account'}
        </DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2} pt={1}>
            <FormControl fullWidth>
              <InputLabel>Provider</InputLabel>
              <Select
                value={formData.provider}
                onChange={(e) => handleProviderChange(e.target.value)}
                label="Provider"
              >
                <MenuItem value="gmail">Gmail</MenuItem>
                <MenuItem value="outlook">Outlook</MenuItem>
                <MenuItem value="yahoo">Yahoo</MenuItem>
                <MenuItem value="other">Other</MenuItem>
              </Select>
            </FormControl>

            <TextField
              fullWidth
              label="Account Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />

            <TextField
              fullWidth
              label="Email Address"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />

            <TextField
              fullWidth
              label="Password"
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              helperText={editingAccount ? "Leave empty to keep current password" : "Required"}
            />

            <TextField
              fullWidth
              label="IMAP Host"
              value={formData.host}
              onChange={(e) => setFormData({ ...formData, host: e.target.value })}
            />

            <Box display="flex" gap={2}>
              <TextField
                fullWidth
                label="Port"
                type="number"
                value={formData.port}
                onChange={(e) => setFormData({ ...formData, port: parseInt(e.target.value) })}
              />

              <FormControlLabel
                control={
                  <Switch
                    checked={formData.secure}
                    onChange={(e) => setFormData({ ...formData, secure: e.target.checked })}
                  />
                }
                label="Secure (SSL/TLS)"
              />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} variant="contained">
            {editingAccount ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};