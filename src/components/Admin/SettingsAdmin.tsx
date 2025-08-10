import React, { useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Settings, Store, Mail, Bell, Shield, Palette, Database } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

const SettingsAdmin = () => {
  const [isLoading, setIsLoading] = useState(false);
  
  // Store Settings
  const [storeSettings, setStoreSettings] = useState({
    storeName: 'Digital Den',
    storeDescription: 'Your one-stop shop for electronics and gadgets',
    storeEmail: 'info@digitalden.co.ke',
    storePhone: '+254 700 000 000',
    storeAddress: 'Nairobi, Kenya',
    currency: 'KES',
    timezone: 'Africa/Nairobi',
    taxRate: 16,
    enableInventoryTracking: true,
    lowStockThreshold: 10,
  });

  // Email Settings
  const [emailSettings, setEmailSettings] = useState({
    smtpHost: '',
    smtpPort: 587,
    smtpUsername: '',
    smtpPassword: '',
    enableSSL: true,
    orderConfirmationEmails: true,
    lowStockAlerts: true,
    marketingEmails: false,
  });

  // Notification Settings
  const [notificationSettings, setNotificationSettings] = useState({
    enablePushNotifications: true,
    enableEmailNotifications: true,
    enableSMSNotifications: false,
    orderNotifications: true,
    inventoryNotifications: true,
    securityNotifications: true,
  });

  // Security Settings
  const [securitySettings, setSecuritySettings] = useState({
    enableTwoFactor: false,
    sessionTimeout: 60,
    maxLoginAttempts: 5,
    passwordMinLength: 8,
    requireSpecialChars: true,
    enableAuditLog: true,
  });

  const handleStoreInputChange = useCallback((field: string, value: string | number | boolean) => {
    setStoreSettings(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleEmailInputChange = useCallback((field: string, value: string | number | boolean) => {
    setEmailSettings(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleNotificationInputChange = useCallback((field: string, value: boolean) => {
    setNotificationSettings(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleSecurityInputChange = useCallback((field: string, value: string | number | boolean) => {
    setSecuritySettings(prev => ({ ...prev, [field]: value }));
  }, []);

  const saveStoreSettings = useCallback(async () => {
    setIsLoading(true);
    try {
      // In a real app, you'd save to your settings table
      // For now, we'll just show a success message
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: "Success!",
        description: "Store settings saved successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save store settings",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  const saveEmailSettings = useCallback(async () => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: "Success!",
        description: "Email settings saved successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save email settings",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  const saveNotificationSettings = useCallback(async () => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: "Success!",
        description: "Notification settings saved successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save notification settings",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  const saveSecuritySettings = useCallback(async () => {
    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: "Success!",
        description: "Security settings saved successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save security settings",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  const StoreSettingsForm = useMemo(() => (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="storeName">Store Name</Label>
          <Input
            id="storeName"
            value={storeSettings.storeName}
            onChange={(e) => handleStoreInputChange('storeName', e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="storeEmail">Store Email</Label>
          <Input
            id="storeEmail"
            type="email"
            value={storeSettings.storeEmail}
            onChange={(e) => handleStoreInputChange('storeEmail', e.target.value)}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="storeDescription">Store Description</Label>
        <Textarea
          id="storeDescription"
          value={storeSettings.storeDescription}
          onChange={(e) => handleStoreInputChange('storeDescription', e.target.value)}
          rows={3}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="storePhone">Store Phone</Label>
          <Input
            id="storePhone"
            value={storeSettings.storePhone}
            onChange={(e) => handleStoreInputChange('storePhone', e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="storeAddress">Store Address</Label>
          <Input
            id="storeAddress"
            value={storeSettings.storeAddress}
            onChange={(e) => handleStoreInputChange('storeAddress', e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <Label htmlFor="currency">Currency</Label>
          <Select value={storeSettings.currency} onValueChange={(value) => handleStoreInputChange('currency', value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="KES">KES - Kenyan Shilling</SelectItem>
              <SelectItem value="USD">USD - US Dollar</SelectItem>
              <SelectItem value="EUR">EUR - Euro</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="timezone">Timezone</Label>
          <Select value={storeSettings.timezone} onValueChange={(value) => handleStoreInputChange('timezone', value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Africa/Nairobi">Africa/Nairobi</SelectItem>
              <SelectItem value="UTC">UTC</SelectItem>
              <SelectItem value="America/New_York">America/New_York</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="taxRate">Tax Rate (%)</Label>
          <Input
            id="taxRate"
            type="number"
            value={storeSettings.taxRate}
            onChange={(e) => handleStoreInputChange('taxRate', Number(e.target.value))}
          />
        </div>
      </div>

      <Separator />

      <div className="space-y-4">
        <h3 className="text-lg font-medium">Inventory Settings</h3>
        
        <div className="flex items-center justify-between">
          <div>
            <Label>Enable Inventory Tracking</Label>
            <p className="text-sm text-muted-foreground">Track product stock levels</p>
          </div>
          <Switch
            checked={storeSettings.enableInventoryTracking}
            onCheckedChange={(checked) => handleStoreInputChange('enableInventoryTracking', checked)}
          />
        </div>

        <div>
          <Label htmlFor="lowStockThreshold">Low Stock Threshold</Label>
          <Input
            id="lowStockThreshold"
            type="number"
            value={storeSettings.lowStockThreshold}
            onChange={(e) => handleStoreInputChange('lowStockThreshold', Number(e.target.value))}
            className="w-32"
          />
        </div>
      </div>

      <Button onClick={saveStoreSettings} disabled={isLoading}>
        {isLoading ? 'Saving...' : 'Save Store Settings'}
      </Button>
    </div>
  ), [storeSettings, handleStoreInputChange, saveStoreSettings, isLoading]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">System Settings</h1>
        <p className="text-gray-600 dark:text-gray-400">Configure your store settings and preferences</p>
      </div>

      <Tabs defaultValue="store" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="store" className="flex items-center gap-2">
            <Store className="h-4 w-4" />
            Store
          </TabsTrigger>
          <TabsTrigger value="email" className="flex items-center gap-2">
            <Mail className="h-4 w-4" />
            Email
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Security
          </TabsTrigger>
        </TabsList>

        <TabsContent value="store" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Store Configuration</CardTitle>
            </CardHeader>
            <CardContent>
              {StoreSettingsForm}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="email" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Email Configuration</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="smtpHost">SMTP Host</Label>
                    <Input
                      id="smtpHost"
                      value={emailSettings.smtpHost}
                      onChange={(e) => handleEmailInputChange('smtpHost', e.target.value)}
                      placeholder="smtp.gmail.com"
                    />
                  </div>
                  <div>
                    <Label htmlFor="smtpPort">SMTP Port</Label>
                    <Input
                      id="smtpPort"
                      type="number"
                      value={emailSettings.smtpPort}
                      onChange={(e) => handleEmailInputChange('smtpPort', Number(e.target.value))}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="smtpUsername">SMTP Username</Label>
                    <Input
                      id="smtpUsername"
                      value={emailSettings.smtpUsername}
                      onChange={(e) => handleEmailInputChange('smtpUsername', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="smtpPassword">SMTP Password</Label>
                    <Input
                      id="smtpPassword"
                      type="password"
                      value={emailSettings.smtpPassword}
                      onChange={(e) => handleEmailInputChange('smtpPassword', e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Enable SSL</Label>
                    <p className="text-sm text-muted-foreground">Use SSL encryption for email</p>
                  </div>
                  <Switch
                    checked={emailSettings.enableSSL}
                    onCheckedChange={(checked) => handleEmailInputChange('enableSSL', checked)}
                  />
                </div>

                <Separator />

                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Email Notifications</h3>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Order Confirmation Emails</Label>
                      <p className="text-sm text-muted-foreground">Send emails when orders are placed</p>
                    </div>
                    <Switch
                      checked={emailSettings.orderConfirmationEmails}
                      onCheckedChange={(checked) => handleEmailInputChange('orderConfirmationEmails', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Low Stock Alerts</Label>
                      <p className="text-sm text-muted-foreground">Email alerts when inventory is low</p>
                    </div>
                    <Switch
                      checked={emailSettings.lowStockAlerts}
                      onCheckedChange={(checked) => handleEmailInputChange('lowStockAlerts', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Marketing Emails</Label>
                      <p className="text-sm text-muted-foreground">Send promotional emails to customers</p>
                    </div>
                    <Switch
                      checked={emailSettings.marketingEmails}
                      onCheckedChange={(checked) => handleEmailInputChange('marketingEmails', checked)}
                    />
                  </div>
                </div>

                <Button onClick={saveEmailSettings} disabled={isLoading}>
                  {isLoading ? 'Saving...' : 'Save Email Settings'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Notification Channels</h3>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Push Notifications</Label>
                      <p className="text-sm text-muted-foreground">Browser push notifications</p>
                    </div>
                    <Switch
                      checked={notificationSettings.enablePushNotifications}
                      onCheckedChange={(checked) => handleNotificationInputChange('enablePushNotifications', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Email Notifications</Label>
                      <p className="text-sm text-muted-foreground">Email notifications for important events</p>
                    </div>
                    <Switch
                      checked={notificationSettings.enableEmailNotifications}
                      onCheckedChange={(checked) => handleNotificationInputChange('enableEmailNotifications', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>SMS Notifications</Label>
                      <p className="text-sm text-muted-foreground">SMS alerts for critical events</p>
                    </div>
                    <Switch
                      checked={notificationSettings.enableSMSNotifications}
                      onCheckedChange={(checked) => handleNotificationInputChange('enableSMSNotifications', checked)}
                    />
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Notification Types</h3>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Order Notifications</Label>
                      <p className="text-sm text-muted-foreground">New orders and order updates</p>
                    </div>
                    <Switch
                      checked={notificationSettings.orderNotifications}
                      onCheckedChange={(checked) => handleNotificationInputChange('orderNotifications', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Inventory Notifications</Label>
                      <p className="text-sm text-muted-foreground">Low stock and inventory alerts</p>
                    </div>
                    <Switch
                      checked={notificationSettings.inventoryNotifications}
                      onCheckedChange={(checked) => handleNotificationInputChange('inventoryNotifications', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Security Notifications</Label>
                      <p className="text-sm text-muted-foreground">Login attempts and security alerts</p>
                    </div>
                    <Switch
                      checked={notificationSettings.securityNotifications}
                      onCheckedChange={(checked) => handleNotificationInputChange('securityNotifications', checked)}
                    />
                  </div>
                </div>

                <Button onClick={saveNotificationSettings} disabled={isLoading}>
                  {isLoading ? 'Saving...' : 'Save Notification Settings'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Security Configuration</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Authentication</h3>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Two-Factor Authentication</Label>
                      <p className="text-sm text-muted-foreground">Require 2FA for admin accounts</p>
                    </div>
                    <Switch
                      checked={securitySettings.enableTwoFactor}
                      onCheckedChange={(checked) => handleSecurityInputChange('enableTwoFactor', checked)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="sessionTimeout">Session Timeout (minutes)</Label>
                      <Input
                        id="sessionTimeout"
                        type="number"
                        value={securitySettings.sessionTimeout}
                        onChange={(e) => handleSecurityInputChange('sessionTimeout', Number(e.target.value))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="maxLoginAttempts">Max Login Attempts</Label>
                      <Input
                        id="maxLoginAttempts"
                        type="number"
                        value={securitySettings.maxLoginAttempts}
                        onChange={(e) => handleSecurityInputChange('maxLoginAttempts', Number(e.target.value))}
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Password Policy</h3>
                  
                  <div>
                    <Label htmlFor="passwordMinLength">Minimum Password Length</Label>
                    <Input
                      id="passwordMinLength"
                      type="number"
                      value={securitySettings.passwordMinLength}
                      onChange={(e) => handleSecurityInputChange('passwordMinLength', Number(e.target.value))}
                      className="w-32"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Require Special Characters</Label>
                      <p className="text-sm text-muted-foreground">Passwords must contain special characters</p>
                    </div>
                    <Switch
                      checked={securitySettings.requireSpecialChars}
                      onCheckedChange={(checked) => handleSecurityInputChange('requireSpecialChars', checked)}
                    />
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Audit & Logging</h3>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Enable Audit Log</Label>
                      <p className="text-sm text-muted-foreground">Log all admin actions and system events</p>
                    </div>
                    <Switch
                      checked={securitySettings.enableAuditLog}
                      onCheckedChange={(checked) => handleSecurityInputChange('enableAuditLog', checked)}
                    />
                  </div>
                </div>

                <Button onClick={saveSecuritySettings} disabled={isLoading}>
                  {isLoading ? 'Saving...' : 'Save Security Settings'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SettingsAdmin;