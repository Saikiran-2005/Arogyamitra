import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Home, 
  Upload, 
  FileText, 
  Users, 
  Search, 
  Hospital,
  Shield,
  UserCheck
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { userData } = useAuth();
  const location = useLocation();

  const getMenuItems = () => {
    switch (userData?.role) {
      case 'migrant':
        return [
          { icon: Home, label: 'Dashboard', path: '/migrant/dashboard' },
          { icon: Upload, label: 'Upload Document', path: '/migrant/upload' },
          { icon: FileText, label: 'Manage Documents', path: '/migrant/manage' },
        ];
      case 'doctor':
        return [
          { icon: Home, label: 'Dashboard', path: '/doctor/dashboard' },
          { icon: Users, label: 'Patients', path: '/doctor/patients' },
          { icon: Search, label: 'Search Patient', path: '/doctor/search' },
        ];
      case 'admin':
        return [
          { icon: Home, label: 'Dashboard', path: '/admin/dashboard' },
          { icon: Hospital, label: 'Manage Hospitals', path: '/admin/hospitals' },
        ];
      case 'govt':
        return [
          { icon: Home, label: 'Dashboard', path: '/govt/dashboard' },
          { icon: Search, label: 'Search Migrant', path: '/govt/search' },
        ];
      default:
        return [];
    }
  };

  const menuItems = getMenuItems();

  return (
    <motion.aside 
      initial={{ x: -250 }}
      animate={{ x: 0 }}
      className="bg-gradient-to-b from-[#1e3c72]/95 to-[#2a5298]/95 backdrop-blur-md w-64 min-h-screen shadow-lg border-r border-white/20"
    >
      <div className="p-6">
        <nav className="space-y-3">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 group",
                  isActive 
                    ? "bg-white/20 text-white shadow-lg transform scale-105" 
                    : "text-white/80 hover:bg-white/10 hover:text-white hover:transform hover:scale-105"
                )}
              >
                <Icon className={cn(
                  "mr-3 h-5 w-5 transition-colors",
                  isActive ? "text-white" : "text-white/80 group-hover:text-white" 
                )} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </motion.aside>
  );
};

export default Sidebar;
