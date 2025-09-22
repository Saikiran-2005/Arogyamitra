import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Upload, 
  FileText, 
  X, 
  AlertCircle,
  CheckCircle,
  Calendar
} from 'lucide-react';
import { addDocument } from '../firebase/firestoreService';
import { useAuth } from '../context/AuthContext';
import { toast } from '@/hooks/use-toast';

const DoctorUploadDocumentModal = ({ patient, trigger, onUploadSuccess }) => {
  const { userData } = useAuth();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    docType: '',
    description: '',
    file: null,
    doctorAccess: true // Doctor-uploaded documents have access by default
  });

  const documentTypes = [
    'Medical Report',
    'Prescription',
    'Lab Results',
    'X-Ray Report',
    'Blood Test',
    'Diagnosis Report',
    'Treatment Plan',
    'Discharge Summary',
    'Other'
  ];

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file size (max 1MB for Firestore storage)
      const maxSize = 1024 * 1024; // 1MB
      if (file.size > maxSize) {
        toast({
          title: "File too large",
          description: "Please select a file smaller than 1MB. Files larger than 1MB cannot be stored in the database.",
          variant: "destructive",
        });
        return;
      }
      
      // Validate file type
      const allowedTypes = [
        'application/pdf',
        'image/jpeg',
        'image/jpg',
        'image/png',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ];
      
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Invalid file type",
          description: "Please select a PDF, image, or Word document",
          variant: "destructive",
        });
        return;
      }
      
      setFormData(prev => ({ ...prev, file }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.docType || !formData.file) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    if (!userData?.hospitalId) {
      toast({
        title: "Hospital ID missing",
        description: "Please ensure you are logged in with a valid hospital ID",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    
    try {
      // Create document data
      const documentData = {
        ownerUid: patient.id,
        hospitalId: userData.hospitalId,
        doctorId: userData.uid,
        doctorName: userData.name,
        docType: formData.docType,
        description: formData.description,
        file: formData.file,
        doctorAccess: formData.doctorAccess,
        uploadedBy: 'doctor',
        uploadDate: new Date()
      };

      console.log('Uploading document with data:', {
        ownerUid: patient.id,
        hospitalId: userData.hospitalId,
        doctorId: userData.uid,
        doctorName: userData.name,
        docType: formData.docType,
        file: formData.file?.name
      });

      const { id, error } = await addDocument(documentData);
      
      if (error) {
        console.error('Upload error:', error);
        throw new Error(error);
      }

      console.log('Document uploaded successfully with ID:', id);

      toast({
        title: "Document uploaded successfully",
        description: `Document has been added for ${patient.name}`,
      });

      // Reset form
      setFormData({
        docType: '',
        description: '',
        file: null,
        doctorAccess: true
      });
      
      setOpen(false);
      
      // Notify parent component to refresh the patient list
      if (onUploadSuccess) {
        console.log('Calling onUploadSuccess to refresh patient list');
        onUploadSuccess();
      }
      
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload document",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      docType: '',
      description: '',
      file: null,
      doctorAccess: true
    });
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      setOpen(isOpen);
      if (!isOpen) resetForm();
    }}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Upload className="h-5 w-5" />
            <span>Add Document for {patient?.name}</span>
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            {/* Document Type */}
            <div className="space-y-2">
              <Label htmlFor="docType">Document Type *</Label>
              <Select 
                value={formData.docType} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, docType: value }))}
              >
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

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Enter document description (optional)"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
              />
            </div>

            {/* File Upload */}
            <div className="space-y-2">
              <Label htmlFor="file">Upload File *</Label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                <input
                  type="file"
                  id="file"
                  onChange={handleFileChange}
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  className="hidden"
                />
                <label htmlFor="file" className="cursor-pointer">
                  {formData.file ? (
                    <div className="space-y-2">
                      <CheckCircle className="h-8 w-8 text-green-600 mx-auto" />
                      <p className="text-sm font-medium text-green-800">{formData.file.name}</p>
                      <p className="text-xs text-gray-500">
                        {(formData.file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <Upload className="h-8 w-8 text-gray-400 mx-auto" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">Click to upload</p>
                        <p className="text-xs text-gray-500">
                          PDF, JPG, PNG, DOC, DOCX (max 10MB)
                        </p>
                      </div>
                    </div>
                  )}
                </label>
              </div>
            </div>

            {/* Access Information */}
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="p-4">
                <div className="flex items-start space-x-3">
                  <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium text-blue-900 mb-1">Doctor Access Enabled</p>
                    <p className="text-blue-800">
                      This document will be immediately accessible to you and the patient. 
                      The patient can manage access permissions from their dashboard.
                    </p>
                    <div className="mt-2 text-xs text-blue-700">
                      <p>Hospital ID: {userData?.hospitalId || 'Not available'}</p>
                      <p>Doctor: {userData?.name || 'Not available'}</p>
                      <p>Patient: {patient?.name || 'Not available'}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading || !formData.docType || !formData.file}
              className="flex items-center space-x-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4" />
                  <span>Upload Document</span>
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default DoctorUploadDocumentModal;
