export interface Education {
  diplome: string;
  etablissement: string;
  annee: string;
}

export interface Experience {
  poste: string;
  entreprise: string;
  duree: string;
  description: string;
}

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: 'candidat' | 'entreprise' | 'admin';
  telephone: string;
  adresse: string;
  date_naissance: string | null;
  photo: string | null;
  titre: string;
  bio: string;
  competences: string[];
  formation: Education[];
  experience: Experience[];
  cv: string | null;
  linkedin: string;
  github: string;
  is_suspended: boolean;
}

export interface Company {
  id: number;
  user: number;
  nom: string;
  description: string;
  secteur: string;
  site_web: string;
  adresse: string;
  ville: string;
  logo: string | null;
  taille: string;
  date_creation: string | null;
}

export interface Job {
  id: number;
  company: Company;
  titre: string;
  description: string;
  type_offre: 'stage' | 'emploi' | 'alternance';
  domaine: string;
  competences_requises: string[];
  localisation: string;
  salaire_min: number | null;
  salaire_max: number | null;
  date_debut: string | null;
  duree: string;
  status: string;
  created_at: string;
}

export interface Application {
  id: number;
  candidat: User;
  job: Job;
  lettre_motivation: string;
  cv: string | null;
  status: 'en_attente' | 'en_cours' | 'preselectionne' | 'accepte' | 'refuse';
  notes_entreprise: string;
  created_at: string;
  updated_at: string;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface Stats {
  total_users: number;
  total_candidats: number;
  total_entreprises: number;
  total_jobs: number;
  jobs_stage: number;
  jobs_emploi: number;
  total_applications: number;
  applications_by_status: Record<string, number>;
}
