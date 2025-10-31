import { RouterProvider } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
// routing
import router from 'routes';

// project imports
import NavigationScroll from 'layout/NavigationScroll';
// import RTLLayout from 'ui-component/RTLLayout';
import Snackbar from 'ui-component/extended/Snackbar';
import Notistack from 'ui-component/third-party/Notistack';

import ThemeCustomization from 'themes';

// auth provider
import { JWTProvider as AuthProvider } from 'contexts/JWTContext';

// ==============================|| APP ||============================== //

export default function App() {
  return (
    <ThemeCustomization>
      {/* <RTLLayout> */}
      <NavigationScroll>
        <AuthProvider>
          <>
            <Notistack>
            <ToastContainer position="top-right" autoClose={3000}/>
              <RouterProvider router={router} />
              <Snackbar />
            </Notistack>
          </>
        </AuthProvider>
      </NavigationScroll>
      {/* </RTLLayout> */}
    </ThemeCustomization>
  );
}
