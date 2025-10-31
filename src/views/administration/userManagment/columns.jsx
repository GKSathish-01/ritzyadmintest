import { Typography, IconButton, Tooltip, Box, Switch } from '@mui/material';
import {
  Edit as EditIcon
} from '@mui/icons-material';
import { getCommonCellStyle } from 'themes/dataGridTheme';

// Action buttons component
const ActionButtons = ({ row, onEditUser }) => (
  <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
    <Tooltip title="Edit User">
      <IconButton
        size="small"
        onClick={() => onEditUser(row)}
        sx={{
          fontSize: '10px',
          minWidth: 'auto',
          p: 0.5,
          bgcolor: 'primary.main',
          color: 'white',
          '&:hover': {
            bgcolor: 'primary.dark'
          }
        }}
      >
        <EditIcon fontSize="small" />
      </IconButton>
    </Tooltip>
  </Box>
);

// Status switch component
const StatusSwitch = ({ row, onStatusChange }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <Switch
      checked={row.Status === 'ACTIVE'}
      onChange={(event) => onStatusChange(row, event.target.checked)}
      color="primary"
      size="small"
    />
  </Box>
);

export const getUserManagmentColumns = (handleEditUser, handleStatusChange) => [
  {
    field: "UserId",
    headerName: "User Id",
    flex: 1,
    renderCell: (params) => (
      <Typography sx={getCommonCellStyle('11px')}>
        {params.value}
      </Typography>
    ),
  },
  {
    field: "UserName",
    headerName: "User Name",
    flex: 1,
    renderCell: (params) => (
      <Typography sx={getCommonCellStyle('11px')}>
        {params.value}
      </Typography>
    ),
  },
  {
    field: "UserKey",
    headerName: "User Key",
    flex: 1,
    renderCell: (params) => (
      <Typography sx={getCommonCellStyle('11px')}>
        {params.value}
      </Typography>
    ),
  },
  {
    field: "OperatorId",
    headerName: "Operator Id",
    flex: 1,
    renderCell: (params) => (
      <Typography sx={getCommonCellStyle('11px')}>
        {params.value}
      </Typography>
    ),
  },
  {
    field: "Status",
    headerName: "Status",
    flex: 1,
    sortable: false,
    disableColumnMenu: true,
    renderCell: (params) => (
      <StatusSwitch
        row={params.row}
        onStatusChange={handleStatusChange}
      />
    ),
  },
  {
    field: "actions",
    headerName: "Action",
    sortable: false,
    disableColumnMenu: true,
    flex: 1,
    renderCell: (params) => (
      <ActionButtons
        row={params.row}
        onEditUser={handleEditUser}
      />
    ),
  },
];