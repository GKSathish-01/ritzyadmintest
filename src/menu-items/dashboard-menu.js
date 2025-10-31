

import {
  IconDashboard,
  IconReportAnalytics,
  IconUsers,
  IconUserCog,
  IconTrophy,
  IconGift,
  IconChartBar,
  IconReceipt,
  IconTarget,
  IconRocket
} from '@tabler/icons-react';

const icons = {
  IconDashboard,
  IconReportAnalytics,
  IconUsers,
  IconUserCog,
  IconTrophy,
  IconGift,
  IconChartBar,
  IconReceipt,
  IconTarget,
  IconRocket
};

// ==============================|| MENU ITEMS - DASHBOARD ||============================== //

const dashboardMenu = [
  {
    id: 'dashboard',
    title: 'Dashboard',
    icon: icons.IconDashboard,
    type: 'item',
    url: '/dashboard',
    allowedRoles: ['SAD', 'AD', 'AG', 'SAG']
  },
  {
    id: 'reports',
    title: 'Reports',
    icon: icons.IconReportAnalytics,
    type: 'collapse',
    allowedRoles: ['SAD', 'AD', 'AG', 'SAG'],
    children: [
      {
        id: 'user-reports',
        title: 'User Reports',
        type: 'item',
        url: '/reports/user-reports',
        allowedRoles: ['SAD', 'AD', 'AG', 'SAG']
      },
      {
        id: 'slot-round-details',
        title: 'Slot Round Details',
        type: 'item',
        url: '/reports/slot-round-details',
        allowedRoles: ['SAD', 'AD', 'AG', 'SAG']
      },
      {
        id: 'round-details',
        title: 'Bet List',
        type: 'item',
        url: '/reports/bet-list',
        allowedRoles: ['SAD', 'AD', 'AG', 'SAG']
      },
      {
        id: 'wallet-reports',
        title: 'Wallet Transactions',
        type: 'item',
        url: '/reports/wallet-reports',
        allowedRoles: ['SAD', 'AD', 'AG', 'SAG']
      },
      {
        id: 'bonus-reports',
        title: 'Bonus Transactions',
        type: 'item',
        url: '/reports/bonus-reports',
        allowedRoles: ['SAD', 'AD', 'AG', 'SAG']
      }
    ]
  },
  {
    id: 'administration',
    title: 'Administration',
    icon: icons.IconUserCog,
    type: 'collapse',
    allowedRoles: ['SAD', 'AD', 'AG', 'SAG'],
    children: [
      {
        id: 'game-management',
        title: 'Games Management',
        type: 'item',
        url: '/administration/gamesmanage',
        allowedRoles: ['SAD', 'AD', 'AG', 'SAG']
      },
      {
        id: 'operator-management',
        title: 'Operator Management',
        type: 'item',
        url: '/administration/operators',
        allowedRoles: ['SAD']
      },
      {
        id: 'provider-management',
        title: 'Provider Management',
        type: 'item',
        url: '/administration/providers',
        allowedRoles: ['SAD']
      }
    ]
  },
  {
    id: 'usersmanagement',
    title: 'UsersManagement',
    icon: icons.IconUsers,
    type: 'collapse',
    allowedRoles: ['SAD', 'AD', 'AG', 'SAG'],
    children: [
      {
        id: 'users',
        title: 'Users',
        type: 'item',
        url: '/users',
        allowedRoles: ['SAD', 'AD', 'AG', 'SAG']
      },
      {
        id: 'admin',
        title: 'Admin',
        type: 'item',
        url: '/usersmanagement/admin',
        allowedRoles: ['SAD']
      },
      {
        id: 'agents',
        title: 'Agents',
        type: 'item',
        url: '/usersmanagement/agents',
        allowedRoles: ['SAD', 'AD']
      },
      {
        id: 'subagents',
        title: 'Sub Agents',
        type: 'item',
        url: '/usersmanagement/subagents',
        allowedRoles: ['SAD', 'AD', 'AG']
      }
    ]
  },

  // ==============================|| SAMPLE PAGE ITEMS MOVED HERE ||============================== //
  {
    id: 'login-page',
    title: 'Daily Login Rewards',
    icon: icons.IconTrophy,
    type: 'item',
    url: '/daily-login-config',
    allowedRoles: ['SAD', 'AD']
  },
  {
    id: 'spin-page',
    title: 'Daily Spin Rewards',
    icon: icons.IconGift,
    type: 'item',
    url: '/daily-spin-config',
    allowedRoles: ['SAD', 'AD']
  },
  {
    id: 'campaign-page',
    title: 'Campaign',
    icon: icons.IconChartBar,
    type: 'item',
    url: '/campaign',
    allowedRoles: ['SAD', 'AD']
  },
  {
    id: 'tickets-page',
    title: 'Tickets',
    icon: icons.IconReceipt,
    type: 'item',
    url: '/ticket',
    allowedRoles: ['SAD', 'AD', 'AG', 'SAG']
  },
    {
    id: 'missions-page',
    title: 'Quest Management',
    icon: icons.IconRocket,
    type: 'item',
    url: '/missions',
    allowedRoles: ['SAD', 'AD']
  }
];

// ==============================|| FILTER MENUS BASED ON ROLE ||============================== //

const filterMenuByRole = (menus, role) => {
  return menus
    .filter(menu => menu.allowedRoles.includes(role))
    .map(menu => {
      if (menu.children) {
        const filteredChildren = filterMenuByRole(menu.children, role);
        return { ...menu, children: filteredChildren };
      }
      return menu;
    })
    .filter(menu => !(menu.children && menu.children.length === 0));
};

export const getAllowedDashboardMenu = () => {
  const userInfoString = sessionStorage.getItem('userInfo');
  const userInfo = JSON.parse(userInfoString);
  const role = userInfo?.role;
  return filterMenuByRole(dashboardMenu, role);
};

export default dashboardMenu;



// assets
// import { IconDashboard, IconReportAnalytics, IconUsers,IconShieldLock,IconUserCog,IconTrophy,IconStar,IconGift } from '@tabler/icons-react';

//             const userInfo = sessionStorage.getItem('userInfo');

// const icons = {
//   IconDashboard,
//   IconReportAnalytics,
//   IconUsers,IconUserCog
// };

// // ==============================|| MENU ITEMS - DASHBOARD ||============================== //

// const dashboardMenu = [
//   {
//     id: 'dashboard',
//     title: 'Dashboard',
//     icon: icons.IconDashboard,
//     type: 'item',
//     url: '/dashboard',
//     allowedRoles: ['SAD', 'AD', 'AG', 'SA']
//   },
//   {
//     id: 'reports',
//     title: 'Reports',
//     icon: icons.IconReportAnalytics,
//     type: 'collapse',
//     allowedRoles: ['SAD', 'AD', 'AG', 'SA'],
//     children: [
//       // {
//       //   id: 'bet-list',
//       //   title: 'Bet List',
//       //   type: 'item',
//       //   url: '/reports/bet-list',
//       //   allowedRoles: ['SAD', 'AD', 'AG', 'SA']
//       // },
//       // {
//       //   id: 'game-reports',
//       //   title: 'Game Reports',
//       //   type: 'item',
//       //   url: '/reports/game-reports',
//       //   allowedRoles: ['SAD', 'AD', 'AG', 'SA']
//       // },
      
//       {
//         id: 'user-reports',
//         title: 'User Reports',
//         type: 'item',
//         url: '/reports/user-reports',
//         allowedRoles: ['SAD', 'AD', 'AG', 'SA']
//       },
//         {
//         id: 'slot-round-details',
//         title: 'Slot Round Details',
//         type: 'item',
//         url: '/reports/slot-round-details',
//         allowedRoles: ['SAD']
//       },
//       {
//         id: 'round-details',
//         title: 'Bet List',
//         type: 'item',
//         url: '/reports/bet-list',
//         allowedRoles: ['SAD']
//       },
//         {
//         id: 'wallet-reports',
//         title: 'Wallet Transactions',
//         type: 'item',
//         url: '/reports/wallet-reports',
//         allowedRoles: ['SAD']
//       },
//         {
//         id: 'bonus-reports',
//         title: 'Bonus Transactions',
//         type: 'item',
//         url: '/reports/bonus-reports',
//         allowedRoles: ['SAD']
//       }
//     ]
//   },
//   {
//     id: 'administration',
//     title: 'Administration',
//     icon: icons.IconUserCog,
//     type: 'collapse',
//     allowedRoles: ['SAD', 'AD', 'AG', 'SA'],
//     children: [
  
//         {
//         id: 'game-management',
//         title: 'Games Management',
//         type: 'item',
//         url: '/administration/gamesmanage',
//         allowedRoles: ['SAD', 'AD', 'AG', 'SA']
//       },
//       {
//         id: 'operator-management',
//         title: 'Operator Management',
//         type: 'item',
//         url: '/administration/operators',
//         allowedRoles: ['SAD']
//       },
//       // {
//       //   id: 'partner-management',
//       //   title: 'Partner Management',
//       //   type: 'item',
//       //   url: '/administration/partners',
//       //   allowedRoles: ['SAD']
//       // },
//       {
//         id: 'provider-management',
//         title: 'Provider Management',
//         type: 'item',
//         url: '/administration/providers',
//         allowedRoles: ['SAD', 'AD', 'AG', 'SA']
//       }
        
      
//     ]
//   },
//     {
//     id: 'usersmanagement',
//     title: 'UsersManagement',
//     icon: icons.IconUsers,
//     type: 'collapse',
//     allowedRoles: ['SAD', 'AD', 'AG', 'SA'],
//     children: [
  
//         {
//         id: 'users',
//         title: 'Users',
//         type: 'item',
//         url: '/users',
//         allowedRoles: ['SAD', 'AD', 'AG', 'SA']
//       },
//       {
//         id: 'admin',
//         title: 'Admin',
//         type: 'item',
//         url: '/usersmanagement/admin',
//         allowedRoles: ['SAD']
//       },
//       {
//         id: 'agents',
//         title: 'Agents',
//         type: 'item',
//         url: '/usersmanagement/agents',
//         allowedRoles: ['SAD']
//       },
//       {
//         id: 'subagents',
//         title: 'Sub Agents',
//         type: 'item',
//         url: '/usersmanagement/subagents',
//         allowedRoles: ['SAD', 'AD', 'AG', 'SA']
//       }
        
      
//     ]
//   }
// ];

// export default dashboardMenu;