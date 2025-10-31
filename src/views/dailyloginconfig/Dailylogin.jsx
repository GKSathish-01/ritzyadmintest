import React, { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Grid,
  Box,
  Button,
  useMediaQuery,
  CircularProgress,
  TextField
} from '@mui/material';
import CardGiftcardIcon from '@mui/icons-material/CardGiftcard';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import EditIcon from '@mui/icons-material/Edit';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import { dailyLoginApiService } from './mockData';
import PermissionWrapper from '../../utils/PermissionWrapper';


const DailyLogin = () => {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isEditingAll, setIsEditingAll] = useState(false);
  const [editedAmounts, setEditedAmounts] = useState({});

  const isMobile = useMediaQuery('(max-width:600px)');

  const chestIcons = {
    bronze: <MonetizationOnIcon sx={{ color: '#CD7F32', fontSize: 40 }} />,
    silver: <MonetizationOnIcon sx={{ color: '#C0C0C0', fontSize: 40 }} />,
    gold: <MonetizationOnIcon sx={{ color: '#FFD700', fontSize: 40 }} />,
    star: <LocalFireDepartmentIcon sx={{ color: '#FF4500', fontSize: 40 }} />
  };

  useEffect(() => {
    const fetchConfig = async () => {
      setLoading(true);
      try {
        const result = await dailyLoginApiService.getConfig();
        if (result.success && result.data) setConfig(result.data);
        else setError(result.error || 'Invalid config data');
      } catch (err) {
        setError(err.message || 'Failed to fetch config');
      } finally {
        setLoading(false);
      }
    };
    fetchConfig();
  }, []);

  const handleEditAll = () => {
    setIsEditingAll(true);

    const amounts = {};
    config.streak_rewards.forEach((s) => (amounts[`streak_${s.day}`] = s.rewards[0].amount));
    config.progress_track.milestones.forEach((m) => {
      const chest = config.progress_track.chests[m.chest_id];
      amounts[`milestone_${m.day}`] = chest.rewards[0].amount;
    });
    setEditedAmounts(amounts);
  };

  const handleCancelAll = () => setIsEditingAll(false);

  const handleSaveAll = async () => {
    const updatedConfig = JSON.parse(JSON.stringify(config));

    updatedConfig.streak_rewards = updatedConfig.streak_rewards.map((s) => ({
      ...s,
      rewards: [{ ...s.rewards[0], amount: parseInt(editedAmounts[`streak_${s.day}`], 10) }]
    }));

    updatedConfig.progress_track.milestones.forEach((m) => {
      const chestId = m.chest_id;
      updatedConfig.progress_track.chests[chestId].rewards[0].amount = parseInt(
        editedAmounts[`milestone_${m.day}`],
        10
      );
    });

    setLoading(true);
    try {
      const result = await dailyLoginApiService.updateConfig(updatedConfig);
      if (result.success) {
        setConfig(updatedConfig);
        setIsEditingAll(false);
      } else {
        setError(result.error || 'Failed to update config');
      }
    } catch (err) {
      setError(err.message || 'Failed to update config');
    } finally {
      setLoading(false);
    }
  };

  const handleAmountChange = (key, value) => {
    setEditedAmounts((prev) => ({ ...prev, [key]: value }));
  };

  const renderCard = (day, title, amount, type, keyPrefix, icon) => (
    <Grid item xs={12} sm={6} md={3} lg={1.7} key={keyPrefix}>
      <Card
        sx={{
          borderRadius: 2,
          textAlign: 'center',
          minHeight: isMobile ? 180 : 180,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-around',
    
          boxShadow: 4
        }}
      >
        <CardContent sx={{ flexGrow: 1 }}>
          {icon}
          <Typography fontWeight="bold" fontSize={14}>
            Day {day}
          </Typography>
          {title && (
            <Typography variant="body2"  fontSize={14}>
              {title}
            </Typography>
          )}
          {isEditingAll ? (
            <TextField
              size="small"
              type="number"
              value={editedAmounts[keyPrefix]}
              onChange={(e) => handleAmountChange(keyPrefix, e.target.value)}
              sx={{
                mt: 2,
                width: { xs: '5rem', sm: '5.5rem' },
                '& .MuiInputBase-input': { textAlign: 'center' },
                border: '1px solid transparent',
                borderRadius: 1
              }}
            />
          ) : (
            <Typography fontSize={14} mt={2} sx={{ whiteSpace: 'nowrap' }}>
             <Typography component="span" fontWeight={600}>{amount}</Typography>  {type}
            </Typography>
          )}
        </CardContent>
      </Card>
    </Grid>
  );

  if (loading)
    return (
         <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
              <Box sx={{ textAlign: 'center' }}>
                <CircularProgress size={60} thickness={4} />
                <Typography variant="h4" sx={{ color: 'text.color' }}>
                  Loading Dailylogin...
                </Typography>
              </Box>
            </Box>
    );

  if (error)
    return (
      <Box sx={{ textAlign: 'center', py: 4, color: 'error.main' }}>
        <Typography variant="h4">{error}</Typography>
      </Box>
    );

  return (
    <Box >
      {/* Global Edit / Save / Cancel */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2} sx={{bgcolor: 'background.default', p:1,borderRadius:1}}>
        <Typography  sx={{
    fontSize: { xs: '1rem', sm: '1.25rem' } // xs: h3 size, sm: h4 size
  }} fontWeight="bold">
          Daily Login Rewards
        </Typography>
                     <PermissionWrapper allowedRoles={['SAD', 'AD', 'SA', 'AG']} allowedPermissions={['WRITE']}> 

        {!isEditingAll ? (
          <Button
            variant="contained"
            startIcon={<EditIcon />}
                          size='small'

            onClick={handleEditAll}
                                    sx={{ bgcolor: 'secondary.main', position: 'relative' }}

          >
            edit
          </Button>
        ) : (
          <Box>
            <Button
              variant="contained"
                            size='small'

              startIcon={<CheckIcon />}
                                   sx={{ bgcolor: 'secondary.main', position: 'relative',mx:1 ,textAlign:'center' }}

              onClick={handleSaveAll}
            >
              save
            </Button>
            <Button
              variant="contained"
              size='small'
              startIcon={<CloseIcon />}
                                      sx={{ bgcolor: 'secondary.main', position: 'relative',textAlign:'center' }}

              onClick={handleCancelAll}
            >
              cancel
            </Button>
          </Box>
        )}
      </PermissionWrapper>
      </Box>

      {/* Streak Rewards */}
      <Typography variant="h5" fontWeight="bold" mt={4} mb={2}>
        Streak Rewards
      </Typography>
      <Grid container spacing={1}>
        {config.streak_rewards.map((s) =>
          renderCard(
            s.day,
            null,
            s.rewards[0].amount,
            // s.rewards[0].type.replace('_', ' '),
            'Bonus points',
            `streak_${s.day}`,
            <CardGiftcardIcon sx={{ color: 'secondary.main', fontSize: 40 }} />
          )
        )}
      </Grid>

      {/* Milestones */}
      <Typography variant="h5" fontWeight="bold" mt={4} mb={2}>
        Milestones
      </Typography>
      <Grid container spacing={1}>
        {config.progress_track.milestones.map((m) => {
          const chest = config.progress_track.chests[m.chest_id];
          return renderCard(
            m.day,
            m.chest_id.toUpperCase(),
            chest.rewards[0].amount,
            'Bonus points',
            `milestone_${m.day}`,
            chestIcons[m.chest_id] || <CardGiftcardIcon sx={{ fontSize: 40 }} />
          );
        })}
      </Grid>
    </Box>
  );
};

export default DailyLogin;
