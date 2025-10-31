// This is example of menu item without group for horizontal layout. There will be no children.

// assets
// import { IconUser  } from '@tabler/icons-react';
import { IconTrophy,IconStar,IconGift,IconCode,IconVersions,IconChartBar,IconReceipt } from '@tabler/icons-react';

const icons = {
  IconTrophy ,
  IconStar,
  IconGift ,
  IconCode,
  IconVersions,
  IconChartBar,
  IconReceipt
};

// ==============================|| MENU ITEMS - SAMPLE PAGE ||============================== //

const samplePage = [
  {
  id: 'login-page',
  title: 'Daily Login Rewards',
  icon: icons.IconTrophy ,
  type: 'item',
  url: '/daily-login-config',
  allowedRoles: ['SAD','AD','AG','SA']
},
  {
  id: 'spin-page',
  title: 'Daily Spin Rewards',
  icon: icons.IconGift  ,
  type: 'item',
  url: '/daily-spin-config',
  allowedRoles: ['SAD','AD','AG','SA']
}
,
  {
  id: 'campaign-page',
  title: 'Campaign',
  icon: icons.IconChartBar  ,
  type: 'item',
  url: '/campaign',
  allowedRoles: ['SAD','AD','AG','SA']
}
,
  {
  id: 'tickets-page',
  title: 'Tickets',
  icon: icons.IconReceipt,
  type: 'item',
  url: '/ticket',
  allowedRoles: ['SAD','AD','AG','SA']
}
// ,
//   {
//   id: 'version-page',
//   title: 'V1.0',
//   icon: icons.IconVersions,
//   type: 'item',
//   url: '',
//   allowedRoles: ['SAD','AD','AG','SA']
// }
// ,{
//   id: 'users-page',
//   title: 'users',
//   icon: icons.IconUser ,
//   type: 'item',
//   url: '/users',
//   allowedRoles: ['SAD','AD','AG','SA']
// },{
//   id: 'admins-page',
//   title: 'admins',
//   icon: icons.IconUser ,
//   type: 'item',
//   url: '/admins',
//   allowedRoles: ['SAD']
// },{
//   id: 'agents-page',
//   title: 'agents',
//   icon: icons.IconUser ,
//   type: 'item',
//   url: '/agents',
//   allowedRoles: ['SAD','AD']
// },{
//   id: 'subAgents-page',
//   title: 'subAgents',
//   icon: icons.IconUser ,
//   type: 'item',
//   url: '/subAgents',
//   allowedRoles: ['SAD','AD','AG']
// }
];

export default samplePage;
