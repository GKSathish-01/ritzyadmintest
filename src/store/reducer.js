// third party
import { combineReducers } from 'redux';

// project imports
import snackbarReducer from './slices/snackbar';
// import betListReducer from './slices/betList';

// ==============================|| COMBINE REDUCER ||============================== //

const reducer = combineReducers({
  snackbar: snackbarReducer,
  // betList: betListReducer
});

export default reducer;
