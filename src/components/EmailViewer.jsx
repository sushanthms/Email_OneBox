import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Chip,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
} from '@mui/material';
import {
  AttachFile as AttachmentIcon,
  Reply as ReplyIcon,
  Delete as DeleteIcon,
  OpenInNew as OpenIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { emailApi } from '../services/api';

export const EmailViewer = ({ email }) => {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const handleDelete = async () => {
    try {
      await emailApi.deleteEmail(email.id);
      setDeleteDialogOpen(false);
      // Refresh email list would be handled by parent component
      window.location.reload();
    } catch (error) {
      console.error('Error deleting email:', error);
    }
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

  const handleReply = () => {
    const mailto = `mailto:${email.from.email}?subject=Re: ${email.subject}`;
    window.open(mailto);
  };

  const handleAttachmentClick = (attachment) => {
    if (attachment.content) {
      // Create a blob and download
      const blob = new Blob([attachment.content], { type: attachment.contentType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = attachment.filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  return (
    <Box height="100%" display="flex" flexDirection="column">
      {/* Email Header */}
      <Paper elevation={1} sx={{ p: 3, borderRadius: 0 }}>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
          <Box flex={1}>
            <Typography variant="h6" gutterBottom>
              {email.subject || '(No Subject)'}
            </Typography>
            
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <Chip
                label={email.category.replace('_', ' ')}
                color={getCategoryColor(email.category)}
                size="small"
                sx={{ textTransform: 'capitalize' }}
              />
              <Typography variant="caption" color="text.secondary">
                {format(new Date(email.date), 'PPpp')}
              </Typography>
            </Box>

            <Box mb={1}>
              <Typography variant="body2" color="text.secondary">
                <strong>From:</strong> {email.from.name ? `${email.from.name} <${email.from.email}>` : email.from.email}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <strong>To:</strong> {email.to.map(recipient => 
                  recipient.name ? `${recipient.name} <${recipient.email}>` : recipient.email
                ).join(', ')}
              </Typography>
            </Box>

            {email.folder && (
              <Typography variant="body2" color="text.secondary">
                <strong>Folder:</strong> {email.folder}
              </Typography>
            )}
          </Box>

          <Box display="flex" gap={1}>
            <IconButton onClick={handleReply} size="small" title="Reply">
              <ReplyIcon />
            </IconButton>
            <IconButton 
              onClick={() => setDeleteDialogOpen(true)} 
              size="small" 
              color="error"
              title="Delete"
            >
              <DeleteIcon />
            </IconButton>
          </Box>
        </Box>
      </Paper>

      {/* Email Body */}
      <Box flex={1} overflow="auto" p={3}>
        <Typography
          variant="body1"
          component="div"
          dangerouslySetInnerHTML={{
            __html: email.body.startsWith('<') ? email.body : email.body.replace(/\n/g, '<br />')
          }}
          sx={{
            '& img': { maxWidth: '100%', height: 'auto' },
            '& a': { color: 'primary.main', textDecoration: 'none' },
            '& a:hover': { textDecoration: 'underline' },
          }}
        />
      </Box>

      {/* Attachments */}
      {email.hasAttachments && email.attachments && email.attachments.length > 0 && (
        <Paper elevation={1} sx={{ p: 2, borderRadius: 0 }}>
          <Typography variant="h6" gutterBottom>
            Attachments ({email.attachments.length})
          </Typography>
          <List dense>
            {email.attachments.map((attachment, index) => (
              <ListItem key={index} disablePadding>
                <ListItemButton onClick={() => handleAttachmentClick(attachment)}>
                  <ListItemIcon>
                    <AttachmentIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary={attachment.filename}
                    secondary={`${(attachment.size / 1024).toFixed(1)} KB • ${attachment.contentType}`}
                  />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Paper>
      )}

      {/* Email Metadata */}
      {email.headers && Object.keys(email.headers).length > 0 && (
        <Paper elevation={1} sx={{ p: 2, borderRadius: 0 }}>
          <Typography variant="h6" gutterBottom>
            Email Headers
          </Typography>
          <Box component="pre" sx={{ fontSize: '0.75rem', overflow: 'auto' }}>
            {JSON.stringify(email.headers, null, 2)}
          </Box>
        </Paper>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Delete Email</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this email? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};