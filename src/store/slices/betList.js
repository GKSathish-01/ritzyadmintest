// import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
// import betService from '../../services/betService';

// // Initial state
// const initialState = {
//   bets: [],
//   loading: false,
//   error: null,
//   totalRecords: 0,
//   pagination: {
//     page: 0,
//     pageSize: 10
//   },
//   filters: {
//     dateRange: {
//       startDate: new Date(new Date().setDate(new Date().getDate() - 7)).toISOString().split('T')[0],
//       endDate: new Date().toISOString().split('T')[0]
//     },
//     selectedGame: 'all',
//     selectedTable: 'all',
//     selectedStatus: 'all',
//     searchOperatorId: '',
//     searchUserId: '',
//     searchRoundId: '',
//     searchBetId: ''
//   },
//   games: [],
//   tables: [],
//   operators: []
// };

// // Async thunks for API calls
// export const fetchBetList = createAsyncThunk(
//   'betList/fetchBetList',
//   async (filters, { rejectWithValue }) => {
//     try {
//       const response = await betService.fetchBetListPost(filters);
//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }
//       const data = await response.json();
//       return data;
//     } catch (error) {
//       return rejectWithValue(error.message || 'Failed to fetch bet list');
//     }
//   }
// );

// export const fetchGames = createAsyncThunk(
//   'betList/fetchGames',
//   async (providerId, { rejectWithValue }) => {
//     try {
//       const response = await betService.fetchGames(providerId);
//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }
//       const data = await response.json();
//       return data;
//     } catch (error) {
//       return rejectWithValue(error.message || 'Failed to fetch games');
//     }
//   }
// );

// export const fetchTables = createAsyncThunk(
//   'betList/fetchTables',
//   async ({ providerId, gameId }, { rejectWithValue }) => {
//     try {
//       const response = await betService.fetchTables(providerId, gameId);
//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }
//       const data = await response.json();
//       return data;
//     } catch (error) {
//       return rejectWithValue(error.message || 'Failed to fetch tables');
//     }
//   }
// );

// export const fetchOperators = createAsyncThunk(
//   'betList/fetchOperators',
//   async (_, { rejectWithValue }) => {
//     try {
//       const response = await betService.fetchOperators();
//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }
//       const data = await response.json();
//       return data;
//     } catch (error) {
//       return rejectWithValue(error.message || 'Failed to fetch operators');
//     }
//   }
// );

// export const fetchBetDetails = createAsyncThunk(
//   'betList/fetchBetDetails',
//   async (betId, { rejectWithValue }) => {
//     try {
//       const response = await betService.fetchBetDetails(betId);
//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }
//       const data = await response.json();
//       return data;
//     } catch (error) {
//       return rejectWithValue(error.message || 'Failed to fetch bet details');
//     }
//   }
// );

// // Bet list slice
// const betListSlice = createSlice({
//   name: 'betList',
//   initialState,
//   reducers: {
//     setFilters: (state, action) => {
//       state.filters = { ...state.filters, ...action.payload };
//     },
//     setPagination: (state, action) => {
//       state.pagination = { ...state.pagination, ...action.payload };
//     },
//     clearFilters: (state) => {
//       state.filters = initialState.filters;
//     },
//     clearError: (state) => {
//       state.error = null;
//     },
//     resetBetList: (state) => {
//       return initialState;
//     }
//   },
//   extraReducers: (builder) => {
//     builder
//       // Fetch bet list
//       .addCase(fetchBetList.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(fetchBetList.fulfilled, (state, action) => {
//         state.loading = false;
//         state.bets = action.payload.bets || [];
//         state.totalRecords = action.payload.totalRecords || 0;
//       })
//       .addCase(fetchBetList.rejected, (state, action) => {
//         state.loading = false;
//         state.error = action.payload;
//         state.bets = [];
//         state.totalRecords = 0;
//       })
//       // Fetch games
//       .addCase(fetchGames.pending, (state) => {
//         state.error = null;
//       })
//       .addCase(fetchGames.fulfilled, (state, action) => {
//         state.games = action.payload.games || [];
//       })
//       .addCase(fetchGames.rejected, (state, action) => {
//         state.error = action.payload;
//         state.games = [];
//       })
//       // Fetch tables
//       .addCase(fetchTables.pending, (state) => {
//         state.error = null;
//       })
//       .addCase(fetchTables.fulfilled, (state, action) => {
//         state.tables = action.payload.tables || [];
//       })
//       .addCase(fetchTables.rejected, (state, action) => {
//         state.error = action.payload;
//         state.tables = [];
//       })
//       // Fetch operators
//       .addCase(fetchOperators.pending, (state) => {
//         state.error = null;
//       })
//       .addCase(fetchOperators.fulfilled, (state, action) => {
//         state.operators = action.payload.operators || [];
//       })
//       .addCase(fetchOperators.rejected, (state, action) => {
//         state.error = action.payload;
//         state.operators = [];
//       });
//   }
// });

// // Export actions
// export const { setFilters, setPagination, clearFilters, clearError, resetBetList } = betListSlice.actions;

// // Selectors
// export const selectBetList = (state) => state.betList.bets;
// export const selectBetListLoading = (state) => state.betList.loading;
// export const selectBetListError = (state) => state.betList.error;
// export const selectBetListTotalRecords = (state) => state.betList.totalRecords;
// export const selectBetListPagination = (state) => state.betList.pagination;
// export const selectBetListFilters = (state) => state.betList.filters;
// export const selectGames = (state) => state.betList.games;
// export const selectTables = (state) => state.betList.tables;
// export const selectOperators = (state) => state.betList.operators;

// // Export reducer
// export default betListSlice.reducer;
