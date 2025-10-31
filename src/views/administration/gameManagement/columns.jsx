
import { Typography, IconButton, Tooltip, Box, Switch } from '@mui/material';
import { IconEdit, IconTrash } from '@tabler/icons-react';
import { getCommonCellStyle, getActionButtonStyle } from 'themes/dataGridTheme';
import PermissionWrapper from '../../../utils/PermissionWrapper';
import { getUserDetails } from '../../../utils/jwtDecode';
import { useState } from 'react';

// Action buttons
const ActionButtons = ({ row, onEditGame, onDeleteGame }) => (
  <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
    <Tooltip title="Delete Game">
      <IconButton
        onClick={() => onDeleteGame(row)}
        id="deleteAdmin"
        sx={{
          minWidth: 'auto',
          p: 0.4,
          bgcolor: 'warning.main',
          '&:hover': { bgcolor: 'warning.dark' }
        }}
      >
        <IconTrash size={16} />
      </IconButton>
    </Tooltip>
    <Tooltip title="Edit Game">
      <IconButton
        size="small"
        onClick={() => onEditGame(row)}
        sx={getActionButtonStyle()}
      >
        <IconEdit size={16} />
      </IconButton>
    </Tooltip>
  </Box>
);

const ActionButtonsone = ({ row, onDeleteGame }) => (
  <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
    <Tooltip title="Delete Game">
      <IconButton
        onClick={() => onDeleteGame(row)}
        id="deleteAdmin"
        sx={{
          minWidth: 'auto',
          p: 0.4,
          bgcolor: 'warning.main',
          '&:hover': { bgcolor: 'warning.dark' }
        }}
      >
        <IconTrash size={16} />
      </IconButton>
    </Tooltip>
  </Box>
);

// Status switch
const StatusSwitch = ({ row, onStatusChange, disabled }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <Switch
      checked={row.game_status === true}
      onChange={(event) => onStatusChange(row, event.target.checked)}
      color="success"
      size="small"
      disabled={disabled} // disable when role = AG or SAG
      sx={{
        '& .MuiSwitch-thumb': {
          backgroundColor: row.game_status ? '#4caf50' : '#757575'
        },
        '& .MuiSwitch-track': {
          backgroundColor: row.game_status ? '#a5d6a7' : '#e0e0e0'
        }
      }}
    />
  </Box>
);

export const getGameManagementColumns = (
  handleEditGame,
  handleDeleteGame,
  handleStatusChange,
  showDeleted
) => {
  const userDetails = getUserDetails();
  const role = userDetails?.role;

  const columns = [
    {
      field: 'provider_name',
      headerName: 'Provider Name',
      flex: 1.5,
      minWidth: 150,
      renderCell: (params) => (
        <Typography sx={{ ...getCommonCellStyle() }}>{params.value || '-'}</Typography>
      )
    },
    {
      field: 'operator_name',
      headerName: 'Operator Name',
      flex: 1.5,
      minWidth: 150,
      renderCell: (params) => (
        <Typography sx={{ ...getCommonCellStyle() }}>{params.value || '-'}</Typography>
      )
    },
    {
      field: 'table_name',
      headerName: 'Table Name',
      flex: 1,
      minWidth: 150,
      renderCell: (params) => (
        <Typography sx={{ ...getCommonCellStyle() }}>{params.value || '-'}</Typography>
      )
    },
    {
      field: 'category',
      headerName: 'Category',
      flex: 1,
      minWidth: 100,
      renderCell: (params) => (
        <Typography sx={{ ...getCommonCellStyle() }}>{params.value || '-'}</Typography>
      )
    },
    {
      field: 'orientation',
      headerName: 'Orientation',
      flex: 1,
      minWidth: 150,
      renderCell: (params) => (
        <Typography sx={{ ...getCommonCellStyle() }}>{params.value || '-'}</Typography>
      )
    },
    {
      field: 'game_status',
      headerName: 'Status',
      flex: 0.8,
      minWidth: 100,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => (
        <PermissionWrapper allowedRoles={['SAD', 'AD', 'AG', 'SAG']} allowedPermissions={['WRITE']}>
          <StatusSwitch
            row={params.row}
            onStatusChange={handleStatusChange}
            disabled={role === 'AG' || role === 'SAG'} // disable switch for AG/SAG
          />
        </PermissionWrapper>
      )
    }
  ];

  // Only show Action column for SAD & AD
  if (role === 'SAD' || role === 'AD') {
    columns.push({
      field: 'action',
      headerName: 'Action',
      flex: 0.8,
      minWidth: 100,
      sortable: false,
      disableColumnMenu: true,
      renderCell: (params) => {
        if (showDeleted) {
          return (
            <PermissionWrapper allowedRoles={['SAD', 'AD']} allowedPermissions={['WRITE']}>
              <ActionButtonsone row={params.row} onDeleteGame={handleDeleteGame} />
            </PermissionWrapper>
          );
        }
        return (
          <PermissionWrapper allowedRoles={['SAD', 'AD']} allowedPermissions={['WRITE']}>
            <ActionButtons
              row={params.row}
              onEditGame={handleEditGame}
              onDeleteGame={handleDeleteGame}
            />
          </PermissionWrapper>
        );
      }
    });
  }

  return columns;
};

// import { Typography, IconButton, Tooltip, Box, Switch } from '@mui/material';
// import { fontSize } from '@mui/system';
// import { IconEdit, IconTrash } from '@tabler/icons-react';
// import { getCommonCellStyle,getActionButtonStyle } from 'themes/dataGridTheme';
// import PermissionWrapper from '../../../utils/PermissionWrapper';
// import { getUserDetails } from '../../utils/jwtDecode';
    
// const [id, setId] = useState(userDetails?.role);

// // Action buttons
// const ActionButtons = ({ row, onEditGame, onDeleteGame }) => (
  
//   <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
//     <Tooltip title="Delete Game">
//       <IconButton
//         onClick={() => onDeleteGame(row)} // Fixed: changed from params.row to row
//         id="deleteAdmin"
//         sx={{
//           minWidth: 'auto',
//           p: 0.4,
//           bgcolor: 'warning.main',
//           '&:hover': {
//             bgcolor: 'warning.dark'
//           }
//         }}

//       >
//         <IconTrash size={16} />
//       </IconButton>
//     </Tooltip>
//     <Tooltip title="Edit Game">
//       <IconButton
//         size="small"
//         onClick={() => onEditGame(row)}
//                           sx={getActionButtonStyle()}

//       >
//         <IconEdit size={16} />
//       </IconButton>
//     </Tooltip>
//   </Box>
// );
// const ActionButtonsone = ({ row, onDeleteGame }) => (
//   <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
//     <Tooltip title="Delete Game">
//       <IconButton
//         onClick={() => onDeleteGame(row)} // Fixed: changed from params.row to row
//         id="deleteAdmin"
//         sx={{
//           minWidth: 'auto',
//           p: 0.4,
//           bgcolor: 'warning.main',
//           '&:hover': {
//             bgcolor: 'warning.dark'
//           }
//         }}

//       >
//         <IconTrash size={16} />
//       </IconButton>
//     </Tooltip>
  
//   </Box>
// );

// // Status switch
// const StatusSwitch = ({ row, onStatusChange }) => (
//   <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
//     <Switch
//       checked={row.game_status === true}
//       onChange={(event) => onStatusChange(row, event.target.checked)}
//       color="success"
//       size="small"
//       sx={{
//         '& .MuiSwitch-thumb': {
//           backgroundColor: row.game_status ? '#4caf50' : '#757575' // Fixed: changed from gameStatus to game_status
//         },
//         '& .MuiSwitch-track': {
//           backgroundColor: row.game_status ? '#a5d6a7' : '#e0e0e0' // Fixed: changed from gameStatus to game_status
//         }
//       }}
//     />
//   </Box>
// );

// export const getGameManagementColumns = (handleEditGame, handleDeleteGame, handleStatusChange,showDeleted) => [
//   {
//     field: 'provider_name',
//     headerName: 'Provider Name',
//     flex: 1.5,
//     minWidth: 150,
//     renderCell: (params) => <Typography sx={{ ...getCommonCellStyle() }}>{params.value || '-'}</Typography>
//   },
//   {
//     field: 'operator_name',
//     headerName: 'Operator Name',
//     flex: 1.5,
//     minWidth: 150,
//     renderCell: (params) => <Typography sx={{ ...getCommonCellStyle()}}>{params.value || '-'}</Typography>
//   },
//   {
//     field: 'table_name',
//     headerName: 'Table Name',
//     flex: 1,
//     minWidth: 150,
//     renderCell: (params) => <Typography sx={{ ...getCommonCellStyle() }}>{params.value || '-'}</Typography>
//   },
//   {
//     field: 'category',
//     headerName: 'Category',
//     flex: 1,
//     minWidth: 100,
//     renderCell: (params) => <Typography sx={{ ...getCommonCellStyle() }}>{params.value || '-'}</Typography>
//   },
//   {
//     field: 'orientation',
//     headerName: 'Orientation',
//     flex: 1,
//     minWidth: 150,
//     renderCell: (params) => <Typography sx={{ ...getCommonCellStyle() }}>{params.value || '-'}</Typography>
//   },
//   {
//     field: 'game_status',
//     headerName: 'Status',
//     flex: 0.8,
//     minWidth: 100,

//     sortable: false,
//     disableColumnMenu: true,
//     renderCell: (params) =>
//              <PermissionWrapper allowedRoles={['SAD', 'AD', 'AG', 'SAG']} allowedPermissions={['WRITE']}>

//        <StatusSwitch row={params.row} onStatusChange={handleStatusChange} />
//        </PermissionWrapper>
//   },
//  {
//     field: 'action',
//     headerName: 'Action',
//     flex: 0.8,
//     minWidth: 100,
//     sortable: false,
//     disableColumnMenu: true,
//     renderCell: (params) => {
//       if (showDeleted) {
//           return (
//                    <PermissionWrapper allowedRoles={['SAD', 'AD', 'AG', 'SAG']} allowedPermissions={['WRITE']}>

//         <ActionButtonsone
//           row={params.row}
//           onDeleteGame={handleDeleteGame}
//         />
//         </PermissionWrapper>
//       );
//       }
//       return (
//                <PermissionWrapper allowedRoles={['SAD', 'AD', 'AG', 'SAG']} allowedPermissions={['WRITE']}>

//         <ActionButtons
//           row={params.row}
//           onEditGame={handleEditGame}
//           onDeleteGame={handleDeleteGame}
//         />
//         </PermissionWrapper>
//       );
//     }
//   },

// ];


