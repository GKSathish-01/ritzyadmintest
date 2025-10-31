import { lazy } from 'react';

// project imports
import MainLayout from 'layout/MainLayout';
import Loadable from 'ui-component/Loadable';
import AuthGuard from 'utils/route-guard/AuthGuard';
import AuthResetPassword from '../views/pages/authentication/jwt/AuthResetPassword';
import ResetPassword from '../views/pages/authentication/ResetPassword';
import Daillylogin from '../views/dailyloginconfig/Dailylogin';

// sample page routing
const Users = Loadable(lazy(() => import('views/users/users.jsx')));
const Dailylogin = Loadable(lazy(() => import('views/dailyloginconfig/Dailylogin.jsx')));
const DailySpin = Loadable(lazy(() => import('views/dailyloginconfig/DailySpin.jsx')));
const Campaign = Loadable(lazy(() => import('views/dailyloginconfig/Campaign.jsx')));
const Ticket = Loadable(lazy(() => import('views/dailyloginconfig/Tickets.jsx')));
const Missions = Loadable(lazy(() => import('views/missions/Missions.jsx')));

const Admins = Loadable(lazy(() => import('views/admins/admins.jsx')));
const Agents = Loadable(lazy(() => import('views/agents/agents.jsx')));
const SubAgents = Loadable(lazy(() => import('views/subAgents/subAgents.jsx')));

// // dashboard pages
const Dashboard = Loadable(lazy(() => import('views/dashboard/Dashboard')));

// // reports pages
// const BetList = Loadable(lazy(() => import('views/reports/betList/BetList')));
// const GameReports = Loadable(lazy(() => import('views/reports/gameReports/GameReports')));
const UserReports = Loadable(lazy(() => import('views/reports/userReports/UserReports')));
const RoundDetails = Loadable(lazy(() => import('views/reports/roundDetails/RoundDetails')));
const SlotRoundDetails = Loadable(lazy(() => import('views/reports/slotroundDetails/SlotRoundDetails')));

const WalletTransactions = Loadable(lazy(() => import('views/reports/walletTransactions/walletTransactions')));
const BonusTransactions = Loadable(lazy(() => import('views/reports/bonusTransactions/bonusTransactions')));

// // administration pages
const UserManagement = Loadable(lazy(() => import('views/administration/userManagment/UserManagment')));
const OperatorManagment = Loadable(lazy(() => import('views/administration/operatorManagment/OperatorManagment')));
// const PartnerManagement = Loadable(lazy(() => import('views/administration/PartnerManagement')));
const ProviderManagement = Loadable(lazy(() => import('views/administration/providerManagment/ProviderManagment')));
const AddProviderPage = Loadable(lazy(() => import('views/administration/providerManagment/AddProviderPage')));
const GameManagement = Loadable(lazy(() => import('views/administration/gameManagement/GameManagment')));

// ==============================|| MAIN ROUTING ||============================== //

const MainRoutes = {
  path: '/',
  element: (
    <AuthGuard>
      <MainLayout />
    </AuthGuard>
  ),
  children: [
    {
      path: '/dashboard',
      element: <Dashboard />
    },
    // {
    //   path: '/reports/bet-list',
    //   element: <BetList />
    // },
    // {
    //   path: '/reports/game-reports',
    //   element: <GameReports />
    // },
    {
      path: '/reports/user-reports',
      element: <UserReports />
    },
    {
      path: '/reports/slot-round-details',
      element: <SlotRoundDetails />
    },
    {
      path: '/reports/bet-list',
      element: <RoundDetails />
    },
    {
      path: '/reports/wallet-reports',
      element: <WalletTransactions />
    },
    {
      path: '/reports/bonus-reports',
      element: <BonusTransactions />
    },
    {
      path: '/administration/operators',
      element: <OperatorManagment />
    },
    {
      path: '/administration/gamesmanage',
      element: <GameManagement />
    },
    // {
    //   path: '/administration/partners',
    //   element: <PartnerManagement />
    // },
    {
      path: '/administration/providers',
      element: <ProviderManagement />
    },
    { path: '/administration/providers/addprovider', element: <AddProviderPage /> },

    {
      path: '/daily-login-config',
      element: <Dailylogin />
    },
    {
      path: '/daily-spin-config',
      element: <DailySpin />
    },

    {
      path: '/campaign',
      element: <Campaign />
    },
      {
      path: '/ticket',
      element: <Ticket />
    },
      {
      path: '/missions',
      element: <Missions />
    },
    {
      path: '/users',
      element: <Users />
    },

    {
      path: '/change-password',
      element: <ResetPassword />
    },
    {
      path: '/usersmanagement/admin',
      element: <Admins />
    },
    {
      path: '/usersmanagement/agents',
      element: <Agents />
    },
    {
      path: '/usersmanagement/subAgents',
      element: <SubAgents />
    }
  ]
};

export default MainRoutes;
