import { createBrowserRouter } from "react-router-dom";
import MainLayouts from "../layouts/MainLayouts.jsx";
import AuthLayouts from "../layouts/AuthLayouts.jsx";
import DashboardLayout from "../layouts/DashboardLayout.jsx";
import { ProtectedRoute, GuestRoute } from "./ProtectedRoute.jsx";
import RouteError from "../components/common/RouteError.jsx";
import Home from "../pages/Home.jsx";
import Listing from "../pages/Listing.jsx";
import ListingDetails from "../pages/ListingDetails.jsx";
import Login from "../pages/Login.jsx";
import Register from "../pages/Register.jsx";
import Dashboard from "../pages/Dashboard.jsx";
import MyListings from "../pages/MyListings.jsx";
import CreateListing from "../pages/CreateListing.jsx";
import EditListing from "../pages/EditListing.jsx";
import Profile from "../pages/Profile.jsx";
import NotFound from "../pages/NotFound.jsx";

const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayouts />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <Home /> },
      { path: "listing", element: <Listing /> },
      { path: "listing/:id", element: <ListingDetails /> },
      {
        element: <GuestRoute />,
        children: [
          {
            element: <AuthLayouts />,
            children: [
              { path: "login", element: <Login /> },
              { path: "register", element: <Register /> },
            ],
          },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: "dashboard",
            element: <DashboardLayout />,
            children: [
              { index: true, element: <Dashboard /> },
              { path: "my-listings", element: <MyListings /> },
              { path: "add-listing", element: <CreateListing /> },
              { path: "edit/:id", element: <EditListing /> },
              { path: "profile", element: <Profile /> },
            ],
          },
        ],
      },
      { path: "*", element: <NotFound /> },
    ],
  },
]);

export default router;
