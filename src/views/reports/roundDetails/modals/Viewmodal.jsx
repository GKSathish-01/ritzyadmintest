import React from 'react';
import { Dialog, DialogTitle, DialogContent, Typography, Box, Button } from '@mui/material';

const ViewModal = ({ open, onClose, data }) => {
  const parsedPayload = React.useMemo(() => {
    if (data?.raw_payload) {
      try {
        return JSON.parse(data.raw_payload);
      } catch {
        return null;
      }
    }
    return null;
  }, [data]);

  const parsedResponse = React.useMemo(() => {
    if (data?.response) {
      try {
        return typeof data.response === 'string' ? JSON.parse(data.response) : data.response;
      } catch {
        return null;
      }
    }
    return null;
  }, [data]);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ color: 'text.color',fontWeight:'bold' }}>Round Details</DialogTitle>
      <DialogContent dividers>
        {/* Request Heading */}
        <Typography variant="contained" sx={{ color: 'text.color' }}>
          {data?.requestKey || 'Request'} :
        </Typography>
        <Box
          component="pre"
          sx={{
            p: 2,
            borderRadius: 1,
            color: 'text.color',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word'
          }}
        >
          {parsedPayload ? JSON.stringify(parsedPayload, null, 2) : 'No valid request JSON'}
        </Box>

        {/* Response Heading */}
        <Typography variant="contained" sx={{ color: 'text.color', mt: 2 }}>
          {data?.responseKey || 'Response'} :
        </Typography>
        <Box
          component="pre"
          sx={{
            p: 2,
            borderRadius: 1,
            color: 'text.color',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word'
          }}
        >
          {parsedResponse ? JSON.stringify(parsedResponse, null, 2) : 'No valid response JSON'}
        </Box>
      </DialogContent>
      <Box textAlign="right" p={2}>
        <Button variant="contained" onClick={onClose} sx={{ bgcolor: 'secondary.main', color: '#fff' }}>
          Close
        </Button>
      </Box>
    </Dialog>
  );
};

export default ViewModal;
