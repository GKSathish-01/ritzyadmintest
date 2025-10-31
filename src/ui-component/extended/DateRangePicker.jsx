import { useState, useRef, useEffect } from 'react';
import {
  TextField,
  Popover,
  Box,
  Button,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  useTheme,
  Paper,
  useMediaQuery,
  Grid,
  Typography
} from '@mui/material';
import { DateRange } from 'react-date-range';
import { format, subDays, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';

const DateRangePicker = ({
  value,
  onChange,
  label = 'Date Range',
  size = 'small',
  fullWidth = true,
  showTime = false,
  ...props
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [anchorEl, setAnchorEl] = useState(null);
  const [selection, setSelection] = useState({
    startDate: value?.startDate || new Date(),
    endDate: value?.endDate || new Date(),
    key: 'selection'
  });

  const [startTime, setStartTime] = useState({
    hours: value?.startDate?.getHours() || 0,
    minutes: value?.startDate?.getMinutes() || 0
  });

  const [endTime, setEndTime] = useState({
    hours: value?.endDate?.getHours() || 0,
    minutes: value?.endDate?.getMinutes() || 0
  });

  const textFieldRef = useRef(null);

  const predefinedRanges = [
    { label: 'Today', range: () => ({ startDate: new Date(), endDate: new Date() }) },
    { label: 'Yesterday', range: () => ({ startDate: subDays(new Date(), 1), endDate: subDays(new Date(), 1) }) },
    { label: 'Last 7 Days', range: () => ({ startDate: subDays(new Date(), 6), endDate: new Date() }) },
    { label: 'Last 30 Days', range: () => ({ startDate: subDays(new Date(), 29), endDate: new Date() }) },
    { label: 'This Month', range: () => ({ startDate: startOfMonth(new Date()), endDate: endOfMonth(new Date()) }) },
    { label: 'Last Month', range: () => ({ startDate: startOfMonth(subMonths(new Date(), 1)), endDate: endOfMonth(subMonths(new Date(), 1)) }) }
  ];

  const [selectedRange, setSelectedRange] = useState('Custom range');

  useEffect(() => {
    if (value && value.startDate && value.endDate) {
      setSelection({
        startDate: new Date(value.startDate),
        endDate: new Date(value.endDate),
        key: 'selection'
      });
      if (showTime) {
        setStartTime({
          hours: value.startDate.getHours(),
          minutes: value.startDate.getMinutes()
        });
        setEndTime({
          hours: value.endDate.getHours(),
          minutes: value.endDate.getMinutes()
        });
      }
    }
  }, [value, showTime]);

  const handleClick = (event) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);
  const handleRangeSelect = (ranges) => setSelection(ranges.selection);

  const handlePredefinedRangeClick = (rangeItem) => {
    const range = rangeItem.range();
    setSelection({ startDate: range.startDate, endDate: range.endDate, key: 'selection' });
    setSelectedRange(rangeItem.label);
  };

  const handleApply = () => {
    let startDate = new Date(selection.startDate);
    let endDate = new Date(selection.endDate);

    // Always set start time to 12:00:00 AM (00:00:00)
    startDate.setHours(0, 0, 0, 0);

    // Always set end time to 11:59:59 PM (23:59:59)
    endDate.setHours(23, 59, 59, 0);

    onChange?.({ startDate, endDate });
    handleClose();
  };

  const formatDisplayValue = () => {
    if (!selection.startDate || !selection.endDate) return '';

    if (showTime) {
      const startStr = `${format(selection.startDate, 'dd-MM-yyyy')} ${String(startTime.hours).padStart(2, '0')}:${String(startTime.minutes).padStart(2, '0')}`;
      const endStr = `${format(selection.endDate, 'dd-MM-yyyy')} ${String(endTime.hours).padStart(2, '0')}:${String(endTime.minutes).padStart(2, '0')}`;
      return `${startStr} - ${endStr}`;
    }

    return `${format(selection.startDate, 'dd-MM-yyyy')} - ${format(selection.endDate, 'dd-MM-yyyy')}`;
  };

  const open = Boolean(anchorEl);

  return (
    <>
      <TextField
        ref={textFieldRef}
        fullWidth={fullWidth}
        size={size}
        label={label}
        value={formatDisplayValue()}
        onClick={handleClick}
        readOnly
        sx={{ cursor: 'pointer', '& .MuiInputBase-input': { cursor: 'pointer' } }}
        {...props}
      />

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        PaperProps={{
          sx: {
            mt: 1,
            boxShadow: 8,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 2,
            overflow: 'hidden',
            width: isMobile ? '100vw' : 'auto',
            height: isMobile ? '100vh' : 'auto',
            maxWidth: '100vw',
            maxHeight: '100vh',
            display: 'flex',
            flexDirection: 'column'
          }
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            flex: 1,
            minHeight: 0
          }}
        >
          {/* Sidebar */}
          <Paper
            sx={{
              width: { xs: '100%', sm: 180 },
              borderRight: { sm: '1px solid', xs: 'none' },
              borderBottom: { xs: '1px solid', sm: 'none' },
              borderColor: 'divider',
              borderRadius: 0,
              boxShadow: 'none',
              flexShrink: 0,
              overflowY: 'auto',
              maxHeight: isMobile ? '40vh' : 'auto'
            }}
          >
            <List dense sx={{ py: 1 }}>
              {predefinedRanges.map((item) => (
                <ListItem key={item.label} disablePadding>
                  <ListItemButton
                    onClick={() => handlePredefinedRangeClick(item)}
                    selected={selectedRange === item.label}
                    sx={{
                      py: 1,
                      px: 2,
                      '&.Mui-selected': {
                        bgcolor: 'primary.main',
                        color: 'primary.contrastText',
                        '&:hover': { bgcolor: 'primary.dark' }
                      }
                    }}
                  >
                    <ListItemText
                      primary={item.label}
                      primaryTypographyProps={{
                        fontSize: '0.875rem',
                        fontWeight: selectedRange === item.label ? 600 : 400
                      }}
                    />
                  </ListItemButton>
                </ListItem>
              ))}
              <ListItem disablePadding>
                <ListItemButton
                  onClick={() => setSelectedRange('Custom range')}
                  selected={selectedRange === 'Custom range'}
                  sx={{
                    py: 1,
                    px: 2,
                    '&.Mui-selected': {
                      bgcolor: 'primary.main',
                      color: 'primary.contrastText',
                      '&:hover': { bgcolor: 'primary.dark' }
                    }
                  }}
                >
                  <ListItemText
                    primary="Custom range"
                    primaryTypographyProps={{
                      fontSize: '0.875rem',
                      fontWeight: selectedRange === 'Custom range' ? 600 : 400
                    }}
                  />
                </ListItemButton>
              </ListItem>
            </List>
          </Paper>

          {/* Calendar */}
          <Box
            sx={{
              flex: 1,
              overflowY: 'auto',
              maxHeight: isMobile ? 'calc(100vh - 150px)' : 'auto'
            }}
          >
            <DateRange
              ranges={[selection]}
              onChange={handleRangeSelect}
              months={1}
              direction="horizontal"
              showDateDisplay={false}
              maxDate={new Date()}
            />
          </Box>
        </Box>

        {/* Time Selection (if showTime is true) */}
        {showTime && (
          <Box
            sx={{
              p: 2,
              borderTop: '1px solid',
              borderColor: 'divider',
              display: 'flex',
              gap: 3,
              justifyContent: 'space-around',
              bgcolor: 'background.paper'
            }}
          >
            {/* Start Time */}
            <Box>
              <Typography variant="caption" sx={{ fontWeight: 'bold', display: 'block', mb: 1 }}>
                Start Time
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                <TextField
                  type="number"
                  label="Hours"
                  size="small"
                  inputProps={{ min: 0, max: 23 }}
                  value={startTime.hours}
                  onChange={(e) => setStartTime({ ...startTime, hours: Math.min(23, Math.max(0, parseInt(e.target.value) || 0)) })}
                  sx={{ width: 70 }}
                />
                <Typography>:</Typography>
                <TextField
                  type="number"
                  label="Minutes"
                  size="small"
                  inputProps={{ min: 0, max: 59 }}
                  value={startTime.minutes}
                  onChange={(e) => setStartTime({ ...startTime, minutes: Math.min(59, Math.max(0, parseInt(e.target.value) || 0)) })}
                  sx={{ width: 70 }}
                />
              </Box>
            </Box>

            {/* End Time */}
            <Box>
              <Typography variant="caption" sx={{ fontWeight: 'bold', display: 'block', mb: 1 }}>
                End Time
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                <TextField
                  type="number"
                  label="Hours"
                  size="small"
                  inputProps={{ min: 0, max: 23 }}
                  value={endTime.hours}
                  onChange={(e) => setEndTime({ ...endTime, hours: Math.min(23, Math.max(0, parseInt(e.target.value) || 0)) })}
                  sx={{ width: 70 }}
                />
                <Typography>:</Typography>
                <TextField
                  type="number"
                  label="Minutes"
                  size="small"
                  inputProps={{ min: 0, max: 59 }}
                  value={endTime.minutes}
                  onChange={(e) => setEndTime({ ...endTime, minutes: Math.min(59, Math.max(0, parseInt(e.target.value) || 0)) })}
                  sx={{ width: 70 }}
                />
              </Box>
            </Box>
          </Box>
        )}

        {/* OK Button */}
        <Box
          sx={{
            p: 2,
            borderTop: '1px solid',
            borderColor: 'divider',
            display: 'flex',
            justifyContent: 'flex-end',
            bgcolor: 'background.paper',
            position: isMobile ? 'sticky' : 'static',
            bottom: 0
          }}
        >
          <Button
            variant="contained"
            onClick={handleApply}
            sx={{ bgcolor: 'secondary.main', minWidth: 80, fontWeight: 600 }}
          >
            OK
          </Button>
        </Box>
      </Popover>
    </>
  );
};

export default DateRangePicker;


// import { useState, useRef, useEffect } from 'react';
// import {
//   TextField,
//   Popover,
//   Box,
//   Button,
//   List,
//   ListItem,
//   ListItemButton,
//   ListItemText,
//   useTheme,
//   Paper
// } from '@mui/material';
// import { DateRange } from 'react-date-range';
// import { format, subDays, startOfMonth, endOfMonth, subMonths } from 'date-fns';
// import 'react-date-range/dist/styles.css'; // main css file
// import 'react-date-range/dist/theme/default.css'; // theme css file

// const DateRangePicker = ({ 
//   value, 
//   onChange, 
//   label = "Date Range",
//   size = "small",
//   fullWidth = true,
//   ...props 
// }) => {
//   const theme = useTheme();
//   const [anchorEl, setAnchorEl] = useState(null);
//   const [selection, setSelection] = useState({
//     startDate: value?.startDate || new Date(),
//     endDate: value?.endDate || new Date(),
//     key: 'selection'
//   });

//   const textFieldRef = useRef(null);

//   // Predefined ranges
//   const predefinedRanges = [
//     {
//       label: 'Today',
//       range: () => ({
//         startDate: new Date(),
//         endDate: new Date()
//       })
//     },
//     {
//       label: 'Yesterday',
//       range: () => ({
//         startDate: subDays(new Date(), 1),
//         endDate: subDays(new Date(), 1)
//       })
//     },
//     {
//       label: 'Last 7 Days',
//       range: () => ({
//         startDate: subDays(new Date(), 6),
//         endDate: new Date()
//       })
//     },
//     {
//       label: 'Last 30 Days',
//       range: () => ({
//         startDate: subDays(new Date(), 29),
//         endDate: new Date()
//       })
//     },
//     {
//       label: 'This Month',
//       range: () => ({
//         startDate: startOfMonth(new Date()),
//         endDate: endOfMonth(new Date())
//       })
//     },
//     {
//       label: 'Last Month',
//       range: () => ({
//         startDate: startOfMonth(subMonths(new Date(), 1)),
//         endDate: endOfMonth(subMonths(new Date(), 1))
//       })
//     }
//   ];

//   const [selectedRange, setSelectedRange] = useState('Custom range');

//   useEffect(() => {
//     if (value) {
//       setSelection({
//         startDate: new Date(value.startDate),
//         endDate: new Date(value.endDate),
//         key: 'selection'
//       });
//     }
//   }, [value]);

//   const handleClick = (event) => {
//     setAnchorEl(event.currentTarget);
//   };

//   const handleClose = () => {
//     setAnchorEl(null);
//   };

//   const handleRangeSelect = (ranges) => {
//     setSelection(ranges.selection);
//   };

//   const handlePredefinedRangeClick = (rangeItem) => {
//     const range = rangeItem.range();
//     setSelection({
//       startDate: range.startDate,
//       endDate: range.endDate,
//       key: 'selection'
//     });
//     setSelectedRange(rangeItem.label);
//   };

//   const handleApply = () => {
//     if (onChange) {
//       onChange({
//         startDate: selection.startDate,
//         endDate: selection.endDate
//       });
//     }
//     handleClose();
//   };

//   const formatDisplayValue = () => {
//     if (selection.startDate && selection.endDate) {
//       const start = format(selection.startDate, 'dd-MM-yyyy');
//       const end = format(selection.endDate, 'dd-MM-yyyy');
//       return `${start} - ${end}`;
//     }
//     return '';
//   };

//   const open = Boolean(anchorEl);

//   return (
//     <>
//       <TextField
//         ref={textFieldRef}
//         fullWidth={fullWidth}
//         size={size}
//         label={label}
//         value={formatDisplayValue()}
//         onClick={handleClick}
//         readOnly
//         sx={{
//           cursor: 'pointer',
//           '& .MuiInputBase-input': {
//             cursor: 'pointer'
//           }
//         }}
//         {...props}
//       />
      
//       <Popover
//         open={open}
//         anchorEl={anchorEl}
//         onClose={handleClose}
//         anchorOrigin={{
//           vertical: 'bottom',
//           horizontal: 'left',
//         }}
//         transformOrigin={{
//           vertical: 'top',
//           horizontal: 'left',
//         }}
//         PaperProps={{
//           sx: {
//             mt: 1,
//             boxShadow: 8,
//             border: '1px solid',
//             borderColor: 'divider',
//             borderRadius: 2,
//             overflow: 'hidden'
//           }
//         }}
//       >
//         <Box sx={{ display: 'flex', minWidth: 450, maxWidth: 800 }}>
//           {/* Predefined Ranges Sidebar */}
//           <Paper
//             sx={{
//               width: 180,
//               borderRight: '1px solid',
//               borderColor: 'divider',
//               borderRadius: 0,
//               boxShadow: 'none'
//             }}
//           >
//             <List dense sx={{ py: 1 }}>
//               {predefinedRanges.map((item) => (
//                 <ListItem key={item.label} disablePadding>
//                   <ListItemButton
//                     onClick={() => handlePredefinedRangeClick(item)}
//                     selected={selectedRange === item.label}
//                     sx={{
//                       py: 1,
//                       px: 2,
//                       '&.Mui-selected': {
//                         bgcolor: 'primary.main',
//                         color: 'text.contrastText',
//                         '&:hover': {
//                           bgcolor: 'primary.dark',
//                         }
//                       }
//                     }}
//                   >
//                     <ListItemText 
//                       primary={item.label}
//                       primaryTypographyProps={{
//                         fontSize: '0.875rem',
//                         fontWeight: selectedRange === item.label ? 600 : 400
//                       }}
//                     />
//                   </ListItemButton>
//                 </ListItem>
//               ))}
//               <ListItem disablePadding>
//                 <ListItemButton
//                   onClick={() => setSelectedRange('Custom range')}
//                   selected={selectedRange === 'Custom range'}
//                   sx={{
//                     py: 1,
//                     px: 2,
//                     '&.Mui-selected': {
//                       bgcolor: 'primary.main',
//                       color: 'warning.contrastText',
//                       '&:hover': {
//                         bgcolor: 'primary.dark',
//                       }
//                     }
//                   }}
//                 >
//                   <ListItemText 
//                     primary="Custom range"
//                     primaryTypographyProps={{
//                       fontSize: '0.875rem',
//                       fontWeight: selectedRange === 'Custom range' ? 600 : 400
//                     }}
//                   />
//                 </ListItemButton>
//               </ListItem>
//             </List>
//           </Paper>

//           {/* Date Range Calendar */}
//           <Box sx={{ flex: 1 }}>
//             <style>
//               {`
//                 .rdrCalendarWrapper {
//                   background: ${theme.palette.background.paper} !important;
//                   border: none !important;
//                   box-shadow: none !important;
//                 }

//                 .rdrMonthAndYearWrapper {
//                   background: ${theme.palette.background.default} !important;
//                   border-bottom: 1px solid ${theme.palette.divider} !important;
//                 }

//                 .rdrMonthAndYearPickers {
//                   color: ${theme.palette.text.primary} !important;
//                 }

//                 .rdrNextPrevButton {
//                   color: ${theme.palette.text.secondary} !important;
//                 }

//                 .rdrNextPrevButton:hover {
//                   background: ${theme.palette.action.hover} !important;
//                   color: ${theme.palette.text.primary} !important;
//                 }

//                 .rdrWeekDays {
//                   background: ${theme.palette.background.default} !important;
//                   border-bottom: 1px solid ${theme.palette.divider} !important;
//                 }

//                 .rdrWeekDay {
//                   color: ${theme.palette.text.secondary} !important;
//                 }

//                 .rdrDays {
//                   background: ${theme.palette.background.paper} !important;
//                 }

//                 .rdrDayNumber {
//                   color: ${theme.palette.text.primary} !important;
//                 }

//                 .rdrDayNumber:hover {
//                   background: ${theme.palette.action.hover} !important;
//                 }

//                 .rdrDayToday .rdrDayNumber:after {
//                   background: ${theme.palette.warning.main} !important;
//                 }

//                 .rdrDayStartOfRange .rdrDayNumber,
//                 .rdrDayEndOfRange .rdrDayNumber {
//                   background: ${theme.palette.warning.main} !important;
//                   color: ${theme.palette.warning.contrastText} !important;
//                 }

//                 .rdrDayInRange .rdrDayNumber {
//                   background: ${theme.palette.warning.light} !important;
//                   color: ${theme.palette.warning.dark} !important;
//                 }

//                 .rdrSelected,
//                 .rdrInRange,
//                 .rdrStartEdge,
//                 .rdrEndEdge {
//                   background: ${theme.palette.primary.main} !important;
//                 }

//                 .rdrDayStartEdge,
//                 .rdrDayEndEdge {
//                   background: ${theme.palette.warning.main} !important;
//                   color: ${theme.palette.warning.contrastText} !important;
//                 }

//                 .rdrMonthName {
//                   color: ${theme.palette.text.primary} !important;
//                 }
//               `}
//             </style>
//             <DateRange
//               ranges={[selection]}
//               onChange={handleRangeSelect}
//               months={1}
//               direction="horizontal"
//               showDateDisplay={false}
//               rangeColors="primary.main"
//               color="primary.main"
//               maxDate={new Date()}
//             />
            
//             {/* Apply Button */}
//             <Box sx={{
//               p: 2,
//               borderTop: '1px solid',
//               borderColor: 'divider',
//               display: 'flex',
//               justifyContent: 'flex-end'
//             }}>
//               <Button
//                 variant="contained"
//                 onClick={handleApply}
//                 sx={{
//                    bgcolor: 'secondary.main',
//               nWidth: 80,
//                   fontWeight: 600
//                 }}
//               >
//                 OK
//               </Button>
//             </Box>
//           </Box>
//         </Box>
//       </Popover>
//     </>
//   );
// };

// export default DateRangePicker;
