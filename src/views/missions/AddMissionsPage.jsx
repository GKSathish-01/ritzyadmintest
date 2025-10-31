import React, { useState, useEffect } from 'react';
import {
 Grid,
  TextField,
  Button,
  Typography,
  IconButton,
  Box,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Autocomplete
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { Close as CloseIcon } from '@mui/icons-material';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { gameApiService } from '../administration/gameManagement/mockData';



const AddMissionsPage = ({ open, onClose, onSave }) => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [games, setGames] = useState([]);
  const [loadingGames, setLoadingGames] = useState(false);
  const [dateRange, setDateRange] = useState({ startDate: new Date(), endDate: new Date() });

  // Mission Type Options
  const missionTypeOptions = [
    { id: 'STAKE_AMOUNT', label: 'Stake Amount' },
    { id: 'WINS', label: 'Wins' },
    { id: 'DEPOSITS', label: 'Deposits' }
  ];

  // Reward Type Options
  const rewardTypeOptions = [
    { id: 'bonus_coins', label: 'Bonus Coins' },
    { id: 'cash', label: 'Cash' },
    { id: 'free_spins', label: 'Free Spins' }
  ];

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors }
  } = useForm({
    defaultValues: {
      title: '',
      description: '',
      mission_type: 'STAKE_AMOUNT',
      stake_amount: '',
      table_id: '',
      reward_amount: '',
      reward_type: 'bonus_coins',
      start_time: '',
      end_time: ''
    },
    mode: 'onSubmit'
  });

  const loadGamesData = async () => {
    setLoadingGames(true);
    try {
      const params = { page: 1, limit: 100 };
      const response = await gameApiService.listGames(params);
      const gamesList = (response.data || []).map((game) => ({
        id: game.table_id,
        name: game.table_name,
        label: `${game.table_name} (${game.table_id})`
      }));
      setGames(gamesList);
    } catch (error) {
      console.error('Error loading games:', error);
      toast.error('Failed to load games');
      setGames([]);
    } finally {
      setLoadingGames(false);
    }
  };

  useEffect(() => {
    if (open) {
      handleReset();
      loadGamesData();
    }
  }, [open]);

  const handleReset = () => {
    reset({
      title: '',
      description: '',
      mission_type: 'STAKE_AMOUNT',
      stake_amount: '',
      table_id: '',
      reward_amount: '',
      reward_type: 'bonus_points',
      start_time: '',
      end_time: ''
    });
    setDateRange({ startDate: new Date(), endDate: new Date() });
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      if (!dateRange.startDate || !dateRange.endDate) {
        toast.error('⚠️ Please select both start and end dates');
        setIsSubmitting(false);
        return;
      }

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

      const payload = {
        title: data.title,
        description: data.description,
        mission_type: data.mission_type,
        requirements: {
          stake_amount: parseFloat(data.stake_amount),
          table_id: data.table_id
        },
        rewards: {
          amount: parseFloat(data.reward_amount),
          reward_type: data.reward_type
        },
        start_time: startTimestamp,
        end_time: endTimestamp
      };

      console.log('=== MISSION PAYLOAD ===');
      console.log('Selected Start Date:', dateRange.startDate.toLocaleDateString());
      console.log('Selected End Date:', dateRange.endDate.toLocaleDateString());
      console.log('Sending to Backend:');
      console.log('  start_time (Epoch):', startTimestamp);
      console.log('  end_time (Epoch):', endTimestamp);
      console.log('=== END ===');

      // // Call parent's onSave handler instead of making API call here
      if (onSave) {
        await onSave(payload);
      }
    } catch (error) {
      console.error('Error submitting mission data:', error);
      toast.error(`⚠️ Error submitting mission data: ${error.message || 'Unexpected error'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
        <Typography variant="h3">Add Mission</Typography>
        <IconButton onClick={onClose} disabled={isSubmitting} sx={{ color: 'grey.500' }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <Paper sx={{ p: 2 }}>
          <Grid container spacing={3}>
            {/* Title */}
            <Grid item xs={12} sm={6}>
              <Controller
                name="title"
                control={control}
                rules={{ required: 'Title is required' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Mission Title"
                    fullWidth
                    disabled={isSubmitting}
                    error={!!errors.title}
                    helperText={errors.title?.message}
                  />
                )}
              />
            </Grid>

            {/* Mission Type - Autocomplete */}
            <Grid item xs={12} sm={6}>
              <Controller
                name="mission_type"
                control={control}
                rules={{ required: 'Mission Type is required' }}
                render={({ field: { value, onChange } }) => (
                  <Autocomplete
                    options={missionTypeOptions}
                    getOptionLabel={(o) => o.label || ''}
                    value={missionTypeOptions.find((m) => m.id === value) || null}
                    onChange={(e, newValue) => onChange(newValue ? newValue.id : '')}
                    disabled={isSubmitting}
                    sx={{ minWidth: { xs: 250, sm: 220 } }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Mission Type"
                        size="small"
                        error={!!errors.mission_type}
                        helperText={errors.mission_type?.message}
                        sx={{ minWidth: { xs: 250, sm: 220 } }}
                      />
                    )}
                  />
                )}
              />
            </Grid>

            {/* Description */}
            <Grid item xs={12}>
              <Controller
                name="description"
                control={control}
                rules={{ required: 'Description is required' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Description"
                    fullWidth
                    multiline
                    rows={3}
                    disabled={isSubmitting}
                    error={!!errors.description}
                    helperText={errors.description?.message}
                  />
                )}
              />
            </Grid>

            {/* Stake Amount */}
            <Grid item xs={12} sm={6}>
              <Controller
                name="stake_amount"
                control={control}
                rules={{ required: 'Stake Amount is required', pattern: { value: /^[0-9]+(\.[0-9]{1,2})?$/, message: 'Invalid amount' } }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Stake Amount"
                    fullWidth
                    type="number"
                    disabled={isSubmitting}
                    error={!!errors.stake_amount}
                    helperText={errors.stake_amount?.message}
                  />
                )}
              />
            </Grid>

            {/* Table ID - Autocomplete */}
            <Grid item xs={12} sm={6}>
              <Controller
                name="table_id"
                control={control}
                rules={{ required: 'Table ID is required' }}
                render={({ field: { value, onChange } }) => (
                  <Autocomplete
                    options={games}
                    getOptionLabel={(o) => o.label || ''}
                    value={games.find((g) => g.id === value) || null}
                    onChange={(e, newValue) => onChange(newValue ? newValue.id : '')}
                    loading={loadingGames}
                    disabled={isSubmitting || loadingGames}
                    sx={{ minWidth: { xs: 250, sm: 220 } }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Select Table"
                        size="small"
                        error={!!errors.table_id}
                        helperText={errors.table_id?.message}
                        sx={{ minWidth: { xs: 250, sm: 220 } }}
                      />
                    )}
                  />
                )}
              />
            </Grid>

            {/* Reward Amount */}
            <Grid item xs={12} sm={6}>
              <Controller
                name="reward_amount"
                control={control}
                rules={{ required: 'Reward Amount is required', pattern: { value: /^[0-9]+(\.[0-9]{1,2})?$/, message: 'Invalid amount' } }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Reward Amount"
                    fullWidth
                    type="number"
                    disabled={isSubmitting}
                    error={!!errors.reward_amount}
                    helperText={errors.reward_amount?.message}
                  />
                )}
              />
            </Grid>

            {/* Reward Type - Autocomplete */}
            <Grid item xs={12} sm={6}>
              <Controller
                name="reward_type"
                control={control}
                rules={{ required: 'Reward Type is required' }}
                render={({ field: { value, onChange } }) => (
                  <Autocomplete
                    options={rewardTypeOptions}
                    getOptionLabel={(o) => o.label || ''}
                    value={rewardTypeOptions.find((r) => r.id === value) || null}
                    onChange={(e, newValue) => onChange(newValue ? newValue.id : '')}
                    disabled={isSubmitting}
                    sx={{ minWidth: { xs: 250, sm: 220 } }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Reward Type"
                        size="small"
                        error={!!errors.reward_type}
                        helperText={errors.reward_type?.message}
                        sx={{ minWidth: { xs: 250, sm: 220 } }}
                      />
                    )}
                  />
                )}
              />
            </Grid>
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
        </Paper>
      </DialogContent>

      <DialogActions>
        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
          <Button variant="contained" onClick={handleReset} disabled={isSubmitting} sx={{ bgcolor: 'secondary.main' }}>
            Reset
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmit(onSubmit)}
            disabled={isSubmitting}
            sx={{ bgcolor: 'secondary.main', position: 'relative' }}
          >
            {isSubmitting ? (
              <>
                <CircularProgress size={20} sx={{ position: 'absolute', left: '50%', marginLeft: '-10px' }} />
                <span style={{ opacity: 0 }}>Save Mission</span>
              </>
            ) : (
              'Save Mission'
            )}
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default AddMissionsPage;
