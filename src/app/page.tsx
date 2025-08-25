
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Feather } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid email address.' }),
  password: z.string().min(1, { message: 'Password is required.' }),
});

const registerSchema = z
  .object({
    email: z.string().email({ message: 'Invalid email address.' }),
    password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match.",
    path: ['confirmPassword'],
  });

type LoginValues = z.infer<typeof loginSchema>;
type RegisterValues = z.infer<typeof registerSchema>;

// --- User "Database" Simulation using localStorage ---
const USERS_STORAGE_KEY = 'kavyaSrishtiUsers';

const getUsers = (): RegisterValues[] => {
  if (typeof window === 'undefined') return [];
  try {
    const users = localStorage.getItem(USERS_STORAGE_KEY);
    return users ? JSON.parse(users) : [];
  } catch (error) {
    console.error('Failed to parse users from localStorage', error);
    return [];
  }
};

const saveUsers = (users: RegisterValues[]) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch (error) {
    console.error('Failed to save users to localStorage', error);
  }
};
// ----------------------------------------------------

export default function AuthPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('register');

  useEffect(() => {
    // If the user is already authenticated, redirect them to the generate page
    if (localStorage.getItem('isAuthenticated')) {
      router.replace('/generate');
      return;
    }

    // Check if any user has registered to default to login tab
    const users = getUsers();
    if (users.length > 0) {
      setActiveTab('login');
    } else {
      setActiveTab('register');
    }
  }, [router]);

  const loginForm = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const registerForm = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: '', password: '', confirmPassword: '' },
  });

  const onLoginSubmit = (values: LoginValues) => {
    setIsSubmitting(true);
    
    setTimeout(() => {
        const users = getUsers();
        const foundUser = users.find(user => user.email === values.email);

        if (foundUser && foundUser.password === values.password) {
            toast({
                title: 'Login Successful',
                description: "Welcome back!",
            });
            localStorage.setItem('isAuthenticated', 'true');
            router.push('/generate');
        } else {
            toast({
                variant: 'destructive',
                title: 'Login Failed',
                description: 'Invalid email or password. Please try again or register.',
            });
        }
        setIsSubmitting(false);
    }, 500);
  };

  const onRegisterSubmit = (values: RegisterValues) => {
    setIsSubmitting(true);
    
    setTimeout(() => {
        const users = getUsers();
        const userExists = users.some(user => user.email === values.email);

        if (userExists) {
            toast({
                variant: 'destructive',
                title: 'Registration Failed',
                description: 'An account with this email already exists.',
            });
            setIsSubmitting(false);
            return;
        }

        const newUsers = [...users, values];
        saveUsers(newUsers);

        toast({
            title: 'Registration Successful',
            description: 'Your account has been created. You are now logged in.',
        });
        localStorage.setItem('isAuthenticated', 'true');
        router.push('/generate');
        setIsSubmitting(false);
    }, 500);
  };
  
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-background p-4 transition-colors">
      <div className="w-full max-w-md">
         <header className="flex flex-col items-center text-center mb-8">
            <div className="flex items-center gap-3">
            <Feather className="w-10 h-10 text-primary" />
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">KavyaSrishti</h1>
            </div>
            <p className="mt-2 text-lg text-muted-foreground">Login or create an account to start creating.</p>
        </header>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">Login</TabsTrigger>
            <TabsTrigger value="register">Register</TabsTrigger>
          </TabsList>
          <TabsContent value="login">
            <Card>
              <CardHeader>
                <CardTitle>Login</CardTitle>
                <CardDescription>Enter your credentials to access your account.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email">Email</Label>
                    <Input id="login-email" type="email" placeholder="m@example.com" {...loginForm.register('email')} />
                    {loginForm.formState.errors.email && <p className="text-sm text-destructive">{loginForm.formState.errors.email.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="login-password">Password</Label>
                    <Input id="login-password" type="password" {...loginForm.register('password')} />
                     {loginForm.formState.errors.password && <p className="text-sm text-destructive">{loginForm.formState.errors.password.message}</p>}
                  </div>
                  <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? 'Logging in...' : 'Login'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="register">
            <Card>
              <CardHeader>
                <CardTitle>Register</CardTitle>
                <CardDescription>Create a new account to get started.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="register-email">Email</Label>
                    <Input id="register-email" type="email" placeholder="m@example.com" {...registerForm.register('email')} />
                    {registerForm.formState.errors.email && <p className="text-sm text-destructive">{registerForm.formState.errors.email.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="register-password">Password</Label>
                    <Input id="register-password" type="password" {...registerForm.register('password')} />
                    {registerForm.formState.errors.password && <p className="text-sm text-destructive">{registerForm.formState.errors.password.message}</p>}
                  </div>
                   <div className="space-y-2">
                    <Label htmlFor="confirm-password">Confirm Password</Label>
                    <Input id="confirm-password" type="password" {...registerForm.register('confirmPassword')} />
                    {registerForm.formState.errors.confirmPassword && <p className="text-sm text-destructive">{registerForm.formState.errors.confirmPassword.message}</p>}
                  </div>
                  <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? 'Registering...' : 'Register'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
