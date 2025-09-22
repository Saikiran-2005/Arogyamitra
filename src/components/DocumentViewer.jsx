import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Download, X, FileText, Image, File, ExternalLink } from 'lucide-react';
import { formatDate } from '../utils/formatDate';

const DocumentViewer = ({ document, isOpen, onClose }) => {
  const [loading, setLoading] = useState(false);

  if (!document) return null;

  const getFileIcon = (fileType) => {
    if (fileType?.startsWith('image/')) return Image;
    if (fileType?.includes('pdf')) return FileText;
    return File;
  };

  const getFileTypeColor = (fileType) => {
    if (fileType?.startsWith('image/')) return 'bg-green-100 text-green-800';
    if (fileType?.includes('pdf')) return 'bg-red-100 text-red-800';
    return 'bg-gray-100 text-gray-800';
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleDownload = () => {
    if (document.fileUrl) {
      const link = document.createElement('a');
      link.href = document.fileUrl;
      link.download = document.fileName || 'document';
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleOpenInNewWindow = () => {
    if (document.fileUrl) {
      window.open(document.fileUrl, '_blank', 'width=800,height=600,scrollbars=yes,resizable=yes');
    }
  };

  const FileIcon = getFileIcon(document.fileType);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center space-x-2">
              <FileIcon className="h-5 w-5" />
              <span>{document.docType}</span>
            </DialogTitle>
            <div className="flex items-center space-x-2">
              <Badge className={getFileTypeColor(document.fileType)}>
                {document.fileType?.split('/')[1]?.toUpperCase() || 'FILE'}
              </Badge>
              <Button variant="outline" size="sm" onClick={handleOpenInNewWindow}>
                <ExternalLink className="h-4 w-4 mr-2" />
                Open
              </Button>
              <Button variant="outline" size="sm" onClick={handleDownload}>
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
            </div>
          </div>
          <DialogDescription>
            View and manage your uploaded medical document
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Document Info */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
            <div>
              <p className="text-sm text-gray-600">Hospital</p>
              <p className="font-medium">{document.hospitalName}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Upload Date</p>
              <p className="font-medium">{formatDate(document.uploadDate)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">File Size</p>
              <p className="font-medium">{formatFileSize(document.fileSize)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Doctor Access</p>
              <Badge variant={document.doctorAccess ? "default" : "secondary"}>
                {document.doctorAccess ? "Enabled" : "Disabled"}
              </Badge>
            </div>
          </div>

          {/* Document Preview */}
          <div className="border rounded-lg overflow-hidden">
            <div className="flex flex-col items-center justify-center h-64 bg-gray-100 p-8">
              <FileIcon className="h-16 w-16 text-gray-400 mb-4" />
              <p className="text-gray-600 mb-2 text-lg font-medium">{document.fileName}</p>
              <p className="text-sm text-gray-500 mb-6">
                {document.fileType?.startsWith('image/') ? 'Image file' : 
                 document.fileType?.includes('pdf') ? 'PDF document' : 
                 'Document file'} • {formatFileSize(document.fileSize)}
              </p>
              <div className="flex space-x-3">
                <Button onClick={handleOpenInNewWindow} className="bg-primary">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Open in New Window
                </Button>
                <Button onClick={handleDownload} variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DocumentViewer;
