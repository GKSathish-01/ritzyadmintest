import React, { useState, useEffect } from 'react';
import {
  Grid2 as Grid,
  Typography,
  TextField,
  Button,
  Box,
  Paper,
  Card,
  CardContent,
  CircularProgress,
  useTheme,
  Avatar,
  Chip,
  MenuItem,
  Autocomplete,
  Divider,
  LinearProgress,
  IconButton,
  InputAdornment,
  Popover
} from '@mui/material';

import {
  SportsEsports,
  CurrencyRupee,
  EmojiEvents,
  Schedule,
  PersonOutline,
  PlayArrow,
  Search,
  Info as InfoIcon,
  TrendingUp,
  MonetizationOn as MonetizationOnIcon,
  AttachMoney as AttachMoneyIcon,
  TrendingDown,
  Refresh
} from '@mui/icons-material';
import Tooltip from '@mui/material/Tooltip';
import { useMediaQuery } from '@mui/material';
import PermissionWrapper from '../../utils/PermissionWrapper';
import AnimateButton from 'ui-component/extended/AnimateButton';
import DateRangePicker from 'ui-component/extended/DateRangePicker';
import { gameAnalyticsApiService } from './mockData';
import { getUserDetails } from '../../utils/jwtDecode';
import { providerApiService } from '../administration/providerManagment/mockData';
import { gameApiService } from '../administration/gameManagement/mockData';
import { getUsers } from '../../services/userService';
import CloseIcon from '@mui/icons-material/Close';

const DashboardCards = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [filters, setFilters] = useState({
    startDate: new Date(new Date().setDate(new Date().getDate() - 7)),
    endDate: new Date()
  });
  const [selectedProvider, setSelectedProvider] = useState('');
  const [selectedGame, setSelectedGame] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const userDetails = getUserDetails();

  // Data state
  const [providers, setProviders] = useState([]);
  const [games, setGames] = useState([]);
  const [users, setUsers] = useState([]);
  const [gameId, setGameId] = useState('');
  // const [loading, setLoading] = useState(false);
  const [analyticsData, setAnalyticsData] = useState(null);

  // Mobile tooltip state
  const [tooltipAnchor, setTooltipAnchor] = useState(null);
  const [tooltipContent, setTooltipContent] = useState(null);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  // Mobile tooltip handlers
  const handleTooltipOpen = (event, content) => {
    setTooltipAnchor(event.currentTarget);
    setTooltipContent(content);
  };

  const handleTooltipClose = () => {
    setTooltipAnchor(null);
    setTooltipContent(null);
  };
  // Load providers
  const loadProviders = async () => {
    try {
      const pagination = { page: 0, pageSize: 0 };
      const fetchedProviders = await providerApiService.listProviders(pagination);
      const formatted = (fetchedProviders || []).map((p) => ({
        id: p.operator_id,
        name: p.operator_name
      }));
      setProviders(formatted);
    } catch (err) {
      console.error('Error loading providers:', err);
      toast.error('Failed to load providers');
      setProviders([]);
    }
  };

  // Load games
  const loadGames = async (providerId) => {
    try {
      const params = { page: 1, limit: 100, providerId: providerId || undefined };
      const response = await gameApiService.listGames(params);
      const formatted = (response.data || []).map((g) => ({
        id: g.game_id,
        name: g.game_name
      }));
      setGames(formatted);
    } catch (err) {
      console.error('Error loading games:', err);
      toast.error('Failed to load games');
      setGames([]);
    }
  };

  // Load users
  const loadUsers = async () => {
    try {
      if (!userDetails) return;

      const response = await getUsers(userDetails.user_id, 'US', 'active', '', '', 1, 100);
      if (response.status === 'success' && response.data?.users) {
        const formatted = response.data.users.map((u) => ({
          id: u.user_id,
          label: `${u.email} (${u.username || u.user_id})`
        }));
        setUsers(formatted);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
      setUsers([]);
    }
  };

  const [searchLoading, setSearchLoading] = useState(false);
  const [refreshLoading, setRefreshLoading] = useState(false);

  const fetchAnalytics = async (isRefresh = false) => {
    if (isRefresh) setRefreshLoading(true);
    else setSearchLoading(true);

    try {
      const startDate = filters.startDate ? filters.startDate.getTime() : '';
      const endDate = filters.endDate ? filters.endDate.getTime() : '';
      const gameId = selectedGame?.id || '';
      const userId = selectedUser?.id || '';
      const providerId = selectedProvider || '';

      const data = await gameAnalyticsApiService.getGameAnalytics(startDate, endDate, gameId, userId, providerId);

      if (data) {
        setAnalyticsData(data);
      } else {
        toast.error('No analytics data found');
      }
    } catch (err) {
      console.error('Failed to fetch analytics', err);
      toast.error('Unexpected error while fetching analytics');
    } finally {
      setSearchLoading(false);
      setRefreshLoading(false);
    }
  };
  const loading = searchLoading || refreshLoading;

  useEffect(() => {
    fetchAnalytics();
    loadGames();
    loadUsers();
    loadProviders();
  }, []);

  // Helper functions
  const formatPlaytime = (ms) => {
    const minutes = Math.floor(ms / (1000 * 60));
    const seconds = Math.floor((ms % (1000 * 60)) / 1000);
    return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
  };

  const getNetResultColor = (result) => {
    if (result > 0) return 'success';
    if (result < 0) return 'error';
    return 'default';
  };

  const getGameTypeIcon = (gameName) => {
    const name = gameName.toLowerCase();
    if (name.includes('wheel') || name.includes('spin')) return '🎡';
    if (name.includes('vr') || name.includes('up') || name.includes('down')) return '🎮';
    if (name.includes('fishing')) return '🎣';
    if (name.includes('billy')) return '🎰';
    if (name.includes('dragon') || name.includes('tiger')) return '🐉';
    if (name.includes('cleopatra')) return '👸';
    if (name.includes('baccarat')) return '♠️';
    if (name.includes('blast') || name.includes('gummy')) return '💥';
    if (name.includes('salsa')) return '💃';
    if (name.includes('divine')) return '⚡';
    return '🎲';
  };
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedGameId, setSelectedGameId] = useState(null);

  const handleOpen = (event, gameId) => {
    setAnchorEl(event.currentTarget);
    setSelectedGameId(gameId);
  };

  const handleClose = () => {
    setAnchorEl(null);
    setSelectedGameId(null);
  };
  const open = Boolean(anchorEl);
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ px: 1 }}>
        <Typography
          variant="h4"
          sx={{
            fontWeight: 800,
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            color: 'text.color'
          }}
        >
          Dashboard
        </Typography>
      </Box>

      {/* Filters */}
      <Paper elevation={8} sx={{ p: 1.5, m: 1, borderRadius: 3 }}>
        <Grid
          container
          spacing={1}
          sx={{
            display: 'flex',
            flexDirection: {
              xs: 'column', // mobile
              sm: 'row'
            },
            alignItems: 'center'
          }}
        >
          {/* Date Range */}
          <Grid item xs={12} sm={6} md={3}>
            <DateRangePicker
              value={{ startDate: filters.startDate, endDate: filters.endDate }}
              onChange={(newRange) => {
                handleFilterChange('startDate', newRange.startDate);
                handleFilterChange('endDate', newRange.endDate);
              }}
              label="Date Range"
              size="small"
              sx={{ minWidth: { xs: 250, sm: 220 } }}
            />
          </Grid>

          {/* Provider */}
          {/* <Grid item xs={12} sm={6} md={3}>
            <TextField
              select
              label="Provider"
              size="small"
              value={selectedProvider}
              onChange={(e) => setSelectedProvider(e.target.value)}
              sx={{ minWidth: { xs: 250, sm: 220 } }}
               InputProps={{
      endAdornment:
        selectedProvider && (
          <InputAdornment position="end">
            <IconButton
              size="small"
              onClick={() => setSelectedProvider('')} // clear selection
              edge="end"
              sx={{m:1}}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </InputAdornment>
        ),
    }}
            >
              <MenuItem value="">All Providers</MenuItem>
              {providers.map((p) => (
                <MenuItem key={p.id} value={p.id}>
                  {p.name}
                </MenuItem>
              ))}
            </TextField>
          </Grid> */}

          {/* Game */}
          {/* <Grid item xs={12} sm={6} md={3}>
            <TextField
              select
              label="Game"
              size="small"
              value={selectedGame?.id || ''}
              onChange={(e) => {
                const game = games.find((g) => g.id === e.target.value);
                setSelectedGame(game || null);
              }}
              sx={{ minWidth: { xs: 250, sm: 220 } }}
              InputProps={{
            endAdornment: selectedGame?.id && (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  onClick={() => setSelectedGame(null)} // Clear selection
                  edge="end"
                  sx={{
                    m: 1,
                    padding: '4px',
                    '&:hover': {
                      backgroundColor: 'rgba(0, 0, 0, 0.04)', // Hover effect
                      cursor: 'pointer',
                    },
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <CloseIcon fontSize="small" sx={{ color: 'text.primary' }} />
                </IconButton>
              </InputAdornment>
            ),
          }}
            >
              <MenuItem value="">All Games</MenuItem>
              {games.map((g) => (
                <MenuItem key={g.id} value={g.id}>
                  {g.name}
                </MenuItem>
              ))}
            </TextField>
          </Grid> */}

          {/* User */}
          {/* <Grid item xs={12} sm={6} md={3}>
            <TextField
              select
              label="User"
              size="small"
              value={selectedUser?.id || ''}
              onChange={(e) => {
                const user = users.find((u) => u.id === e.target.value);
                setSelectedUser(user || null);
              }}
              sx={{ minWidth: { xs: 250, sm: 220 } ,maxWidth:{ xs: 250, sm: 220}}}
              InputProps={{
            endAdornment: selectedUser?.id && (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  onClick={() => setSelectedUser(null)} // Clear selection
                  edge="end"
                  sx={{
                    m: 1,
                    padding: '4px',
                    '&:hover': {
                      backgroundColor: 'rgba(0, 0, 0, 0.04)', // Hover effect
                      cursor: 'pointer',
                    },
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <CloseIcon fontSize="small" sx={{ color: 'text.primary' }} />
                </IconButton>
              </InputAdornment>
            ),
          }}
            >
              <MenuItem value="">All Users</MenuItem>
              {users.map((u) => (
                <MenuItem key={u.id} value={u.id}>
                  {u.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid> */}
          {/* Provider */}
          <Grid item xs={12} sm={6} md={3}>
            <Autocomplete
              options={[{ id: '', name: '' }, ...providers]}
              getOptionLabel={(option) => option.name || ''}
              value={providers.find((p) => p.id === selectedProvider) || (selectedProvider === '' ? { id: '', name: '' } : null)}
              onChange={(_, newValue) => setSelectedProvider(newValue ? newValue.id : '')}
              clearOnEscape
              renderInput={(params) => <TextField {...params} label="Provider" size="small" sx={{ minWidth: { xs: 250, sm: 220 } }} />}
            />
          </Grid>

          {/* Game */}
          <Grid item xs={12} sm={6} md={3}>
            <Autocomplete
              options={[{ id: '', name: '' }, ...games]}
              getOptionLabel={(option) => option.name || ''}
              value={games.find((g) => g.id === selectedGame?.id) || (selectedGame === null ? { id: '', name: '' } : null)}
              onChange={(_, newValue) => {
                if (newValue && newValue.id) setSelectedGame(newValue);
                else setSelectedGame(null);
              }}
              clearOnEscape
              renderInput={(params) => <TextField {...params} label="Game" size="small" sx={{ minWidth: { xs: 250, sm: 220 } }} />}
            />
          </Grid>

          {/* User */}
          <Grid item xs={12} sm={6} md={3}>
            <Autocomplete
              options={[{ id: '', label: '' }, ...users]}
              getOptionLabel={(option) => option.label || ''}
              value={users.find((u) => u.id === selectedUser?.id) || (selectedUser === null ? { id: '', label: '' } : null)}
              onChange={(_, newValue) => {
                if (newValue && newValue.id) setSelectedUser(newValue);
                else setSelectedUser(null);
              }}
              clearOnEscape
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="User"
                  size="small"
                  sx={{
                    minWidth: { xs: 250, sm: 220 },
                    maxWidth: { xs: 250, sm: 220 }
                  }}
                />
              )}
            />
          </Grid>

          {/* Search */}
          <Grid item xs={12} sm={6} md={3} lg={1}>
            <Button
              variant="contained"
              onClick={() => fetchAnalytics(false)}
              disabled={searchLoading}
              startIcon={searchLoading ? <CircularProgress size={8} /> : <Search />}
              sx={{ borderRadius: 2, fontWeight: 'bold', backgroundColor: 'secondary.main' }}
            >
              {searchLoading ? 'Search...' : 'Search'}
            </Button>
          </Grid>

          <Grid item xs={12} sm={6} md={1} lg={1}>
            <Button
              variant="contained"
              onClick={() => fetchAnalytics(true)}
              disabled={refreshLoading}
              startIcon={refreshLoading ? <CircularProgress size={8} /> : <Refresh />}
              sx={{ borderRadius: 2, fontWeight: 'bold', backgroundColor: 'secondary.main' }}
            >
              {refreshLoading ? 'Refresh..' : 'Refresh'}
            </Button>
          </Grid>
        </Grid>
      </Paper>
      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          maxHeight: 'calc(100vh - 240px)',
          width: '100%'
        }}
      >
        <Box sx={{ maxHeight: '250' }}>
          {/* Enhanced Loading State */}
          {loading && (
            <Box sx={{ m: 1 }}>
              <LinearProgress
                sx={{
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: theme.palette.grey[200],
                  '& .MuiLinearProgress-bar': {
                    background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`
                  }
                }}
              />
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1, textAlign: 'center' }}>
                Loading analytics data...
              </Typography>
            </Box>
          )}

          {/* Results Section */}
          <Box>
            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                <Box sx={{ textAlign: 'center' }}>
                  <CircularProgress size={60} thickness={4} />
                  <Typography variant="h6" sx={{ mt: 2 }} color="text.secondary">
                    Loading Analytics...
                  </Typography>
                </Box>
              </Box>
            ) : analyticsData?.games?.length > 0 ? (
              <>
                {/* Enhanced Summary Cards - FIXED LAYOUT */}
                <Box sx={{ m: 1 }} >
                  <Box
                    sx={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 2,
                      justifyContent: 'space-between',
                      alignItems: 'stretch'
                    }}
                  >
                    {/* Total Games */}
                    <Box
                      sx={{
                        flex: '1 1 calc(25% - 12px)',
                        minWidth: { xs: '100%', sm: 'calc(50% - 8px)', md: 'calc(25% - 12px)' },
                        maxWidth: { xs: '100%', sm: 'calc(50% - 8px)', md: 'calc(25% - 12px)' }
                      }}
                    >
                      <Card
                        elevation={6}
                        sx={{
                          height: '100%',
                          borderRadius: 3,
                          border: `1px solid ${theme.palette.secondary.light}`,
                          transition: 'all 0.3s',
                          '&:hover': {
                            transform: 'translateY(-4px)',
                            boxShadow: theme.shadows[12]
                          }
                        }}
                      >
                        <CardContent sx={{ p: 2, height: '100%', display: 'flex', alignItems: 'center' }}>
                          <Box display="flex" justifyContent="space-between" alignItems="center" gap={2} width="100%">
                            <Avatar sx={{ bgcolor: 'secondary.light', height: 36, width: 36 }}>
                              {/* <SportsEsports sx={{ fontSize: '1.5rem', color: 'secondary.main' }} /> */}
                                                            <CurrencyRupee sx={{ fontSize: '1.5rem', color: 'secondary.main' }} />

                            </Avatar>
                            <Box>
                              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                              Actual Stake 
                              </Typography>
                              <Typography variant="h5" fontWeight="bold">
                                {analyticsData.summary?.stake_from_actual_wallet || 0}
                              </Typography>
                            </Box>
                             <Box>
                              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                              Bonus Stake
                              </Typography>
                              <Typography variant="h5" fontWeight="bold">
                                {analyticsData.summary?.stake_from_bonus_wallet || 0}
                              </Typography>
                            </Box>
                          </Box>
                        </CardContent>
                      </Card>
                    </Box>
   {/* <Box
                      sx={{
                        flex: '1 1 calc(25% - 12px)',
                        minWidth: { xs: '100%', sm: 'calc(50% - 8px)', md: 'calc(25% - 12px)' },
                        maxWidth: { xs: '100%', sm: 'calc(50% - 8px)', md: 'calc(25% - 12px)' }
                      }}
                    >
                      <Card
                        elevation={6}
                        sx={{
                          height: '100%',
                          borderRadius: 3,
                          border: `1px solid ${theme.palette.secondary.light}`,
                          transition: 'all 0.3s',
                          '&:hover': {
                            transform: 'translateY(-4px)',
                            boxShadow: theme.shadows[12]
                          }
                        }}
                      >
                        <CardContent sx={{ p: 2, height: '100%', display: 'flex', alignItems: 'center' }}>
                          <Box display="flex" justifyContent="space-between" alignItems="center" gap={2} width="100%">
                            <Avatar sx={{ bgcolor: 'secondary.light', height: 36, width: 36 }}>
                              <SportsEsports sx={{ fontSize: '1.5rem', color: 'secondary.main' }} />
                            </Avatar>
                            <Box>
                              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                Total Games
                              </Typography>
                              <Typography variant="h5" fontWeight="bold">
                                {analyticsData.summary?.total_games || 0}
                              </Typography>
                            </Box>
                          </Box>
                        </CardContent>
                      </Card>
                    </Box> */}
                    {/* Total Stake */}
                    <Box
                      sx={{
                        flex: '1 1 calc(25% - 12px)',
                        minWidth: { xs: '100%', sm: 'calc(50% - 8px)', md: 'calc(25% - 12px)' },
                        maxWidth: { xs: '100%', sm: 'calc(50% - 8px)', md: 'calc(25% - 12px)' }
                      }}
                    >
                      <Card
                        elevation={6}
                        sx={{
                          height: '100%',
                          borderRadius: 3,
                          border: `1px solid ${theme.palette.secondary.light}`,
                          transition: 'all 0.3s',
                          '&:hover': {
                            transform: 'translateY(-4px)',
                            boxShadow: theme.shadows[12]
                          }
                        }}
                      >
                        <CardContent sx={{ p: 2, height: '100%', display: 'flex', alignItems: 'center' }}>
                          <Box display="flex" justifyContent="space-between" alignItems="center" gap={2} width="100%">
                            <Avatar sx={{ bgcolor: 'secondary.light', height: 36, width: 36 }}>
                              <CurrencyRupee sx={{ fontSize: '1.5rem', color: 'secondary.main' }} />
                            </Avatar>
                            <Box>
                              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                Total Stake
                              </Typography>
                              <Typography variant="h5" fontWeight="bold">
                                ₹{analyticsData.summary?.total_stake_amount?.toLocaleString() || 0}
                              </Typography>
                            </Box>
                          </Box>
                        </CardContent>
                      </Card>
                    </Box>

                    {/* Total Won */}
                    <Box
                      sx={{
                        flex: '1 1 calc(25% - 12px)',
                        minWidth: { xs: '100%', sm: 'calc(50% - 8px)', md: 'calc(25% - 12px)' },
                        maxWidth: { xs: '100%', sm: 'calc(50% - 8px)', md: 'calc(25% - 12px)' }
                      }}
                    >
                      <Card
                        elevation={6}
                        sx={{
                          height: '100%',
                          borderRadius: 3,
                          border: `1px solid ${theme.palette.secondary.light}`,
                          transition: 'all 0.3s',
                          '&:hover': {
                            transform: 'translateY(-4px)',
                            boxShadow: theme.shadows[12]
                          }
                        }}
                      >
                        <CardContent sx={{ p: 2, height: '100%', display: 'flex', alignItems: 'center' }}>
                          <Box display="flex" justifyContent="space-between" alignItems="center" gap={2} width="100%">
                            <Avatar sx={{ bgcolor: 'secondary.light', height: 36, width: 36 }}>
                              <EmojiEvents sx={{ fontSize: '1.5rem', color: 'secondary.main' }} />
                            </Avatar>
                            <Box>
                              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                Total Won
                              </Typography>
                              <Typography variant="h5" fontWeight="bold">
                                ₹{analyticsData.summary?.total_won_amount?.toLocaleString() || 0}
                              </Typography>
                            </Box>
                          </Box>
                        </CardContent>
                      </Card>
                    </Box>

                    {/* Total Playtime */}
                    <Box
                      sx={{
                        flex: '1 1 calc(25% - 12px)',
                        minWidth: { xs: '100%', sm: 'calc(50% - 8px)', md: 'calc(25% - 12px)' },
                        maxWidth: { xs: '100%', sm: 'calc(50% - 8px)', md: 'calc(25% - 12px)' }
                      }}
                    >
                      <Card
                        elevation={6}
                        sx={{
                          height: '100%',
                          borderRadius: 3,
                          border: `1px solid ${theme.palette.secondary.light}`,
                          transition: 'all 0.3s',
                          '&:hover': {
                            transform: 'translateY(-4px)',
                            boxShadow: theme.shadows[12]
                          }
                        }}
                      >
                        <CardContent sx={{ p: 2, height: '100%', display: 'flex', alignItems: 'center' }}>
                          <Box display="flex" justifyContent="space-between" alignItems="center" gap={2} width="100%">
                            <Avatar sx={{ bgcolor: 'secondary.light', height: 36, width: 36 }}>
                              <Schedule sx={{ fontSize: '1.5rem', color: 'secondary.main' }} />
                            </Avatar>
                            <Box>
                              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                Total Time
                              </Typography>
                              <Typography variant="h5" fontWeight="bold">
                                {formatPlaytime(analyticsData.summary?.total_playtime_ms || 0)}
                              </Typography>
                            </Box>
                          </Box>
                        </CardContent>
                      </Card>
                    </Box>
                  </Box>
                </Box>

                {/* Enhanced Games Grid - FIXED LAYOUT */}
                <Box
                 
                  sx={{
                    my: 2,
                    mx:1
                  }}
                >
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: {
                        xs: '1fr',
                        sm: 'repeat(2, 1fr)',
                        md: 'repeat(3, 1fr)',
                        lg: 'repeat(4, 1fr)',
                        xl: 'repeat(4, 1fr)'
                      },
                      gap: 2,
                      width: '100%'
                    }}
                  >
                    {analyticsData.games?.map((game) => (
                      <Box key={game.game_id}>
                        <Card
                          elevation={4}
                          sx={{
                            height: '100%',
                            width: '100%',
                            borderRadius: 3,
                            transition: 'all 0.3s',
                            '&:hover': {
                              transform: 'translateY(-4px)',
                              boxShadow: theme.shadows[12]
                            },
                            border: `1px solid ${theme.palette.secondary.light}`,
                            display: 'flex',
                            flexDirection: 'column'
                          }}
                        >
                          <CardContent sx={{ p: 2, flex: 1, display: 'flex', flexDirection: 'column' }}>
                            {/* Game Header */}
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'flex-start',
                                justifyContent: 'space-between',
                                mb: 2
                              }}
                            >
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1 }}>
                                <Box>
                                  <Typography
                                    variant="h6"
                                    sx={{
                                      fontWeight: 'bold',
                                      lineHeight: 1.2,
                                      mb: 0.2,
                                      fontSize: '1rem'
                                    }}
                                  >
                                    {game.game_name}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    ID: {game.table_id}
                                  </Typography>
                                </Box>
                              </Box>
                              <Chip
                                icon={game.net_result > 0 ? <TrendingUp /> : game.net_result < 0 ? <TrendingDown /> : null}
                                label={`₹${game.net_result >= 0 ? '+' : ''}${game.net_result}`}
                                color={getNetResultColor(game.net_result)}
                                size="small"
                                sx={{ fontWeight: 'bold' }}
                              />
                            </Box>

                            <Divider sx={{ mb: 2, color: 'secondary.main' }} />

                            {/* Game Stats Grid */}
                            <Grid container spacing={1} sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', flexGrow: 1 }}>
                              <Grid item xs={6}>
                                <Box sx={{ textAlign: 'center' }}>
                                  <PersonOutline color="secondary" />
                                  <Typography variant="caption" color="text.secondary" display="block">
                                    Players
                                  </Typography>
                                  <Typography variant="h6" fontWeight="bold">
                                    {game.unique_players}
                                  </Typography>
                                </Box>
                              </Grid>
                              <Grid item xs={6}>
                                <Box sx={{ textAlign: 'center' }}>
                                  <PlayArrow color="secondary" />
                                  <Typography variant="caption" color="text.secondary" display="block">
                                    Sessions
                                  </Typography>
                                  <Typography variant="h6" fontWeight="bold">
                                    {game.total_sessions}
                                  </Typography>
                                </Box>
                              </Grid>
                              <Grid item xs={6}>
                                <Box sx={{ textAlign: 'center' }}>
                                  {isMobile ? (
                                    <>
                                      <Box
                                        onClick={(e) =>
                                          handleTooltipOpen(e, {
                                            actual: game.stake_from_actual_wallet?.toLocaleString() || 0,
                                            bonus: game.stake_from_bonus_wallet?.toLocaleString() || 0
                                          })
                                        }
                                        sx={{
                                          cursor: 'pointer',
                                          transition: 'all 0.2s ease',
                                          '&:active': {
                                            transform: 'scale(1.1)',
                                            opacity: 0.8
                                          }
                                        }}
                                      >
                                        <Typography variant="body1">
                                          <CurrencyRupee color="secondary" />
                                        </Typography>
                                      </Box>
                                      <Popover
                                        open={Boolean(tooltipAnchor) && tooltipContent?.actual !== undefined}
                                        anchorEl={tooltipAnchor}
                                        onClose={handleTooltipClose}
                                        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                                        transformOrigin={{ vertical: 'top', horizontal: 'center' }}
                                      >
                                        <Box sx={{ p: 1.5, bgcolor: 'background.paper' }}>
                                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                            Actual: ₹{tooltipContent?.actual}
                                          </Typography>
                                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                            Bonus: ₹{tooltipContent?.bonus}
                                          </Typography>
                                        </Box>
                                      </Popover>
                                    </>
                                  ) : (
                                    <Tooltip
                                      title={
                                        <Box>
                                          <Typography variant="body2" sx={{ color: '#fff' }}>
                                            Actual: ₹{game.stake_from_actual_wallet?.toLocaleString() || 0}
                                          </Typography>
                                          <Typography variant="body2" sx={{ color: '#fff' }}>
                                            Bonus: ₹{game.stake_from_bonus_wallet?.toLocaleString() || 0}
                                          </Typography>
                                        </Box>
                                      }
                                      arrow
                                      placement="top"
                                    >
                                      <Box
                                        sx={{
                                          cursor: 'pointer',
                                          transition: 'all 0.2s ease',
                                          '&:hover': {
                                            transform: 'scale(1.1)',
                                            opacity: 0.8
                                          }
                                        }}
                                      >
                                        <Typography variant="body1">
                                          <CurrencyRupee color="secondary" />
                                        </Typography>
                                      </Box>
                                    </Tooltip>
                                  )}

                                  <Typography variant="caption" color="text.secondary" display="block">
                                    Stake
                                  </Typography>
                                  <Typography variant="body2" fontWeight="bold" color="text.main">
                                    ₹{game.total_stake_amount?.toLocaleString()}
                                  </Typography>
                                </Box>
                              </Grid>
                              <Grid item xs={6}>
                                <Box sx={{ textAlign: 'center' }}>
                                  <Typography variant="body1">
                                    {/* 💰 */}
                                    <EmojiEvents color="secondary" />
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary" display="block">
                                    Won
                                  </Typography>
                                  <Typography variant="body2" fontWeight="bold" color="success.main">
                                    ₹{game.total_won_amount?.toLocaleString()}
                                  </Typography>
                                </Box>
                              </Grid>
                            </Grid>

                            <Divider sx={{ mb: 2, color: 'secondary.main' }} />

                            {/* Playtime Info */}
                            {game.total_playtime_ms >= 0 && (
                              <Box sx={{ textAlign: 'center', mt: 'auto' }}>
                                <Chip
                                  icon={<Schedule />}
                                  label={`Playtime: ${formatPlaytime(game.total_playtime_ms)}`}
                                  variant="outlined"
                                  size="small"
                                  color="secondary"
                                />
                              </Box>
                            )}
                          </CardContent>
                        </Card>
                      </Box>
                    ))}
                  </Box>
                </Box>
              </>
            ) : (
              <Paper
                elevation={4}
                sx={{
                  p: 2,
                  textAlign: 'center',
                  borderRadius: 3,
                  m: 1
                }}
              >
                <Avatar
                  sx={{
                    width: 56,
                    height: 56,
                    mx: 'auto',
                    mb: 2,
                    color: 'secondary.main',
                    bgcolor: 'secondary.light'
                  }}
                >
                  <SportsEsports sx={{ fontSize: '2rem' }} />
                </Avatar>
                <Typography variant="h6" color="text.primary" sx={{ mb: 1 }}>
                  No Data Available
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Try adjusting your search criteria and search again.
                </Typography>
              </Paper>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default DashboardCards;
