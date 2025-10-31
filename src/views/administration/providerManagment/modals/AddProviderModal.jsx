


import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Typography,
  IconButton
} from "@mui/material";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

const AddProviderModal = () => {
  const { control, handleSubmit, reset, watch, formState: { errors } } = useForm({
    defaultValues: {
      operatorId: "",
      operatorName: "",
      operatorKey: "",
      baseUrl: "",
      homeUrl: "",
      theme: "DARK",
      status: "ACTIVE",
      walletType: "Transfer",
      view: "",
      rgEnabledExposure: "true",
      matchOdds: "",
      minOdds: "",
      maxOdds: "",
      partners: [{ partnerId: "", partnerStatus: "ACTIVE", currency: "", rate: "", commission: "", stakeAmountRate: "" }]
    },
    mode: "onSubmit",
    criteriaMode: "all"
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "partners"
  });

  const watchPartners = watch("partners");
  const isFirstPartnerFilled = watchPartners && watchPartners[0]
    ? Object.values(watchPartners[0]).every(field => field && field.trim() !== "")
    : false;

  const addPartnerRow = () => {
    if (isFirstPartnerFilled) {
      append({ partnerId: "", partnerStatus: "ACTIVE", currency: "", rate: "", commission: "", stakeAmountRate: "" });
    }
  };

  const handleReset = () => {
    reset({
      operatorId: "",
      operatorName: "",
      operatorKey: "",
      baseUrl: "",
      homeUrl: "",
      theme: "DARK",
      status: "ACTIVE",
      walletType: "Transfer",
      view: "CLASSIC",
      rgEnabledExposure: "true",
      matchOdds: "",
      minOdds: "",
      maxOdds: "",
      partners: [{ partnerId: "", partnerStatus: "ACTIVE", currency: "", rate: "", commission: "", stakeAmountRate: "" }]
    });
  };

  const onSubmit = (data) => {
      // onSave(data);
      reset({
        operatorId: "",
        operatorName: "",
        operatorKey: "",
        baseUrl: "",
        homeUrl: "",
        theme: "DARK",
        status: "ACTIVE",
        walletType: "Transfer",
        view: "",
        rgEnabledExposure: "true",
        matchOdds: "",
        minOdds: "",
        maxOdds: "",
        partners: [{ partnerId: "", partnerStatus: "ACTIVE", currency: "", rate: "", commission: "", stakeAmountRate: "" }]
      });
    
  };

  return (
    <Dialog  maxWidth="md" fullWidth>
      <DialogTitle>
        <IconButton edge="start" color="inherit" 
        // onClick={onClose} 
        aria-label="back">
          <ArrowBackIcon />
        </IconButton>
        Add Provider
      </DialogTitle>
      <DialogContent dividers>
        {/* Operator Details */}
        <Typography variant="h6" sx={{ mb: 2 }}>
          Operator Details
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Controller
              name="operatorId"
              control={control}
              rules={{ required: "Operator ID is required" }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Operator ID"
                  fullWidth
                  error={!!errors.operatorId}
                  helperText={errors.operatorId ? errors.operatorId.message : ""}
                />
              )}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Controller
              name="operatorName"
              control={control}
              rules={{ required: "Operator Name is required" }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Operator Name"
                  fullWidth
                  error={!!errors.operatorName}
                  helperText={errors.operatorName ? errors.operatorName.message : ""}
                />
              )}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Controller
              name="operatorKey"
              control={control}
              rules={{ required: "Operator Key is required" }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Operator Key"
                  fullWidth
                  error={!!errors.operatorKey}
                  helperText={errors.operatorKey ? errors.operatorKey.message : ""}
                />
              )}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Controller
              name="baseUrl"
              control={control}
              rules={{ required: "Base URL is required" }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Base URL"
                  fullWidth
                  error={!!errors.baseUrl}
                  helperText={errors.baseUrl ? errors.baseUrl.message : ""}
                />
              )}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Controller
              name="homeUrl"
              control={control}
              rules={{ required: "Home URL is required" }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Home URL"
                  fullWidth
                  error={!!errors.homeUrl}
                  helperText={errors.homeUrl ? errors.homeUrl.message : ""}
                />
              )}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Controller
              name="theme"
              control={control}
              rules={{ required: "Theme is required" }}
              render={({ field }) => (
                <FormControl fullWidth error={!!errors.theme}>
                  <InputLabel>Theme</InputLabel>
                  <Select {...field} label="Theme">
                    <MenuItem value="DARK">DARK</MenuItem>
                    <MenuItem value="LIGHT">LIGHT</MenuItem>
                  </Select>
                  {errors.theme && <Typography color="error">{errors.theme.message}</Typography>}
                </FormControl>
              )}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Controller
              name="status"
              control={control}
              rules={{ required: "Status is required" }}
              render={({ field }) => (
                <FormControl fullWidth error={!!errors.status}>
                  <InputLabel>Status</InputLabel>
                  <Select {...field} label="Status">
                    <MenuItem value="ACTIVE">ACTIVE</MenuItem>
                    <MenuItem value="INACTIVE">INACTIVE</MenuItem>
                  </Select>
                  {errors.status && <Typography color="error">{errors.status.message}</Typography>}
                </FormControl>
              )}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Controller
              name="walletType"
              control={control}
              rules={{ required: "Wallet Type is required" }}
              render={({ field }) => (
                <FormControl fullWidth error={!!errors.walletType}>
                  <InputLabel>Wallet Type</InputLabel>
                  <Select {...field} label="Wallet Type">
                    <MenuItem value="Transfer">Transfer</MenuItem>
                    <MenuItem value="Wallet">Wallet</MenuItem>
                  </Select>
                  {errors.walletType && <Typography color="error">{errors.walletType.message}</Typography>}
                </FormControl>
              )}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Controller
              name="view"
              control={control}
              rules={{ required: "View is required" }}
              render={({ field }) => (
                <FormControl fullWidth error={!!errors.view}>
                  <InputLabel>View</InputLabel>
                  <Select {...field} label="View">
                    <MenuItem value="CLASSIC"> CLASSIC </MenuItem>
                    <MenuItem value="MODERN"> MODERN </MenuItem>
                  </Select>
                  {errors.view && <Typography color="error">{errors.view.message}</Typography>}
                </FormControl>
              )}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <Controller
              name="rgEnabledExposure"
              control={control}
              rules={{ required: "RG Enabled Exposure is required" }}
              render={({ field }) => (
                <FormControl fullWidth error={!!errors.rgEnabledExposure}>
                  <InputLabel>RG Enabled Exposure</InputLabel>
                  <Select {...field} label="RG Enabled Exposure">
                    <MenuItem value="true">true</MenuItem>
                    <MenuItem value="false">false</MenuItem>
                  </Select>
                  {errors.rgEnabledExposure && <Typography color="error">{errors.rgEnabledExposure.message}</Typography>}
                </FormControl>
              )}
            />
          </Grid>
        </Grid>

        {/* Config Details */}
        <Typography variant="h6" sx={{ mt: 4, mb: 2 }}>
          Config Details
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Controller
              name="matchOdds"
              control={control}
              rules={{ required: "Match Odds is required" }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Match Odds"
                  fullWidth
                  error={!!errors.matchOdds}
                  helperText={errors.matchOdds ? errors.matchOdds.message : ""}
                />
              )}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <Controller
              name="minOdds"
              control={control}
              rules={{ required: "Min Odds is required" }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Min Odds"
                  fullWidth
                  type="number"
                  error={!!errors.minOdds}
                  helperText={errors.minOdds ? errors.minOdds.message : ""}
                />
              )}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <Controller
              name="maxOdds"
              control={control}
              rules={{ required: "Max Odds is required" }}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Max Odds"
                  fullWidth
                  type="number"
                  error={!!errors.maxOdds}
                  helperText={errors.maxOdds ? errors.maxOdds.message : ""}
                />
              )}
            />
          </Grid>
        </Grid>

        {/* Partner Details */}
        <Typography
          variant="h6"
          sx={{ mt: 4, mb: 2, cursor: "pointer" }}
          onClick={addPartnerRow}
        >
          Partner Details (+)
        </Typography>
        {fields.map((field, index) => (
          <Grid container spacing={2} key={field.id} sx={{ mt: index > 0 ? 4 : 0, mb: index > 0 ? 4 : 0 }}>
            <Grid item xs={12} sm={6}>
              <Controller
                name={`partners[${index}].partnerId`}
                control={control}
                rules={{ required: "Partner ID is required" }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Partner ID"
                    fullWidth
                    error={!!errors.partners?.[index]?.partnerId}
                    helperText={errors.partners?.[index]?.partnerId ? errors.partners[index].partnerId.message : ""}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name={`partners[${index}].partnerStatus`}
                control={control}
                rules={{ required: "Partner Status is required" }}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.partners?.[index]?.partnerStatus}>
                    <InputLabel>Partner Status</InputLabel>
                    <Select {...field} label="Partner Status">
                      <MenuItem value="ACTIVE">ACTIVE</MenuItem>
                      <MenuItem value="INACTIVE">INACTIVE</MenuItem>
                    </Select>
                    {errors.partners?.[index]?.partnerStatus && <Typography color="error">{errors.partners[index].partnerStatus.message}</Typography>}
                  </FormControl>
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name={`partners[${index}].currency`}
                control={control}
                rules={{ required: "Currency is required" }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Currency"
                    fullWidth
                    error={!!errors.partners?.[index]?.currency}
                    helperText={errors.partners?.[index]?.currency ? errors.partners[index].currency.message : ""}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name={`partners[${index}].rate`}
                control={control}
                rules={{ required: "Rate is required" }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Rate"
                    fullWidth
                    type="number"
                    error={!!errors.partners?.[index]?.rate}
                    helperText={errors.partners?.[index]?.rate ? errors.partners[index].rate.message : ""}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name={`partners[${index}].commission`}
                control={control}
                rules={{ required: "Commission is required" }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Commission"
                    fullWidth
                    type="number"
                    error={!!errors.partners?.[index]?.commission}
                    helperText={errors.partners?.[index]?.commission ? errors.partners[index].commission.message : ""}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name={`partners[${index}].stakeAmountRate`}
                control={control}
                rules={{ required: "Stake Amount Rate is required" }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Stake Amount Rate"
                    fullWidth
                    type="number"
                    error={!!errors.partners?.[index]?.stakeAmountRate}
                    helperText={errors.partners?.[index]?.stakeAmountRate ? errors.partners[index].stakeAmountRate.message : ""}
                  />
                )}
              />
            </Grid>
            {index > 0 && (
              <Grid item xs={12}>
                <Button variant="outlined" onClick={() => remove(index)}>Remove</Button>
              </Grid>
            )}
          </Grid>
        ))}
      </DialogContent>
      <DialogActions>
        <Button
          variant="contained"
          sx={{
            bgcolor: 'secondary.main',
            py: 1,
            minHeight: 'auto'
          }}
          onClick={handleReset}
        >
          Reset
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit(onSubmit)}
          sx={{ ml: 2 }}
        >
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddProviderModal;