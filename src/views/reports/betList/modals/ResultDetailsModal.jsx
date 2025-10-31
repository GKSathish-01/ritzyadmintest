import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Grid2 as Grid,
  CircularProgress,
  Alert,
  Paper
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import betListService from '../../../../services/betListService';

const ResultDetailsModal = ({ open, onClose, betData, dateRange = null }) => {
  const [roundDetails, setRoundDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch round details when modal opens
  useEffect(() => {
    if (open && betData?.roundId) {
      fetchRoundDetails();
    }
  }, [open, betData?.roundId]);

  const fetchRoundDetails = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await betListService.getRoundDetails(betData.roundId);

      if (result.success) {
        setRoundDetails(result.data);
      } else {
        setError(result.error);
      }
    } catch (err) {
      console.error('Error fetching round details:', err);
      setError('Failed to fetch round details');
    } finally {
      setLoading(false);
    }
  };

  if (!betData) return null;
console.log("roundDetails",roundDetails)

  // Matrix component to display the game matrix
  const MatrixDisplay = ({ matrixList }) => {
    if (!matrixList || !Array.isArray(matrixList) || matrixList.length === 0) return null;

    // Function to format cell text for display
    const formatCellText = (cell) => {
      if (!cell) return '';
      return String(cell);
    };



    // Function to render a single matrix
    const renderMatrix = (matrix, index) => {
      if (!matrix || !Array.isArray(matrix)) return null;

      return (
        <Box key={index} sx={{ mb: index < matrixList.length - 1 ? 4 : 0 }}>
          {matrixList.length > 1 && (
            <Typography variant="subtitle1" gutterBottom sx={{
              fontWeight: 600,
              color: 'primary.main',
              mb: 2
            }}>
              Matrix {index + 1}
            </Typography>
          )}
          <Box sx={{
            display: 'grid',
            gridTemplateColumns: `repeat(${matrix[0]?.length || 6}, 1fr)`,
            gap: 1,
            maxWidth: '700px',
            mx: 'auto'
          }}>
            {matrix.map((row, rowIndex) =>
              row.map((cell, colIndex) => (
                <Paper
                  key={`${index}-${rowIndex}-${colIndex}`}
                  variant="outlined"
                  sx={{
                    p: 1.5,
                    textAlign: 'center',
                    minHeight: '50px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: 'background.paper',
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 1,
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      bgcolor: 'action.hover',
                      borderColor: 'primary.main'
                    }
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      fontSize: '11px',
                      fontWeight: 600,
                      wordBreak: 'break-word',
                      textAlign: 'center',
                      color: 'text.primary',
                      lineHeight: 1.2
                    }}
                  >
                    {formatCellText(cell)}
                  </Typography>
                </Paper>
              ))
            )}
          </Box>
        </Box>
      );
    };

    return (
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, color: 'text.primary' }}>
          Result Matrix:
        </Typography>
        {matrixList.map((matrix, index) => renderMatrix(matrix, index))}
      </Box>
    );
  };

  return (
    <>
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          maxHeight: '90vh'
        }
      }}
    >
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        pb: 1
      }}>
        <Box pl={2}>
        <Typography variant="h5" component="div">
          Result Details
        </Typography>
        </Box>
        <Button
          onClick={onClose}
          sx={{ minWidth: 'auto', p: 1 }}
          startIcon={<CloseIcon />}
        >
        </Button>
      </Box>

      <DialogContent dividers>
        {/* Loading State */}
        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
            <CircularProgress />
            <Typography variant="body1" sx={{ ml: 2 }}>
              Loading round details...
            </Typography>
          </Box>
        )}

        {/* Error State */}
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* Round Details Content */}
        {!loading && !error && (
          <>
            {/* Round Details Header */}
            <Box sx={{ mb: 3 }}>
              {/* Round ID */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6"  gutterBottom sx={{ fontWeight: 600, color: 'text.primary' }}>
                  Round ID:
                </Typography>
                <Typography
                  variant="body1"
                  sx={{
                    wordBreak: 'break-all',
                    fontFamily: 'monospace',
                    bgcolor: 'grey.50',
                    p: 1,
                    borderRadius: 1,
                    border: '1px solid',
                    borderColor: 'divider'
                  }}
                >
                  {roundDetails?.roundId || betData.roundId}
                </Typography>
              </Box>
            </Box>

            {/* Matrix Display */}
            {/* Hardcoded matrix data for testing */}
           {/* Matrix Display - handle both MatrixList (multiple) and Matrix (single) */}
           {(roundDetails?.roundReport.MatrixList || roundDetails?.roundReport.Matrix||roundDetails?.roundReport.revealedMatrix)
 && (
             <MatrixDisplay
               matrixList={roundDetails?.roundReport.revealedMatrix ? [roundDetails.roundReport.revealedMatrix] : roundDetails?.roundReport.MatrixList || (roundDetails?.roundReport.Matrix ? [roundDetails.roundReport.Matrix] : null)}
             />
           )}
            
          </>
        )}
      </DialogContent>

    </Dialog>
    </>
  );
};

export default ResultDetailsModal;
