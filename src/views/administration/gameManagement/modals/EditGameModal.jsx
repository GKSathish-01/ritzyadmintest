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
  CircularProgress,
  IconButton,
  MenuItem
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';

const EditGameModal = ({ open, onClose, userData, onSave }) => {
  const [formData, setFormData] = useState({
    provider_id: '',
    table_key: '',
    gameName: '',
    tableName: '',
    favourite: false,
    category: '',
    folder: '',
    orientation: 'landscape-primary',
    gameStatus: true
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Dropdown options
  const categoryOptions = [
    { value: 'slot', label: 'Slot' },
    { value: 'casino', label: 'Casino' },
    { value: 'fun', label: 'Fun' },
    { value: 'others', label: 'Others' }
  ];

  const orientationOptions = [
    { value: 'landscape-primary', label: 'Landscape-Primary' },
    { value: 'portrait-primary', label: 'Portrait-Primary' }
  ];

  const booleanOptions = [
    { value: true, label: 'true' },
    { value: false, label: 'false' }
  ];

  useEffect(() => {
    if (open && userData) {
      setFormData({
        provider_id: userData.provider_id || '',
        table_key: userData.table_key || '',
        gameName: userData.game_name || '',
        tableName: userData.table_name || '',
        favourite: Boolean(userData.favourite),
        category: userData.category || '',
        folder: userData.folder || '',
        orientation: userData.orientation || 'landscape-primary',
        gameStatus: Boolean(userData.game_status)
      });
      setError(null);
    }
  }, [open, userData]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      if (!formData.table_key) {
        throw new Error('Table key is required');
      }
      const tableKey = formData.table_key;
      const gameData = {
        provider_id: formData.provider_id,
        gameName: formData.gameName,
        tableName: formData.tableName,
        favourite: formData.favourite,
        category: formData.category,
        folder: formData.folder,
        orientation: formData.orientation,
        gameStatus: formData.gameStatus
      };
      const result = await onSave(tableKey, gameData);
      if (result.success) {
                        toast.success('Game updated successfully');
        
        onClose();
      } else {
        setError(result.error || 'Failed to update game');
      }
    } catch (err) {
      console.error('Error saving game:', err);
      setError(err.message || 'Failed to save game data');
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
      PaperProps={{ sx: { borderRadius: 2, minHeight: '400px' } }}
    >
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h3">Edit Game</Typography>
        <IconButton onClick={onClose} disabled={loading}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        {loading ? (
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
            <CircularProgress />
          </Box>
        ) : (
          <Box display="grid" gridTemplateColumns={{ xs: '1fr', sm: '1fr 1fr' }} gap={3}>
            {/* Game Name */}
            <TextField
              fullWidth
              label="Game Name"
              value={formData.gameName}
              onChange={(e) => handleChange('gameName', e.target.value)}
            />
            {/* Table Name */}
            <TextField
              fullWidth
              label="Table Name"
              value={formData.tableName}
              onChange={(e) => handleChange('tableName', e.target.value)}
            />
            {/* Category Dropdown */}
            <TextField
              select
              fullWidth
              label="Category"
              value={formData.category}
              onChange={(e) => handleChange('category', e.target.value)}
            >
              {categoryOptions.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </TextField>
            {/* Folder */}
            <TextField
              fullWidth
              label="Folder"
              value={formData.folder}
              onChange={(e) => handleChange('folder', e.target.value)}
            />
            {/* Orientation Dropdown */}
            <TextField
              select
              fullWidth
              label="Orientation"
              value={formData.orientation}
              onChange={(e) => handleChange('orientation', e.target.value)}
            >
              {orientationOptions.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </TextField>
            {/* Favourite */}
            <TextField
              select
              fullWidth
              label="Favourite"
              value={formData.favourite}
              onChange={(e) => handleChange('favourite', e.target.value)}
            >
              {booleanOptions.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </TextField>
            {/* Game Status */}
            <TextField
              select
              fullWidth
              label="Game Status"
              value={formData.gameStatus}
              onChange={(e) => handleChange('gameStatus', e.target.value)}
            >
              {booleanOptions.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} disabled={loading} variant="contained" sx={{ bgcolor: 'secondary.main' }}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={loading} variant="contained" sx={{ bgcolor: 'secondary.main' }}>
          {loading ? 'Saving...' : 'Save'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditGameModal;
