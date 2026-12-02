'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api';
import Cookies from 'js-cookie';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { toast } from 'sonner';
import { Loader2, User, Shield } from 'lucide-react';

export default function ProfilPage() {
  const { user } = useAuth();
  
  // State pour les infos
  const [profileForm, setProfileForm] = useState({
    nom: '', prenom: '', fonction: '', telephone: ''
  });
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  // State pour le mot de passe
  const [passwordForm, setPasswordForm] = useState({
    current_password: '', new_password: '', confirm_password: ''
  });
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileForm({
        nom: user.nom || '',
        prenom: user.prenom || '',
        fonction: user.fonction || '',
        telephone: user.telephone || '',
      });
    }
  }, [user]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdatingProfile(true);
    try {
      const { data } = await api.patch('/profiles/me', profileForm);
      
      // Mettre à jour le cookie pour que le Header reflète les changements
      Cookies.set('it_reports_user', JSON.stringify(data), { expires: 1, path: '/' });
      toast.success('Profil mis à jour avec succès');
      
      // Rechargement léger pour rafraîchir l'UI globale
      window.location.reload(); 
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erreur lors de la mise à jour');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      return toast.error('Les nouveaux mots de passe ne correspondent pas');
    }
    setIsUpdatingPassword(true);
    try {
      await api.patch('/profiles/me/password', {
        current_password: passwordForm.current_password,
        new_password: passwordForm.new_password,
      });
      toast.success('Mot de passe mis à jour avec succès');
      setPasswordForm({ current_password: '', new_password: '', confirm_password: '' });
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erreur lors du changement de mot de passe');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  return (
    <div className="w-full min-w-0 max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Mon Profil</h1>
        <p className="mt-1 text-sm text-slate-500 sm:text-base">Gérez vos informations personnelles et votre sécurité.</p>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
        {/* Formulaire Profil */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><User className="h-5 w-5 text-primary"/> Informations</CardTitle>
            <CardDescription>Mettez à jour vos informations de contact.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="space-y-2">
                <Label>Email (non modifiable)</Label>
                <Input value={user?.email || ''} disabled className="bg-slate-50" />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Prénom</Label>
                  <Input required value={profileForm.prenom} onChange={e => setProfileForm({...profileForm, prenom: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>Nom</Label>
                  <Input required value={profileForm.nom} onChange={e => setProfileForm({...profileForm, nom: e.target.value})} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Fonction</Label>
                <Input required value={profileForm.fonction} onChange={e => setProfileForm({...profileForm, fonction: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Téléphone</Label>
                <Input value={profileForm.telephone} onChange={e => setProfileForm({...profileForm, telephone: e.target.value})} placeholder="Optionnel" />
              </div>
              <Button type="submit" className="w-full sm:w-auto" disabled={isUpdatingProfile}>
                {isUpdatingProfile && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Enregistrer
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Formulaire Mot de passe */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Shield className="h-5 w-5 text-primary"/> Sécurité</CardTitle>
            <CardDescription>Modifiez votre mot de passe.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <div className="space-y-2">
                <Label>Mot de passe actuel</Label>
                <Input type="password" required value={passwordForm.current_password} onChange={e => setPasswordForm({...passwordForm, current_password: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Nouveau mot de passe</Label>
                <Input type="password" required minLength={8} value={passwordForm.new_password} onChange={e => setPasswordForm({...passwordForm, new_password: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Confirmer le nouveau mot de passe</Label>
                <Input type="password" required minLength={8} value={passwordForm.confirm_password} onChange={e => setPasswordForm({...passwordForm, confirm_password: e.target.value})} />
              </div>
              <Button type="submit" className="w-full sm:w-auto" disabled={isUpdatingPassword}>
                {isUpdatingPassword && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Mettre à jour le mot de passe
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
