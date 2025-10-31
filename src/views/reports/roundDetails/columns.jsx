import { Typography, Box, Chip, Tooltip, IconButton } from '@mui/material';
import { IconEye } from '@tabler/icons-react';
import { getCommonCellStyle, getActionButtonStyle } from 'themes/dataGridTheme';

const ActionButtons = ({ row, onView, onS2 }) => (
  <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
        <Tooltip title="placebet_request_response">
      <IconButton
        size="small"
        onClick={() => onS2(row)}
         sx={{
                ...getActionButtonStyle(),
                bgcolor: 'warning.main',
                '&:hover': { bgcolor: 'warning.dark' }
              }}
      >
        
                <IconEye size={16} />
      </IconButton>
    </Tooltip>
    <Tooltip title="settlement_request_response">
      <IconButton
        size="small"
        onClick={() => onView(row)}
        sx={getActionButtonStyle()}
      >
        <IconEye size={16} />
      </IconButton>
    </Tooltip>


  </Box>
);


// Status color helper
const getStatusColor = (status) => {
  switch (status?.toLowerCase()) {
    case 'closed':
      return 'success';
    case 'open':
      return 'warning';
    case 'cancelled':
      return 'error';
    default:
      return 'default';
  }
};

// Format date helper
const formatDateTime = (timestamp) => {
  if (!timestamp) return 'N/A';
  return new Date(timestamp).toLocaleString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
};


export const getRoundDetailsColumns = (handlereportDetails,handleS2Action) => [
  {
    field: 'round_id',
    headerName: 'Round ID',
    flex: 2,
    sortable: false,
        minWidth: 120,

    renderCell: (params) => (
      <Typography sx={{ ...getCommonCellStyle(), fontSize: '10px', fontFamily: 'monospace' }}>
        {params.value}
      </Typography>
    )
  },
  {
    field: 'table_name',
    headerName: 'Game Name',
    flex: 1.5,
        minWidth: 120,

    sortable: false,
    renderCell: (params) => (
      <Typography sx={{ ...getCommonCellStyle(), fontWeight: 500 }}>
        {params.value}
      </Typography>
    )
  },
  {
    field: 'user_id',
    headerName: 'User ID',
    flex: 1,
            minWidth: 120,

    sortable: false,
    renderCell: (params) => (
      <Typography sx={{ ...getCommonCellStyle(), fontSize: '10px', fontWeight: 'bold' }}>
        {params.value}
      </Typography>
    )
  },
  {
    field: 'stake_amount',
    headerName: 'Stake',
    flex: 1,
    sortable: false,
            minWidth: 120,

    renderCell: (params) => (
      <Typography sx={{ ...getCommonCellStyle(), fontWeight: 500 }}>
        {params.value?.toFixed(2)}
      </Typography>
    )
  },
  {
    field: 'won_amount',
    headerName: 'Won Amount',
    flex: 1,
    sortable: false,
            minWidth: 120,

    renderCell: (params) => (
      <Typography sx={{ ...getCommonCellStyle(), fontWeight: 500 }}>
        {params.value?.toFixed(2)}
      </Typography>
    )
  },
  {
    field: 'game_status',
    headerName: 'Status',
    flex: 1,
    sortable: false,
            minWidth: 120,

    renderCell: (params) => (
      <Chip
        label={params.value || 'Unknown'}
        color={getStatusColor(params.value)}
        size="small"
        sx={{ fontWeight: 'bold' }}
      />
    )
  },
  {
    field: 'created_at',
    headerName: 'Created',
    flex: 1.5,
    sortable: false,
            minWidth: 120,

    renderCell: (params) => (
      <Typography sx={{ ...getCommonCellStyle(), fontSize: '10px' }}>
        {formatDateTime(params.value)}
      </Typography>
    )
  },
  // {
  //   field: 'updated_at',
  //   headerName: 'Updated',
  //   flex: 1.5,
  //   sortable: false,
  //   renderCell: (params) => (
  //     <Typography sx={{ ...getCommonCellStyle(), fontSize: '10px' }}>
  //       {formatDateTime(params.value)}
  //     </Typography>
  //   )
  // },
   
{
  field: 'action',
  headerName: 'Action',
  sortable: false,
  disableColumnMenu: true,
  flex: 1,
  minWidth: 100,
  renderCell: (params) => (
    <ActionButtons
      row={params.row}
      onView={handlereportDetails}  // Replace with your view handler
      onS2={handleS2Action}         // New function for S2 action
    />
  ),
}

];
