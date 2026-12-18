export type Role = 'admin' | 'viewer' | 'technicien';

export interface UserProfile {
  id: string;
  email: string;
  nom: string;
  prenom: string;
  fonction: string;
  role: Role;
  telephone?: string;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
  user: { id: string; email: string };
  profile: UserProfile;
}

export interface Secteur {
  id: string;
  nom: string;
  description?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  created_at: string;
}

export interface Site {
  id: string;
  secteur_id: string;
  nom: string;
  description?: string | null;
  latitude: number;
  longitude: number;
  created_at: string;
}

export interface Chantier {
  id: string;
  titre: string;
  description?: string;
  priorite: 'basse' | 'moyenne' | 'haute' | 'critique';
  statut: 'termine' | 'en_cours' | 'en_retard' | 'bloque';
  statut_effectif?: string;
  date_debut: string;
  date_fin?: string | null;
  responsable_id: string;
  secteur_id?: string | null;
  site_id?: string | null;
  responsable?: { id: string; nom: string; prenom: string };
  secteur?: { id: string; nom: string } | null;
  site?: { id: string; nom: string } | null;
  membres?: { profile: { id: string; nom: string; prenom: string } }[];
}

export interface Rapport {
  id: string;
  auteur_id: string;
  chantier_id?: string | null;
  type: 'individuel' | 'collectif';
  secteur_id: string;
  date_execution: string;
  date_soumission: string;
  description_travaux: string;
  resultat_obtenu: string;
  blocages?: string;
  pieces_utilisees?: string;
  prochaine_action?: string;
  observation?: string;
  statut: 'termine' | 'en_cours' | 'bloque';
  deleted_at?: string | null;
  auteur?: { id: string; nom: string; prenom: string };
  secteur?: { id: string; nom: string };
  chantier?: { id: string; titre: string } | null;
}

export interface Materiel {
  id: string;
  nom: string;
}

export interface MaterielUsageSummary {
  materiel_id: string;
  materiel_nom: string;
  unite: 'piece' | 'metre';
  quantite_totale: number;
  nombre_rapports: number;
}

export interface RapportDetail extends Rapport {
  images?: { id: string; nom_fichier: string; largeur: number | null; hauteur: number | null; storage_path: string }[];
  sites?: { site: { id: string; nom: string } }[];
  participants?: { profile: { id: string; nom: string; prenom: string } }[];
  materiels_utilises?: {
    id: string;
    quantite: number;
    unite: 'piece' | 'metre';
    materiel: { id: string; nom: string } | null;
  }[];
}
