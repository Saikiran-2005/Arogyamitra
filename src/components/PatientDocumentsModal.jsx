import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { 
  FileText, 
  Shield, 
  ShieldOff, 
  Eye, 
  Download,
  Calendar,
  X,
  User,
  Stethoscope
} from 'lucide-react';
import { formatDate } from '../utils/formatDate';
import { decryptToBytes } from '../utils/crypto';

const PatientDocumentsModal = ({ patient, trigger }) => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [accessDeniedOpen, setAccessDeniedOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const loadDocuments = async () => {
    if (!patient?.documents) return;
    
    setLoading(true);
    // Use the hospital-specific documents already included in patient object
    // Filter to only show documents with doctor access
    const accessibleDocs = patient.documents.filter(doc => doc.doctorAccess === true);
    setDocuments(accessibleDocs);
    setLoading(false);
  };

  useEffect(() => {
    if (open) {
      loadDocuments();
    }
  }, [open, patient]);

  const handleScroll = (e) => {
    const scrollTop = e.target.scrollTop;
    setShowScrollTop(scrollTop > 200);
  };

  const scrollToTop = () => {
    const scrollContainer = document.querySelector('.modal-scroll-container');
    if (scrollContainer) {
      scrollContainer.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const scrollToDocuments = () => {
    const documentsSection = document.querySelector('.documents-section');
    if (documentsSection) {
      documentsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleViewDocument = async (document) => {
    console.log('Attempting to view document:', document);
    console.log('Document doctorAccess:', document.doctorAccess);
    console.log('Document keys:', Object.keys(document));
    console.log('Has encrypted:', !!document.encrypted);
    console.log('Has fileData:', !!document.fileData);
    console.log('Has fileUrl:', !!document.fileUrl);
    console.log('FileUrl value:', document.fileUrl);
    
    if (document.doctorAccess) {
      // Document has doctor access - decrypt and open it
      try {
        if (document.encrypted) {
          console.log('Decrypting document for doctor view...');
          console.log('Encrypted data:', document.encrypted);
          
          // Use patient's UID for decryption (since the document was encrypted with patient's key)
          const passphrase = `${import.meta.env.VITE_SECRET_KEY || 'ml-secret'}:${patient.id}`;
          console.log('Using passphrase for decryption:', passphrase);
          
          try {
            const decryptedBytes = await decryptToBytes(
              document.encrypted.ciphertextB64,
              document.encrypted.ivB64,
              document.encrypted.saltB64,
              passphrase
            );

            const blob = new Blob([decryptedBytes], { type: document.fileType });
            const url = URL.createObjectURL(blob);

            console.log('Opening decrypted document:', url);
            window.open(url, '_blank');
            
            // Clean up the URL after 10 seconds
            setTimeout(() => URL.revokeObjectURL(url), 10000);
          } catch (decryptError) {
            console.error('Decryption failed:', decryptError);
            alert('Failed to decrypt document. The document may be corrupted or the encryption key may be incorrect.');
            return;
          }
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
            alert('Failed to open the document. Please try downloading it instead.');
          }
        } else if (document.fileData && document.fileData.isLargeFile) {
          // Document is a large file (metadata only)
          console.log('Large file detected - file not stored in database');
          alert(`This file (${document.fileData.name}) is too large to store in the database. Please use a file smaller than 1MB.`);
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
            alert('Failed to open the document. Please try downloading it instead.');
          }
        } else if (document.fileUrl && document.fileUrl.startsWith('file://large/')) {
          // Document is a large file (metadata only)
          console.log('Large file detected - file not stored');
          alert('This file is too large to store in the database. Please use a file smaller than 1MB.');
        } else if (document.fileUrl && !document.fileUrl.startsWith('mock://')) {
          // Document has a real file URL
          console.log('Opening document from real URL:', document.fileUrl);
          window.open(document.fileUrl, '_blank');
        } else if (document.fileUrl && document.fileUrl.startsWith('mock://')) {
          // Document has a mock URL (old system)
          console.log('Document has mock URL - file not actually stored');
          alert('This document was uploaded using an older system and the file is not available. Please ask the patient to re-upload this document to make it viewable.');
        } else {
          console.log('Document file not found');
          alert('Document file not available for viewing. Please contact the patient to re-upload the document.');
        }
      } catch (error) {
        console.error('Decryption error:', error);
        alert('Failed to decrypt document. Please contact the patient to verify the document is still accessible.');
      }
    } else {
      // Document doesn't have doctor access - show access denied dialog
      console.log('Document access denied - showing dialog');
      setSelectedDoc(document);
      setAccessDeniedOpen(true);
    }
  };

  const stats = {
    total: patient?.documents?.length || 0,
    accessible: documents.length, // All documents shown have doctor access
    restricted: (patient?.documents?.length || 0) - documents.length
  };

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          {trigger}
        </DialogTrigger>
        <DialogContent className="max-w-7xl w-[98vw] h-[95vh] flex flex-col overflow-hidden">
          <DialogHeader className="flex-shrink-0">
            <DialogTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <FileText className="h-5 w-5" />
                <span>Documents for {patient?.name}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setOpen(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </DialogTitle>
          </DialogHeader>

          <div 
            className="flex-1 overflow-y-auto space-y-6 pr-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 min-h-0 modal-scroll-container"
            onScroll={handleScroll}
            style={{ maxHeight: 'calc(95vh - 180px)' }}
          >
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Card className="bg-blue-50 border-blue-200 hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center">
                      <FileText className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-blue-800 mb-1">Total Documents</p>
                      <p className="text-3xl font-bold text-blue-900">{stats.total}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-green-50 border-green-200 hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <div className="h-12 w-12 rounded-lg bg-green-100 flex items-center justify-center">
                      <Shield className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-green-800 mb-1">Accessible</p>
                      <p className="text-3xl font-bold text-green-900">{stats.accessible}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-orange-50 border-orange-200 hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <div className="h-12 w-12 rounded-lg bg-orange-100 flex items-center justify-center">
                      <ShieldOff className="h-6 w-6 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-orange-800 mb-1">Restricted</p>
                      <p className="text-3xl font-bold text-orange-900">{stats.restricted}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Documents List */}
            {loading ? (
              <div className="flex justify-center items-center h-32">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : documents.length > 0 ? (
              <div className="space-y-4 documents-section">
                <div className="sticky top-0 bg-white py-4 border-b border-gray-200 z-10">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-xl text-gray-900">
                        Accessible Documents ({documents.length})
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        Scroll down to view all documents • Click "View Document" to open files
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-500">
                        <span className="font-medium text-green-600">{stats.accessible}</span> of <span className="font-medium">{stats.total}</span> accessible
                      </div>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pb-4">
                  {documents.length > 5 && (
                    <div className="col-span-full bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                        <p className="text-sm text-blue-800 font-medium">
                          {documents.length} documents available - scroll down to view all
                        </p>
                      </div>
                    </div>
                  )}
                  {documents.map((document, index) => (
                    <motion.div
                      key={document.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="col-span-1"
                    >
                      <Card className="hover:shadow-lg transition-all duration-300 h-full">
                        <CardContent className="p-6">
                          <div className="flex flex-col h-full">
                            <div className="flex items-start space-x-4 mb-4">
                              <div className="h-12 w-12 rounded-lg flex items-center justify-center bg-green-100 flex-shrink-0">
                                <Shield className="h-6 w-6 text-green-600" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h4 className="font-semibold text-lg text-gray-900 mb-2">
                                  {document.docType}
                                </h4>
                                <div className="space-y-2">
                                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                                    <Calendar className="h-4 w-4" />
                                    <span>Uploaded: {formatDate(document.uploadDate)}</span>
                                  </div>
                                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                                    {document.uploadedBy === 'doctor' ? (
                                      <>
                                        <Stethoscope className="h-4 w-4" />
                                        <span>Uploaded by Dr. {document.doctorName}</span>
                                      </>
                                    ) : (
                                      <>
                                        <User className="h-4 w-4" />
                                        <span>Uploaded by patient</span>
                                      </>
                                    )}
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    <Badge 
                                      variant="default"
                                      className="text-xs bg-green-100 text-green-800 px-3 py-1"
                                    >
                                      <Shield className="h-3 w-3 mr-1" />
                                      Access Granted
                                    </Badge>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="mt-auto">
                              <Button
                                size="sm"
                                onClick={() => handleViewDocument(document)}
                                className="w-full flex items-center justify-center space-x-2 bg-green-600 hover:bg-green-700 text-white"
                              >
                                <Eye className="h-4 w-4" />
                                <span>View Document</span>
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
                <div className="h-4"></div> {/* Bottom spacing */}
              </div>
            ) : (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No accessible documents found</p>
                <p className="text-sm text-gray-400 mt-2">
                  This patient hasn't enabled doctor access for any documents yet
                </p>
              </div>
            )}
          </div>
          
          {/* Footer with navigation buttons */}
          <div className="flex-shrink-0 border-t border-gray-200 p-4 bg-gray-50">
            <div className="flex justify-between items-center">
              <div className="flex space-x-2">
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={scrollToTop}
                  className={`flex items-center space-x-2 transition-opacity ${
                    showScrollTop ? 'opacity-100' : 'opacity-0 pointer-events-none'
                  }`}
                >
                  <span>↑</span>
                  <span>Back to Top</span>
                </Button>
                {documents.length > 0 && (
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={scrollToDocuments}
                    className="flex items-center space-x-2"
                  >
                    <FileText className="h-4 w-4" />
                    <span>Go to Documents</span>
                  </Button>
                )}
              </div>
              <Button 
                variant="outline" 
                onClick={() => setOpen(false)}
                className="flex items-center space-x-2"
              >
                <X className="h-4 w-4" />
                <span>Close</span>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Access Denied Dialog */}
      <AlertDialog open={accessDeniedOpen} onOpenChange={setAccessDeniedOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center space-x-2">
              <ShieldOff className="h-5 w-5 text-orange-600" />
              <span>Access Restricted</span>
            </AlertDialogTitle>
            <AlertDialogDescription>
              This document ({selectedDoc?.docType}) has restricted access. The patient has not enabled doctor access for this document. You cannot view this document at this time.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={() => setAccessDeniedOpen(false)}>
              Understood
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default PatientDocumentsModal;
