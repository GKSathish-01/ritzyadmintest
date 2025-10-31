import React, { useEffect, useState } from 'react';
import { getUserDetails } from '../../utils/jwtDecode';
import { getUsers } from '../../services/userService';
import { toast } from 'react-toastify';
import { dailyLoginApiService } from './mockData'; // adjust path

import {
  Box,
  Paper,
  TextField,
  MenuItem,
  FormControlLabel,
  Checkbox,
  Button,
  Typography,
  InputAdornment,
  IconButton,
  Grid,
  Divider,
  CircularProgress
} from '@mui/material';
import { Person, Subject as SubjectIcon, Description as DescriptionIcon, Send as SendIcon } from '@mui/icons-material';
import CloseIcon from '@mui/icons-material/Close';

const Campaign = () => {
  const [users, setUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [sendToAll, setSendToAll] = useState(false);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({}); // For inline errors

  const userDetails = getUserDetails();

  // Load users dynamically
  const loadUsers = async () => {
    try {
      if (!userDetails) {
        toast.error('No user details available');
        return;
      }

      const response = await getUsers(userDetails.user_id, 'US', 'active', '', '', 1, 100);

      if (response.status === 'success' && response.data?.users) {
        const formatted = response.data.users.map((u) => ({
          value: u.user_id,
          label: `${u.email} (${u.username || u.user_id})`
        }));
        setUsers(formatted);
      } else {
        setUsers([]);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
      setUsers([]);
      toast.error('Failed to load users');
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // Send campaign
  const handleSendCampaign = async () => {
    const newErrors = {};
    if (!subject.trim()) newErrors.subject = 'Subject is required';
    if (!description.trim()) newErrors.description = 'Description is required';

    setErrors(newErrors);

    // Stop if there are validation errors
    if (Object.keys(newErrors).length > 0) return;

    if (!sendToAll && (!selectedUsers || selectedUsers.length === 0)) {
      toast.error('Please select at least one user or choose "Send to All".');
      return;
    }

    setLoading(true);
    try {
      const emailData = sendToAll
        ? {
            send_to_all_us: true,
            subject,
            html_body: description
          }
        : {
            user_ids: selectedUsers.map((u) => u.value),
            send_to_all_us: false,
            subject,
            html_body: description,
            include_inactive: false,
            restrict_to_hierarchy: false
          };

      const response = await dailyLoginApiService.sendCampaign(emailData);

      if (response.success) {
        toast.success('Campaign sent successfully!');
        setSubject('');
        setDescription('');
        setSelectedUsers([]);
        setSendToAll(false);
        setErrors({});
      } else {
        toast.error(response.error || 'Failed to send campaign.');
      }
    } catch (err) {
      console.error('Error sending campaign:', err);
      toast.error('Something went wrong!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ p: 2, maxWidth: '900px', mx: 'auto','& section': { padding: '0 !important', margin: '0 !important' } }}>
      <Typography variant="h4" gutterBottom>
        Send Campaign
      </Typography>
      <Paper elevation={8} sx={{ p: 3, borderRadius: 3 }}>
        {/* Header Section */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            gap: 2,
            mb: 2,
            alignItems: { xs: 'start' }
          }}
        >
          {/* User Dropdown */}
          <TextField
            select
            label="Select Users"
            value={selectedUsers.map((u) => u.value)}
            onChange={(e) => {
              const selectedValues = e.target.value;
              const selected = users.filter((u) => selectedValues.includes(u.value));
              setSelectedUsers(selected);
            }}
            disabled={sendToAll || loading}
            sx={{ minWidth: { xs: '100%', sm: 300 }, maxWidth: { xs: '100%', sm: 300 } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Person />
                </InputAdornment>
              ),
              endAdornment: selectedUsers.length > 0 && (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    onClick={() => setSelectedUsers([])}
                    edge="end"
                    sx={{ m: 1 }}
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              )
            }}
          >
            {users.map((user) => (
              <MenuItem key={user.value} value={user.value}>
                {user.label}
              </MenuItem>
            ))}
          </TextField>

          {/* Send to All Checkbox */}
          <FormControlLabel
            control={<Checkbox checked={sendToAll} onChange={() => setSendToAll(!sendToAll)} disabled={loading} />}
            label="Send to all users"
          />

          {/* Send Button */}
          <Button
            variant="contained"
            color="secondary"
            onClick={handleSendCampaign}
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : <SendIcon />}
            sx={{ px: 3, py: 1, bgcolor: 'seconda.main' }}
          >
            {loading ? 'Sending...' : 'Send'}
          </Button>
        </Box>

        {/* Body Section */}
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', lg: 'row' }, gap: 2 }}>
          {/* Input Section */}
          <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
            {/* Subject */}
            <TextField
              label="Subject"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                // Clear error for this field as user types
                if (errors.subject) {
                  setErrors((prev) => ({ ...prev, subject: '' }));
                }
              }}
              fullWidth
              disabled={loading}
              error={!!errors.subject}
              helperText={errors.subject}
              placeholder="Enter subject"
            />

            {/* Description */}
            <TextField
              label="Description"
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                // Clear error for this field as user types
                if (errors.description) {
                  setErrors((prev) => ({ ...prev, description: '' }));
                }
              }}
              fullWidth
              multiline
              minRows={20}

              maxRows={20}
              disabled={loading}
              error={!!errors.description}
              helperText={errors.description}
              placeholder="Enter campaign message (HTML supported)"
            />
          </Box>

          {/* Preview Section */}
          <Box
            sx={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: 1,
              minWidth: { xs: '100%', lg: 300 }
            }}
          >
        
            <Paper
              elevation={2}
              sx={{
                p: 2,
                bgcolor: 'background.default',
                height:500,
                overflowY: 'auto',
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1
              }}
            >
           
              {description ? (
                <Box
                  sx={{
                    '& img': { maxWidth: '100%', height: 'auto' },
                    '& section': { padding: '0 !important', margin: '0 !important' },
                    '& a': { color: 'primary.main', textDecoration: 'none' },
                    '& a:hover': { textDecoration: 'underline' },
                    '& h1, & h2, & h3, & h4, & h5, & h6': { mt: 1, mb: 0.5 },
                    '& p': { m: 0.5 },
                    '& ul, & ol': { pl: 2, m: 0.5 },
                    fontSize: '0.875rem',
                    lineHeight: 1.6
                  }}
                  dangerouslySetInnerHTML={{ __html: description }}
                />
              ) : (
                <Typography variant="caption" sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
                  Preview will appear here as you type...
                </Typography>
              )}
            </Paper>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};


export default Campaign;
