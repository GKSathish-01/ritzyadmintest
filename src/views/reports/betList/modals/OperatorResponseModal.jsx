import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Chip,
  Paper,
  Card,
  CardContent,
  Grid2 as Grid
} from '@mui/material';
import {
  Close as CloseIcon,
  ExpandMore as ExpandMoreIcon,
  CheckCircle as SuccessIcon,
  Error as ErrorIcon,
} from '@mui/icons-material';

const OperatorResponseModal = ({ open, onClose, betData }) => {

  if (!betData || !betData.operatorResponses) return null;

  const formatDateTime = (timestamp) => {
    return new Date(timestamp).toLocaleString();
  };

  const formatJson = (jsonString) => {
    try {
      const parsed = JSON.parse(jsonString);
      return JSON.stringify(parsed, null, 2);
    } catch (e) {
      return jsonString;
    }
  };

  const getStatusIcon = (status) => {
    return status === 'SUCCESS' ? 
      <SuccessIcon color="success" fontSize="small" /> : 
      <ErrorIcon color="error" fontSize="small" />;
  };

  const getStatusColor = (status) => {
    return status === 'SUCCESS' ? 'success' : 'error';
  };



  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          maxHeight: '90vh'
        }
      }}
    >
      <DialogTitle sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        pb: 1
      }}>
        <Typography variant="h6" component="div">
          Operator Response Details
        </Typography>
        <Button
          onClick={onClose}
          sx={{ minWidth: 'auto', p: 1 }}
          startIcon={<CloseIcon />}
        >
        </Button>
      </DialogTitle>

      <DialogContent dividers>


        {/* Response Cards */}
        <Box sx={{ mb: 3 }}>
          {betData.operatorResponses.map((response, index) => (
            <Card key={index} sx={{ mb: 2, border: '1px solid', borderColor: 'divider' }}>
              <CardContent sx={{ p: 2 }}>
                {/* Header Row */}
                <Box sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  mb: 2,
                  flexWrap: 'wrap',
                  gap: 1
                }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="subtitle1" fontWeight="bold" color="primary">
                      {response.request_type}
                    </Typography>
                    <Chip
                      label={response.status}
                      color={getStatusColor(response.status)}
                      size="small"
                      icon={getStatusIcon(response.status)}
                    />
                  </Box>
                  <Typography
                    variant="body2"
                    color={response.delta > 1000 ? 'error.main' : 'success.main'}
                    fontWeight="bold"
                  >
                    {response.delta}ms
                  </Typography>
                </Box>

                {/* Content Grid */}
                <Grid container spacing={2}>
                  {/* Request Column */}
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" color="primary" gutterBottom>
                      Request
                    </Typography>
                    <Paper
                      variant="outlined"
                      sx={{
                        p: 1.5,
                        bgcolor: 'grey.50',
                        maxHeight: 200,
                        overflow: 'auto'
                      }}
                    >
                      <Typography
                        variant="body2"
                        component="pre"
                        sx={{
                          fontFamily: 'monospace',
                          fontSize: '11px',
                          whiteSpace: 'pre-wrap',
                          wordBreak: 'break-all',
                          margin: 0
                        }}
                      >
                        {formatJson(response.request)}
                      </Typography>
                    </Paper>
                    <Typography variant="caption" color="textSecondary" sx={{ mt: 0.5, display: 'block' }}>
                      Request sent: {formatDateTime(response.request_time)}
                    </Typography>
                  </Grid>

                  {/* Response Column */}
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle2" color="secondary" gutterBottom>
                      Response
                    </Typography>
                    <Paper
                      variant="outlined"
                      sx={{
                        p: 1.5,
                        bgcolor: response.status === 'SUCCESS' ? 'success.50' : 'error.50',
                        maxHeight: 200,
                        overflow: 'auto'
                      }}
                    >
                      <Typography
                        variant="body2"
                        component="pre"
                        sx={{
                          fontFamily: 'monospace',
                          fontSize: '11px',
                          whiteSpace: 'pre-wrap',
                          wordBreak: 'break-all',
                          margin: 0
                        }}
                      >
                        {formatJson(response.response)}
                      </Typography>
                    </Paper>
                    <Typography variant="caption" color="textSecondary" sx={{ mt: 0.5, display: 'block' }}>
                      Response received: {formatDateTime(response.response_time)}
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          ))}
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} variant="outlined">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default OperatorResponseModal;
