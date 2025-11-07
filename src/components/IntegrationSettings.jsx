import React, { useState, useEffect } from 'react';
import {
  Paper,
  Typography,
  Box,
  TextField,
  Button,
  Switch,
  FormControlLabel,
  Divider,
  Alert,
  Chip,
  IconButton,
} from '@mui/material';
import {
  Settings as SettingsIcon,
  Send as SendIcon,
  CheckCircle as CheckIcon,
  Error as ErrorIcon,
} from '@mui/icons-material';
import { integrationApi } from '../services/api';

export const IntegrationSettings = () => {
  const [integrationStatus, setIntegrationStatus] = useState(null);
  const [slackToken, setSlackToken] = useState('');
  const [slackChannel, setSlackChannel] = useState('');
  const [webhookUrl, setWebhookUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [testingSlack, setTestingSlack] = useState(false);
  const [testingWebhook, setTestingWebhook] = useState(false);
  const [testResult, setTestResult] = useState(null);

  useEffect(() => {
    loadIntegrationStatus();
  }, []);

  const loadIntegrationStatus = async () => {
    try {
      const response = await integrationApi.getIntegrationStatus();
      setIntegrationStatus(response.data);
      setSlackChannel(response.data.slack.channel || '');
      setWebhookUrl(response.data.webhook.url || '');
    } catch (error) {
      console.error('Error loading integration status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSlackSave = async () => {
    try {
      await integrationApi.updateSlackConfig({
        botToken: slackToken,
        channelId: slackChannel,
      });
      setTestResult({ type: 'slack', success: true, message: 'Slack settings saved successfully!' });
      loadIntegrationStatus();
    } catch (error) {
      setTestResult({ type: 'slack', success: false, message: 'Failed to save Slack settings.' });
    }
  };

  const handleWebhookSave = async () => {
    try {
      await integrationApi.updateWebhookConfig({
        url: webhookUrl,
      });
      setTestResult({ type: 'webhook', success: true, message: 'Webhook settings saved successfully!' });
      loadIntegrationStatus();
    } catch (error) {
      setTestResult({ type: 'webhook', success: false, message: 'Failed to save webhook settings.' });
    }
  };

  const handleTestSlack = async () => {
    setTestingSlack(true);
    setTestResult(null);
    try {
      await integrationApi.testSlack();
      setTestResult({ type: 'slack', success: true, message: 'Slack test message sent successfully!' });
    } catch (error) {
      setTestResult({ type: 'slack', success: false, message: 'Failed to send Slack test message.' });
    } finally {
      setTestingSlack(false);
    }
  };

  const handleTestWebhook = async () => {
    setTestingWebhook(true);
    setTestResult(null);
    try {
      await integrationApi.testWebhook();
      setTestResult({ type: 'webhook', success: true, message: 'Webhook test sent successfully!' });
    } catch (error) {
      setTestResult({ type: 'webhook', success: false, message: 'Failed to send webhook test.' });
    } finally {
      setTestingWebhook(false);
    }
  };

  if (loading) {
    return (
      <Paper elevation={2} sx={{ p: 3 }}>
        <Typography>Loading integration settings...</Typography>
      </Paper>
    );
  }

  if (!integrationStatus) {
    return (
      <Paper elevation={2} sx={{ p: 3 }}>
        <Alert severity="error">Failed to load integration settings</Alert>
      </Paper>
    );
  }

  return (
    <Box display="flex" flexDirection="column" gap={3}>
      {/* Slack Integration */}
      <Paper elevation={2} sx={{ p: 3 }}>
        <Box display="flex" alignItems="center" gap={1} mb={2}>
          <SettingsIcon />
          <Typography variant="h6">Slack Integration</Typography>
          <Chip
            label={integrationStatus.slack.enabled ? 'Enabled' : 'Disabled'}
            color={integrationStatus.slack.enabled ? 'success' : 'default'}
            size="small"
          />
        </Box>

        <Box display="flex" flexDirection="column" gap={2}>
          <TextField
            fullWidth
            label="Slack Bot Token"
            type="password"
            value={slackToken}
            onChange={(e) => setSlackToken(e.target.value)}
            placeholder="xoxb-your-bot-token"
            helperText="Your Slack bot token from https://api.slack.com/apps"
          />

          <TextField
            fullWidth
            label="Slack Channel ID"
            value={slackChannel}
            onChange={(e) => setSlackChannel(e.target.value)}
            placeholder="C1234567890"
            helperText="The Slack channel ID where notifications will be sent"
          />

          <Box display="flex" gap={1}>
            <Button
              variant="contained"
              startIcon={<CheckIcon />}
              onClick={handleSlackSave}
              disabled={!slackToken || !slackChannel}
            >
              Save Settings
            </Button>
            <Button
              variant="outlined"
              startIcon={testingSlack ? undefined : <SendIcon />}
              onClick={handleTestSlack}
              disabled={testingSlack || !integrationStatus.slack.enabled}
            >
              {testingSlack ? 'Testing...' : 'Test Connection'}
            </Button>
          </Box>

          {testResult?.type === 'slack' && (
            <Alert
              severity={testResult.success ? 'success' : 'error'}
              onClose={() => setTestResult(null)}
            >
              {testResult.message}
            </Alert>
          )}
        </Box>
      </Paper>

      {/* Webhook Integration */}
      <Paper elevation={2} sx={{ p: 3 }}>
        <Box display="flex" alignItems="center" gap={1} mb={2}>
          <SettingsIcon />
          <Typography variant="h6">Webhook Integration</Typography>
          <Chip
            label={integrationStatus.webhook.enabled ? 'Enabled' : 'Disabled'}
            color={integrationStatus.webhook.enabled ? 'success' : 'default'}
            size="small"
          />
        </Box>

        <Box display="flex" flexDirection="column" gap={2}>
          <TextField
            fullWidth
            label="Webhook URL"
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
            placeholder="https://your-webhook-endpoint.com/webhook"
            helperText="The URL where email notifications will be sent"
          />

          <Box display="flex" gap={1}>
            <Button
              variant="contained"
              startIcon={<CheckIcon />}
              onClick={handleWebhookSave}
              disabled={!webhookUrl}
            >
              Save Settings
            </Button>
            <Button
              variant="outlined"
              startIcon={testingWebhook ? undefined : <SendIcon />}
              onClick={handleTestWebhook}
              disabled={testingWebhook || !integrationStatus.webhook.enabled}
            >
              {testingWebhook ? 'Testing...' : 'Test Webhook'}
            </Button>
          </Box>

          {testResult?.type === 'webhook' && (
            <Alert
              severity={testResult.success ? 'success' : 'error'}
              onClose={() => setTestResult(null)}
            >
              {testResult.message}
            </Alert>
          )}
        </Box>
      </Paper>

      {/* Integration Info */}
      <Paper elevation={2} sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Integration Information
        </Typography>
        
        <Typography variant="body2" color="text.secondary" paragraph>
          <strong>Slack Integration:</strong> Sends rich notifications for interested emails to your Slack channel.
          Notifications include email details, sender information, and quick preview.
        </Typography>
        
        <Typography variant="body2" color="text.secondary" paragraph>
          <strong>Webhook Integration:</strong> Sends HTTP POST requests to your webhook URL when interested emails are detected.
          Perfect for integrating with external systems or custom workflows.
        </Typography>

        <Typography variant="body2" color="text.secondary">
          Both integrations only trigger for emails categorized as "interested" by the AI system.
        </Typography>
      </Paper>
    </Box>
  );
};