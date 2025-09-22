import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, FileText, Search, TrendingUp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const GovtDashboard = () => {
  const { userData } = useAuth();
  const [stats, setStats] = useState({
    totalMigrants: 0,
    totalDocuments: 0,
    recentSearches: 0,
    activeReports: 0
  });

  useEffect(() => {
    // In a real app, you would fetch actual statistics here
    // For now, using placeholder data
    setStats({
      totalMigrants: 150,
      totalDocuments: 480,
      recentSearches: 45,
      activeReports: 28
    });
  }, []);

  const statCards = [
    {
      title: 'Total Migrants',
      value: stats.totalMigrants.toLocaleString(),
      icon: Users,
  color: 'govt-text',
  bgColor: 'bg-[#f7971e]/10'
    },
    {
      title: 'Medical Documents',
      value: stats.totalDocuments.toLocaleString(),
      icon: FileText,
  color: 'govt-text',
  bgColor: 'bg-[#ffd200]/10'
    },
    {
      title: 'Recent Searches',
      value: stats.recentSearches,
      icon: Search,
      color: 'text-[#f7971e]',
      bgColor: 'bg-[#f7971e]/10'
    },
    {
      title: 'Active Reports',
      value: stats.activeReports,
      icon: TrendingUp,
      color: 'text-[#ffd200]',
      bgColor: 'bg-[#ffd200]/10'
    }
  ];

  return (
    <div className="space-y-8 govt-bg-white min-h-screen p-6 ">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold govt-text">Government Dashboard</h1>
  <p className="govt-text mt-2">Monitor migrant worker health data and track disease patterns</p>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 govt-text-black">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="bg-white/10 backdrop-blur-sm border-white/20">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium govt-text">{stat.title}</p>
                      <p className="text-3xl govt-primary bg-clip-text text-black/70">{stat.value}</p>
                    </div>
                    <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                      <Icon className={`h-6 w-6 ${stat.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Key Features */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card className="bg-white/10 backdrop-blur-sm border-white/20">
          <CardHeader>
            <CardTitle className="flex items-center govt-text">
              <TrendingUp className="mr-2 h-5 w-5 text-[#f7971e]" />
              Key Capabilities
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="h-8 w-8 bg-[#f7971e]/20 rounded-lg flex items-center justify-center">
                    <Search className="h-4 w-4 text-[#f7971e]" />
                  </div>
                  <div>
                    <h3 className="font-semibold govt-text">Search Migrant Records</h3>
                    <p className="text-sm text-[#e0e0e0]">
                      Find migrant workers by phone number and view their complete medical history
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="h-8 w-8 bg-[#ffd200]/20 rounded-lg flex items-center justify-center">
                    <FileText className="h-4 w-4 text-[#ffd200]" />
                  </div>
                  <div>
                    <h3 className="font-semibold govt-text">Medical Document Access</h3>
                    <p className="text-sm text-[#e0e0e0]">
                      Read-only access to all medical documents for health monitoring
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="h-8 w-8 bg-[#f7971e]/20 rounded-lg flex items-center justify-center">
                    <TrendingUp className="h-4 w-4 text-[#f7971e]" />
                  </div>
                  <div>
                    <h3 className="font-semibold govt-text">Disease Tracking</h3>
                    <p className="text-sm text-[#e0e0e0]">
                      Monitor health patterns and track disease spread across regions
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="h-8 w-8 bg-[#ffd200]/20 rounded-lg flex items-center justify-center">
                    <Users className="h-4 w-4 text-[#ffd200]" />
                  </div>
                  <div>
                    <h3 className="font-semibold govt-text">Population Health</h3>
                    <p className="text-sm text-[#e0e0e0]">
                      Comprehensive view of migrant worker health across the country
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card className="bg-white/10 backdrop-blur-sm border-white/20">
          <CardHeader>
            <CardTitle className="govt-text">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <Search className="h-12 w-12 text-[#f7971e] mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2 govt-text">Start by Searching</h3>
              <p className="text-[#e0e0e0] mb-4">
                Use the search feature to find migrant workers and view their medical records
              </p>
              <p className="text-sm text-[#b0b0b0]">
                Navigate to "Search Migrant" to begin tracking health patterns
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default GovtDashboard;