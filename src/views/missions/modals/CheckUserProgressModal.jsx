// src/views/missions/modals/CheckUserProgressModal.jsx
import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Typography,
  CircularProgress,
  Autocomplete,
  LinearProgress,
} from '@mui/material';
import { toast } from 'react-toastify';
import { missionsApiService } from '../mockData';
import { getUserDetails } from 'utils/jwtDecode';
import { getUsers } from 'services/userService';

const CheckUserProgressModal = ({ open, onClose, missionId, userId: passedUserId }) => {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(null);
  const [userList, setUserList] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [loadingUsers, setLoadingUsers] = useState(false);

  const userDetails = getUserDetails();
  const adminUserId = userDetails?.user_id || userDetails?._id;

  // Load users list when modal opens and reset when closes
  useEffect(() => {
    if (open) {
      loadUsersList();
      // Reset progress data when modal opens
      setProgress(null);
      setSelectedUser(null);
      // If passedUserId is provided, set it as selected
      if (passedUserId) {
        setSelectedUser(passedUserId);
      }
    } else {
      // Reset everything when modal closes
      setProgress(null);
      setSelectedUser(null);
      setUserList([]);
    }
  }, [open, passedUserId]);

  // Fetch progress when selected user changes
  useEffect(() => {
    if (open && missionId && selectedUser) {
      fetchUserMissionProgress(selectedUser);
    }
  }, [selectedUser, missionId, open]);

  const loadUsersList = async () => {
    try {
      setLoadingUsers(true);
      const response = await getUsers(adminUserId, 'US', 'active', '', '', 1, 100);
      if (response.status === 'success' && response.data?.users) {
        const formatted = response.data.users.map((u) => ({
          id: u.user_id,
          label: `${u.email} (${u.username || u.user_id})`
        }));
        setUserList(formatted);
      }
    } catch (err) {
      console.error('Error loading users:', err);
      toast.error('Failed to load users list');
    } finally {
      setLoadingUsers(false);
    }
  };

const fetchUserMissionProgress = async (userId) => {
  try {
    setLoading(true);
    setProgress(null);
    const response = await missionsApiService.getUserMissionProgress(userId, missionId);
    if (response.success) {
      const data = response.data;
      const filtered = {
        description: data.mission_info?.description || '-',
        current_stake_amount: data.progress?.current_stake_amount || 0,
        required_stake_amount: data.progress?.required_stake_amount || 0,
        progress_percentage: data.progress?.progress_percentage || 0,
        status: data.status || '-',
      };
      setProgress(filtered);
    } else {
      throw new Error(response.error || 'Failed to fetch progress');
    }
  } catch (error) {
    console.error('Error fetching user progress:', error);
    toast.error('Failed to fetch user mission progress');
  } finally {
    setLoading(false);
  }
};


  const renderProgressData = () => {
    if (!progress) {
      return (
        <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center', py: 3 }}>
          Select a user to view progress data
        </Typography>
      );
    }

    // Progress is nested: progress.progress.progress_percentage
   const progressValue = Number(progress?.progress_percentage || 0);


    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* Progress Bar Section */}
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 500 }}>Progress</Typography>
            <Typography variant="body2" sx={{ fontWeight: 600, color: 'primary.main' }}>{progressValue}%</Typography>
          </Box>
       <LinearProgress
  variant="determinate"
  value={progressValue}
  sx={{
    height: 8,
    borderRadius: 4,
    backgroundColor: 'grey.300',
    '& .MuiLinearProgress-bar': {
      borderRadius: 4,
      backgroundColor: progressValue === 100 ? '#4caf50' : '#1976d2', // green if completed
    },
  }}
/>

        </Box>

     <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
  <Box>
    <Typography variant="caption" color="text.secondary">Description</Typography>
    <Typography variant="body2">{progress.description}</Typography>
  </Box>
  <Box>
    <Typography variant="caption" color="text.secondary">Current Stake</Typography>
    <Typography variant="body2">{progress.current_stake_amount}</Typography>
  </Box>
  <Box>
    <Typography variant="caption" color="text.secondary">Required Stake</Typography>
    <Typography variant="body2">{progress.required_stake_amount}</Typography>
  </Box>

  <Box>
    <Typography variant="caption" color="text.secondary">Status</Typography>
    <Typography variant="body2">{progress.status}</Typography>
  </Box>
</Box>


      
      </Box>
    );
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 600 }}>
        User Mission Progress
      </DialogTitle>

      <DialogContent dividers>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {/* Mission ID */}
          <Box>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>Mission ID</Typography>
            <TextField fullWidth size="small" value={missionId || ''} disabled />
          </Box>

          {/* User Dropdown */}
          <Box>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>Select User</Typography>
            <Autocomplete
              options={userList}
              getOptionLabel={(option) => option.label || ''}
              value={userList.find((u) => u.id === selectedUser) || null}
              onChange={(e, newValue) => setSelectedUser(newValue ? newValue.id : null)}
              loading={loadingUsers}
              disabled={loadingUsers}
              size="small"
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder="Select a user"
                  disabled={loadingUsers}
                />
              )}
            />
          </Box>

          {/* Progress Data */}
          <Box>
            <Typography variant="subtitle2" sx={{ mb: 2 }}>Progress Data</Typography>
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
                <CircularProgress size={28} />
              </Box>
            ) : (
              <Box sx={{
                bgcolor: 'background.paper',
                p: 2,
                borderRadius: 1,
                border: '1px solid',
                borderColor: 'divider',
                maxHeight: 400,
                overflowY: 'auto'
              }}>
                {renderProgressData()}
              </Box>
            )}
          </Box>
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} variant="contained" sx={{ bgcolor: 'secondary.main' }}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CheckUserProgressModal;
