import React, { useState, useEffect } from 'react';
import { color, motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Hospital, Users, FileText, Shield, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getHospitals, getAdminStats } from '../../firebase/firestoreService';
import { useAuth } from '../../context/AuthContext';

const AdminDashboard = () => {
  const { userData } = useAuth();
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalHospitals: 0,
    totalDoctors: 0,
    totalPatients: 0,
    totalDocuments: 0
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load hospitals
      const { hospitals, error: hospitalsError } = await getHospitals();
      if (!hospitalsError) {
        setHospitals(hospitals);
      }

      // Load all statistics
      const statsData = await getAdminStats();
      if (!statsData.error) {
        setStats({
          totalHospitals: statsData.totalHospitals,
          totalDoctors: statsData.totalDoctors,
          totalPatients: statsData.totalPatients,
          totalDocuments: statsData.totalDocuments
        });
      } else {
        console.error('Error loading admin stats:', statsData.error);
      }
    } catch (error) {
      console.error('Error loading admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Hospitals',
      value: stats.totalHospitals,
      icon: Hospital,
      color: 'admin-text',
      bgColor: 'bg-[#6a11cb]/10'
    },
    {
      title: 'Registered Doctors',
      value: stats.totalDoctors,
      icon: Users,
      color: 'admin-text',
      bgColor: 'bg-[#2575fc]/10'
    },
    {
      title: 'Total Patients',
      value: stats.totalPatients,
      icon: Shield,
      color: 'text-[#6a11cb]',
      bgColor: 'bg-[#6a11cb]/10'
    },
    {
      title: 'Total Documents',
      value: stats.totalDocuments,
      icon: FileText,
      color: 'text-white/100',
      bgColor: 'bg-[#2575fc]/10'
    }
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 admin-bg min-h-screen p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-center"
      >
        <div>
          <h1 className="text-3xl font-bold admin-text">Admin Dashboard</h1>
          <p className="admin-text-secondary mt-2">System overview and management</p>
        </div>
        <Button
          onClick={loadData}
          variant="outline"
          className="btn-admin flex items-center space-x-2"
        >
          <RefreshCw className="h-4 w-4" />
          <span>Refresh</span>
        </Button>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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
                      <p className="text-sm font-medium admin-text">{stat.title}</p>
                      {/* ✅ Numbers forced to white */}
                      <p className="text-3xl font-bold text-white">{stat.value}</p>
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

      {/* Recent Hospitals */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card className="bg-white/10 backdrop-blur-sm border-white/20">
          <CardHeader>
            <CardTitle className="flex items-center admin-text">
              <Hospital className="mr-2 h-5 w-5 text-[#6a11cb]" />
              Registered Hospitals
            </CardTitle>
          </CardHeader>
          <CardContent>
            {hospitals.length > 0 ? (
              <div className="space-y-4">
                {hospitals.slice(0, 5).map((hospital, index) => (
                  <div
                    key={hospital.id}
                    className="flex items-center justify-between p-4 border border-white/20 rounded-lg bg-white/5"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="h-10 w-10 bg-[#6a11cb]/20 rounded-lg flex items-center justify-center">
                        <Hospital className="h-5 w-5 text-[#6a11cb]" />
                      </div>
                      <div>
                        <p className="font-medium admin-text">{hospital.hospitalName}</p>
                        <p className="text-sm admin-text-secondary">ID: {hospital.hospitalId}</p>
                      </div>
                    </div>
                    <span className="text-xs px-2 py-1 bg-[#2575fc]/20 text-[#2575fc] rounded-full">
                      Active
                    </span>
                  </div>
                ))}
                {hospitals.length > 5 && (
                  <p className="text-center text-sm admin-text-secondary pt-2">
                    And {hospitals.length - 5} more hospitals...
                  </p>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <Hospital className="h-12 w-12 text-[#6a11cb] mx-auto mb-4" />
                <p className="admin-text-secondary">No hospitals registered yet</p>
                <p className="text-sm admin-text-secondary mt-2">
                  Add your first hospital to get started
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default AdminDashboard;
