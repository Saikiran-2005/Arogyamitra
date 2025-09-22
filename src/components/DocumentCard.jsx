import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { FileText, Download, Edit2, Trash2, Eye, User, Stethoscope } from 'lucide-react';
import { formatDateShort } from '../utils/formatDate';

const DocumentCard = ({ 
  document, 
  onToggleAccess, 
  onEdit, 
  onDelete, 
  onView,
  onDownload,
  showAccessToggle = false,
  readOnly = false,
  showViewButton = true
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="h-full"
    >
      <Card className="h-full flex flex-col">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-2">
              <FileText className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg font-semibold truncate">
                {document.docType}
              </CardTitle>
            </div>
            <Badge variant="secondary" className="text-xs">
              {formatDateShort(document.uploadDate)}
            </Badge>
          </div>
        </CardHeader>
        
        <CardContent className="flex-1 flex flex-col justify-between">
          <div className="space-y-3">
            {document.hospitalName && (
              <div>
                <p className="text-sm text-gray-600">Hospital</p>
                <p className="font-medium">{document.hospitalName}</p>
              </div>
            )}
            
            {/* Mock URL Warning */}
            {document.fileUrl && document.fileUrl.startsWith('mock://') && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <div className="flex items-center space-x-2">
                  <div className="h-2 w-2 bg-yellow-500 rounded-full"></div>
                  <p className="text-sm text-yellow-800 font-medium">
                    File not available
                  </p>
                </div>
                <p className="text-xs text-yellow-700 mt-1">
                  This document needs to be re-uploaded to be viewable
                </p>
              </div>
            )}
            
            {/* Large File Warning */}
            {(document.fileData && document.fileData.isLargeFile) || (document.fileUrl && document.fileUrl.startsWith('file://large/')) && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <div className="flex items-center space-x-2">
                  <div className="h-2 w-2 bg-red-500 rounded-full"></div>
                  <p className="text-sm text-red-800 font-medium">
                    File too large
                  </p>
                </div>
                <p className="text-xs text-red-700 mt-1">
                  This file is too large to store in the database. Please use a file smaller than 1MB.
                </p>
              </div>
            )}
            
            {document.uploadedBy && (
              <div className="flex items-center space-x-2">
                {document.uploadedBy === 'doctor' ? (
                  <>
                    <Stethoscope className="h-4 w-4 text-blue-600" />
                    <span className="text-sm text-blue-600 font-medium">
                      Uploaded by Dr. {document.doctorName || 'Doctor'}
                    </span>
                  </>
                ) : (
                  <>
                    <User className="h-4 w-4 text-gray-600" />
                    <span className="text-sm text-gray-600">Uploaded by you</span>
                  </>
                )}
              </div>
            )}
            
            {showAccessToggle && (
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Doctor Access</span>
                <Switch
                  checked={document.doctorAccess}
                  onCheckedChange={() => onToggleAccess(document.id, !document.doctorAccess)}
                />
              </div>
            )}
          </div>
          
          <div className="flex space-x-2 mt-4">
            {showViewButton && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onView(document)}
                className="flex-1"
              >
                <Eye className="h-4 w-4 mr-2" />
                {document.fileUrl && document.fileUrl.startsWith('mock://') ? 'Re-upload' : 
                 (document.fileData && document.fileData.isLargeFile) || (document.fileUrl && document.fileUrl.startsWith('file://large/')) ? 'Too Large' : 'View'}
              </Button>
            )}
            
            {onDownload && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onDownload(document)}
              >
                <Download className="h-4 w-4" />
              </Button>
            )}
            
            {!readOnly && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onEdit(document)}
                >
                  <Edit2 className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onDelete(document.id)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default DocumentCard;