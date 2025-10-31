import { Typography, Box } from '@mui/material';

import { getCommonCellStyle } from 'themes/dataGridTheme';


// Column definitions for BetList DataGrid
export const getGameReportsColumns = () => [
  {
    field: 'operator_name',
    headerName: 'Operator',
    flex: 1,
    sortable: false,
    renderCell: (params) => (
      <Typography sx={getCommonCellStyle()}>
        {params.value}
      </Typography>
    )
  },
  {
    field: 'game_name',
    headerName: 'Game',
    flex: 1,
    sortable: false,
    renderCell: (params) => (
      <Typography sx={getCommonCellStyle()}>
        {params.value}
      </Typography>
    )
  },
  {
    field: 'turn_over',
    headerName: 'TurnOver',
    flex: 1,
    sortable: false,
    renderCell: (params) => (
      <Typography sx={{
        ...getCommonCellStyle(),
        fontWeight: 500,
        textAlign: 'center',
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        {params.value?.toFixed(2)}
      </Typography>
    )
  },
  {
    field: 'win_amount',
    headerName: 'Win Amount',
    flex: 1,
    sortable: false,
    renderCell: (params) => (
      <Typography sx={{
        ...getCommonCellStyle(),
        fontWeight: 500,
        textAlign: 'center',
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        {params.value?.toFixed(2)}
      </Typography>
    )
  },
  {
    field: 'rollback_amount',
    headerName: 'Rollback Amount',
    flex: 1,
    sortable: false,
    renderCell: (params) => (
      <Typography sx={{
        ...getCommonCellStyle(),
        fontWeight: 500,
        textAlign: 'center',
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        {params.value?.toFixed(2)}
      </Typography>
    )
  },
  {
    field: 'GGR',
    headerName: 'GGR',
    flex: 1,
    sortable: false,
    renderCell: (params) => (
      <Typography sx={{
        ...getCommonCellStyle(),
        fontWeight: 500,
        textAlign: 'center',
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        {params.value?.toFixed(2)}
      </Typography>
    )
  },
  {
    field: 'avgBet',
    headerName: 'Average Bet',
    flex: 1,
    sortable: false,
    renderCell: (params) => (
      <Typography sx={{
        ...getCommonCellStyle(),
        fontWeight: 500,
        textAlign: 'center',
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        {params.value?.toFixed(2)}
      </Typography>
    )
  },  {
    field: 'bet_count',
    headerName: 'Total Bets',
    flex: 1,
    sortable: false,
    renderCell: (params) => (
      <Typography sx={{
        ...getCommonCellStyle(),
        fontWeight: 500,
        textAlign: 'center',
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        {params.value?.toLocaleString()}
      </Typography>
    )
  },
  {
    field: 'win_amount',
    headerName: 'Total Won',
    flex: 1,
    sortable: false,
    renderCell: (params) => (
      <Typography sx={{
        ...getCommonCellStyle(),
        fontWeight: 500,
        textAlign: 'center',
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        {params.value?.toFixed(2)}
      </Typography>
    )
  },
  {
    field: 'lose_count',
    headerName: 'Total Lost',
    flex: 1,
    sortable: false,
    renderCell: (params) => (
      <Typography sx={{
        ...getCommonCellStyle(),
        fontWeight: 500,
        textAlign: 'center',
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        {params.value?.toFixed(2)}
      </Typography>
    )
  },
  {
    field: 'rollback_count',
    headerName: 'Total Rollback',
    flex: 1,
    sortable: false,
    renderCell: (params) => (
      <Typography sx={{
        ...getCommonCellStyle(),
        fontWeight: 500,
        textAlign: 'center',
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        {params.value?.toFixed(2)}
      </Typography>
    )
  },
  {
    field: 'active_users',
    headerName: 'Active Users',
    flex: 1,
    sortable: false,
    renderCell: (params) => (
      <Typography sx={{
        ...getCommonCellStyle(),
        fontWeight: 500,
        textAlign: 'center',
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        {params.value?.toLocaleString()}
      </Typography>
    )
  },
  {
    field: 'margin',
    headerName: 'Margin%',
    flex: 1,
    sortable: false,
    renderCell: (params) => (
      <Typography sx={{
        ...getCommonCellStyle(),
        fontWeight: 500,
        textAlign: 'center',
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        {params.value?.toFixed(2)}%
      </Typography>
    )
  },
];
