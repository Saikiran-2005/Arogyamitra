import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, FileText, Search, Hospital } from "lucide-react";
import {
  getPatientsByHospital,
  getHospitalById,
  countAccessibleDocsByHospital
} from "../../firebase/firestoreService";
import { useAuth } from "../../context/AuthContext";

const DoctorDashboard = () => {
  const { userData } = useAuth();
  const [patients, setPatients] = useState([]);
  const [hospitalInfo, setHospitalInfo] = useState(null);
  const [stats, setStats] = useState({
    totalPatients: 0,
    accessibleDocs: 0,
    recentPatients: 0
  });

  useEffect(() => {
    if (userData?.hospitalId) {
      loadHospitalInfo();
      loadPatients();
      loadAccessibleDocs();
    }
  }, [userData]);

  const loadHospitalInfo = async () => {
    const { hospital, error } = await getHospitalById(userData.hospitalId);
    if (!error && hospital) {
      setHospitalInfo(hospital);
    }
  };

  const loadPatients = async () => {
    const { patients, error } = await getPatientsByHospital(userData.hospitalId);
    if (!error) {
      setPatients(patients);
      calculateStats(patients);
    }
  };

  const loadAccessibleDocs = async () => {
    const { count, error } = await countAccessibleDocsByHospital(userData.hospitalId);
    if (!error) {
      setStats((prev) => ({ ...prev, accessibleDocs: count }));
    }
  };

  const calculateStats = (patientsList) => {
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const newPatientsCount = patientsList.filter((patient) => {
      const createdAt = patient.createdAt?.toDate
        ? patient.createdAt.toDate()
        : new Date(patient.createdAt || 0);
      return createdAt > oneWeekAgo;
    }).length;

    setStats((prev) => ({
      ...prev,
      totalPatients: patientsList.length,
      recentPatients: newPatientsCount
    }));
  };

  const statCards = [
    {
      title: "Total Patients",
      value: stats.totalPatients,
      icon: Users,
  color: "doctor-text",
  bgColor: "bg-[#007bff]/10"
    },
    {
      title: "Accessible Documents",
      value: stats.accessibleDocs,
      icon: FileText,
  color: "doctor-text",
  bgColor: "bg-[#17a2b8]/10"
    },
    {
      title: "New Patients (7 days)",
      value: stats.recentPatients,
      icon: Search,
      color: "text-[#007bff]",
      bgColor: "bg-[#007bff]/10"
    }
  ];

  return (
    <div className="space-y-8 p-6 doctor-bg min-h-screen">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }}
        className="relative"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#007bff]/10 to-[#17a2b8]/10 rounded-3xl blur-3xl"></div>
        <div className="relative bg-white/90 backdrop-blur-sm rounded-2xl p-8 border border-white/30 shadow-large">
          <div className="flex items-center justify-between">
            <div>
              <motion.h1 
                className="text-4xl font-bold doctor-text"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                Welcome, Dr. {userData?.name}!
              </motion.h1>
              <motion.div 
                className="mt-3 space-y-2"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
              >
                <p className="doctor-text text-lg">Manage your patients' medical records</p>
                {hospitalInfo && (
                  <div className="flex items-center text-sm text-[#666666] bg-[#007bff]/10 px-4 py-2 rounded-lg">
                    <Hospital className="h-4 w-4 mr-2 text-[#007bff]" />
                    <span className="font-medium">
                      {hospitalInfo.hospitalName} ({hospitalInfo.hospitalId})
                    </span>
                  </div>
                )}
              </motion.div>
            </div>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.4, type: "spring", stiffness: 200 }}
            >
              <div className="p-4 doctor-primary rounded-2xl shadow-large">
                <Hospital className="h-8 w-8 text-white" />
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="group"
            >
              <Card className="card-elevated hover:scale-105 transition-all duration-300 border-0 overflow-hidden bg-white/90 backdrop-blur-sm">
                <CardContent className="p-6 relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-white to-[#f8f9fa] opacity-80"></div>
                  <div className="relative z-10">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold doctor-text mb-1">
                          {stat.title}
                        </p>
                        <p className="text-4xl font-bold doctor-primary bg-clip-text text-transparent">
                          <span className="text-blue-800 drop-shadow-sm">{stat.value}</span>
                        </p>
                      </div>
                      <motion.div 
                        className={`p-4 rounded-2xl ${stat.bgColor} shadow-medium group-hover:scale-110 transition-transform duration-300`}
                        whileHover={{ rotate: 5 }}
                      >
                        <Icon className={`h-7 w-7 ${stat.color}`} />
                      </motion.div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Recent Patients */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card className="card-elevated border-0 bg-white/90 backdrop-blur-sm">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center text-xl doctor-text">
              <div className="p-2 doctor-primary rounded-lg mr-3 shadow-lg">
                <Users className="h-5 w-5 text-black " />
              </div>
              Recent Patients
            </CardTitle>
          </CardHeader>
          <CardContent>
            {patients.length > 0 ? (
              <div className="space-y-3">
                {patients.slice(0, 5).map((patient, index) => (
                  <motion.div
                    key={patient.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center justify-between p-4 bg-gradient-to-r from-[#007bff]/5 to-[#17a2b8]/5 rounded-xl border border-[#007bff]/20 hover:shadow-medium transition-all duration-300 hover:scale-[1.02]"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="h-12 w-12 doctor-primary rounded-full flex items-center justify-center shadow-medium">
                        <Users className="h-6 w-6 text-black" />
                      </div>
                      <div>
                        <p className="font-semibold doctor-text">{patient.name}</p>
                        <p className="text-sm text-[#666666]">{patient.phone}</p>
                        {patient.healthStatus && (
                          <span className={`block mt-1 text-base font-bold ${patient.healthStatus === 'Healthy' ? 'text-green-700' : 'text-red-700'}`}>
                            {patient.healthStatus === 'Healthy' ? 'Healthy' : 'Has Disease'}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="text-xs px-3 py-1 bg-[#007bff]/10 text-[#007bff] rounded-full font-medium">
                      Patient
                    </span>
                  </motion.div>
                ))}
              </div>
            ) : (
              <motion.div 
                className="text-center py-12"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <div className="p-4 bg-gray-100 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                  <Users className="h-10 w-10 text-gray-400" />
                </div>
                <p className="doctor-text font-medium text-lg">No patients registered yet</p>
                <p className="text-sm text-[#666666] mt-2">
                  Patients will appear here once they register with your hospital
                </p>
              </motion.div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default DoctorDashboard;
