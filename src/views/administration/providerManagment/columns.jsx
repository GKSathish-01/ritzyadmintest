


import { Typography, IconButton, Tooltip, Box, Switch } from '@mui/material';
import { Edit as EditIcon } from '@mui/icons-material';
import { IconEdit } from '@tabler/icons-react';

import { getCommonCellStyle,getActionButtonStyle } from 'themes/dataGridTheme';
import PermissionWrapper from '../../../utils/PermissionWrapper';




// Action buttons component
const ActionButtons = ({ row, onEditUser }) => (
   <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
    <Tooltip title="Edit provider">
      <IconButton
        size="small"
        onClick={() => onEditUser(row)}
                      sx={getActionButtonStyle()}

      >
                        <IconEdit size={16} />
        
      </IconButton>
    </Tooltip>
  </Box>
);

// Status switch component
const StatusSwitch = ({ row, onStatusChange }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <Switch
      checked={row.status === 'ACTIVE'}
      onChange={(event) => onStatusChange(row, event.target.checked)}
      color="success" // Green when checked
      size="small"
      sx={{
        '& .MuiSwitch-thumb': {
          backgroundColor: row.status === 'ACTIVE' ? '#4caf50' : '#757575', // Green for active, grey for inactive
        },
        '& .MuiSwitch-track': {
          backgroundColor: row.status === 'ACTIVE' ? '#a5d6a7' : '#e0e0e0', // Lighter green track for active
        },
        
      }}
    />
  </Box>
);

export const getProviderManagementColumns = (handleEditProvider, handleStatusChange) => [
  {
    field: 'operator_id',
    headerName: 'Provider Id',
    flex: 1,
    minWidth: 100,
    renderCell: (params) => (
      <Typography sx={{ ...getCommonCellStyle() }}>
        {params.value}
      </Typography>
    ),
  },
  {
    field: 'operator_name',
    headerName: 'Provider Name',
    flex: 1.5,
    minWidth: 120,
    renderCell: (params) => (
      <Typography sx={{ ...getCommonCellStyle() }}>
        {params.value}
      </Typography>
    ),
  },
  {
    field: 'balance',
    headerName: 'Balance',
    flex: 1,
    minWidth: 100,
    align: 'right',
    headerAlign: 'right',
    renderCell: (params) => (
  <Typography
  sx={{
    ...getCommonCellStyle()
  
  }}
>
  {params.value != null && params.value !== ''
    ? params.value?.toLocaleString?.()
      ?? params.value
    : "-"}
</Typography>

    ),
  },
 {
  field: 'currencies',
  headerName: 'Currency',
  flex: 1,
  minWidth: 100,
  align: 'right',
  headerAlign: 'right',
  renderCell: (params) => (
    <Typography
      sx={{
        ...getCommonCellStyle()
       
      }}
    >
      {Array.isArray(params.value) && params.value.length > 0
        ? params.value.map(c => c.currency).join(', ')
        : "-"}
    </Typography>
  ),
},

  {
    field: 'status',
    headerName: 'Status',
    flex: 1,
    minWidth: 100,
    sortable: false,
    disableColumnMenu: true,
    renderCell: (params) => (
       <PermissionWrapper allowedRoles={['SAD', 'AD', 'SAG', 'AG']} allowedPermissions={['WRITE']}>
        <StatusSwitch row={params.row} onStatusChange={handleStatusChange} />
      </PermissionWrapper>
   
    ),
  },
  {
    field: 'action',
    headerName: 'Action',
    sortable: false,
    disableColumnMenu: true,
    flex: 1,
    minWidth: 100,
    renderCell: (params) => (
             <PermissionWrapper allowedRoles={['SAD', 'AD', 'SAG', 'AG']} allowedPermissions={['WRITE']}>

      <ActionButtons
        row={params.row}
        onEditUser={handleEditProvider}
      />
      </PermissionWrapper>
    ),
  }
];