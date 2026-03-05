import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Loader2, UserPlus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface GuestAccountCreateProps {
  email: string;
  name: string;
  phone: string;
  address: string;
  county: string;
  city: string;
  landmarks: string;
  onAccountCreated?: () => void;
}

export const GuestAccountCreate = ({
  email,
  name,
  phone,
  address,
  county,
  city,
  landmarks,
  onAccountCreated,
}: GuestAccountCreateProps) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [isCreated, setIsCreated] = useState(false);

  const handleCreateAccount = async () => {
    if (password !== confirmPassword) {
      toast({
        title: 'Passwords do not match',
        variant: 'destructive',
      });
      return;
    }

    if (password.length < 6) {
      toast({
        title: 'Password too short',
        description: 'Password must be at least 6 characters',
        variant: 'destructive',
      });
      return;
    }

    setIsCreating(true);
    try {
      const nameParts = name.split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || '';

      // Check if currently anonymous — if so, link identity instead of signing up fresh
      const { data: { session } } = await supabase.auth.getSession();
      const isAnonymous = session?.user?.is_anonymous;

      if (isAnonymous) {
        // Update email and password on the anonymous user to convert to a permanent account
        const { error: updateError } = await supabase.auth.updateUser({
          email,
          password,
          data: { first_name: firstName, last_name: lastName },
        });
        if (updateError) throw updateError;

        // Update profile
        const { error: profileError } = await supabase
          .from('profiles')
          .upsert({
            id: session.user.id,
            first_name: firstName,
            last_name: lastName,
            phone,
            address,
            county,
            city,
            landmarks,
          });
        if (profileError) console.error('Profile update error:', profileError);
      } else {
        // Fresh sign-up (fallback)
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { first_name: firstName, last_name: lastName } },
        });
        if (authError) throw authError;

        if (authData.user) {
          await supabase.from('profiles').update({
            first_name: firstName, last_name: lastName, phone, address, county, city, landmarks,
          }).eq('id', authData.user.id);
        }
      }

      setIsCreated(true);
      toast({
        title: 'Account created! 🎉',
        description: 'Check your email to verify your account.',
      });
      onAccountCreated?.();
    } catch (error: any) {
      toast({
        title: 'Failed to create account',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setIsCreating(false);
    }
  };

  if (isCreated) {
    return (
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="pt-6">
          <div className="flex items-center gap-3">
            <CheckCircle className="h-8 w-8 text-primary" />
            <div>
              <p className="font-medium">Account Created!</p>
              <p className="text-sm text-muted-foreground">
                Check your email to verify and start enjoying member benefits.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <UserPlus className="h-5 w-5" />
          Save Your Details
        </CardTitle>
        <CardDescription>
          Create an account to track orders easily and enjoy faster checkout next time.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-muted/50 p-3 rounded-lg text-sm">
          <p className="font-medium">Account will be created with:</p>
          <p className="text-muted-foreground">Email: {email}</p>
          <p className="text-muted-foreground">Name: {name}</p>
        </div>
        
        <div className="space-y-3">
          <div>
            <Label htmlFor="password">Create Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 6 characters"
            />
          </div>
          <div>
            <Label htmlFor="confirmPassword">Confirm Password</Label>
            <Input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm your password"
            />
          </div>
        </div>

        <Button 
          onClick={handleCreateAccount} 
          disabled={isCreating || !password || !confirmPassword}
          className="w-full"
        >
          {isCreating ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Creating Account...
            </>
          ) : (
            'Create My Account'
          )}
        </Button>
      </CardContent>
    </Card>
  );
};
