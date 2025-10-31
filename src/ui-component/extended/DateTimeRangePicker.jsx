import { useState, useRef, useEffect } from 'react';
import {
  TextField,
  Popover,
  Box,
  Button,
  Paper,
  Grid,
  Typography
} from '@mui/material';
import { DateRange } from 'react-date-range';
import { format } from 'date-fns';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';

const DateTimeRangePicker = ({
  value,
  onChange,
  label = 'Date & Time Range',
  size = 'small',
  fullWidth = true,
  ...props
}) => {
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

  useEffect(() => {
    if (value) {
      setSelection({
        startDate: new Date(value.startDate),
        endDate: new Date(value.endDate),
        key: 'selection'
      });
      setStartTime({
        hours: value.startDate.getHours(),
        minutes: value.startDate.getMinutes()
      });
      setEndTime({
        hours: value.endDate.getHours(),
        minutes: value.endDate.getMinutes()
      });
    }
  }, [value]);

  const handleClick = (event) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);
  const handleRangeSelect = (ranges) => setSelection(ranges.selection);

  const handleApply = () => {
    const startDate = new Date(selection.startDate);
    startDate.setHours(startTime.hours, startTime.minutes, 0, 0);

    const endDate = new Date(selection.endDate);
    endDate.setHours(endTime.hours, endTime.minutes, 0, 0);

    onChange?.({ startDate, endDate });
    handleClose();
  };

  const formatDisplayValue = () => {
    const startStr = `${format(selection.startDate, 'dd-MM-yyyy')} ${String(startTime.hours).padStart(2, '0')}:${String(startTime.minutes).padStart(2, '0')}`;
    const endStr = `${format(selection.endDate, 'dd-MM-yyyy')} ${String(endTime.hours).padStart(2, '0')}:${String(endTime.minutes).padStart(2, '0')}`;
    return `${startStr} - ${endStr}`;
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
      >
        <Paper sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {/* Calendar */}
            <Box>
              <DateRange
                ranges={[selection]}
                onChange={handleRangeSelect}
                months={1}
                direction="horizontal"
                showDateDisplay={false}
              />
            </Box>

            {/* Time Selection */}
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'space-between', px: 2 }}>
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

            {/* Action Buttons */}
            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', pt: 1 }}>
              <Button variant="outlined" size="small" onClick={handleClose}>
                Cancel
              </Button>
              <Button variant="contained" size="small" onClick={handleApply}>
                Apply
              </Button>
            </Box>
          </Box>
        </Paper>
      </Popover>
    </>
  );
};

export default DateTimeRangePicker;

