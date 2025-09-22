import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { FileText, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { logout } from '../firebase/authService';
import { toast } from '@/hooks/use-toast';

const Navbar = () => {
  const { user, userData } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    const { error } = await logout();
    if (error) {
      toast({
        title: "Error",
        description: error,
        variant: "destructive",
      });
    } else {
      // Clear all local/session storage to remove any cached auth state
      localStorage.clear();
      sessionStorage.clear();
      navigate('/'); // Go to landing page after logout
      toast({
        title: "Success",
        description: "Logged out successfully",
      });
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'migrant': return 'text-blue-600';
      case 'doctor': return 'text-green-600';
      case 'admin': return 'text-purple-600';
      case 'govt': return 'text-orange-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <motion.nav 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="bg-gradient-to-r from-[#1e3c72]/95 to-[#2a5298]/95 backdrop-blur-md shadow-lg border-b border-white/20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-primary rounded-lg">
              <FileText className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-3xl font-extrabold text-white">Arogyamitra</h1>
          </div>

          {user && userData && (
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3 px-4 py-2 bg-white/10 rounded-lg">
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                  <User className="h-4 w-4 text-white" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-white">{userData.name}</span>
                  <span className={`text-xs px-2 py-1 rounded-full bg-white/20 text-white font-medium capitalize`}>
                    {userData.role}
                  </span>
                </div>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleLogout}
                className="text-white hover:text-blue-200 hover:bg-white/10"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          )}
        </div>
      </div>
    </motion.nav>
  );
};

export default Navbar;