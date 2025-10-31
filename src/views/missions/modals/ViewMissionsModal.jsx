import { Typography, Dialog, DialogTitle, DialogContent, DialogActions, Button, Box, Divider } from '@mui/material';

// View Mission Modal Component
const ViewMissionsModal = ({ open, onClose, missionData }) => {
  if (!missionData) return null;
// helper — show DD/MM/YYYY hh:mm AM/PM in UTC
const formatDate = (timestamp) => {
  if (!timestamp) return '-';
  const d = new Date(timestamp);
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = d.getUTCFullYear();

  let hours = d.getUTCHours();
  const minutes = String(d.getUTCMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  if (hours === 0) hours = 12;
  const hh = String(hours).padStart(2, '0');

  return `${dd}/${mm}/${yyyy} ${hh}:${minutes} ${ampm}`;
};


  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ fontSize: '1.5rem', fontWeight: 600 }}>Mission Details</DialogTitle>
      <DialogContent dividers>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Basic Information */}
          <Box>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Basic Information</Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <Box>
                <Typography variant="subtitle2" color="textSecondary">Mission ID</Typography>
                <Typography variant="body1">{missionData.mission_id || '-'}</Typography>
              </Box>
              <Box>
                <Typography variant="subtitle2" color="textSecondary">Title</Typography>
                <Typography variant="body1">{missionData.title || '-'}</Typography>
              </Box>
              <Box>
                <Typography variant="subtitle2" color="textSecondary">Mission Type</Typography>
                <Typography variant="body1">
  {(() => {
    const type = missionData.mission_type;
    const missionTypeLabels = {
      STAKE_AMOUNT: 'Stake Amount',
      WINS: 'Wins',
      DEPOSITS: 'Deposits',
    };
    return missionTypeLabels[type] || '-';
  })()}
</Typography>

              </Box>
              <Box>
                <Typography variant="subtitle2" color="textSecondary">Status</Typography>
                <Typography variant="body1">{missionData.status || '-'}</Typography>
              </Box>
            </Box>
          </Box>

          <Divider />

          {/* Description */}
          <Box>
            <Typography variant="subtitle2" color="textSecondary">Description</Typography>
            <Typography variant="body1">{missionData.description || '-'}</Typography>
          </Box>

          <Divider />

          {/* Requirements */}
          <Box>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Requirements</Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <Box>
                <Typography variant="subtitle2" color="textSecondary">Stake Amount </Typography>
                <Typography variant="body1">{missionData.requirements?.stake_amount || '-'}</Typography>
              </Box>
              <Box>
                <Typography variant="subtitle2" color="textSecondary">Table ID</Typography>
                <Typography variant="body1">{missionData.requirements?.table_id || '-'}</Typography>
              </Box>
            </Box>
          </Box>

          <Divider />

          {/* Rewards */}
          <Box>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Rewards</Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <Box>
                <Typography variant="subtitle2" color="textSecondary">Reward Amount</Typography>
                <Typography variant="body1">{missionData.rewards?.amount || '-'}</Typography>
              </Box>
              <Box>
                <Typography variant="subtitle2" color="textSecondary">Reward Type</Typography>
                <Typography variant="body1">
                   {(() => {
    const type = missionData.rewards?.reward_type;
    const rewardLabels = {
      bonus_coins: 'Bonus Coins',
      cash: 'Cash',
      free_spins: 'Free Spins',
    };
    return rewardLabels[type] || '-';
  })()}
                </Typography>
              </Box>
            </Box>
          </Box>

          <Divider />

          {/* Date & Time */}
          <Box>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>Date & Time</Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <Box>
                <Typography variant="subtitle2" color="textSecondary">Start Time</Typography>
                <Typography variant="body1">
                  {formatDate(missionData.start_time)}

                </Typography>
              </Box>
              <Box>
                <Typography variant="subtitle2" color="textSecondary">End Time</Typography>
                <Typography variant="body1">{formatDate(missionData.end_time)}</Typography>
              </Box>
            </Box>
          </Box>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} variant="contained"  sx={{ bgcolor: 'secondary.main' }}>  
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ViewMissionsModal;