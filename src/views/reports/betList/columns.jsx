import { Typography, Button, IconButton, Tooltip, Box } from '@mui/material';
import {
  Assessment as ResultIcon,
  Api as ResponseIcon
} from '@mui/icons-material';
import { getCommonCellStyle, getStatusCellStyle, getActionButtonStyle } from 'themes/dataGridTheme';

// Action buttons component
const ActionButtons = ({ row, onResultDetails, onOperatorResponse }) => (
  <Box sx={{ display: 'flex', gap: 0.5 }}>
    <Tooltip title="Result Details">
      <IconButton
        size="small"
        onClick={() => onResultDetails(row)}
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
        <ResultIcon fontSize="small" />
      </IconButton>
    </Tooltip>
    {row.hasOperatorResponses && (
    <Tooltip title="Operator Response">
      <IconButton
        size="small"
        onClick={() => onOperatorResponse(row)}
        sx={{
          fontSize: '10px',
          minWidth: 'auto',
          p: 0.5,
          bgcolor: 'secondary.main',
          color: 'white',
          '&:hover': {
            bgcolor: 'secondary.dark'
          }
        }}
      >
        <ResponseIcon fontSize="small" />
      </IconButton>
    </Tooltip>
    )}
  </Box>
);

// Column definitions for BetList DataGrid
export const getBetListColumns = (handleResultDetails, handleOperatorResponse) => [
  {
    field: 'id',
    headerName: 'Bet ID',
    flex: 1,
    sortable: false,
    renderCell: (params) => (
      <Typography sx={getCommonCellStyle()}>
        {params.value}
      </Typography>
    )
  },
  {
    field: 'operatorId',
    headerName: 'Operator ID',
    flex: 1,
    sortable: false,
    renderCell: (params) => (
      <Typography sx={{
        fontSize: '10px',
       textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        lineHeight: 1.2,
      }}>
        {params.value}
      </Typography>
    )
  },
  {
    field: 'userName',
    headerName: 'User Name',
    flex: 1,
    sortable: false,
    renderCell: (params) => (
      <Typography sx={{
        fontSize: '10px',
        wordBreak: 'break-all',
        whiteSpace: 'normal',
        lineHeight: 1.2,
      }}>
        {params.value}
      </Typography>
    )
  },
  {
    field: 'roundId',
    headerName: 'Round ID',
    flex: 1,
    sortable: false,
    renderCell: (params) => (
      <Typography sx={{
        fontSize: '10px',
        wordBreak: 'break-all',
        whiteSpace: 'normal',
        lineHeight: 1.2,
        overflowWrap: 'anywhere'
      }}>
        {params.value}
      </Typography>
    )
  },
  {
    field: 'gameName',
    headerName: 'Game Name',
    flex: 1,
    sortable: false,
    renderCell: (params) => (
      <Typography sx={{
        fontSize: '10px',
        wordBreak: 'break-all',
        whiteSpace: 'normal',
        lineHeight: 1.2,
      }}>
        {params.value}
      </Typography>
    )
  },
  {
    field: 'betTime',
    headerName: 'Bet Time',
    flex: 1,
    sortable: false,
    renderCell: (params) => (
      <Typography sx={{
        fontSize: '10px',
        wordBreak: 'break-all',
        whiteSpace: 'normal',
        lineHeight: 1.2,
      }}>
        {params.value && new Date(params.value).toLocaleString()}
      </Typography>
    )
  },
  {
    field: 'partnerId',
    headerName: 'Currency',
    flex: 1,
    sortable: false,
    renderCell: (params) => {
      return (
        <Typography sx={{
          ...getCommonCellStyle(),
          textAlign: 'center',
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {params.value || params.row.partnerId || 'N/A'}
        </Typography>
      );
    }
  },
  {
    field: 'betAmount',
    headerName: 'Bet Amount',
    flex: 1,
    sortable: false,
    renderCell: (params) => (
      <Typography sx={{
        fontSize: '10px',
        fontWeight: 500,
        lineHeight: 1.2,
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
    field: 'wonAmount',
    headerName: 'Won Amount',
    flex: 1,
    sortable: false,
    renderCell: (params) => (
      <Typography sx={{
        fontSize: '10px',
        fontWeight: 500,
       textAlign: 'center',
        lineHeight: 1.2,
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
    field: 'winLossAmount',
    headerName: 'Win/Loss Amount',
    flex: 1,
    sortable: false,
    renderCell: (params) => (
      <Typography
        sx={{
          fontSize: '10px',
          fontWeight: 500,   
          textAlign: 'center',
          width: '100%',
            lineHeight: 1.2,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          color: params.value > 0 ? 'success.main' :
                 params.value < 0 ? 'error.main' :
                 'text.primary'
        }}
      >
        {params.value?.toFixed(2)}
      </Typography>
    )
  },
  {
    field: 'status',
    headerName: 'Status',
    flex: 1,
    sortable: false,
    renderCell: (params) => (
      <Typography sx={getStatusCellStyle(params.value)}>
        {params.value}
      </Typography>
    )
  },
  {
    field: 'actions',
    headerName: 'Actions',
    flex: 1,
    sortable: false,
    renderCell: (params) => (
      <ActionButtons
        row={params.row}
        onResultDetails={handleResultDetails}
        onOperatorResponse={handleOperatorResponse}
      />
    )
  }
];
