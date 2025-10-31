# DataGrid Common Theme Usage Guide

This guide explains how to use the common DataGrid theme configuration across the entire project.

## Files Created

- `src/themes/dataGridTheme.js` - Common theme configuration and styling functions

## Usage Examples

### 1. Basic DataGrid Implementation

```jsx
import { DataGrid } from '@mui/x-data-grid';
import { getDataGridTheme, getDataGridProps } from 'themes/dataGridTheme';
import useConfig from 'hooks/useConfig';

const MyComponent = () => {
  const { mode } = useConfig();
  const [data, setData] = useState([]);

  return (
    <DataGrid
      rows={data}
      columns={columns}
      {...getDataGridProps(data)}
      sx={{
        ...getDataGridTheme(mode),
        // Add any component-specific overrides here
        height: data.length > 0 ? 600 : "auto"
      }}
    />
  );
};
```

### 2. Column Definitions with Common Styling

```jsx
import { getCommonCellStyle, getStatusCellStyle, getActionButtonStyle } from 'themes/dataGridTheme';

export const getMyColumns = (handleAction) => [
  {
    field: 'id',
    headerName: 'ID',
    flex: 1,
    sortable: false,
    renderCell: (params) => (
      <Typography sx={getCommonCellStyle()}>
        {params.value}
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
      <Button
        variant="contained"
        size="small"
        onClick={() => handleAction(params.row)}
        sx={getActionButtonStyle()}
      >
        Action
      </Button>
    )
  }
];
```

### 3. Custom Styling Functions

```jsx
// For numeric values with custom formatting
const getNumericCellStyle = (fontSize = '10px') => ({
  ...getCommonCellStyle(fontSize),
  fontWeight: 500,
  textAlign: 'right'
});

// For date/time values
const getDateCellStyle = (fontSize = '10px') => ({
  ...getCommonCellStyle(fontSize),
  fontFamily: 'monospace'
});
```

## Available Functions

### `getDataGridTheme(mode)`
Returns the complete DataGrid theme configuration including:
- Responsive sizing
- Header styling
- Cell styling with reduced padding (2px 4px)
- Row styling
- Footer styling

### `getDataGridProps(data)`
Returns common DataGrid props:
- Disabled sorting and column menu
- Server-side pagination
- Auto row height
- Standard page size options

### `getCommonCellStyle(fontSize = '10px')`
Returns standard cell styling:
- Configurable font size
- Text wrapping and breaking
- Zero padding/margin

### `getStatusCellStyle(value, fontSize = '10px')`
Returns status-specific styling with colors:
- SETTLED: Green
- PENDING: Orange
- CANCELLED: Red
- Others: Blue

### `getActionButtonStyle(fontSize = '10px')`
Returns action button styling:
- Compact size
- Primary colors
- Hover effects

## Benefits

1. **Consistency**: All DataGrids across the project have the same look and feel
2. **Maintainability**: Changes to styling can be made in one place
3. **Reduced Padding**: Optimized spacing for better data density
4. **Performance**: Reusable styling objects reduce re-renders
5. **Scalability**: Easy to extend with new styling functions

## Migration Guide

To migrate existing DataGrids:

1. Import the theme functions
2. Replace inline sx props with theme functions
3. Use spread operator for DataGrid props
4. Remove duplicate styling code

## Customization

For component-specific styling, you can:
- Override theme properties using spread operator
- Create custom styling functions following the same pattern
- Extend existing functions with additional properties
