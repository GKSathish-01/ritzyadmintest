import { useState, useEffect } from 'react';
import {
  Grid2 as Grid,
  Typography,
  TextField,
  Button,
  Box,
  Paper,
  CircularProgress,
  Alert,
} from '@mui/material';
import { useTheme, useMediaQuery } from '@mui/material';
import useConfig from 'hooks/useConfig';
import PermissionWrapper from '../../../utils/PermissionWrapper';
import { Info as InfoIcon, ArrowForwardIos, ArrowBackIos } from '@mui/icons-material';

import { apiService } from '../mockData';
import { display, textAlign } from '@mui/system';

function RoundDetails() {
  const [roundId, setRoundId] = useState('');
  const [roundData, setRoundData] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const theme = useTheme();
  const { mode } = useConfig();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));


// Clear data if input is manually cleared
useEffect(() => {
  if (roundId.trim() === '') {
    setRoundData([]);
  }
}, [roundId]);

const handleSearch = () => {
  loadRoundDetails(true);
};

const handleClearFilters = () => {
  setRoundId('');
  loadRoundDetails(false); // Reload unfiltered data if needed
};

  const loadRoundDetails = async (applyFilters = false) => {
    setLoading(true);
    setError(null);

    try {
      const params = {
        providerId: 'RITZZY',
        roundId: applyFilters ? roundId : '',
      };

      const response = await apiService.getRoundDetailsByProvider(params);

      if (response.success) {
        // Handle both single object and array response
        setRoundData(Array.isArray(response.data) ? response.data : [response.data]);
      } else {
        setError(response.error || 'Failed to fetch round details');
      }
    } catch (error) {
      console.error('Error loading round details:', error);
      setError('Network error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRoundDetails(false);
  }, []);



  return (
 <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
  {/* Sticky Search Header */}
  <Box
    sx={{
      position: 'sticky',
      top: 0,
      zIndex: 1,
      mb:1
    }}
  >
    <Typography variant="h4" sx={{ mb: 1, fontWeight: 'bold' }}>
      Slot Round Details
    </Typography>

    <Paper elevation={1} sx={{ bgcolor: 'background.default'
  }}>
      <Box sx={{ p: 1.5}}>
        <Grid container spacing={1} 
        sx={{display:'flex',flexDirection: {
            xs: 'column', // mobile
            sm: 'row'
          },
          alignItems: 'center',}}
        >
          <Grid xs={12} md={3}>
            <TextField
              label="Round ID"
              placeholder="Enter Round ID"
              value={roundId}
              onChange={(e) => setRoundId(e.target.value)}
              variant="outlined"
              size="small"
              sx={{ width: '100%', minWidth: { xs: 250, sm: 250, md: 350 } }}
            />
          </Grid>
          <Grid xs={12} md={6}>
            {/* <PermissionWrapper allowedRoles={['SAD', 'AD', 'SA', 'AG']} allowedPermissions={['WRITE']}> */}
              <Button
                variant="contained"
                onClick={handleSearch}
                disabled={loading}
                sx={{ bgcolor: 'secondary.main', py: 0.8 }}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Apply Filters'}
              </Button>
            {/* </PermissionWrapper> */}
          </Grid>
        </Grid>
      </Box>
    </Paper>
  </Box>

  {/* Scrollable Results */}
  <Box
    sx={{
      flex: 1,
      overflowY: 'auto',
 
    }}
  >
    <Paper sx={{ p: 2 }}>
      {loading ? (
        <Box sx={{ textAlign: 'center', py: 2 }}>
          <CircularProgress />
        </Box>
      ) : roundData.length > 0 ? (
        <Box sx={{ maxHeight:350, overflowY: 'auto' }}>
          <pre
            style={{
              padding: '12px',
              borderRadius: '4px',
              overflowX: 'auto',
              fontSize: '14px',
              fontFamily: 'monospace'
            }}
          >
            {JSON.stringify(roundData, null, 2)}
          </pre>
        </Box>
      ) : roundId.trim() === '' ? (
        <Box sx={{ textAlign: 'center', py: 1 }}>
          <InfoIcon sx={{ fontSize: 32, color: 'secondary.main', mb: 1 }} />
          <Typography variant="h6">Search with round id</Typography>
        </Box>
      ) : (
        <Box sx={{ textAlign: 'center', py: 1 }}>
          <InfoIcon sx={{ fontSize: 32, color: 'secondary.main', mb: 1 }} />
          <Typography variant="h6">No data available</Typography>
        </Box>
      )}
    </Paper>
  </Box>
</Box>

  );
}

export default RoundDetails;