import React from 'react';
import {
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Typography,
  Box,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  IconButton,
  Chip,
} from '@mui/material';
import {
  Mail as MailIcon,
  Drafts as DraftsIcon,
  AttachFile as AttachmentIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';

export const EmailList = ({
  emails,
  selectedEmail,
  onEmailSelect,
  loading,
  filterCategory,
  onFilterChange,
  searchQuery,
  onSearchChange,
  onRefresh,
}) => {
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

  const filteredEmails = emails.filter(email => {
    const matchesCategory = filterCategory === 'all' || email.category === filterCategory;
    const matchesSearch = !searchQuery || 
      email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.from.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.body.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesCategory && matchesSearch;
  });

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="100%">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box height="100%" display="flex" flexDirection="column">
      {/* Search and Filter */}
      <Box p={2} borderBottom={1} borderColor="divider">
        <TextField
          fullWidth
          size="small"
          placeholder="Search emails..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          InputProps={{
            startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
          }}
          sx={{ mb: 2 }}
        />
        
        <FormControl fullWidth size="small">
          <InputLabel>Category</InputLabel>
          <Select
            value={filterCategory}
            onChange={(e) => onFilterChange(e.target.value)}
            label="Category"
          >
            <MenuItem value="all">All Categories</MenuItem>
            <MenuItem value="interested">Interested</MenuItem>
            <MenuItem value="meeting_booked">Meeting Booked</MenuItem>
            <MenuItem value="not_interested">Not Interested</MenuItem>
            <MenuItem value="spam">Spam</MenuItem>
            <MenuItem value="out_of_office">Out of Office</MenuItem>
            <MenuItem value="uncategorized">Uncategorized</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Email List */}
      <Box flex={1} overflow="auto">
        {filteredEmails.length === 0 ? (
          <Box display="flex" justifyContent="center" alignItems="center" height="100%">
            <Typography variant="body1" color="text.secondary">
              No emails found
            </Typography>
          </Box>
        ) : (
          <List disablePadding>
            {filteredEmails.map((email) => (
              <ListItem key={email.id} disablePadding divider>
                <ListItemButton
                  selected={selectedEmail?.id === email.id}
                  onClick={() => onEmailSelect(email)}
                  sx={{ py: 2 }}
                >
                  <ListItemIcon>
                    {email.isRead ? (
                      <DraftsIcon color="disabled" />
                    ) : (
                      <MailIcon color="primary" />
                    )}
                  </ListItemIcon>
                  
                  <ListItemText
                    primary={
                      <Box display="flex" alignItems="center" gap={1}>
                        <Typography
                          variant="subtitle2"
                          noWrap
                          sx={{ flex: 1 }}
                          fontWeight={email.isRead ? 'normal' : 'bold'}
                        >
                          {email.subject || '(No Subject)'}
                        </Typography>
                        {email.hasAttachments && (
                          <AttachmentIcon fontSize="small" color="action" />
                        )}
                      </Box>
                    }
                    secondary={
                      <Box>
                        <Typography variant="body2" color="text.secondary" noWrap>
                          From: {email.from.name || email.from.email}
                        </Typography>
                        <Box display="flex" alignItems="center" gap={1} mt={0.5}>
                          <Chip
                            label={email.category.replace('_', ' ')}
                            size="small"
                            color={getCategoryColor(email.category)}
                            sx={{ textTransform: 'capitalize' }}
                          />
                          <Typography variant="caption" color="text.secondary">
                            {format(new Date(email.date), 'MMM d, h:mm a')}
                          </Typography>
                        </Box>
                      </Box>
                    }
                  />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        )}
      </Box>
    </Box>
  );
};