// project import
// import samplePage from './sample-page';
// import { getAllowedDashboardMenu } from './dashboard-menu'; // Import the function

// // ==============================|| MENU ITEMS ||============================== //

// const menuItems = {
//   items: [...getAllowedDashboardMenu(), ...samplePage] // Call the function
// };

// export default menuItems;


import samplePage from './sample-page';
import { getAllowedDashboardMenu as getDashboardMenu } from './dashboard-menu'; 

// ==============================|| MENU ITEMS ||============================== //

const menuItems = {
  // Wrap it in a getter so it's evaluated at runtime, like samplePage
  get items() {
    return [...getDashboardMenu()];
  }
};

export default menuItems;
