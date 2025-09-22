import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield, ShieldOff, FileText, Phone, Calendar, AlertCircle } from 'lucide-react';
import DocumentCard from '../../components/DocumentCard';
import { searchPatientByPhone, getPatientDocuments } from '../../firebase/firestoreService';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/formatDate';

const PatientDocuments = () => {
  const { phone } = useParams();
  const { userData } = useAuth();
  const [patient, setPatient] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);

  useEffect(() => {
    loadPatientData();
  }, [phone]);

  const loadPatientData = async () => {
    setLoading(true);
    
    // Find patient by phone
    const { patient: foundPatient, error: patientError } = await searchPatientByPhone(phone);
    
    if (patientError || !foundPatient) {
      setLoading(false);
      return;
    }
    
    setPatient(foundPatient);
    
    // Check if patient belongs to the same hospital
    if (foundPatient.hospitalId !== userData.hospitalId) {
      setAccessDenied(true);
      setLoading(false);
      return;
    }
    
    // Load patient's documents that have doctor access enabled
    const { documents, error: documentsError } = await getPatientDocuments(
      foundPatient.uid, 
      userData.hospitalId
    );
    
    if (!documentsError) {
      setDocuments(documents);
    }
    
    setLoading(false);
  };

  const handleView = (document) => {
    if (document.fileUrl) {
      window.open(document.fileUrl, '_blank');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!patient) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-12"
      >
        <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500">Patient not found</p>
        <p className="text-sm text-gray-400 mt-2">Please check the phone number and try again</p>
      </motion.div>
    );
  }

  if (accessDenied) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-12"
      >
        <ShieldOff className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <p className="text-red-600 font-semibold">Access Denied</p>
        <p className="text-sm text-gray-500 mt-2">
          This patient is not registered at your hospital
        </p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-gray-900">Patient Documents</h1>
        <p className="text-gray-600 mt-2">View medical documents for {patient.name}</p>
      </motion.div>

      {/* Patient Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <FileText className="mr-2 h-5 w-5" />
              Patient Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-600">Name</p>
                <p className="font-semibold">{patient.name}</p>
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="h-4 w-4 text-gray-500" />
                <div>
                  <p className="text-sm font-medium text-gray-600">Phone</p>
                  <p className="font-semibold">{patient.phone}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-gray-500" />
                <div>
                  <p className="text-sm font-medium text-gray-600">Registered</p>
                  <p className="font-semibold">{formatDate(patient.createdAt)}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Documents */}
      {documents.length > 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <div className="flex items-center mb-4">
            <Shield className="h-5 w-5 text-green-600 mr-2" />
            <span className="text-sm font-medium text-green-800">
              Showing documents with doctor access enabled
            </span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {documents.map((document, index) => (
              <motion.div
                key={document.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index }}
              >
                <DocumentCard
                  document={document}
                  onView={handleView}
                  readOnly={true}
                />
              </motion.div>
            ))}
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardContent className="text-center py-12">
              <div className="space-y-4">
                <div className="flex justify-center">
                  <ShieldOff className="h-12 w-12 text-orange-400" />
                </div>
                <div>
                  <p className="text-gray-600 font-medium">No Accessible Documents</p>
                  <p className="text-sm text-gray-500 mt-2">
                    This patient has not enabled doctor access for any documents, 
                    or has no documents uploaded yet.
                  </p>
                </div>
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 text-left">
                  <div className="flex items-start">
                    <AlertCircle className="h-5 w-5 text-orange-600 mt-0.5 mr-3" />
                    <div className="text-sm text-orange-800">
                      <p className="font-medium mb-1">Why can't I see documents?</p>
                      <p>
                        Patients control access to their medical documents. They must 
                        enable "Doctor Access" for each document you want to view.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
};

export default PatientDocuments;