// Common DataGrid theme configuration for the entire project
import { ThemeMode } from 'config';

export const getDataGridTheme = (mode) => ({
  maxWidth: "100%",
  maxHeight: "90vh",
  minHeight: "400px",
  height: "auto",
  
  '& .MuiDataGrid-root': {
    border: 'none'
  },
  
  '& .MuiDataGrid-main': {
    overflow: 'hidden'
  },
  
  '& .MuiDataGrid-virtualScroller': {
    // overflow: 'auto !important'
  },
  
  '& .MuiDataGrid-columnHeaders': {
    bgcolor: mode === ThemeMode.DARK ? 'grey.800' : 'grey.900',
    color: 'common.white',
    fontSize: '11px',
    fontWeight: 'bold',
    position: 'sticky',
    top: 0,
    zIndex: 1
  },

  '& .MuiDataGrid-columnHeader': {
    textAlign: 'center',
    justifyContent: 'center',
    '& .MuiDataGrid-columnHeaderTitleContainer': {
      justifyContent: 'center'
    }
  },

  '& .MuiDataGrid-columnHeaderTitle': {
    fontSize: '11px',
    fontWeight: 'bold',
    whiteSpace: 'normal',
    lineHeight: 1.2,
    textAlign: 'center',
    width: '100%'
  },
  
  '& .MuiDataGrid-cell': {
    borderBottom: '1px solid',
    borderColor: 'divider',
    color: 'text.primary',
    padding: '2px 4px', // Reduced padding from 4px 8px
    display: 'flex',
    alignItems: 'center',
    whiteSpace: 'normal',
    wordWrap: 'break-word',
    lineHeight: 1.2
  },
  
  '& .MuiDataGrid-row': {
    bgcolor: 'background.paper',
    maxHeight: 'none !important',
    '&:hover': {
      bgcolor: 'action.hover'
    }
  },
  
  '& .MuiDataGrid-footerContainer': {
    position: 'sticky',
    bottom: 0,
    bgcolor: 'background.paper',
    borderTop: '1px solid',
    borderColor: 'divider',
    zIndex: 1
  }
});

// Common DataGrid props configuration
export const getDataGridProps = (data) => ({
  disableRowSelectionOnClick: true,
  disableColumnSorting: true,
  disableColumnMenu: true,
  getRowHeight: () => 'auto',
  paginationMode: "server",
  pageSizeOptions: [10, 20, 50]
});

// Common column cell styling for consistent appearance
export const getCommonCellStyle = (fontSize = '10px') => ({
  fontSize,
  wordBreak: 'break-all',
  whiteSpace: 'normal',
  lineHeight: 1.2,
  p: 0,
  m: 0
});

// Status cell styling with colors
export const getStatusCellStyle = (value, fontSize = '10px') => ({
  fontSize,
  px: 0.5,
  py: 0.5,
  m: 0,
  borderRadius: 1,
  wordBreak: 'break-all',
  whiteSpace: 'normal',
  lineHeight: 1.2,
  bgcolor:
    value === 'SETTLED' ? 'success.light' :
    value === 'PENDING' ? 'warning.light' :
    value === 'CANCELLED' ? 'error.light' :
    'info.light',
  color:
    value === 'SETTLED' ? 'success.dark' :
    value === 'PENDING' ? 'warning.dark' :
    value === 'CANCELLED' ? 'error.dark' :
    'info.dark'
});

// Action button styling
export const getActionButtonStyle = (fontSize = '10px') => ({
  fontSize,
  minWidth: 'auto',
  p: 0.4,
  m: 0,
  bgcolor: 'primary.main',
  '&:hover': {
    bgcolor: 'primary.dark'
  }
});
