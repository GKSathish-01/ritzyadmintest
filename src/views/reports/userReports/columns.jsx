import { Typography, Box, Chip } from '@mui/material';
import { getCommonCellStyle } from 'themes/dataGridTheme';

export const getLoginLogsColumns = () => [
  {
    field: 'user_id',
    headerName: 'User ID',
    flex: 1,
        minWidth: 80,

    sortable: false,
    renderCell: (params) => (
      <Typography
        sx={{
          ...getCommonCellStyle(),
       
        }}
      >
        {params.value}
      </Typography>
    )
  },
  {
    field: 'email',
    headerName: 'Email',
    flex: 1,
    sortable: false,
        minWidth: 120,

    renderCell: (params) => (
      <Typography
        sx={{
          ...getCommonCellStyle(),
          color: 'text.secondary'
        }}
      >
        {params.value || 'N/A'}
      </Typography>
    )
  },
  {
    field: 'ip_address',
    headerName: 'IP Address',
    flex: 1,
        minWidth: 120,

    sortable: false,
    renderCell: (params) => (
      <Typography sx={{ ...getCommonCellStyle() }}>
        {params.value || 'N/A'}
      </Typography>
    )
  },
  {
    field: 'device_info',
    headerName: 'Device',
    flex: 1,
    sortable: false,
        minWidth: 150,

    renderCell: (params) => (
      <Typography sx={{ ...getCommonCellStyle() }}>
        {params.value || 'Unknown'}
      </Typography>
    )
  },
  {
    field: 'login_time',
    headerName: 'Login Time',
    flex: 1,
        minWidth: 120,

    sortable: false,
    renderCell: (params) => (
      <Typography sx={{ ...getCommonCellStyle() }}>
        {params.value
        ? new Date(params.value * 1000).toLocaleString()
        : 'N/A'}
      </Typography>
    )
  },
  {
    field: 'status',
    headerName: 'Status',
    flex: 1,
    sortable: false,
        minWidth: 120,

    renderCell: (params) => (
      <Chip
        label={params.value || 'Unknown'}
        color={
          params.value?.toLowerCase() === 'success'
            ? 'success'
            : params.value?.toLowerCase() === 'failed'
            ? 'error'
            : 'default'
        }
        size="small"
      />
    )
  }
];
