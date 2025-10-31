import { Typography, IconButton, Tooltip, Box, Switch } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { getCommonCellStyle, getActionButtonStyle } from 'themes/dataGridTheme';

const ActionButtons = ({ row, onViewClick }) => (
  <Box sx={{ display: 'flex', justifyContent: 'center' }}>
    <Tooltip title="View Details">
      <IconButton
        onClick={() => onViewClick(row)}
        sx={{
          bgcolor: 'warning.main',
          '&:hover': {
            bgcolor: 'warning.dark'
          },
          width: 20,
          height: 20,
          borderRadius: '50%'
        }}
      >
        <VisibilityIcon sx={{ fontSize: 16 }} />
      </IconButton>
    </Tooltip>
  </Box>
);

export const getWalletColumns = (handleViewClick) => [
  {
    field: 'user_id',
    headerName: 'User ID',
    flex: 1.2,
    minWidth: 100,
    sortable: false,
    renderCell: (params) => <Typography sx={getCommonCellStyle()}>{params.value}</Typography>
  },
  {
    field: 'updated_at',
    headerName: 'Date',
    flex: 1.2,
    minWidth: 100,
    sortable: false,
    renderCell: (params) => <Typography sx={getCommonCellStyle()}>{params.value ? new Date(params.value).toLocaleString() : ''}</Typography>
  },
  {
    field: 'status',
    headerName: 'Status',
    flex: 1,
    minWidth: 100,
    sortable: false,
    renderCell: (params) => <Typography sx={getCommonCellStyle()}>{params.value}</Typography>
  },
  {
    field: 'amount',
    headerName: 'Amount',
    flex: 1,
    minWidth: 100,
    sortable: false,
    renderCell: (params) => (
      <Typography sx={{ ...getCommonCellStyle(), fontWeight: 500, textAlign: 'right' }}>{params.value?.toFixed(2)}</Typography>
    )
  },
  {
    field: 'type',
    headerName: 'Type',
    flex: 1,
    minWidth: 100,
    sortable: false,
    renderCell: (params) => <Typography sx={getCommonCellStyle()}>{params.value}</Typography>
  },
  {
    field: 'network_id',
    headerName: 'Network ID',
    flex: 1,
    minWidth: 100,
    sortable: false,
    renderCell: (params) => <Typography sx={getCommonCellStyle()}>{params.value}</Typography>
  },

  {
    field: 'action',
    headerName: 'Action',
    sortable: false,
    disableColumnMenu: true,
    flex: 1,
    minWidth: 100,
    renderCell: (params) => <ActionButtons row={params.row} onViewClick={handleViewClick} />
  }
];
