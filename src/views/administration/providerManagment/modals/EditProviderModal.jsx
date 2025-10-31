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
  Grid2 as Grid,
  CircularProgress,
  Alert,
  IconButton,
  MenuItem
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import { ContentCopy } from '@mui/icons-material';

const EditProviderModal = ({ open, onClose, userData, onSave }) => {
  const [formData, setFormData] = useState({
    _id: '',
    providerId: '',
    providerName: '',
    walletType: '',
    baseURL: '',
    homeURL: '',
    theme: 'DARK',
    view: 'CLASSIC',
    exposure: false,
  
      public_key: '',
      operator_key: '',
    
    balance: '',
    status: 'ACTIVE',
    providerKey: '',
    currency: '',
    commission: '',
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
    ],
    config: {
      matchOdds: { min: '', max: '', odd_limits: '' },
      isSet: false
    }
  });

  // const [formData, setFormData] = useState({
  //   _id: '',
  //   operator_id: '',
  //   operator_name: '',
  //   wallet_type: '',
  //   base_url: '',
  //   home_url: '',
  //   theme: 'DARK',
  //   view: 'DEFAULT',
  //   exposure: false,
  //   keys: {
  //     public_key: '',
  //     operator_key: ''
  //   },
  //   balance: '',
  //   status: 'ACTIVE',
  //   provider_id: '',
  //   provider_name: '',
  //   provider_key: '',
  //   currency: '',
  //   commission: '',
  //   ips: null,
  //   partners: [
  //     {
  //       partner_id: '',
  //       status: 'ACTIVE',
  //       currency: '',
  //       rate: '',
  //       commission: '',
  //       stakeamount_rate: ''
  //     }
  //   ],
  //   config: {
  //     match_odds: { min: '', max: '', odd_limits: '' },
  //     is_set: false
  //   }
  // });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Options
  const walletTypes = [
    { value: 'Seamless', label: 'Seamless' },
    { value: 'Transfer', label: 'Transfer' }
  ];

  const themes = [
    { value: 'DARK', label: 'Dark' },
    { value: 'LIGHT', label: 'Light' }
  ];

  const views = [

    { value: 'CLASSIC', label: 'Classic' },
    { value: 'MODERN', label: 'Modern' }
  ];

  const statuses = [
    { value: 'ACTIVE', label: 'Active' },
    { value: 'INACTIVE', label: 'Inactive' }
  ];

  const booleanOptions = [
    { value: true, label: 'true' },
    { value: false, label: 'false' }
  ];

  // // Map incoming userData → formData

  // useEffect(() => {
  //   if (open && userData) {
  //     setFormData({
  //       _id: userData._id || 'null',
  //       operator_id: userData.operator_id || 'null',
  //       operator_name: userData.operator_name || '',
  //       wallet_type: userData.wallet_type || '',
  //       base_url: userData.base_url || '',
  //       home_url: userData.home_url || '',
  //       theme: userData.theme?.toUpperCase() || 'DARK',
  //       view: userData.view?.toUpperCase() || 'DEFAULT',
  //       exposure: Boolean(userData.exposure),
  //       keys: {
  //         public_key: userData.keys?.public_key || '',
  //         operator_key: userData.keys?.operator_key || ''
  //       },
  //       balance: userData.balance ?? 0,
  //       status: userData.status?.toUpperCase() || 'ACTIVE',
  //       provider_id: userData.provider_id || '',
  //       provider_name: userData.provider_name || '',
  //       provider_key: userData.provider_key || '',
  //       currency: userData.currencies?.[0]?.currency || 'INR',

  //       commission: userData.commission ?? 0,
  //       ips: null,
  //       partners: (
  //         userData.partners || [{ partner_id: '', status: 'ACTIVE', currency: '', rate: 0, commission: 0, stakeamount_rate: 0 }]
  //       ).map((p) => ({
  //         partner_id: p.partner_id || '',
  //         status: p.status || 'ACTIVE',
  //         currency: p.currency || '',
  //         rate: p.rate ?? 0,
  //         commission: p.commission ?? 0,
  //         stakeamount_rate: p.stakeamount_rate ?? 0
  //       })),
  //       config: {
  //         match_odds: {
  //           min: userData.config?.match_odds?.min ?? 0,
  //           max: userData.config?.match_odds?.max ?? 0,
  //           odd_limits: userData.config?.match_odds?.odd_limits ?? 0
  //         },
  //         is_set: Boolean(userData.config?.is_set)
  //       }
  //     });
  //     setError(null);
  //   }
  // }, [open, userData]);
  useEffect(() => {
    if (open && userData) {
      setFormData({
        _id: userData._id || 'null',
        providerId: userData.operator_id || 'null',
        providerName: userData.operator_name || '',
        walletType: userData.wallet_type || '',
        baseURL: userData.base_url || '',
        homeURL: userData.home_url || '',
        theme: userData.theme?.toUpperCase() || 'DARK',
        view: userData.view?.toUpperCase() || 'CLASSIX',
        exposure: Boolean(userData.exposure),
        
          public_key: userData.keys?.public_key || '',
          operator_key: userData.keys?.operator_key || '',
        
        balance: userData.balance ?? 0,
        status: userData.status?.toUpperCase() || 'ACTIVE',
        providerKey: userData.providerKey || '',
        currency: userData.currencies?.[0]?.currency || 'INR',
        commission: userData.commission ?? 0,
        ips: null,
        partners: (
          userData.partners || [{ partnerId: '', status: 'ACTIVE', currency: '', rate: 0, commission: 0, stakeamountRate: 0 }]
        ).map((p) => ({
          partnerId: p.partnerId || '',
          status: p.status || 'ACTIVE',
          currency: p.currency || '',
          rate: p.rate ?? 0,
          commission: p.commission ?? 0,
          stakeamountRate: p.stakeamountRate ?? 0
        })),
        config: {
          matchOdds: {
            min: userData.config?.matchOdds?.min ?? 0,
            max: userData.config?.matchOdds?.max ?? 0,
            odd_limits: userData.config?.matchOdds?.odd_limits ?? 0
          },
          isSet: Boolean(userData.config?.isSet)
        }
      });
      setError(null);
    }
  }, [open, userData]);

  // Example JSX field updates

  // Generic change handler for nested fields
  const handleChange = (field, value, subField = null, nestedSubField = null) => {
    setFormData((prev) => {
      if (nestedSubField) {
        return {
          ...prev,
          [field]: {
            ...prev[field],
            [subField]: {
              ...prev[field][subField],
              [nestedSubField]: value
            }
          }
        };
      } else if (subField) {
        return {
          ...prev,
          [field]: {
            ...prev[field],
            [subField]: value
          }
        };
      }
      return { ...prev, [field]: value };
    });
  };

  // Partner-specific handler
  const handlePartnerChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      partners: [{ ...prev.partners[0], [field]: value }]
    }));
  };

  // Submit
  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      await onSave(formData); // Already matches API structure
      onClose();
    } catch (err) {
      console.error('Error saving user:', err);
      setError('Failed to save user data');
    } finally {
      setLoading(false);
    }
  };

  if (!userData) return null;
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { borderRadius: 2, minHeight: '650px' }
      }}
    >
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h3">Edit Provider</Typography>
        <IconButton onClick={onClose} disabled={loading}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {loading ? (
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
            <CircularProgress />
          </Box>
        ) : (
          <Grid container spacing={3}>
            {/* Provider ID */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Provider ID"
                value={formData.providerId}
                onChange={(e) => handleChange('providerId', e.target.value)}
                // disabled
                // sx={{
                //   '& .MuiInputBase-input.Mui-disabled': {
                //     opacity: 1
                //   }
                // }}
                 InputProps={{
                  readOnly: true
                }}
              />
            </Grid>
            {/* Provider Name */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Provider Name"
                value={formData.providerName}
                onChange={(e) => handleChange('providerName', e.target.value)}
              />
            </Grid>
            {/* Wallet Type */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                label="Wallet Type"
                value={formData.walletType}
                InputProps={{
                  readOnly: true
                }}
                onChange={(e) => handleChange('walletType', e.target.value)}
              >
                {walletTypes.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            {/* Base URL */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth label="Base URL" value={formData.baseURL} onChange={(e) => handleChange('baseURL', e.target.value)} />
            </Grid>
            {/* Home URL */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth label="Home URL" value={formData.homeURL} onChange={(e) => handleChange('homeURL', e.target.value)} />
            </Grid>
            {/* Theme */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField select fullWidth label="Theme" value={formData.theme} onChange={(e) => handleChange('theme', e.target.value)}>
                {themes.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            {/* View */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField select fullWidth label="View" value={formData.view} onChange={(e) => handleChange('view', e.target.value)}>
                {views.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            {/* Exposure */}
         <Grid size={{ xs: 12, sm: 6 }}>
  <TextField
    select
    fullWidth
    label="Exposure"
    value={formData.exposure.toString()} // convert boolean to string for display
    onChange={(e) => handleChange('exposure', e.target.value === 'true')} // convert string to boolean on change
  >
    <MenuItem value="true">True</MenuItem>
    <MenuItem value="false">False</MenuItem>
  </TextField>
</Grid>

            {/* Public Key */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label={
                  <span style={{ display: 'flex', alignItems: 'center' }}>
                    Public Key
                    <IconButton size="small" onClick={() => navigator.clipboard.writeText(formData.public_key)}>
                      <ContentCopy fontSize="small" />
                    </IconButton>
                  </span>
                }
                value={formData.public_key}
                onChange={(e) => handleChange( 'public_key',e.target.value )}
                multiline
                rows={5}
                InputProps={{
                  readOnly: true
                }}
              />
            </Grid>
            {/* Provider Key */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label={
                  <span style={{ display: 'flex', alignItems: 'center' }}>
                    Operator Key
                    <IconButton size="small" onClick={() => navigator.clipboard.writeText(formData.operator_key)}>
                      <ContentCopy fontSize="small" />
                    </IconButton>
                  </span>
                }
                value={formData.operator_key}
                onChange={(e) => handleChange( 'operator_key',e.target.value)}
                multiline
                rows={5}
              />
            </Grid>
            {/* Match Odds */}
            <Grid size={{ xs: 12 }}>
              <Typography variant="h6" sx={{ mt: 1, mb: 1 }}>
                Match Odds
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                label="Min"
                type="number"
                value={formData.config.matchOdds.min}
                InputProps={{
                  readOnly: true
                }}
                onChange={(e) => handleChange('config', e.target.value, 'matchOdds', 'min')}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                label="Max"
                type="number"
                value={formData.config.matchOdds.max}
                InputProps={{
                  readOnly: true
                }}
                onChange={(e) => handleChange('config', e.target.value, 'matchOdds', 'max')}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField
                fullWidth
                label="Odd Limits"
                type="number"
                InputProps={{
                  readOnly: true
                }}
                value={formData.config.matchOdds.odd_limits}
                onChange={(e) => handleChange('config', e.target.value, 'matchOdds', 'odd_limits')}
              />
            </Grid>
          </Grid>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={loading} variant="contained" sx={{ bgcolor: 'secondary.main', minWidth: 100 }}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={loading} variant="contained" sx={{ bgcolor: 'secondary.main', minWidth: 100 }}>
          {loading ? 'Saving...' : 'Save'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditProviderModal;
