import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Hospital, Plus, Search, Copy, Check } from 'lucide-react';
import { addHospital, getHospitals } from '../../firebase/firestoreService';
import { generateHospitalId } from '../../utils/generateId';
import { toast } from '@/hooks/use-toast';

const ManageHospitals = () => {
  const [hospitals, setHospitals] = useState([]);
  const [filteredHospitals, setFilteredHospitals] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    hospitalName: '',
    hospitalId: ''
  });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState('');

  useEffect(() => {
    loadHospitals();
  }, []);

  useEffect(() => {
    filterHospitals();
  }, [hospitals, searchTerm]);

  const loadHospitals = async () => {
    const { hospitals, error } = await getHospitals();
    if (!error) {
      setHospitals(hospitals);
    }
  };

  const filterHospitals = () => {
    if (!searchTerm) {
      setFilteredHospitals(hospitals);
    } else {
      const filtered = hospitals.filter(hospital =>
        hospital.hospitalName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        hospital.hospitalId.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredHospitals(filtered);
    }
  };

  const handleGenerateId = () => {
    const newId = generateHospitalId();
    setFormData({
      ...formData,
      hospitalId: newId
    });
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.hospitalName || !formData.hospitalId) {
      toast({
        title: "Error",
        description: "Please fill in all fields",
        variant: "destructive",
      });
      return;
    }

    // Check if hospital ID already exists
    const existingHospital = hospitals.find(h => h.hospitalId === formData.hospitalId);
    if (existingHospital) {
      toast({
        title: "Error",
        description: "Hospital ID already exists",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    const { error } = await addHospital(formData);

    if (error) {
      toast({
        title: "Error",
        description: error,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Success",
        description: "Hospital added successfully",
      });
      
      setFormData({ hospitalName: '', hospitalId: '' });
      setDialogOpen(false);
      loadHospitals();
    }

    setLoading(false);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(''), 2000);
    toast({
      title: "Copied",
      description: "Hospital ID copied to clipboard",
    });
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-start"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manage Hospitals</h1>
          <p className="text-gray-600 mt-2">Add and manage hospital registrations</p>
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Hospital
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Hospital</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="hospitalName">Hospital Name</Label>
                <Input
                  id="hospitalName"
                  name="hospitalName"
                  placeholder="Enter hospital name"
                  value={formData.hospitalName}
                  onChange={handleChange}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="hospitalId">Hospital ID</Label>
                <div className="flex space-x-2">
                  <Input
                    id="hospitalId"
                    name="hospitalId"
                    placeholder="Hospital ID"
                    value={formData.hospitalId}
                    onChange={handleChange}
                    required
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleGenerateId}
                  >
                    Generate
                  </Button>
                </div>
                <p className="text-sm text-gray-500">
                  This ID will be used by doctors during registration
                </p>
              </div>
              
              <div className="flex space-x-2">
                <Button type="submit" disabled={loading} className="flex-1">
                  {loading ? 'Adding...' : 'Add Hospital'}
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setDialogOpen(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </motion.div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          placeholder="Search hospitals..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Hospitals List */}
      {filteredHospitals.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHospitals.map((hospital, index) => (
            <motion.div
              key={hospital.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Hospital className="h-6 w-6 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-lg font-semibold">
                          {hospital.hospitalName}
                        </CardTitle>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-600">Hospital ID</span>
                      <div className="flex items-center space-x-2">
                        <Badge variant="secondary" className="font-mono">
                          {hospital.hospitalId}
                        </Badge>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => copyToClipboard(hospital.hospitalId)}
                          className="h-8 w-8 p-0"
                        >
                          {copiedId === hospital.hospitalId ? (
                            <Check className="h-3 w-3 text-green-600" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </Button>
                      </div>
                    </div>
                    
                    <div className="text-xs text-gray-500">
                      Doctors use this ID to register and access patient documents
                    </div>
                  </div>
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
          <Hospital className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">
            {searchTerm ? `No hospitals found matching "${searchTerm}"` : 'No hospitals registered yet'}
          </p>
          <p className="text-sm text-gray-400 mt-2">
            Add your first hospital to get started
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default ManageHospitals;