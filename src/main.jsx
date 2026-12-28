import { createRoot } from 'react-dom/client';
import './index.css';
import { Provider } from 'react-redux';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import App from './App.jsx';
import store from './store/store.js';
import Home from '../pages/Home.jsx';
import Sign from '../pages/Sign.jsx';
import Login from '../pages/Login.jsx';
import Editposts from '../pages/Editposts.jsx';
import Allposts from '../pages/Allposts.jsx';
import Addposts from '../pages/Addposts.jsx';
import Posts from '../pages/Posts.jsx';
import Trendingposts from '../pages/Trendingposts.jsx';
import Dashboard from '../pages/Dashboard.jsx';
import About from '../pages/About.jsx';
import NotFound from '../pages/NotFound.jsx';
import AuthLayout from './components/AuthLayout.jsx';
import GoogleLogin from './components/Google.jsx';
import VerifyOtp from './components/VerifyOtp.jsx';

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/about', element: <About /> },
      {
        path: '/login',
        element: (
          <AuthLayout authentication={false}>
            <Login />
          </AuthLayout>
        ),
      },
      {
        path: '/signup',
        element: (
          <AuthLayout authentication={false}>
            <Sign />
          </AuthLayout>
        ),
      },
      {
        path: '/all-posts',
        element: (
          <AuthLayout authentication>
            <Allposts />
          </AuthLayout>
        ),
      },
      {
        path: '/explore',
        element: (
          <AuthLayout authentication>
            <Allposts />
          </AuthLayout>
        ),
      },
      {
        path: '/trendingposts',
        element: (
          <AuthLayout authentication>
            <Trendingposts />
          </AuthLayout>
        ),
      },
      {
        path: '/add-post',
        element: (
          <AuthLayout authentication>
            <Addposts />
          </AuthLayout>
        ),
      },
      {
        path: '/edit-post/:slug',
        element: (
          <AuthLayout authentication>
            <Editposts />
          </AuthLayout>
        ),
      },
      { path: '/post/:_id', element: <Posts /> },
      {
        path: '/googlelogin',
        element: (
          <GoogleOAuthProvider clientId="398861674382-2lpmnpq7keapc96ud4qcnjrt9rls1taa.apps.googleusercontent.com">
            <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-[#0A0A0C] px-4">
              <div className="w-full max-w-[380px] p-6 rounded-2xl bg-[#121216] border border-[#222228]">
                <GoogleLogin />
              </div>
            </div>
          </GoogleOAuthProvider>
        ),
      },
      {
        path: '/dashboard',
        element: (
          <AuthLayout authentication>
            <Dashboard />
          </AuthLayout>
        ),
      },
      {
        path: '/verify-otp',
        element: (
          <AuthLayout authentication={false}>
            <VerifyOtp />
          </AuthLayout>
        ),
      },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <RouterProvider router={router} />
  </Provider>
);
