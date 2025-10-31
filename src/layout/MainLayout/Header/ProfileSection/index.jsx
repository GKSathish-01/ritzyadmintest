import { useEffect, useRef, useState } from 'react';
// material-ui
import { useTheme } from '@mui/material/styles';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import Grid from '@mui/material/Grid2';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Paper from '@mui/material/Paper';
import Popper from '@mui/material/Popper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
// third party
// import { FormattedMessage } from 'react-intl';
// project imports
import { ThemeMode } from 'config';
import MainCard from 'ui-component/cards/MainCard';
import Transitions from 'ui-component/extended/Transitions';
import useAuth from 'hooks/useAuth';
import ThemeModeLayout from '../../../Customization/ThemeMode';

// assets
import User1 from 'assets/images/users/user-round.svg';
import { IconLogout, IconSettings, IconLockCode, IconSunMoon } from '@tabler/icons-react';
import useConfig from 'hooks/useConfig';
import { getUserDetails } from '../../../../utils/jwtDecode';
import { logoutUser } from '../../../../services/userService';
import { useNavigate } from 'react-router-dom';

// ==============================|| PROFILE MENU ||============================== //

export default function ProfileSection() {
  const theme = useTheme();
  const { borderRadius } = useConfig();
  const navigate = useNavigate();
  const [selectedIndex] = useState(-1);
  const [open, setOpen] = useState(false);
  const [greeting, setGreeting] = useState('');
  const userDetails = getUserDetails(); // Get user details

  useEffect(() => {
    const currentHour = new Date().getHours();

    if (currentHour >= 5 && currentHour < 12) {
      setGreeting('Good Morning');
    } else if (currentHour >= 12 && currentHour < 17) {
      setGreeting('Good Afternoon');
    } else {
      setGreeting('Good Evening');
    }
  }, []);
  const getRoleName = (role) => {
    const roleMap = {
      SAD: 'SUPER ADMIN',
      AD: 'ADMIN',
      AG: 'AGENT',
      SAG: 'SUB AGENT'
    };

    return roleMap[role] || role?.toUpperCase() || 'UNKNOWN ROLE';
  };
  const anchorRef = useRef(null);
  const handleLogout = () => {
    logoutUser()
      .then((data) => {
        console.log(data);
        toast.success(data.message);
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      })
      .catch((error) => console.error(error));
  };

  const handleToggle = () => {
    setOpen((prevOpen) => !prevOpen);
  };

  const handleClose = (event) => {
    if (anchorRef.current && anchorRef.current.contains(event.target)) {
      return;
    }

    setOpen(false);
  };

  const prevOpen = useRef(open);
  useEffect(() => {
    if (prevOpen.current === true && open === false) {
      anchorRef.current.focus();
    }

    prevOpen.current = open;
  }, [open]);

  return (
    <>
      {/* <Chip
        sx={{
          ml: 2,
          height: '48px',
          alignItems: 'center',
          borderRadius: '27px',
          '& .MuiChip-label': {
            lineHeight: 0
          }
        }}
        icon={
          <Avatar
            src={User1}
            alt="user-images"
            sx={{
              ...theme.typography.mediumAvatar,
              margin: '8px 0 8px 8px !important',
              cursor: 'pointer'
            }}
            ref={anchorRef}
            aria-controls={open ? 'menu-list-grow' : undefined}
            aria-haspopup="true"
            color="inherit"
          />
        }
        label={<IconSettings stroke={1.5} size="24px" />}
        ref={anchorRef}
        aria-controls={open ? 'menu-list-grow' : undefined}
        aria-haspopup="true"
        onClick={handleToggle}
        color="primary"
        aria-label="user-account"
        
      /> */}
      {userDetails && (
        <Chip
          sx={{
            ml: 2,
            height: '48px',
            fontWeight: 'bold',
            fontSize: '16px',
            alignItems: 'center',
            borderColor: theme.palette.mode === ThemeMode.DARK ? 'secondary.main' : 'secondary.light',
            bgcolor: theme.palette.mode === ThemeMode.DARK ? 'secondary.main' : 'secondary.light',
            color: theme.palette.mode === ThemeMode.DARK ? 'secondary.light' : 'secondary.main',

            borderRadius: '27px',
            '& .MuiChip-label': {
              lineHeight: '24px',
              padding: '0 12px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }
          }}
          label={
            <>
              {userDetails.role?.toUpperCase() || 'N/A'}
              <IconSettings stroke={2} size="20" /> {/* 👈 icon after role */}
            </>
          }
          ref={anchorRef}
          aria-controls={open ? 'menu-list-grow' : undefined}
          aria-haspopup="true"
          onClick={handleToggle}
          aria-label="user-account"
          color="secondary"
        />
      )}

      <Popper
        placement="bottom"
        open={open}
        anchorEl={anchorRef.current}
        role={undefined}
        transition
        disablePortal
        modifiers={[
          {
            name: 'offset',
            options: {
              offset: [0, 14]
            }
          }
        ]}
      >
        {({ TransitionProps }) => (
          <ClickAwayListener onClickAway={handleClose}>
            <Transitions in={open} {...TransitionProps}>
              <Paper>
                {open && (
                  <MainCard border={false} elevation={16} content={false} boxShadow shadow={theme.shadows[16]}>
                    <Box sx={{ p: 2, pb: 0 }}>
                      <Stack>
                        <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
                          <Typography variant="h4">{greeting},</Typography>
                          <Typography component="span" variant="h4" sx={{ fontWeight: 400 }}>
                            {userDetails?.username || 'User'}
                                                       ( {userDetails?.user_id || 'UserId'})

                          </Typography>
                        </Stack>
                        <Typography variant="subtitle2">{getRoleName(userDetails?.role) + ' (' + userDetails.permissions + ')'}</Typography>
                      </Stack>
                    </Box>
                    <Box
                      sx={{
                        p: 2,
                        py: 0,
                        height: '100%',
                        maxHeight: 'calc(100vh - 250px)',
                        overflowX: 'hidden',
                        '&::-webkit-scrollbar': { width: 5 }
                      }}
                    >
                      <List
                        component="nav"
                        sx={{
                          width: '100%',
                          maxWidth: 350,
                          minWidth: 300,
                          borderRadius: `${borderRadius}px`,
                          '& .MuiListItemButton-root': { mt: 0.5 }
                        }}
                      >
                        <ListItemButton sx={{ borderRadius: `${borderRadius}px` }} selected={selectedIndex === 0}>
                          <ListItemIcon>
                            <IconSunMoon stroke={1.5} size="20px" />
                          </ListItemIcon>
                          <ListItemText
                            primary={
                              <Typography variant="body2">
                                <ThemeModeLayout />
                              </Typography>
                            }
                          />
                        </ListItemButton>
                        <ListItemButton
                          sx={{ borderRadius: `${borderRadius}px` }}
                          selected={selectedIndex === 1}
                          onClick={() => {
                            navigate('change-password'), handleToggle();
                          }}
                        >
                          <ListItemIcon>
                            <IconLockCode stroke={1.5} size="20px" />
                          </ListItemIcon>
                          <ListItemText primary={<Typography variant="body2">Change Password</Typography>} />
                        </ListItemButton>
                        <ListItemButton
                          sx={{ borderRadius: `${borderRadius}px` }}
                          selected={selectedIndex === 4}
                          onClick={() => handleLogout()}
                        >
                          <ListItemIcon>
                            <IconLogout stroke={1.5} size="20px" />
                          </ListItemIcon>
                          <ListItemText primary={<Typography variant="body2">Logout</Typography>} />
                        </ListItemButton>
                      </List>
                    </Box>
                  </MainCard>
                )}
              </Paper>
            </Transitions>
          </ClickAwayListener>
        )}
      </Popper>
    </>
  );
}
