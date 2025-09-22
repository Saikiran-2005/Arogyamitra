import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Search, FileText } from 'lucide-react';
import DocumentCard from '../../components/DocumentCard';
import {
  getUserDocuments,
  getHospitalDocuments,
  updateDocument,
  deleteDocument
} from '../../firebase/firestoreService';
import { decryptToBytes } from '../../utils/crypto';
import { useAuth } from '../../context/AuthContext';
import { toast } from '@/hooks/use-toast';

const ManageDocuments = () => {
  const { userData } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [filteredDocuments, setFilteredDocuments] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  // edit dialog state
  const [editDoc, setEditDoc] = useState(null);
  const [editDocType, setEditDocType] = useState('');

  useEffect(() => {
    loadDocuments();
  }, [userData]);

  useEffect(() => {
    filterDocuments();
  }, [documents, searchTerm]);

  const loadDocuments = async () => {
    if (!userData) return;
    setLoading(true);

    let result;
    if (userData.role === 'doctor') {
      // ✅ doctors see hospital docs
      result = await getHospitalDocuments(userData.hospitalId);
    } else {
      // ✅ migrants see their own docs
      result = await getUserDocuments(userData.uid);
    }

    if (!result.error) {
      console.log('Loaded documents:', result.documents.length);
      result.documents.forEach((doc, index) => {
        console.log(`Document ${index + 1}:`, {
          id: doc.id,
          docType: doc.docType,
          hasEncrypted: !!doc.encrypted,
          hasFileData: !!doc.fileData,
          hasFileUrl: !!doc.fileUrl,
          fileUrl: doc.fileUrl,
          uploadedBy: doc.uploadedBy
        });
      });
      setDocuments(result.documents);
    } else {
      console.error('Error loading documents:', result.error);
      toast({
        title: 'Error',
        description: result.error,
        variant: 'destructive'
      });
    }
    setLoading(false);
  };

  const filterDocuments = () => {
    if (!searchTerm) {
      setFilteredDocuments(documents);
    } else {
      const filtered = documents.filter(
        (doc) =>
          doc.docType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          doc.hospitalName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          doc.hospitalId?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredDocuments(filtered);
    }
  };

  const handleToggleAccess = async (docId, newAccessState) => {
    const { error } = await updateDocument(docId, { doctorAccess: newAccessState });
    if (!error) {
      setDocuments((prev) =>
        prev.map((doc) => (doc.id === docId ? { ...doc, doctorAccess: newAccessState } : doc))
      );
      toast({
        title: 'Success',
        description: `Doctor access ${newAccessState ? 'enabled' : 'disabled'}`
      });
    } else {
      toast({
        title: 'Error',
        description: error,
        variant: 'destructive'
      });
    }
  };

  const handleDelete = async (docId) => {
    const { error } = await deleteDocument(docId);
    if (!error) {
      setDocuments((prev) => prev.filter((doc) => doc.id !== docId));
      toast({
        title: 'Success',
        description: 'Document deleted successfully'
      });
    } else {
      toast({
        title: 'Error',
        description: error,
        variant: 'destructive'
      });
    }
  };

  const handleView = async (document) => {
    try {
      console.log('Viewing document:', document);
      console.log('Document keys:', Object.keys(document));
      console.log('Has encrypted:', !!document.encrypted);
      console.log('Has fileData:', !!document.fileData);
      console.log('Has fileUrl:', !!document.fileUrl);
      console.log('FileUrl value:', document.fileUrl);
      
      if (document.encrypted) {
        // Document is encrypted, try to decrypt it
        const passphrase = `${import.meta.env.VITE_SECRET_KEY || 'ml-secret'}:${userData.uid}`;
        const decryptedBytes = await decryptToBytes(
          document.encrypted.ciphertextB64,
          document.encrypted.ivB64,
          document.encrypted.saltB64,
          passphrase
        );

        const blob = new Blob([decryptedBytes], { type: document.fileType });
        const url = URL.createObjectURL(blob);

        window.open(url, '_blank');
        setTimeout(() => URL.revokeObjectURL(url), 10000);
      } else if (document.fileData && document.fileData.data && !document.fileData.isLargeFile) {
        // Document has base64 data (small files)
        console.log('Opening document from base64 data:', document.fileData.name);
        
        try {
          // Convert base64 to blob and create object URL
          const base64Data = document.fileData.data.split(',')[1]; // Remove data:image/png;base64, prefix
          const byteCharacters = atob(base64Data);
          const byteNumbers = new Array(byteCharacters.length);
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
          }
          const byteArray = new Uint8Array(byteNumbers);
          const blob = new Blob([byteArray], { type: document.fileData.type });
          const url = URL.createObjectURL(blob);
          
          // Open in new window
          const newWindow = window.open('', '_blank');
          if (newWindow) {
            newWindow.location.href = url;
            // Clean up the URL after 10 seconds
            setTimeout(() => URL.revokeObjectURL(url), 10000);
          } else {
            // Fallback: try to download the file
            const a = document.createElement('a');
            a.href = url;
            a.download = document.fileData.name || 'document';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
          }
        } catch (error) {
          console.error('Error opening base64 document:', error);
          toast({
            title: 'Error opening document',
            description: 'Failed to open the document. Please try downloading it instead.',
            variant: 'destructive'
          });
        }
      } else if (document.fileData && document.fileData.isLargeFile) {
        // Document is a large file (metadata only)
        console.log('Large file detected - file not stored in database');
        toast({
          title: 'Large file not available',
          description: `This file (${document.fileData.name}) is too large to store in the database. Please use a file smaller than 1MB or implement Firebase Storage for large files.`,
          variant: 'destructive'
        });
      } else if (document.fileUrl && document.fileUrl.startsWith('data:')) {
        // Document has a data URL (base64 encoded)
        console.log('Opening document from data URL');
        
        try {
          // Convert data URL to blob and create object URL
          const response = await fetch(document.fileUrl);
          const blob = await response.blob();
          const url = URL.createObjectURL(blob);
          
          // Open in new window
          const newWindow = window.open('', '_blank');
          if (newWindow) {
            newWindow.location.href = url;
            // Clean up the URL after 10 seconds
            setTimeout(() => URL.revokeObjectURL(url), 10000);
          } else {
            // Fallback: try to download the file
            const a = document.createElement('a');
            a.href = url;
            a.download = document.fileName || document.docType || 'document';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
          }
        } catch (error) {
          console.error('Error opening data URL document:', error);
          toast({
            title: 'Error opening document',
            description: 'Failed to open the document. Please try downloading it instead.',
            variant: 'destructive'
          });
        }
      } else if (document.fileUrl && document.fileUrl.startsWith('file://large/')) {
        // Document is a large file (metadata only)
        console.log('Large file detected - file not stored');
        toast({
          title: 'Large file not available',
          description: 'This file is too large to store in the database. Please use a file smaller than 1MB.',
          variant: 'destructive'
        });
      } else if (document.fileUrl && !document.fileUrl.startsWith('mock://')) {
        // Document has a real file URL
        console.log('Opening document from real URL:', document.fileUrl);
        window.open(document.fileUrl, '_blank');
      } else if (document.fileUrl && document.fileUrl.startsWith('mock://')) {
        // Document has a mock URL (old system)
        console.log('Document has mock URL - file not actually stored');
        toast({
          title: 'Document not available',
          description: 'This document was uploaded using an older system and the file is not available. Please re-upload this document to make it viewable.',
          variant: 'destructive'
        });
      } else {
        // Document has no encryption and no file URL
        console.log('Document has no viewable content');
        toast({
          title: 'Document not available',
          description: 'This document file is not available for viewing. Please ask the uploader to re-upload the document.',
          variant: 'destructive'
        });
      }
    } catch (error) {
      console.error('View error:', error);
      toast({
        title: 'Error',
        description: 'Failed to view document',
        variant: 'destructive'
      });
    }
  };

  const handleDownload = async (docData) => {
    try {
      console.log('Downloading document:', docData);
      
      if (docData.encrypted) {
        // Document is encrypted, try to decrypt it
        const passphrase = `${import.meta.env.VITE_SECRET_KEY || 'ml-secret'}:${userData.uid}`;
        const decryptedBytes = await decryptToBytes(
          docData.encrypted.ciphertextB64,
          docData.encrypted.ivB64,
          docData.encrypted.saltB64,
          passphrase
        );

        const blob = new Blob([decryptedBytes], { type: docData.fileType });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = docData.fileName || 'document';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

        URL.revokeObjectURL(url);
      } else if (docData.fileData && docData.fileData.data && !docData.fileData.isLargeFile) {
        // Document has base64 data (small files)
        console.log('Downloading document from base64 data:', docData.fileData.name);
        
        try {
          // Convert base64 to blob
          const base64Data = docData.fileData.data.split(',')[1]; // Remove data:image/png;base64, prefix
          const byteCharacters = atob(base64Data);
          const byteNumbers = new Array(byteCharacters.length);
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
          }
          const byteArray = new Uint8Array(byteNumbers);
          const blob = new Blob([byteArray], { type: docData.fileData.type });
          const url = URL.createObjectURL(blob);
          
          const a = document.createElement('a');
          a.href = url;
          a.download = docData.fileData.name || docData.docType || 'document';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        } catch (error) {
          console.error('Error downloading base64 document:', error);
          toast({
            title: 'Error downloading document',
            description: 'Failed to download the document.',
            variant: 'destructive'
          });
        }
      } else if (docData.fileData && docData.fileData.isLargeFile) {
        // Document is a large file (metadata only)
        console.log('Large file detected - file not stored in database');
        toast({
          title: 'Large file not available',
          description: `This file (${docData.fileData.name}) is too large to store in the database. Please use a file smaller than 1MB.`,
          variant: 'destructive'
        });
      } else if (docData.fileUrl && docData.fileUrl.startsWith('data:')) {
        // Document has a data URL (base64 encoded)
        console.log('Downloading document from data URL');
        
        try {
          // Convert data URL to blob
          const response = await fetch(docData.fileUrl);
          const blob = await response.blob();
          const url = URL.createObjectURL(blob);
          
          const a = document.createElement('a');
          a.href = url;
          a.download = docData.fileName || docData.docType || 'document';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        } catch (error) {
          console.error('Error downloading data URL document:', error);
          toast({
            title: 'Error downloading document',
            description: 'Failed to download the document.',
            variant: 'destructive'
          });
        }
      } else if (docData.fileUrl && docData.fileUrl.startsWith('file://large/')) {
        // Document is a large file (metadata only)
        console.log('Large file detected - file not stored');
        toast({
          title: 'Large file not available',
          description: 'This file is too large to store in the database. Please use a file smaller than 1MB.',
          variant: 'destructive'
        });
      } else if (docData.fileUrl && !docData.fileUrl.startsWith('mock://')) {
        // Document has a real file URL
        console.log('Downloading document from real URL:', docData.fileUrl);
        const a = document.createElement('a');
        a.href = docData.fileUrl;
        a.download = docData.fileName || docData.docType || 'document';
        a.target = '_blank';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } else if (docData.fileUrl && docData.fileUrl.startsWith('mock://')) {
        // Document has a mock URL (old system)
        console.log('Document has mock URL - file not actually stored');
        toast({
          title: 'Download not available',
          description: 'This document was uploaded using an older system and the file is not available. Please re-upload this document to make it downloadable.',
          variant: 'destructive'
        });
      } else {
        // Document has no encryption and no file URL
        console.log('Document has no downloadable content');
        toast({
          title: 'Download not available',
          description: 'This document file is not available for download. Please ask the uploader to re-upload the document.',
          variant: 'destructive'
        });
      }
    } catch (error) {
      console.error('Download error:', error);
      toast({
        title: 'Error',
        description: 'Failed to download document',
        variant: 'destructive'
      });
    }
  };

  const handleEdit = (doc) => {
    setEditDoc(doc);
    setEditDocType(doc.docType);
  };

  const createTestDocument = async () => {
    try {
      // Create a simple text file for testing
      const testContent = "This is a test document created at " + new Date().toISOString();
      const blob = new Blob([testContent], { type: 'text/plain' });
      const file = new File([blob], 'test-document.txt', { type: 'text/plain' });
      
      const documentData = {
        ownerUid: userData.uid,
        hospitalId: userData.hospitalId || 'test-hospital',
        doctorId: userData.uid,
        doctorName: userData.name || 'Test User',
        docType: 'Test Document',
        description: 'This is a test document to verify document viewing works',
        file: file,
        doctorAccess: true,
        uploadedBy: 'doctor',
        uploadDate: new Date()
      };

      console.log('Creating test document...');
      const { id, error } = await addDocument(documentData);
      
      if (error) {
        console.error('Test document creation failed:', error);
        toast({
          title: 'Test failed',
          description: error,
          variant: 'destructive'
        });
      } else {
        console.log('Test document created with ID:', id);
        toast({
          title: 'Test document created',
          description: 'A test document has been created. Please refresh the page to see it.',
        });
        // Reload documents
        loadDocuments();
      }
    } catch (error) {
      console.error('Test document creation error:', error);
      toast({
        title: 'Test failed',
        description: 'Failed to create test document',
        variant: 'destructive'
      });
    }
  };

  const handleSaveEdit = async () => {
    if (!editDoc) return;
    const { error } = await updateDocument(editDoc.id, {
      docType: editDocType
    });

    if (!error) {
      setDocuments((prev) =>
        prev.map((d) => (d.id === editDoc.id ? { ...d, docType: editDocType } : d))
      );
      toast({ title: 'Success', description: 'Document updated' });
      setEditDoc(null);
    } else {
      toast({ title: 'Error', description: error, variant: 'destructive' });
    }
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
  <h1 className="text-3xl font-extrabold text-white drop-shadow-md">Manage Documents</h1>
  <p className="text-white mt-2 text-lg font-semibold">View and manage your medical documents</p>
      </motion.div>

      {/* Search and Test */}
      <div className="flex space-x-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            id="search-documents"
            name="search-documents"
            placeholder="Search documents..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button 
          onClick={createTestDocument}
          variant="outline"
          className="whitespace-nowrap"
        >
          Create Test Document
        </Button>
      </div>

      {/* Document list */}
      {filteredDocuments.length > 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {filteredDocuments.map((document, index) => (
            <motion.div
              key={document.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <div className="space-y-2">
                <DocumentCard
                  document={document}
                  onToggleAccess={handleToggleAccess}
                  onDelete={handleDelete}
                  onView={handleView}
                  onDownload={handleDownload}
                  onEdit={handleEdit}
                  showAccessToggle={userData.role === 'migrant'} // ✅ only migrants toggle access
                />
                <p className="text-xs text-gray-500">
                  <span className="block bg-white text-blue-900 font-semibold rounded-lg px-3 py-2 shadow border border-blue-100 mt-2">
                    Hospital: {document.hospitalName} ({document.hospitalId})
                  </span>
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12">
          <div className="text-gray-500">
            <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <p>No documents found</p>
            <p className="text-sm mt-2">Upload or share your medical documents</p>
          </div>
        </motion.div>
      )}

      {/* Edit Dialog */}
      <Dialog open={!!editDoc} onOpenChange={() => setEditDoc(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Document Type</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              placeholder="Document Type"
              value={editDocType}
              onChange={(e) => setEditDocType(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button onClick={handleSaveEdit}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ManageDocuments;
