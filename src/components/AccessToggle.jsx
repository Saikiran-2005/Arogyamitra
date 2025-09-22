import React from 'react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Shield, ShieldOff } from 'lucide-react';

const AccessToggle = ({ isEnabled, onToggle, label = "Doctor Access" }) => {
  return (
    <div className="flex items-center space-x-3">
      {isEnabled ? (
        <Shield className="h-5 w-5 text-green-600" />
      ) : (
        <ShieldOff className="h-5 w-5 text-red-600" />
      )}
      <div className="flex items-center space-x-2">
        <Switch
          id="access-toggle"
          checked={isEnabled}
          onCheckedChange={onToggle}
        />
        <Label htmlFor="access-toggle" className="text-sm font-medium">
          {label}
        </Label>
      </div>
      <span className={`text-xs px-2 py-1 rounded-full ${
        isEnabled 
          ? 'bg-green-100 text-green-800' 
          : 'bg-red-100 text-red-800'
      }`}>
        {isEnabled ? 'Enabled' : 'Disabled'}
      </span>
    </div>
  );
};

export default AccessToggle;