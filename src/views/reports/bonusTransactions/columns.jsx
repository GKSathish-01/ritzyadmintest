import { Typography } from '@mui/material';
import { getCommonCellStyle } from 'themes/dataGridTheme';

export const getBonusColumns = () => [
  {
    field: 'source',
    headerName: 'Source',
    flex: 1,
    renderCell: (params) => (
      <Typography sx={getCommonCellStyle()}>
        {params.value}
      </Typography>
    )
  },
    {
    field: 'created_at',
    headerName: 'Date',
    flex: 1,
    renderCell: (params) => (
      <Typography sx={getCommonCellStyle()}>
        {params.value ? new Date(params.value).toLocaleString() : ''}
      </Typography>
    )
  },
  {
    field: 'tx_id',
    headerName: 'Transaction ID',
    flex: 2,
    renderCell: (params) => (
      <Typography sx={getCommonCellStyle()}>
        {params.value}
      </Typography>
    )
  },
  {
    field: 'user_id',
    headerName: 'User ID',
    flex: 1,
    renderCell: (params) => (
      <Typography sx={getCommonCellStyle()}>
        {params.value}
      </Typography>
    )
  },
  {
    field: 'amount',
    headerName: 'Amount',
    flex: 1,
    renderCell: (params) => (
      <Typography sx={{ ...getCommonCellStyle(), fontWeight: 500, textAlign: 'right' }}>
        {params.value?.toFixed(2)}
      </Typography>
    )
  }
];
