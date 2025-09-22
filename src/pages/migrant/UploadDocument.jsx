import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Upload, FileText, AlertCircle } from 'lucide-react';
import { addDocument, getHospitals, getHospitalById } from '../../firebase/firestoreService';
import { encryptBytes, fileToArrayBuffer } from '../../utils/crypto';
import { useAuth } from '../../context/AuthContext';
import { toast } from '@/hooks/use-toast';
import { generateId } from '../../utils/generateId';

const UploadDocument = () => {
  const { userData } = useAuth();
  const [formData, setFormData] = useState({
    docType: '',
    hospitalId: '',
    doctorAccess: true,
    file: null
  });
  const [hospitals, setHospitals] = useState([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadHospitals();
  }, []);

  const loadHospitals = async () => {
    const { hospitals, error } = await getHospitals();
    if (!error) {
      setHospitals(hospitals);
    }
  };

  const handleChange = (e) => {
    if (e.target.name === 'file') {
      setFormData({
        ...formData,
        file: e.target.files[0]
      });
    } else {
      setFormData({
        ...formData,
        [e.target.name]: e.target.value
      });
    }
  };

  const handleSelectChange = (name, value) => {
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSwitchChange = (checked) => {
    setFormData({
      ...formData,
      doctorAccess: checked
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.file || !formData.docType || !formData.hospitalId) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);

    try {
      // Get hospital details
      const { hospital } = await getHospitalById(formData.hospitalId);
      if (!hospital) {
        throw new Error('Hospital not found');
      }

      // Convert file to ArrayBuffer and encrypt it
      console.log('Processing file...', {
        fileName: formData.file.name,
        fileSize: formData.file.size,
        fileType: formData.file.type
      });
      
      const fileBuffer = await fileToArrayBuffer(formData.file);
      const passphrase = `${import.meta.env.VITE_SECRET_KEY || 'ml-secret'}:${userData.uid}`;
      const { ciphertextB64, ivB64, saltB64, algorithm, keyDerivation, iterations, version } =
        await encryptBytes(fileBuffer, passphrase);
      
      console.log('File encrypted successfully');

      // Prepare Firestore document
      const documentData = {
        docId: generateId(),
        ownerUid: userData.uid,
        docType: formData.docType,
        hospitalId: formData.hospitalId,
        hospitalName: hospital.hospitalName,
        encrypted: {
          ciphertextB64,
          ivB64,
          saltB64,
          algorithm,
          keyDerivation,
          iterations,
          version
        },
        doctorAccess: formData.doctorAccess,
        fileName: formData.file.name,
        fileSize: formData.file.size,
        fileType: formData.file.type,
        uploadedAt: new Date().toISOString(),
        status: 'uploaded'
      };

      console.log('Saving document to Firestore:', documentData);

      const { id: docId, error: saveError } = await addDocument(documentData);
      if (saveError) {
        throw new Error(`Failed to save document: ${saveError}`);
      }

      console.log('Document saved with ID:', docId);

      toast({
        title: "Success",
        description: "Document uploaded successfully",
      });

      // Reset form
      setFormData({
        docType: '',
        hospitalId: '',
        doctorAccess: true,
        file: null
      });

      const fileInput = document.getElementById('file');
      if (fileInput) fileInput.value = '';

    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }

    setUploading(false);
  };

  const documentTypes = [
    'Blood Test Report',
    'X-Ray Report',
    'Prescription',
    'Medical Certificate',
    'Vaccination Record',
    'Surgery Report',
    'Consultation Notes',
    'Health Checkup Report',
    'Other'
  ];

  return (
    <div className="max-w-2xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white drop-shadow-md">Upload Document</h1>
          <p className="mt-2 text-lg font-semibold text-white">Upload your medical documents securely</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Upload className="mr-2 h-5 w-5" />
              Document Upload
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="docType">Document Type *</Label>
                <Select onValueChange={(value) => handleSelectChange('docType', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select document type" />
                  </SelectTrigger>
                  <SelectContent>
                    {documentTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="hospitalId">Hospital *</Label>
                <Select onValueChange={(value) => handleSelectChange('hospitalId', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select hospital" />
                  </SelectTrigger>
                  <SelectContent>
                    {hospitals.map((hospital) => (
                      <SelectItem key={hospital.hospitalId} value={hospital.hospitalId}>
                        {hospital.hospitalName} ({hospital.hospitalId})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="file">Document File *</Label>
                <Input
                  id="file"
                  name="file"
                  type="file"
                  onChange={handleChange}
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  required
                />
                <p className="text-sm text-gray-500">
                  Supported formats: PDF, JPG, PNG, DOC, DOCX (Max 10MB)
                </p>
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-3">
                  <FileText className="h-5 w-5 text-gray-500" />
                  <div>
                    <p className="font-medium">Doctor Access</p>
                    <p className="text-sm text-gray-500">
                      Allow doctors to view this document
                    </p>
                  </div>
                </div>
                <Switch
                  checked={formData.doctorAccess}
                  onCheckedChange={handleSwitchChange}
                />
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start">
                  <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 mr-3" />
                  <div className="text-sm text-blue-800">
                    <p className="font-medium mb-1">Privacy Notice</p>
                    <p>
                      Your documents are encrypted and stored securely in Firestore. 
                      Only you control who can access your medical information 
                      through the access toggle.
                    </p>
                  </div>
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={uploading}>
                {uploading ? 'Uploading...' : 'Upload Document'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default UploadDocument;
