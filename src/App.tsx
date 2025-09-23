import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { Toaster } from '@/components/ui/toaster';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar.jsx';
import PrivateRoute from './routes/PrivateRoute';
import RoleBasedRoute from './routes/RoleBasedRoute';
import './styles/global.css';
import './index.css';
// Landing Page
import LandingPage from './pages/LandingPage';

// Auth Pages
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';

// Migrant Pages
import MigrantDashboard from './pages/migrant/MigrantDashboard';
import UploadDocument from './pages/migrant/UploadDocument';
import ManageDocuments from './pages/migrant/ManageDocuments';

// Doctor Pages
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import PatientList from './pages/doctor/PatientList';
import PatientDocuments from './pages/doctor/PatientDocuments';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageHospitals from './pages/admin/ManageHospitals';

// Government Pages
import GovtDashboard from './pages/govt/GovtDashboard';
import SearchMigrant from './pages/govt/SearchMigrant';

// Layout component for authenticated users
const DashboardLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen landing-bg flex flex-col">
      <Navbar />
      <div className="flex flex-1 flex-col md:flex-row">
        <Sidebar className="w-full md:w-64" />
        <main className="flex-1 p-4 sm:p-6 md:p-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
};

// Unauthorized page
const Unauthorized = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="text-center">
      <h1 className="text-4xl font-bold text-gray-900 mb-4">403</h1>
      <p className="text-gray-600 mb-8">You don't have permission to access this resource.</p>
      <button 
        onClick={() => window.history.back()} 
        className="text-blue-600 hover:text-blue-800"
      >
        Go Back
      </button>
    </div>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App min-h-screen landing-bg">
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/unauthorized" element={<Unauthorized />} />

            {/* Dashboard Redirect */}
            <Route path="/dashboard" element={
              <PrivateRoute>
                <RoleBasedDashboardRedirect />
              </PrivateRoute>
            } />

            {/* Migrant Routes */}
            <Route path="/migrant/dashboard" element={
              <PrivateRoute>
                <RoleBasedRoute allowedRoles={['migrant']}>
                  <DashboardLayout>
                    <MigrantDashboard />
                  </DashboardLayout>
                </RoleBasedRoute>
              </PrivateRoute>
            } />
            <Route path="/migrant/upload" element={
              <PrivateRoute>
                <RoleBasedRoute allowedRoles={['migrant']}>
                  <DashboardLayout>
                    <UploadDocument />
                  </DashboardLayout>
                </RoleBasedRoute>
              </PrivateRoute>
            } />
            <Route path="/migrant/manage" element={
              <PrivateRoute>
                <RoleBasedRoute allowedRoles={['migrant']}>
                  <DashboardLayout>
                    <ManageDocuments />
                  </DashboardLayout>
                </RoleBasedRoute>
              </PrivateRoute>
            } />

            {/* Doctor Routes */}
            <Route path="/doctor/dashboard" element={
              <PrivateRoute>
                <RoleBasedRoute allowedRoles={['doctor']}>
                  <DashboardLayout>
                    <DoctorDashboard />
                  </DashboardLayout>
                </RoleBasedRoute>
              </PrivateRoute>
            } />
            <Route path="/doctor/patients" element={
              <PrivateRoute>
                <RoleBasedRoute allowedRoles={['doctor']}>
                  <DashboardLayout>
                    <PatientList />
                  </DashboardLayout>
                </RoleBasedRoute>
              </PrivateRoute>
            } />
            <Route path="/doctor/search" element={
              <PrivateRoute>
                <RoleBasedRoute allowedRoles={['doctor']}>
                  <DashboardLayout>
                    <PatientList />
                  </DashboardLayout>
                </RoleBasedRoute>
              </PrivateRoute>
            } />
            <Route path="/doctor/patient/:phone" element={
              <PrivateRoute>
                <RoleBasedRoute allowedRoles={['doctor']}>
                  <DashboardLayout>
                    <PatientDocuments />
                  </DashboardLayout>
                </RoleBasedRoute>
              </PrivateRoute>
            } />

            {/* Admin Routes */}
            <Route path="/admin/dashboard" element={
              <PrivateRoute>
                <RoleBasedRoute allowedRoles={['admin']}>
                  <DashboardLayout>
                    <AdminDashboard />
                  </DashboardLayout>
                </RoleBasedRoute>
              </PrivateRoute>
            } />
            <Route path="/admin/hospitals" element={
              <PrivateRoute>
                <RoleBasedRoute allowedRoles={['admin']}>
                  <DashboardLayout>
                    <ManageHospitals />
                  </DashboardLayout>
                </RoleBasedRoute>
              </PrivateRoute>
            } />

            {/* Government Routes */}
            <Route path="/govt/dashboard" element={
              <PrivateRoute>
                <RoleBasedRoute allowedRoles={['govt']}>
                  <DashboardLayout>
                    <GovtDashboard />
                  </DashboardLayout>
                </RoleBasedRoute>
              </PrivateRoute>
            } />
            <Route path="/govt/search" element={
              <PrivateRoute>
                <RoleBasedRoute allowedRoles={['govt']}>
                  <DashboardLayout>
                    <SearchMigrant />
                  </DashboardLayout>
                </RoleBasedRoute>
              </PrivateRoute>
            } />

            {/* Catch all */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>

          <Toaster />
        </div>
      </Router>
    </AuthProvider>
  );
}

// Helper component to redirect to appropriate dashboard based on role
import { useAuth } from './context/AuthContext';
const RoleBasedDashboardRedirect = () => {
  const { userData } = useAuth();
  if (!userData) return null;
  const roleRoutes = {
    migrant: '/migrant/dashboard',
    doctor: '/doctor/dashboard',
    admin: '/admin/dashboard',
    govt: '/govt/dashboard'
  };
  return <Navigate to={roleRoutes[userData.role] || '/unauthorized'} replace />;
};

export default App; 