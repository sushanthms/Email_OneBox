import React, { useState, useEffect } from 'react';
import {
  ThemeProvider,
  createTheme,
  CssBaseline,
  AppBar,
  Toolbar,
  Typography,
  Container,
  Grid,
  Paper,
  Box,
  Chip,
  IconButton,
  Badge,
  Menu,
  MenuItem,
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  Settings as SettingsIcon,
  Mail as MailIcon,
  AccountCircle as AccountIcon,
} from '@mui/icons-material';
import { EmailList } from './components/EmailList';
import { EmailViewer } from './components/EmailViewer';
import { AccountManager } from './components/AccountManager';
import { SyncStatus } from './components/SyncStatus';
import { IntegrationSettings } from './components/IntegrationSettings';
import { emailApi, accountApi, syncApi } from './services/api';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function App() {
  const [emails, setEmails] = useState([]);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [currentView, setCurrentView] = useState('emails');
  const [filterCategory, setFilterCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadEmails(),
        loadAccounts(),
      ]);
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadEmails = async () => {
    try {
      const response = await emailApi.getEmails({
        category: filterCategory === 'all' ? undefined : filterCategory,
        search: searchQuery || undefined,
      });
      setEmails(response.data);
    } catch (error) {
      console.error('Error loading emails:', error);
    }
  };

  const loadAccounts = async () => {
    try {
      const response = await accountApi.getAccounts();
      setAccounts(response.data);
    } catch (error) {
      console.error('Error loading accounts:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await loadEmails();
    } catch (error) {
      console.error('Error refreshing emails:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleEmailSelect = (email) => {
    setSelectedEmail(email);
    // Mark as read
    if (!email.isRead) {
      emailApi.updateEmail(email.id, { isRead: true });
      setEmails(emails.map(e => 
        e.id === email.id ? { ...e, isRead: true } : e
      ));
    }
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleViewChange = (view) => {
    setCurrentView(view);
    handleMenuClose();
  };

  const getCategoryColor = (category) => {
    const colors = {
      interested: 'success',
      meeting_booked: 'primary',
      not_interested: 'error',
      spam: 'default',
      out_of_office: 'warning',
      uncategorized: 'info',
    };
    return colors[category] || 'default';
  };

  const unreadCount = emails.filter(email => !email.isRead).length;

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppBar position="static" elevation={1}>
        <Toolbar>
          <MailIcon sx={{ mr: 2 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Email Onebox
          </Typography>
          
          {currentView === 'emails' && (
            <>
              <IconButton
                color="inherit"
                onClick={handleRefresh}
                disabled={refreshing}
              >
                <RefreshIcon />
              </IconButton>
              <Badge badgeContent={unreadCount} color="error">
                <MailIcon />
              </Badge>
            </>
          )}
          
          <IconButton
            color="inherit"
            onClick={handleMenuOpen}
          >
            <SettingsIcon />
          </IconButton>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
          >
            <MenuItem onClick={() => handleViewChange('emails')}>
              Email Manager
            </MenuItem>
            <MenuItem onClick={() => handleViewChange('accounts')}>
              Account Settings
            </MenuItem>
            <MenuItem onClick={() => handleViewChange('integrations')}>
              Integrations
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ mt: 3, mb: 3 }}>
        {currentView === 'emails' && (
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Paper elevation={2} sx={{ height: 'calc(100vh - 120px)', overflow: 'hidden' }}>
                <EmailList
                  emails={emails}
                  selectedEmail={selectedEmail}
                  onEmailSelect={handleEmailSelect}
                  loading={loading}
                  filterCategory={filterCategory}
                  onFilterChange={setFilterCategory}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  onRefresh={loadEmails}
                />
              </Paper>
            </Grid>
            <Grid item xs={12} md={8}>
              <Paper elevation={2} sx={{ height: 'calc(100vh - 120px)', overflow: 'auto' }}>
                {selectedEmail ? (
                  <EmailViewer email={selectedEmail} />
                ) : (
                  <Box display="flex" alignItems="center" justifyContent="center" height="100%">
                    <Typography variant="h6" color="text.secondary">
                      Select an email to view
                    </Typography>
                  </Box>
                )}
              </Paper>
            </Grid>
          </Grid>
        )}

        {currentView === 'accounts' && (
          <AccountManager
            accounts={accounts}
            onAccountsChange={loadAccounts}
          />
        )}

        {currentView === 'integrations' && (
          <IntegrationSettings />
        )}
      </Container>
    </ThemeProvider>
  );
}

export default App;
