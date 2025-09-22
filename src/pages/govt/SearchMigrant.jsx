import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Search, Phone, User, Calendar, FileText, Hospital, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import DocumentCard from '../../components/DocumentCard';
import { searchPatientByPhone, getAllPatientDocuments, getHospitalById } from '../../firebase/firestoreService';
import { formatDate } from '../../utils/formatDate';
import { toast } from '@/hooks/use-toast';

const SearchMigrant = () => {
  const [phone, setPhone] = useState('');
  const [patient, setPatient] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [hospitalInfo, setHospitalInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    
    if (!phone.trim()) {
      toast({
        title: "Error",
        description: "Please enter a phone number",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setSearched(true);

    try {
      // Search for patient
      const { patient: foundPatient, error: patientError } = await searchPatientByPhone(phone.trim());
      
      if (patientError || !foundPatient) {
        setPatient(null);
        setDocuments([]);
        setHospitalInfo(null);
        if (!foundPatient) {
          toast({
            title: "Not Found",
            description: "No migrant worker found with this phone number",
            variant: "destructive",
          });
        }
        setLoading(false);
        return;
      }

      setPatient(foundPatient);

      // Get hospital information
      if (foundPatient.hospitalId) {
        const { hospital } = await getHospitalById(foundPatient.hospitalId);
        setHospitalInfo(hospital);
      }

      // Get all documents for this patient (government has read access to all)
      const { documents, error: documentsError } = await getAllPatientDocuments(foundPatient.uid);
      
      if (!documentsError) {
        setDocuments(documents);
      }

      toast({
        title: "Success",
        description: `Found ${documents.length} documents for ${foundPatient.name}`,
      });

    } catch (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }

    setLoading(false);
  };

  const handleView = (document) => {
    if (document.fileUrl) {
      window.open(document.fileUrl, '_blank');
    } else {
      toast({
        title: "Error",
        description: "Document file not found",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6 govt-bg-white min-h-screen p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-white">Search Migrant Worker</h1>
        <p className="text-yellow-200 mt-2">Find migrant workers and view their medical records</p>
      </motion.div>

      {/* Search Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="card-elevated border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center text-xl text-black font-semibold">
              <div className="w-10 h-10 bg-gradient-primary rounded-lg flex items-center justify-center mr-3">
                <Search className="h-5 w-5 text-white" />
              </div>
              Search by Phone Number
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch} className="space-y-6">
              <div className="space-y-3">
                <Label htmlFor="phone" className="form-label">Phone Number</Label>
                <div className="relative group">
                  <Phone className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5 group-focus-within:text-primary transition-colors" />
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="Enter migrant worker's phone number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="form-input pl-12 h-12 text-lg"
                    required
                  />
                </div>
              </div>
              <Button type="submit" disabled={loading} className="w-full h-12 text-lg btn-primary">
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                    Searching...
                  </div>
                ) : (
                  'Search Migrant Worker'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>

      {/* Patient Information */}
      {searched && patient && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle className="flex items-center text-xl">
                <div className="w-10 h-10 bg-gradient-success rounded-lg flex items-center justify-center mr-3">
                  <User className="h-5 w-5 text-white" />
                </div>
                Migrant Worker Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-4">
                  <p className="text-sm font-medium text-gray-600 mb-2">Name</p>
                  <p className="font-semibold text-lg text-gray-900">{patient.name}</p>
                </div>
                <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <Phone className="h-4 w-4 text-green-600" />
                    <p className="text-sm font-medium text-gray-600">Phone</p>
                  </div>
                  <p className="font-semibold text-lg text-gray-900">{patient.phone}</p>
                </div>
                <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <Calendar className="h-4 w-4 text-purple-600" />
                    <p className="text-sm font-medium text-gray-600">Registered</p>
                  </div>
                  <p className="font-semibold text-lg text-gray-900">{formatDate(patient.createdAt)}</p>
                </div>
                {hospitalInfo && (
                  <div className="bg-gradient-to-r from-orange-50 to-orange-100 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <Hospital className="h-4 w-4 text-orange-600" />
                      <p className="text-sm font-medium text-gray-600">Hospital</p>
                    </div>
                    <p className="font-semibold text-lg text-gray-900 mb-1">{hospitalInfo.hospitalName}</p>
                    <Badge variant="secondary" className="text-xs">
                      {hospitalInfo.hospitalId}
                    </Badge>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Disease Status Banner */}
      {searched && patient && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          {patient.hasDisease === true ? (
            <Card className="card-elevated border-red-200 bg-red-50">
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                      <AlertTriangle className="h-6 w-6 text-red-600" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-2xl">❌</span>
                      <h3 className="text-lg font-semibold text-red-800">Migrant has a disease</h3>
                    </div>
                    <div className="bg-white/70 rounded-lg p-4 mb-3">
                      <p className="text-sm font-medium text-gray-700 mb-1">Doctor's Note:</p>
                      <p className="text-red-800 font-medium">
                        {patient.diseaseDescription || "No description provided"}
                      </p>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-red-700 font-medium">
                        Not allowed to work in villages
                      </p>
                      {patient.diseaseMarkedAt && (
                        <p className="text-xs text-red-600">
                          Marked on: {formatDate(patient.diseaseMarkedAt)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : patient.hasDisease === false ? (
            <Card className="card-elevated border-green-200 bg-green-50">
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-6 w-6 text-green-600" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-2xl">✅</span>
                      <h3 className="text-lg font-semibold text-green-800">Migrant is healthy</h3>
                    </div>
                    <div className="bg-white/70 rounded-lg p-4 mb-3">
                      <p className="text-sm font-medium text-gray-700 mb-1">Doctor's Note:</p>
                      <p className="text-green-800 font-medium">
                        {patient.diseaseDescription || "No disease"}
                      </p>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-green-700 font-medium">
                        Allowed to work
                      </p>
                      {patient.diseaseMarkedAt && (
                        <p className="text-xs text-green-600">
                          Marked on: {formatDate(patient.diseaseMarkedAt)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="card-elevated border-gray-200 bg-gray-50">
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                      <Info className="h-6 w-6 text-gray-600" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-2xl">⚠️</span>
                      <h3 className="text-lg font-semibold text-gray-800">No health status set by doctor</h3>
                    </div>
                    <p className="text-sm text-gray-700">
                      A doctor has not yet assessed this patient's health status
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </motion.div>
      )}

      {/* Documents */}
      {searched && patient && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="card-elevated">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center text-xl">
                  <div className="w-10 h-10 bg-gradient-accent rounded-lg flex items-center justify-center mr-3">
                    <FileText className="h-5 w-5 text-white" />
                  </div>
                  Medical Documents ({documents.length})
                </div>
                <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                  Government Access - Read Only
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {documents.length > 0 ? (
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
                        showViewButton={false}
                      />
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <FileText className="h-10 w-10 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No medical documents found</h3>
                  <p className="text-gray-500">
                    This migrant worker has not uploaded any medical documents yet
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* No Results */}
      {searched && !patient && !loading && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardContent className="text-center py-12">
              <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 font-medium">No migrant worker found</p>
              <p className="text-sm text-gray-400 mt-2">
                Please check the phone number and try again
              </p>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
};

export default SearchMigrant;