import React, { useEffect, useState } from 'react';
import { Box, Grid, Card, CardContent, Typography, TextField, Button, useMediaQuery, CircularProgress } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import { dailyLoginApiService } from './mockData'; // adjust path
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';
import PermissionWrapper from '../../utils/PermissionWrapper';

const DailySpin = () => {
  const [slices, setSlices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editedAmounts, setEditedAmounts] = useState({});

  const isMobile = useMediaQuery('(max-width:600px)');

  useEffect(() => {
    const fetchSlices = async () => {
      setLoading(true);
      try {
        const result = await dailyLoginApiService.getSpinSlice();
        if (result.success) {
          setSlices(result.data); // <-- Use items array
        } else {
          setError(result.error || 'Failed to fetch spin slices');
        }
      } catch (err) {
        setError(err.message || 'Failed to fetch spin slices');
      } finally {
        setLoading(false);
      }
    };
    fetchSlices();
  }, []);

  const handleEdit = () => {
    setIsEditing(true);
    const amounts = {};
    slices.forEach((slice) => {
      amounts[slice.sliceId] = slice.amount;
    });
    setEditedAmounts(amounts);
  };

  const handleCancel = () => setIsEditing(false);

  const handleSave = async () => {
    const itemsArray = slices.map((slice) => ({
      sliceId: slice.sliceId,
      amount: parseInt(editedAmounts[slice.sliceId], 10)
    }));

    setLoading(true);
    try {
      // Wrap the array in { items: [...] } exactly as API expects
      const result = await dailyLoginApiService.updateSpinConfig({ items: itemsArray });

      console.log('API Response:', result);

      if (result.success && result.data) {
        // update state with returned items, or fallback
        setSlices(result.data.items || itemsArray);
        setIsEditing(false);
      } else {
        setError(result.error || 'Failed to update spin config');
      }
    } catch (err) {
      setError(err.message || 'Failed to update spin config');
    } finally {
      setLoading(false);
    }
  };

  const handleAmountChange = (sliceId, value) => {
    setEditedAmounts((prev) => ({ ...prev, [sliceId]: value }));
  };
  const renderCard = (slice) => (
    <Grid item xs={12} sm={6} md={3} lg={2} key={slice.sliceId}>
      <Card
        sx={{
          borderRadius: 2,
          textAlign: 'center',
          minHeight: isMobile ? 120 : 170,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          p: 1,
          boxShadow: 4
        }}
      >
        <CardContent sx={{ flexGrow: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <Typography>
              <CardGiftcardIcon sx={{ color: 'secondary.main', fontSize: 40 }} />
            </Typography>

            <Typography fontWeight="bold" fontSize={14}>
              Slice: {slice.sliceId}
            </Typography>
          </div>
          {isEditing ? (
            <TextField
              size="small"
              type="number"
              value={editedAmounts[slice.sliceId]}
              onChange={(e) => handleAmountChange(slice.sliceId, e.target.value)}
              sx={{
                mt: 2,
                width: { xs: '5rem', sm: '5rem' },
                '& .MuiInputBase-input': { textAlign: 'center' }
              }}
            />
          ) : (
            <Typography fontSize={14} fontWeight={400} mt={2}>
              <Typography component="span" fontWeight={600}>
                {slice.amount}
              </Typography>{' '}
              Bonus points
            </Typography>
          )}
        </CardContent>
      </Card>
    </Grid>
  );

  if (loading)
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <Box sx={{ textAlign: 'center' }}>
          <CircularProgress size={60} thickness={4} />
          <Typography variant="h4" sx={{ color: 'text.color' }}>
            Loading DailySpin...
          </Typography>
        </Box>
      </Box>
    );

  if (error)
    return (
      <Box sx={{ textAlign: 'center', py: 4, color: 'error.main' }}>
        <Typography variant="h4">{error}</Typography>
      </Box>
    );

  return (
    <Box>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={2}
        sx={{ bgcolor: 'background.default', p: 1, borderRadius: 1 }}
      >
        <Typography
          sx={{
            fontSize: { xs: '1rem', sm: '1.25rem' } // xs: h3 size, sm: h4 size
          }}
          fontWeight="bold"
        >
          Daily Spin Rewards
        </Typography>
        <PermissionWrapper allowedRoles={['SAD', 'AD', 'SA', 'AG']} allowedPermissions={['WRITE']}>
          {!isEditing ? (
            <Button
              variant="contained"
              startIcon={<EditIcon />}
              size="small"
              sx={{ bgcolor: 'secondary.main', position: 'relative' }}
              onClick={handleEdit}
            >
              Edit
            </Button>
          ) : (
            <Box>
              <Button
                variant="contained"
                size="small"
                startIcon={<CheckIcon />}
                sx={{ bgcolor: 'secondary.main', position: 'relative', mx: 1, textAlign: 'center' }}
                onClick={handleSave}
              >
                Save
              </Button>
              <Button
                variant="contained"
                size="small"
                startIcon={<CloseIcon />}
                sx={{ bgcolor: 'secondary.main', position: 'relative', textAlign: 'center' }}
                onClick={handleCancel}
              >
                Cancel
              </Button>
            </Box>
          )}
        </PermissionWrapper>
      </Box>

      <Grid container spacing={2}>
        {slices.map(renderCard)}
      </Grid>
    </Box>
  );
};

export default DailySpin;
