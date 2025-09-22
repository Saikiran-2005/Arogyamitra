import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Upload, Shield, Calendar, RefreshCw } from 'lucide-react';
import { getUserDocuments } from '../../firebase/firestoreService';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/formatDate';

const MigrantDashboard = () => {
  const { userData } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [recentDocuments, setRecentDocuments] = useState([]);
  const [stats, setStats] = useState({
    totalDocs: 0,
    accessEnabled: 0,
    recentUploads: 0,
  });

  useEffect(() => {
    if (userData?.uid) {
      loadUserDocuments();
    }
  }, [userData]);

  const loadUserDocuments = async () => {
    if (!userData?.uid) return;
    
    console.log('Loading documents for migrant UID:', userData.uid);
    const { documents, error } = await getUserDocuments(userData.uid);
    if (!error) {
      console.log('Loaded documents for migrant:', documents.length);
      console.log('Documents:', documents);
      setDocuments(documents);
      calculateStats(documents);
    } else {
      console.error('Error loading documents:', error);
    }
  };

  const handleRefresh = () => {
    console.log('Refreshing documents...');
    setDocuments([]);
    setRecentDocuments([]);
    loadUserDocuments();
  };

  const calculateStats = (docs) => {
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const recent = docs.filter((doc) => {
      // Handle different date field names and Firestore timestamps
      const dateField = doc.uploadDate || doc.uploadedAt;
      const uploadDate = dateField?.toDate ? dateField.toDate() : new Date(dateField);
      
      return uploadDate > sevenDaysAgo;
    });

    setStats({
      totalDocs: docs.length,
      accessEnabled: docs.filter((doc) => doc.doctorAccess).length,
      recentUploads: recent.length,
    });

    // show all recent uploads (sorted by newest first)
    setRecentDocuments(
      recent.sort((a, b) => {
        const dateA = (a.uploadDate || a.uploadedAt)?.toDate ? (a.uploadDate || a.uploadedAt).toDate() : new Date(a.uploadDate || a.uploadedAt);
        const dateB = (b.uploadDate || b.uploadedAt)?.toDate ? (b.uploadDate || b.uploadedAt).toDate() : new Date(b.uploadDate || b.uploadedAt);
        return dateB - dateA;
      })
    );
  };

  const statCards = [
    {
      title: 'Total Documents',
      value: stats.totalDocs,
      icon: FileText,
  color: 'migrant-text',
  bgColor: 'bg-[#2b5876]/10',
    },
    {
      title: 'Doctor Access Enabled',
      value: stats.accessEnabled,
      icon: Shield,
  color: 'migrant-text',
  bgColor: 'bg-[#4e4376]/10',
    },
    {
      title: 'Recent Uploads (7 days)',
      value: stats.recentUploads,
      icon: Upload,
      color: 'text-[#2b5876]',
      bgColor: 'bg-[#2b5876]/10',
    },
  ];

  return (
    <div className="space-y-8 migrant-bg min-h-screen p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold migrant-text">Migrant Dashboard</h1>
            <p className="migrant-text mt-2 text-lg">
              Welcome back, <span className="font-semibold migrant-text">{userData?.name}</span>! 
              Manage your medical documents and track your health records.
            </p>
          </div>
          <Button
            onClick={handleRefresh}
            variant="outline"
            className="btn-migrant"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </motion.div>

      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }}
        className="relative"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#2b5876]/10 to-[#4e4376]/10 rounded-3xl blur-3xl"></div>
        <div className="relative bg-white/90 backdrop-blur-sm rounded-2xl p-8 border border-white/30 shadow-large">
          <div className="flex justify-between items-start">
            <div>
              <motion.h1 
                className="text-4xl font-extrabold text-blue-900 drop-shadow-md"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                Welcome back, {userData?.name}!
              </motion.h1>
              <motion.p 
                className="migrant-text mt-2 text-lg font-semibold text-blue-800"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
              >
                Manage your medical documents securely
              </motion.p>
            </div>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.4, type: "spring", stiffness: 200 }}
            >
              <Button 
                onClick={handleRefresh} 
                className="btn-migrant"
                size="sm"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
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
                  <div className="absolute inset-0 bg-gradient-to-br from-white to-[#fdfcfb] opacity-80"></div>
                  <div className="relative z-10">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold migrant-text mb-1">
                          {stat.title}
                        </p>
                        <p className="text-4xl font-bold text-blue-800 drop-shadow-sm">
                          {stat.value}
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

      {/* Recent Documents */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card className="card-elevated border-0 bg-white/90 backdrop-blur-sm">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center text-xl migrant-text">
              <div className="p-2 migrant-primary rounded-lg mr-3 shadow-lg">
                <Calendar className="h-5 w-5 text-white" />
              </div>
              <span className="text-blue-900 font-bold">Recent Documents (Last 7 days)</span> - <span className="text-blue-800 font-bold">{recentDocuments.length}</span> documents
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentDocuments.length > 0 ? (
              <div className="space-y-3 max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                {recentDocuments.map((doc, index) => (
                  <motion.div
                    key={doc.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center justify-between p-4 bg-gradient-to-r from-[#2b5876]/5 to-[#4e4376]/5 rounded-xl border border-[#2b5876]/20 hover:shadow-medium transition-all duration-300 hover:scale-[1.02]"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="h-12 w-12 migrant-primary rounded-full flex items-center justify-center shadow-medium">
                        <FileText className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold migrant-text">{doc.docType}</p>
                        <p className="text-sm text-[#666666]">
                          {formatDate(doc.uploadDate || doc.uploadedAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {doc.doctorAccess ? (
                        <span className="text-xs px-3 py-1 bg-green-100 text-green-800 rounded-full font-medium">
                          Access Enabled
                        </span>
                      ) : (
                        <span className="text-xs px-3 py-1 bg-red-100 text-red-800 rounded-full font-medium">
                          Access Disabled
                        </span>
                      )}
                    </div>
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
                  <FileText className="h-10 w-10 text-gray-400" />
                </div>
                <p className="text-gray-600 font-medium text-lg">No recent documents</p>
                <p className="text-sm text-gray-500 mt-2">
                  Documents uploaded in the last 7 days will appear here
                </p>
              </motion.div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* All Documents */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card className="card-elevated border-0 bg-white/90 backdrop-blur-sm">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center text-xl migrant-text">
              <div className="p-2 migrant-primary rounded-lg mr-3 shadow-lg">
                <FileText className="h-5 w-5 text-white" />
              </div>
              All Documents - {documents.length} total
            </CardTitle>
          </CardHeader>
          <CardContent>
            {documents.length > 0 ? (
              <div className="space-y-3 max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                {documents.map((doc, index) => (
                  <motion.div
                    key={doc.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-center justify-between p-4 bg-gradient-to-r from-[#2b5876]/5 to-[#4e4376]/5 rounded-xl border border-[#2b5876]/20 hover:shadow-medium transition-all duration-300 hover:scale-[1.02]"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="h-12 w-12 migrant-primary rounded-full flex items-center justify-center shadow-medium">
                        <FileText className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold migrant-text">{doc.docType}</p>
                        <p className="text-sm text-[#666666]">
                          {formatDate(doc.uploadDate || doc.uploadedAt)}
                        </p>
                        {doc.uploadedBy && (
                          <p className="text-xs text-[#888888]">
                            {doc.uploadedBy === 'doctor' ? `Uploaded by Dr. ${doc.doctorName || 'Doctor'}` : 'Uploaded by you'}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {doc.doctorAccess ? (
                        <span className="text-xs px-3 py-1 bg-green-100 text-green-800 rounded-full font-medium">
                          Access Enabled
                        </span>
                      ) : (
                        <span className="text-xs px-3 py-1 bg-red-100 text-red-800 rounded-full font-medium">
                          Access Disabled
                        </span>
                      )}
                    </div>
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
                  <FileText className="h-10 w-10 text-gray-400" />
                </div>
                <p className="text-gray-600 font-medium text-lg">No documents found</p>
                <p className="text-sm text-gray-500 mt-2">
                  Upload documents or wait for doctors to share documents with you
                </p>
              </motion.div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default MigrantDashboard;
