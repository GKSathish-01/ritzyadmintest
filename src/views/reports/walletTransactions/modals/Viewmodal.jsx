import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Typography,
  Box,
  Button,
} from '@mui/material';

const ViewModal = ({ open, onClose, data }) => {
  // Try to parse the raw_payload JSON
  const parsedData = React.useMemo(() => {
    if (data?.raw_payload) {
      try {
        return JSON.parse(data.raw_payload);
      } catch (e) {
        console.error('Invalid JSON in raw_payload', e);
        return null;
      }
    }
    return null;
  }, [data]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{              color: 'text.color', fontWeight:'bold'
}}>Transaction Details</DialogTitle>
      <DialogContent dividers sx={{ maxHeight: '500px', overflowY: 'auto' }}>
        {parsedData ? (
          <Box
            component="pre"
            sx={{
              // backgroundColor: '#f5f5f5',
              color: 'text.color',
              p: 2,
              borderRadius: 1,
              fontSize: '0.875rem',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
            }}
          >
            {JSON.stringify(parsedData, null, 2)}
          </Box>
        ) : (
          <Typography color="text.color">
            No valid JSON available in raw_payload.
          </Typography>
        )}
      </DialogContent>
      <Box textAlign="right" p={2}>
        <Button
          onClick={onClose}
          variant="contained"
          sx={{
            bgcolor: 'secondary.main',
            color: '#fff',
          }}
        >
          Close
        </Button>
      </Box>
    </Dialog>
  );
};

export default ViewModal;
