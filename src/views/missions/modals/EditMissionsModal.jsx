import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
  CircularProgress,
  IconButton,
  Grid
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import { toast } from 'react-toastify';

const EditMissionsModal = ({ open, onClose, missionData, onSave }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: ''
  });

  const [dateRange, setDateRange] = useState({ startDate: null, endDate: null });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // 🔧 Convert timestamp to "exact" date (no local timezone offset)
  const toExactDate = (timestamp) => {
    if (!timestamp) return null;
    const d = new Date(timestamp);
    // Convert to "UTC time" date object so UI shows same hour/minute
    return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds());
  };

  useEffect(() => {
    if (open && missionData) {
      setFormData({
        title: missionData.title || '',
        description: missionData.description || ''
      });

      setDateRange({
        startDate: toExactDate(missionData.start_time),
        endDate: toExactDate(missionData.end_time)
      });

      setError(null);
    }
  }, [open, missionData]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      if (!formData.title) throw new Error('Title is required');
      if (!formData.description) throw new Error('Description is required');
      if (!dateRange.startDate || !dateRange.endDate)
        throw new Error('Please select both start and end dates');

      // ⏱ Convert back to UTC timestamp for backend
      const toUTCTimestamp = (date) => {
        return Date.UTC(
          date.getFullYear(),
          date.getMonth(),
          date.getDate(),
          date.getHours(),
          date.getMinutes(),
          date.getSeconds()
        );
      };

      // Convert date to Epoch timestamp (milliseconds)
      const convertToEpoch = (date, isEndDate = false) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const day = date.getDate();

        if (isEndDate) {
          // End date: 11:59:00 PM
          return Date.UTC(year, month, day, 23, 59, 59, 0);
        } else {
          // Start date: 12:00:00 AM
          return Date.UTC(year, month, day, 0, 0, 0, 0);
        }
      };

      const startTimestamp = convertToEpoch(dateRange.startDate, false);
      const endTimestamp = convertToEpoch(dateRange.endDate, true);

      const missionId = missionData.mission_id;
      const missionPayload = {
        title: formData.title,
        description: formData.description,
        start_time: startTimestamp,
        end_time: endTimestamp
      };

      console.log('=== MISSION UPDATE PAYLOAD ===');
      console.log('Selected Start Date:', dateRange.startDate.toLocaleDateString());
      console.log('Selected End Date:', dateRange.endDate.toLocaleDateString());
      console.log('Sending to Backend:');
      console.log('  start_time (Epoch):', startTimestamp);
      console.log('  end_time (Epoch):', endTimestamp);
      console.log('=== END ===');

      const result = await onSave(missionId, missionPayload);
      if (result.success) {
        onClose();
      } else {
        setError(result.error || 'Failed to update mission');
        toast.error(`⚠️ ${result.error || 'Failed to update mission'}`);
      }
    } catch (err) {
      console.error('Error saving mission:', err);
      setError(err.message || 'Failed to save mission data');
      toast.error(`⚠️ ${err.message || 'Failed to save mission data'}`);
    } finally {
      setLoading(false);
    }
  };

  if (!missionData) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{ sx: { borderRadius: 2, minHeight: '400px' } }}
    >
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h3">Edit Mission</Typography>
        <IconButton onClick={onClose} disabled={loading}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {loading ? (
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
            <CircularProgress />
          </Box>
        ) : (
          <Box display="grid" gridTemplateColumns={{ xs: '1fr' }} gap={3}>
            {/* Title */}
            <TextField
              fullWidth
              label="Mission Title"
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              error={!formData.title}
              helperText={!formData.title ? 'Title is required' : ''}
            />
            {/* Description */}
            <TextField
              fullWidth
              label="Description"
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              multiline
              rows={3}
              error={!formData.description}
              helperText={!formData.description ? 'Description is required' : ''}
            />

            {/* Date & Time Fields */}
            <Grid container spacing={2}>
              {/* Start Date */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Start Date"
                  type="date"
                  value={
                    dateRange.startDate
                      ? (() => {
                          const d = dateRange.startDate;
                          const year = d.getFullYear();
                          const month = String(d.getMonth() + 1).padStart(2, '0');
                          const day = String(d.getDate()).padStart(2, '0');
                          return `${year}-${month}-${day}`;
                        })()
                      : ''
                  }
                  onChange={(e) => {
                    if (e.target.value) {
                      const [year, month, day] = e.target.value.split('-').map(Number);
                      const date = new Date(year, month - 1, day, 0, 0, 0, 0);
                      setDateRange((prev) => ({ ...prev, startDate: date }));
                    }
                  }}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>

              {/* End Date */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="End Date"
                  type="date"
                  value={
                    dateRange.endDate
                      ? (() => {
                          const d = dateRange.endDate;
                          const year = d.getFullYear();
                          const month = String(d.getMonth() + 1).padStart(2, '0');
                          const day = String(d.getDate()).padStart(2, '0');
                          return `${year}-${month}-${day}`;
                        })()
                      : ''
                  }
                  onChange={(e) => {
                    if (e.target.value) {
                      const [year, month, day] = e.target.value.split('-').map(Number);
                      const date = new Date(year, month - 1, day, 23, 59, 0, 0);
                      setDateRange((prev) => ({ ...prev, endDate: date }));
                    }
                  }}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
            </Grid>
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={loading} variant="contained" sx={{ bgcolor: 'secondary.main' }}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={loading} variant="contained" sx={{ bgcolor: 'secondary.main' }}>
          {loading ? 'Saving...' : 'Save'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditMissionsModal;
