
import React, { useState } from 'react';
import {
  Grid,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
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
  Chip
} from '@mui/material';
import { useForm, Controller, useFieldArray } from 'react-hook-form';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router-dom';
import { providerApiService } from './mockData';
import { toast } from 'react-toastify';
import { Close as CloseIcon } from '@mui/icons-material';


const AddProviderPage = ({ open, onClose, onSave }) => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [ipInput, setIpInput] = useState('');

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues: {
      providerId: '',
      providerName: '',
      providerKey: '',
      baseURL: '',
      homeURL: '',
      theme: 'dark',
      status: 'ACTIVE',
      walletType: 'Transfer',
      view: 'CLASSIC',
      exposure: 'true',
      currency: '',
      commission: '',
      // addSubFields: false,
      config: {
        matchOdds: { min: '', max: '', odd_limits: '' },
        // isSet: true
      },
      // ips: [],
      partners: [
        {
          partnerId: '',
          status: 'ACTIVE',
          currency: '',
          rate: '',
          commission: '',
          stakeamountRate: ''
        }
      ]
    },
    mode: 'onSubmit',
    criteriaMode: 'all'
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'partners'
  });

  // const { fields: ipFields, append: appendIp, remove: removeIp } = useFieldArray({
  //   control,
  //   name: 'ips'
  // });

  const addPartnerRow = () => {
    append({
      partnerId: '',
      status: 'ACTIVE',
      currency: '',
      rate: '',
      commission: '',
      stakeamountRate: ''
    });
  };

  // const handleAddIp = () => {
  //   const ipRegex = /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/;
  //   if (ipInput && ipRegex.test(ipInput) && !ipFields.includes(ipInput)) {
  //     appendIp(ipInput);
  //     setIpInput('');
  //   }
  // };

  const handleIpInputChange = (e) => {
    setIpInput(e.target.value);
  };

  const handleBack = () => {
    navigate('/administration/providers');
  };

  const handleReset = () => {
    reset({
      providerId: '',
      providerName: '',
      providerKey: '',
      baseURL: '',
      homeURL: '',
      theme: 'dark',
      status: 'ACTIVE',
      walletType: 'Transfer',
      view: 'CLASSIC',
      exposure: true,
      currency: '',
      commission: '',
      // addSubFields: false,
      config: {
        matchOdds: { min: '', max: '', odd_limits: '' },
        isSet: false
      },
      ips: null,
      partners: [
        {
          partnerId: '',
          status: 'ACTIVE',
          currency: '',
          rate: '',
          commission: '',
          stakeamountRate: ''
        }
      ]
    });
    setIpInput('');
  };

 const onSubmit = async (data) => {
  setIsSubmitting(true);
  try {
    // Transform data to match API types
    const transformedData = {
      ...data,
      commission: data.commission ? parseFloat(data.commission) : undefined,
    exposure: data.exposure === 'true',
      // addSubFields: data.addSubFields,
      config: {
        matchOdds: {
          min: data.config.matchOdds.min ? parseFloat(data.config.matchOdds.min) : undefined,
          max: data.config.matchOdds.max ? parseFloat(data.config.matchOdds.max) : undefined,
          odd_limits: data.config.matchOdds.odd_limits
            ? parseFloat(data.config.matchOdds.odd_limits)
            : undefined,
        },
        // isSet: data.config.isSet,
      },
      partners: data.partners.map((partner) => ({
        ...partner,
        rate: partner.rate ? parseFloat(partner.rate) : undefined,
        commission: partner.commission ? parseFloat(partner.commission) : undefined,
        stakeamountRate: partner.stakeamountRate
          ? parseFloat(partner.stakeamountRate)
          : undefined,
      })),
    };

    const result = await providerApiService.createProvider(transformedData);

    if (result.success) {
      if (onSave) {
        onSave(result.data);
      }
      handleReset();
      onClose();
    } else {
      toast.error(`❌ Failed to create provider: ${result.error || 'Unknown error'}`);
    }
  } catch (error) {
    toast.error(`⚠️ Error submitting provider data: ${error.message || 'Unexpected error'}`);
  } finally {
    setIsSubmitting(false);
  }
};


  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
        <DialogTitle
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                pb: 1
              }}
            >
              <Typography variant="h3" component="div">
                Add Provider 
              </Typography>
              <IconButton
                onClick={onClose}
            disabled={isSubmitting}
                sx={{ color: 'grey.500' }}
              >
                <CloseIcon />
              </IconButton>
            </DialogTitle>
      <DialogContent dividers>
          
          {/* <IconButton
            aria-label="close"
            onClick={onClose}
            sx={{ color: 'black', mt: 0, mb: 1 }}
            disabled={isSubmitting}
          >
            <CloseIcon />

            <Typography variant="h3" sx={{ ml: 1 }}>
              Add Provider
            </Typography>
          </IconButton> */}

          <Paper  sx={{ p: 1 }}>
            <Typography variant="h3" sx={{ mb: 3, fontWeight: 700 }}>
              Provider Details
            </Typography>
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="providerId"
                  control={control}
                  rules={{ required: 'Provider ID is required' }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Provider ID"
                      fullWidth
                      disabled={isSubmitting}
                      error={!!errors.providerId}
                      helperText={errors.providerId?.message}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="providerName"
                  control={control}
                  rules={{ required: 'Provider Name is required' }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Provider Name"
                      fullWidth
                      disabled={isSubmitting}
                      error={!!errors.providerName}
                      helperText={errors.providerName?.message}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="providerKey"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Provider Key"
                      fullWidth
                      disabled={isSubmitting}
                      error={!!errors.providerKey}
                      helperText={errors.providerKey?.message}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="baseURL"
                  control={control}
                  rules={{
                    pattern: {
                      value: /^https?:\/\/[^\s/$.?#].[^\s]*$/,
                      message: 'Invalid URL format'
                    },
                                        required:   'baseUrl is required' 

                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Base URL"
                      fullWidth
                      disabled={isSubmitting}
                      error={!!errors.baseURL}
                      helperText={errors.baseURL?.message}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="homeURL"
                  control={control}
                  rules={{
                    pattern: {
                      value: /^https?:\/\/[^\s/$.?#].[^\s]*$/,
                      message: 'Invalid URL format'
                    },
                    required:   'homeUrl is required' 
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Home URL"
                      fullWidth
                      disabled={isSubmitting}
                      error={!!errors.homeURL}
                      helperText={errors.homeURL?.message}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="theme"
                  control={control}
                  rules={{ required: 'Theme is required' }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      label="Theme"
                      fullWidth
                      disabled={isSubmitting}
                      error={!!errors.theme}
                      helperText={errors.theme?.message}
                    >
                      <MenuItem value="dark">Dark</MenuItem>
                      <MenuItem value="light">Light</MenuItem>
                    </TextField>
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="status"
                  control={control}
                  rules={{ required: 'Status is required' }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      label="Status"
                      fullWidth
                      disabled={isSubmitting}
                      error={!!errors.status}
                      helperText={errors.status?.message}
                    >
                      <MenuItem value="ACTIVE">ACTIVE</MenuItem>
                      <MenuItem value="INACTIVE">INACTIVE</MenuItem>
                    </TextField>
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="walletType"
                  control={control}
                  rules={{ required: 'Wallet Type is required' }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      label="Wallet Type"
                      fullWidth
                      disabled={isSubmitting}
                      error={!!errors.walletType}
                      helperText={errors.walletType?.message}
                    >
                      <MenuItem value="Transfer">Transfer</MenuItem>
                      <MenuItem value="Seamless">Seamless</MenuItem>
                    </TextField>
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="view"
                  control={control}
                  rules={{ required: 'View is required' }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      label="View"
                      fullWidth
                      disabled={isSubmitting}
                      error={!!errors.view}
                      helperText={errors.view?.message}
                    >
                      <MenuItem value="CLASSIC">Classic</MenuItem>
                      <MenuItem value="MODERN">Modern</MenuItem>
                    </TextField>
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="exposure"
                  control={control}
                  rules={{ required: 'Exposure is required' }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      label="Exposure"
                      fullWidth
                      disabled={isSubmitting}
                      error={!!errors.exposure}
                      helperText={errors.exposure?.message}
                      value={field.value.toString()}
onChange={(e) => field.onChange(e.target.value)}
                    >
                      <MenuItem value="true">True</MenuItem>
                      <MenuItem value="false">False</MenuItem>
                    </TextField>
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="currency"
                  control={control}
                  rules={{
                    required: 'Currency is required',
                    pattern: {
                      value: /^[A-Z]{3}$/,
                      message: 'Currency must be a valid 3-letter code (e.g., INR)'
                    }
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Currency"
                      fullWidth
                      disabled={isSubmitting}
                      error={!!errors.currency}
                      helperText={errors.currency?.message}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="commission"
                  control={control}
                  rules={{
                    required: 'Commission is required',
                    pattern: {
                      value: /^\d*\.?\d+$/,
                      message: 'Commission must be a valid number'
                    }
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Commission"
                      fullWidth
                      type="number"
                      inputProps={{ step: '0.01' }}
                      disabled={isSubmitting}
                      error={!!errors.commission}
                      helperText={errors.commission?.message}
                    />
                  )}
                />
              </Grid>
              {/* <Grid item xs={12} sm={6}>
                <Controller
                  name="addSubFields"
                  control={control}
                  rules={{ required: 'Add Sub Fields is required' }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      label="Add Sub Fields"
                      fullWidth
                      disabled={isSubmitting}
                      error={!!errors.addSubFields}
                      helperText={errors.addSubFields?.message}
                      value={field.value.toString()}
                      onChange={(e) => field.onChange(e.target.value === 'true')}
                    >
                      <MenuItem value="true">True</MenuItem>
                      <MenuItem value="false">False</MenuItem>
                    </TextField>
                  )}
                />
              </Grid> */}
            </Grid>

            <Typography variant="h3" sx={{ mb: 3, fontWeight: 700 }}>
              Config Details
            </Typography>
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} sm={4}>
                <Controller
                  name="config.matchOdds.min"
                  control={control}
                  rules={{
                    required: 'Min Odds is required',
                    pattern: {
                      value: /^\d*\.?\d+$/,
                      message: 'Min Odds must be a valid number'
                    }
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Min Odds"
                      fullWidth
                      type="number"
                      inputProps={{ step: '0.01' }}
                      disabled={isSubmitting}
                      error={!!errors.config?.matchOdds?.min}
                      helperText={errors.config?.matchOdds?.min?.message}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <Controller
                  name="config.matchOdds.max"
                  control={control}
                  rules={{
                    required: 'Max Odds is required',
                    pattern: {
                      value: /^\d*\.?\d+$/,
                      message: 'Max Odds must be a valid number'
                    }
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Max Odds"
                      fullWidth
                      type="number"
                      inputProps={{ step: '0.01' }}
                      disabled={isSubmitting}
                      error={!!errors.config?.matchOdds?.max}
                      helperText={errors.config?.matchOdds?.max?.message}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <Controller
                  name="config.matchOdds.odd_limits"
                  control={control}
                  rules={{
                    required: 'Odd Limits is required',
                    pattern: {
                      value: /^\d*\.?\d+$/,
                      message: 'Odd Limits must be a valid number'
                    }
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Odd Limits"
                      fullWidth
                      type="number"
                      inputProps={{ step: '0.01' }}
                      disabled={isSubmitting}
                      error={!!errors.config?.matchOdds?.odd_limits}
                      helperText={errors.config?.matchOdds?.odd_limits?.message}
                    />
                  )}
                />
              </Grid>
              {/* <Grid item xs={12} sm={6}>
                <Controller
                  name="config.isSet"
                  control={control}
                  rules={{ required: 'Is Set is required' }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      select
                      label="Is Set"
                      fullWidth
                      disabled={isSubmitting}
                      error={!!errors.config?.isSet}
                      helperText={errors.config?.isSet?.message}
                      value={field.value.toString()}
                      onChange={(e) => field.onChange(e.target.value === 'true')}
                    >
                      <MenuItem value="true">True</MenuItem>
                      <MenuItem value="false">False</MenuItem>
                    </TextField>
                  )}
                />
              </Grid> */}
            </Grid>
{/* 
            <Typography variant="h3" sx={{ mb: 3, fontWeight: 700 }}>
              IPs
            </Typography>
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} sm={8}>
                <TextField
                  label="Add IP"
                  value={ipInput}
                  onChange={handleIpInputChange}
                  fullWidth
                  disabled={isSubmitting}
                  error={ipInput && !/^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/.test(ipInput)}
                  helperText={ipInput && !/^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/.test(ipInput) ? 'Invalid IP format' : ''}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <Button
                  variant="contained"
                  onClick={handleAddIp}
                  disabled={isSubmitting || !ipInput || !/^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/.test(ipInput)}
                  sx={{ bgcolor: 'secondary.main', minWidth: 100 }}
                >
                  Add IP
                </Button>
              </Grid>
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {ipFields.map((ip, index) => (
                    <Chip
                      key={index}
                      label={ip}
                      onDelete={() => removeIp(index)}
                      disabled={isSubmitting}
                    />
                  ))}
                </Box>
              </Grid>
            </Grid> */}

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h3" sx={{ mb: 2, fontWeight: 700 }}>
                Partner Details
              </Typography>
              <Button
                variant="contained"
                size="small"
                onClick={addPartnerRow}
                disabled={isSubmitting}
                sx={{
                  bgcolor: 'secondary.main',
                  minWidth: 100,
                  mb: 1
                }}
              >
                Add Partner +
              </Button>
            </Box>

            {fields.map((field, index) => (
              <Box key={field.id} sx={{ mb: 2, p: 1}}>
                <Typography variant="subtitle1" sx={{ mb: 2 }}>
                  Partner {index + 1}
                </Typography>
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name={`partners[${index}].partnerId`}
                      control={control}
                      rules={{ required: 'Partner ID is required' }}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          label="Partner ID"
                          fullWidth
                          disabled={isSubmitting}
                          error={!!errors.partners?.[index]?.partnerId}
                          helperText={errors.partners?.[index]?.partnerId?.message}
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name={`partners[${index}].status`}
                      control={control}
                      rules={{ required: 'Partner Status is required' }}
                      render={({ field }) => (
                        <FormControl fullWidth error={!!errors.partners?.[index]?.status}>
                          <InputLabel>Partner Status</InputLabel>
                          <Select {...field} label="Partner Status" disabled={isSubmitting}>
                            <MenuItem value="ACTIVE">ACTIVE</MenuItem>
                            <MenuItem value="INACTIVE">INACTIVE</MenuItem>
                          </Select>
                          {errors.partners?.[index]?.status && (
                            <Typography color="error" variant="caption">
                              {errors.partners[index].status.message}
                            </Typography>
                          )}
                        </FormControl>
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name={`partners[${index}].currency`}
                      control={control}
                      rules={{
                        required: 'Currency is required',
                        pattern: {
                          value: /^[A-Z]{3}$/,
                          message: 'Currency must be a valid 3-letter code (e.g., INR)'
                        }
                      }}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          label="Currency"
                          fullWidth
                          disabled={isSubmitting}
                          error={!!errors.partners?.[index]?.currency}
                          helperText={errors.partners?.[index]?.currency?.message}
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name={`partners[${index}].rate`}
                      control={control}
                      rules={{
                        required: 'Rate is required',
                        pattern: {
                          value: /^\d*\.?\d+$/,
                          message: 'Rate must be a valid number'
                        }
                      }}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          label="Rate"
                          fullWidth
                          type="number"
                          inputProps={{ step: '0.01' }}
                          disabled={isSubmitting}
                          error={!!errors.partners?.[index]?.rate}
                          helperText={errors.partners?.[index]?.rate?.message}
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name={`partners[${index}].commission`}
                      control={control}
                      rules={{
                        required: 'Commission is required',
                        pattern: {
                          value: /^\d*\.?\d+$/,
                          message: 'Commission must be a valid number'
                        }
                      }}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          label="Commission"
                          fullWidth
                          type="number"
                          inputProps={{ step: '0.01' }}
                          disabled={isSubmitting}
                          error={!!errors.partners?.[index]?.commission}
                          helperText={errors.partners?.[index]?.commission?.message}
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name={`partners[${index}].stakeamountRate`}
                      control={control}
                      rules={{
                        required: 'Stake Amount Rate is required',
                        pattern: {
                          value: /^\d*\.?\d+$/,
                          message: 'Stake Amount Rate must be a valid number'
                        }
                      }}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          label="Stake Amount Rate"
                          fullWidth
                          type="number"
                          inputProps={{ step: '0.01' }}
                          disabled={isSubmitting}
                          error={!!errors.partners?.[index]?.stakeamountRate}
                          helperText={errors.partners?.[index]?.stakeamountRate?.message}
                        />
                      )}
                    />
                  </Grid>
                  {fields.length > 1 && (
                    <Grid item xs={12}>
                      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <Button
                          variant="outlined"
                          color="error"
                          onClick={() => remove(index)}
                          size="small"
                          disabled={isSubmitting}
                        >
                          Remove Partner
                        </Button>
                      </Box>
                    </Grid>
                  )}
                </Grid>
              </Box>
            ))}
          </Paper>
        
      </DialogContent>

      <DialogActions>
        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', mt: 4 }}>
          <Button
            variant="contained"
            onClick={handleReset}
            disabled={isSubmitting}
            sx={{ bgcolor: 'secondary.main', minWidth: 100 }}
          >
            Reset
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmit(onSubmit)}
            disabled={isSubmitting}
            sx={{ bgcolor: 'secondary.main', minWidth: 100, position: 'relative' }}
          >
            {isSubmitting ? (
              <>
                <CircularProgress
                  size={20}
                  sx={{ position: 'absolute', left: '50%', marginLeft: '-10px' }}
                />
                <span style={{ opacity: 0 }}>Save Provider</span>
              </>
            ) : (
              'Save Provider'
            )}
          </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

export default AddProviderPage;
