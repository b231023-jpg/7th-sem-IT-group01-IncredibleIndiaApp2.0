import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './context/ThemeContext';
import { AccessibilityProvider } from './context/AccessibilityContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import Spinner from './components/common/Spinner';

import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';
import DashboardLayout from './layouts/DashboardLayout';
import ProviderLayout from './layouts/ProviderLayout';
import AdminLayout from './layouts/AdminLayout';

// Every page is code-split so the first load only downloads the layout shell
// plus whichever single page was requested, instead of the whole site.
const Home = lazy(() => import('./pages/Home'));
const Explore = lazy(() => import('./pages/Explore'));
const DestinationDetails = lazy(() => import('./pages/DestinationDetails'));
const Planner = lazy(() => import('./pages/Planner'));
const Hotels = lazy(() => import('./pages/Hotels'));
const HotelDetails = lazy(() => import('./pages/HotelDetails'));
const Experiences = lazy(() => import('./pages/Experiences'));
const FestivalCalendar = lazy(() => import('./pages/FestivalCalendar'));
const ExperienceDetails = lazy(() => import('./pages/ExperienceDetails'));
const Guides = lazy(() => import('./pages/Guides'));
const Packages = lazy(() => import('./pages/Packages'));
const PackageDetails = lazy(() => import('./pages/PackageDetails'));
const Businesses = lazy(() => import('./pages/Businesses'));
const Sustainability = lazy(() => import('./pages/Sustainability'));
const Safety = lazy(() => import('./pages/Safety'));
const Contact = lazy(() => import('./pages/Contact'));
const CommunityFeed = lazy(() => import('./pages/community/CommunityFeed'));
const CommunityPost = lazy(() => import('./pages/community/PostDetail'));
const CommunityCreate = lazy(() => import('./pages/community/CreatePost'));
const CommunityProfile = lazy(() => import('./pages/community/CommunityProfile'));
const CommunityGuidelines = lazy(() => import('./pages/community/CommunityGuidelines'));
const NotFound = lazy(() => import('./pages/NotFound'));

const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));

const Dashboard = lazy(() => import('./pages/Dashboard'));
const MyTrips = lazy(() => import('./pages/MyTrips'));
const TripDetails = lazy(() => import('./pages/TripDetails'));
const SharedTrip = lazy(() => import('./pages/SharedTrip'));
const Saved = lazy(() => import('./pages/Saved'));
const MyBookings = lazy(() => import('./pages/MyBookings'));
const Profile = lazy(() => import('./pages/Profile'));

const MyListings = lazy(() => import('./pages/provider/MyListings'));
const AddListing = lazy(() => import('./pages/provider/AddListing'));
const Inquiries = lazy(() => import('./pages/provider/Inquiries'));
const ProviderBookings = lazy(() => import('./pages/provider/ProviderBookings'));
const Analytics = lazy(() => import('./pages/provider/Analytics'));
const EditListing = lazy(() => import('./pages/provider/EditListing'));

const AdminOverview = lazy(() => import('./pages/admin/AdminOverview'));
const AdminDestinations = lazy(() => import('./pages/admin/AdminDestinations'));
const AdminPackages = lazy(() => import('./pages/admin/AdminPackages'));
const AdminBookings = lazy(() => import('./pages/admin/AdminBookings'));
const AdminReviews = lazy(() => import('./pages/admin/AdminReviews'));
const AdminActivity = lazy(() => import('./pages/admin/AdminActivity'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));
const AdminBusinesses = lazy(() => import('./pages/admin/AdminBusinesses'));
const AdminFeedback = lazy(() => import('./pages/admin/AdminFeedback'));
const AdminCommunity = lazy(() => import('./pages/admin/AdminCommunity'));

function RouteFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Spinner size={28} className="text-charcoal-700 dark:text-gold-300" />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AccessibilityProvider>
      <Toaster
        position="top-center"
        toastOptions={{
          className: 'font-sans text-sm',
          style: { borderRadius: '12px', padding: '10px 18px' },
        }}
      />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
        {/* Public site */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/destination/:id" element={<DestinationDetails />} />
          <Route path="/planner" element={<Planner />} />
          <Route path="/hotels" element={<Hotels />} />
          <Route path="/hotels/:id" element={<HotelDetails />} />
          <Route path="/experiences" element={<Experiences />} />
          <Route path="/packages" element={<Packages />} />
          <Route path="/packages/:slug" element={<PackageDetails />} />
          <Route path="/events" element={<FestivalCalendar />} />
          <Route path="/experience/:id" element={<ExperienceDetails />} />
          <Route path="/guides" element={<Guides />} />
          <Route path="/businesses" element={<Businesses />} />
          <Route path="/sustainability" element={<Sustainability />} />
          <Route path="/safety" element={<Safety />} />
          <Route path="/community" element={<CommunityFeed />} />
          <Route path="/community/post/:id" element={<CommunityPost />} />
          <Route path="/community/new" element={<CommunityCreate />} />
          <Route path="/community/u/:username" element={<CommunityProfile />} />
          <Route path="/community/guidelines" element={<CommunityGuidelines />} />
          {/* The old About page was folded into the community guidelines. */}
          <Route path="/about" element={<Navigate to="/community" replace />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/shared/trip/:token" element={<SharedTrip />} />

          {/* Traveler account area (protected, but rendered inside MainLayout's
              nav for simplicity — DashboardLayout below handles the sidebar) */}
          <Route
            path="/trip/:id"
            element={
              <ProtectedRoute>
                <TripDetails />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* Auth pages */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
        </Route>

        {/* Traveler dashboard area */}
        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/my-trips" element={<MyTrips />} />
          <Route path="/my-bookings" element={<MyBookings />} />
          <Route path="/saved" element={<Saved />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

        {/* Provider dashboard */}
        <Route
          element={
            <ProtectedRoute roles={['provider', 'admin']}>
              <ProviderLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/provider" element={<MyListings />} />
          <Route path="/provider/new" element={<AddListing />} />
          <Route path="/provider/inquiries" element={<Inquiries />} />
          <Route path="/provider/bookings" element={<ProviderBookings />} />
          <Route path="/provider/analytics" element={<Analytics />} />
          <Route path="/provider/edit/:id" element={<EditListing />} />
        </Route>

        {/* Admin dashboard */}
        <Route
          element={
            <ProtectedRoute roles={['admin']}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/admin" element={<AdminOverview />} />
          <Route path="/admin/destinations" element={<AdminDestinations />} />
          <Route path="/admin/packages" element={<AdminPackages />} />
          <Route path="/admin/bookings" element={<AdminBookings />} />
          <Route path="/admin/reviews" element={<AdminReviews />} />
          <Route path="/admin/activity" element={<AdminActivity />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/businesses" element={<AdminBusinesses />} />
          <Route path="/admin/feedback" element={<AdminFeedback />} />
          <Route path="/admin/community" element={<AdminCommunity />} />
        </Route>

        <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      </AccessibilityProvider>
    </ThemeProvider>
  );
}
