import React, { useState, useEffect } from 'react';
import {
  Grid,
  TextField,
  MenuItem,
  Button,
  Typography,
  IconButton,
  Box,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { Close as CloseIcon } from '@mui/icons-material';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { gameApiService } from './mockData';
import { providerApiService } from '../../administration/providerManagment/mockData';
import { operatorApiService } from '../../administration/operatorManagment/mockData';

const AddGamePage = ({ open, onClose, onSave }) => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingProviders, setLoadingProviders] = useState(false);
  const [loadingOperators, setLoadingOperators] = useState(false);
  const [providers, setProviders] = useState([]);
  const [operators, setOperators] = useState([]);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors }
  } = useForm({
    defaultValues: {
      providerId: '',
      providerName: '',
      operatorId: '',
      operatorName: '',
      gameId: '',
      gameName: '',
      tableId: '',
      tableName: '',
      category: '',
      folder: '',
      orientation: 'landscape-primary',
      gameStatus: true
    },
    mode: 'onSubmit'
  });

  const selectedProviderId = watch('providerId');
  const selectedOperatorId = watch('operatorId');

  const selectedProvider = providers.find((p) => p.id === selectedProviderId);
  const selectedOperator = operators.find((op) => op.id === selectedOperatorId);

  const loadProvidersData = async () => {
    setLoadingProviders(true);
    try {
      const pagination = { page: 0, pageSize: 0 };
      const fetchedProviders = await providerApiService.listProviders(pagination);
      const allProviders = (fetchedProviders || []).map((p) => ({
        id: p.operator_id,
        name: p.operator_name
      }));
      setProviders(allProviders);
    } catch (error) {
      console.error('Error loading providers:', error);
      toast.error('Failed to load providers data');
      setProviders([]);
    } finally {
      setLoadingProviders(false);
    }
  };

  const loadOperatorsData = async () => {
    setLoadingOperators(true);
    try {
      const pagination = { page: 0, pageSize: 0 };
      const fetchedOperators = await operatorApiService.listOperators(pagination);
      const allOperators = (fetchedOperators || []).map((op) => ({
        id: op.provider_id,
        name: op.provider_name
      }));
      setOperators(allOperators);
    } catch (error) {
      console.error('Error loading operators:', error);
      toast.error('Failed to load operators data');
      setOperators([]);
    } finally {
      setLoadingOperators(false);
    }
  };

  useEffect(() => {
    if (open) {
      handleReset();
      loadProvidersData();
      loadOperatorsData();
    }
  }, [open]);

  const handleReset = () => {
    reset({
      providerId: '',
      providerName: '',
      operatorId: '',
      operatorName: '',
      gameId: '',
      gameName: '',
      tableId: '',
      tableName: '',
      category: '',
      folder: '',
      orientation: 'landscape-primary',
      gameStatus: true
    });
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const payload = {
        ...data,
        providerName: selectedProvider?.name || '',
        operatorName: selectedOperator?.name || ''
      };
      const result = await gameApiService.createGame(payload);
      if (result.success) {
        if (onSave) onSave(result.data);
                toast.success('Game created successfully');

        handleReset();
        onClose();
      } else {
        toast.error(`❌ Failed to create game: ${result.error || 'Unknown error'}`);
      }
    } catch (error) {
      toast.error(`⚠️ Error submitting game data: ${error.message || 'Unexpected error'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
        <Typography variant="h3">Add Game</Typography>
        <IconButton onClick={onClose} disabled={isSubmitting} sx={{ color: 'grey.500' }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <Paper sx={{ p: 2 }}>
          <Grid container spacing={3}>
            {/* Provider ID */}
            <Grid item xs={12} sm={6}>
              <Controller
                name="providerId"
                control={control}
                rules={{ required: 'Provider ID is required' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    select
                    label="Provider ID"
                    fullWidth
                    disabled={isSubmitting || loadingProviders}
                    error={!!errors.providerId}
                    helperText={errors.providerId?.message || (loadingProviders ? 'Loading providers...' : '')}
                  >
                    {providers.length > 0 ? (
                      providers.map((p) => (
                        <MenuItem key={p.id} value={p.id}>
                          {p.id}
                        </MenuItem>
                      ))
                    ) : (
                      <MenuItem disabled>No providers available</MenuItem>
                    )}
                  </TextField>
                )}
              />
            </Grid>

            {/* Provider Name */}
            <Grid item xs={12} sm={6}>
              <TextField
                label="Provider Name"
                fullWidth
                disabled
                value={selectedProvider?.name || ''}
              />
            </Grid>

            {/* Operator ID */}
            <Grid item xs={12} sm={6}>
              <Controller
                name="operatorId"
                control={control}
                rules={{ required: 'Operator ID is required' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    select
                    label="Operator ID"
                    fullWidth
                    disabled={isSubmitting || !selectedProviderId || loadingOperators}
                    error={!!errors.operatorId}
                    helperText={errors.operatorId?.message || (loadingOperators ? 'Loading operators...' : '')}
                  >
                    {operators.length > 0 ? (
                      operators.map((op) => (
                        <MenuItem key={op.id} value={op.id}>
                          {op.id}
                        </MenuItem>
                      ))
                    ) : (
                      <MenuItem disabled>
                        {selectedProviderId ? 'No operators available for this provider' : 'Select a provider first'}
                      </MenuItem>
                    )}
                  </TextField>
                )}
              />
            </Grid>

            {/* Operator Name */}
            <Grid item xs={12} sm={6}>
              <TextField
                label="Operator Name"
                fullWidth
                disabled
                value={selectedOperator?.name || ''}
              />
            </Grid>
          </Grid>

          <Grid container spacing={3} mt={1}>
            {/* Game ID */}
            <Grid item xs={12} sm={6}>
              <Controller
                name="gameId"
                control={control}
                rules={{ required: 'Game ID is required' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Game ID"
                    fullWidth
                    disabled={isSubmitting}
                    error={!!errors.gameId}
                    helperText={errors.gameId?.message}
                  />
                )}
              />
            </Grid>

            {/* Game Name */}
            <Grid item xs={12} sm={6}>
              <Controller
                name="gameName"
                control={control}
                rules={{ required: 'Game Name is required' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Game Name"
                    fullWidth
                    disabled={isSubmitting}
                    error={!!errors.gameName}
                    helperText={errors.gameName?.message}
                  />
                )}
              />
            </Grid>

            {/* Table ID */}
            <Grid item xs={12} sm={6}>
              <Controller
                name="tableId"
                control={control}
                rules={{ required: 'Table ID is required' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Table ID"
                    fullWidth
                    disabled={isSubmitting}
                    error={!!errors.tableId}
                    helperText={errors.tableId?.message}
                  />
                )}
              />
            </Grid>

            {/* Table Name */}
            <Grid item xs={12} sm={6}>
              <Controller
                name="tableName"
                control={control}
                rules={{ required: 'Table Name is required' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Table Name"
                    fullWidth
                    disabled={isSubmitting}
                    error={!!errors.tableName}
                    helperText={errors.tableName?.message}
                  />
                )}
              />
            </Grid>

            {/* Category - Dropdown */}
            <Grid item xs={12} sm={6}>
              <Controller
                name="category"
                control={control}
                rules={{ required: 'Category is required' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    select
                    label="Category"
                    fullWidth
                    disabled={isSubmitting}
                    error={!!errors.category}
                    helperText={errors.category?.message}
                  >
                    <MenuItem value="slot">Slot</MenuItem>
                    <MenuItem value="casino">Casino</MenuItem>
                    <MenuItem value="fun">Fun</MenuItem>
                    <MenuItem value="others">Others</MenuItem>
                  </TextField>
                )}
              />
            </Grid>

            {/* Folder */}
            <Grid item xs={12} sm={6}>
              <Controller
                name="folder"
                control={control}
                rules={{ required: 'Folder is required' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Folder"
                    fullWidth
                    disabled={isSubmitting}
                    error={!!errors.folder}
                    helperText={errors.folder?.message}
                  />
                )}
              />
            </Grid>

            {/* Orientation - New Values */}
            <Grid item xs={12} sm={6}>
              <Controller
                name="orientation"
                control={control}
                rules={{ required: 'Orientation is required' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    select
                    label="Orientation"
                    fullWidth
                    disabled={isSubmitting}
                    error={!!errors.orientation}
                    helperText={errors.orientation?.message}
                  >
                    <MenuItem value="landscape-primary">Landscape-Primary</MenuItem>
                    <MenuItem value="portrait-primary">Portrait-Primary</MenuItem>
                  </TextField>
                )}
              />
            </Grid>

            {/* Game Status */}
            <Grid item xs={12} sm={6}>
              <Controller
                name="gameStatus"
                control={control}
                rules={{
  validate: (value) => value !== undefined || 'Game Status is required'
}}
                render={({ field }) => (
                  <TextField
                    {...field}
                    select
                    label="Game Status"
                    fullWidth
                    disabled={isSubmitting}
                    value={field.value.toString()}
                    onChange={(e) => field.onChange(e.target.value === 'true')}
                    error={!!errors.gameStatus}
                    helperText={errors.gameStatus?.message}
                  >
                    <MenuItem value="true">Active</MenuItem>
                    <MenuItem value="false">Inactive</MenuItem>
                  </TextField>
                )}
              />
            </Grid>
          </Grid>
        </Paper>
      </DialogContent>

      <DialogActions>
        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
          <Button
            variant="contained"
            onClick={handleReset}
            disabled={isSubmitting}
            sx={{ bgcolor: 'secondary.main' }}
          >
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
                <span style={{ opacity: 0 }}>Save Game</span>
              </>
            ) : (
              'Save Game'
            )}
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default AddGamePage;
