import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Search, Phone, Calendar, FileText, Plus, CheckCircle, XCircle } from "lucide-react";
import { getPatientsByHospital, markPatientDisease } from "../../firebase/firestoreService";
import { useAuth } from "../../context/AuthContext";
import { formatDate } from "../../utils/formatDate";
import PatientDocumentsModal from "../../components/PatientDocumentsModal";
import DoctorUploadDocumentModal from "../../components/DoctorUploadDocumentModal";
import { toast } from "@/hooks/use-toast";

const PatientList = () => {
  const { userData } = useAuth();
  const [patients, setPatients] = useState([]);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [diseaseDescription, setDiseaseDescription] = useState("");
  const [pendingDiseaseStatus, setPendingDiseaseStatus] = useState(null);

  useEffect(() => {
    if (userData?.hospitalId) {
      loadPatients();
    }
  }, [userData]);

  useEffect(() => {
    filterPatients();
  }, [patients, searchTerm]);

  const loadPatients = async () => {
    setLoading(true);
    console.log('Loading patients for hospital ID:', userData.hospitalId);
    const { patients, error } = await getPatientsByHospital(userData.hospitalId);
    if (!error) {
      console.log('Loaded patients:', patients.length);
      setPatients(patients);
    } else {
      console.error('Error loading patients:', error);
    }
    setLoading(false);
  };

  const filterPatients = () => {
    if (!searchTerm) {
      setFilteredPatients(patients);
    } else {
      const filtered = patients.filter(
        (patient) =>
          patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          patient.phone.includes(searchTerm) ||
          patient.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredPatients(filtered);
    }
  };

  const handleDiseaseStatusClick = (patientId, hasDisease) => {
    setSelectedPatientId(patientId);
    setPendingDiseaseStatus(hasDisease);
    setDiseaseDescription("");
  };

  const handleDiseaseStatusSubmit = async () => {
    if (!selectedPatientId || pendingDiseaseStatus === null) return;

    // Validate description for unhealthy status
    if (pendingDiseaseStatus === true && !diseaseDescription.trim()) {
      toast({
        title: "Description Required",
        description: "Please provide a description when marking patient as having a disease.",
        variant: "destructive",
      });
      return;
    }

    try {
      const description = pendingDiseaseStatus === false ? "No disease" : diseaseDescription.trim();
      const { error } = await markPatientDisease(selectedPatientId, pendingDiseaseStatus, userData.uid, description);
      
      if (!error) {
        // Update local state for both patients and filteredPatients
        const updatedPatient = {
          hasDisease: pendingDiseaseStatus,
          diseaseDescription: description,
          diseaseMarkedBy: userData.uid,
          diseaseMarkedAt: new Date()
        };
        
        setPatients(prevPatients => 
          prevPatients.map(patient => 
            patient.id === selectedPatientId 
              ? { ...patient, ...updatedPatient }
              : patient
          )
        );
        
        setFilteredPatients(prevFiltered => 
          prevFiltered.map(patient => 
            patient.id === selectedPatientId 
              ? { ...patient, ...updatedPatient }
              : patient
          )
        );
        
        toast({
          title: "Disease status updated",
          description: `Patient marked as ${pendingDiseaseStatus ? 'having a disease' : 'healthy'}`,
        });

        // Reset form
        setSelectedPatientId(null);
        setPendingDiseaseStatus(null);
        setDiseaseDescription("");
      } else {
        throw new Error(error);
      }
    } catch (error) {
      console.error('Error updating disease status:', error);
      toast({
        title: "Error",
        description: "Failed to update disease status. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDiseaseStatusCancel = () => {
    setSelectedPatientId(null);
    setPendingDiseaseStatus(null);
    setDiseaseDescription("");
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-extrabold text-white drop-shadow-md">Patient List</h1>
        <p className="text-white mt-2 text-lg font-semibold">View patients registered at your hospital</p>
      </motion.div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          placeholder="Search by name, phone, or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Patients */}
      {filteredPatients.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPatients.map((patient, index) => (
            <motion.div
              key={patient.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="card-elevated card-hover">
                {/* Disease Status Bar */}
                {patient.hasDisease !== undefined && (
                  <div className={`p-3 text-center font-medium text-sm rounded-t-xl ${
                    patient.hasDisease 
                      ? 'alert-danger' 
                      : 'alert-success'
                  }`}>
                    <div className="flex items-center justify-center space-x-2">
                      {patient.hasDisease ? (
                        <span className="text-red-600">❌</span>
                      ) : (
                        <span className="text-green-600">✅</span>
                      )}
                      <span className="text-black font-semibold">
                        {patient.hasDisease ? 'Marked as Has Disease' : 'Marked as Healthy'}
                      </span>
                    </div>
                    {patient.diseaseDescription && (
                      <div className="text-xs mt-2 opacity-80 bg-white/50 rounded-lg p-2 text-black font-semibold">
                        {patient.diseaseDescription}
                      </div>
                    )}
                  </div>
                )}
                
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="h-12 w-12 bg-primary/10 rounded-lg flex items-center justify-center">
                        <Users className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">
                          {patient.name}
                        </CardTitle>
                        <Badge variant="secondary" className="text-xs mt-1">
                          Patient
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center text-sm text-gray-600">
                      <Phone className="h-4 w-4 mr-2" />
                      <span>{patient.phone}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar className="h-4 w-4 mr-2" />
                      <span>Joined {formatDate(patient.createdAt)}</span>
                    </div>
                  </div>

                  {/* Document Actions */}
                  <div className="grid grid-cols-2 gap-2">
                    <PatientDocumentsModal
                      patient={patient}
                      trigger={
                        <Button variant="outline" className="w-full">
                          <FileText className="h-4 w-4 mr-2" />
                          View ({patient.documents?.length || 0})
                        </Button>
                      }
                    />
                    <DoctorUploadDocumentModal
                      patient={patient}
                      onUploadSuccess={loadPatients}
                      trigger={
                        <Button className="w-full">
                          <Plus className="h-4 w-4 mr-2" />
                          Add Document
                        </Button>
                      }
                    />
                  </div>

                  {/* Disease Status Actions */}
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      variant="outline"
                      className="w-full border border-black bg-white text-black hover:bg-gray-200 hover:text-black"
                      onClick={() => handleDiseaseStatusClick(patient.id, false)}
                    >
                      <CheckCircle className="h-4 w-4 mr-2 text-black" />
                      Mark as Healthy
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full border border-black bg-white text-black hover:bg-gray-200 hover:text-black"
                      onClick={() => handleDiseaseStatusClick(patient.id, true)}
                    >
                      <XCircle className="h-4 w-4 mr-2 text-black" />
                      Mark as Has Disease
                    </Button>
                  </div>

                  {/* Disease Description Form */}
                  {selectedPatientId === patient.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200"
                    >
                      <div className="space-y-4">
                        <div>
                          <label className="form-label">
                            {pendingDiseaseStatus ? "Disease Description (Required)" : "Additional Notes (Optional)"}
                          </label>
                          <Textarea
                            placeholder="Migrant disease description..."
                            value={diseaseDescription}
                            onChange={(e) => setDiseaseDescription(e.target.value)}
                            className="form-input"
                            rows={3}
                          />
                        </div>
                        <div className="flex space-x-3">
                          <Button
                            size="sm"
                            onClick={handleDiseaseStatusSubmit}
                            className={`flex-1 border border-black bg-white text-black hover:bg-gray-200 hover:text-black`}
                          >
                            {pendingDiseaseStatus ? "Mark as Has Disease" : "Mark as Healthy"}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={handleDiseaseStatusCancel}
                            className="btn-secondary"
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12"
        >
          <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">
            {searchTerm
              ? `No patients found matching "${searchTerm}"`
              : "No patients registered yet"}
          </p>
          <p className="text-sm text-gray-400 mt-2">
            Patients will appear here once they register with your hospital
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default PatientList;
