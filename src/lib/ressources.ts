export type Ligne = { id: number; name?: string; [champ: string]: unknown };
export type Donnees = Record<string, Ligne[]>;

export interface Champ {
  cle: string;
  label: string;
  type?: 'number' | 'email' | 'password';
  source?: string;
  choix?: string[];
  facultatif?: boolean;
  min?: number;
  max?: number;
}

export interface Section {
  route: string;
  titre: string;
  champs: Champ[];
}

const nom: Champ = { cle: 'name', label: 'Nom' };
const projet: Champ = { cle: 'projectId', label: 'Projet', source: 'projects' };
const serveur: Champ = { cle: 'serverId', label: 'Serveur', source: 'servers' };

export const sections: Section[] = [
  { route: 'teams', titre: 'Équipes', champs: [nom] },
  { route: 'projects', titre: 'Projets', champs: [
    nom, { cle: 'description', label: 'Description', facultatif: true },
    { cle: 'teamId', label: 'Équipe', source: 'teams', facultatif: true },
  ] },
  { route: 'environments', titre: 'Environnements', champs: [nom, projet] },
  { route: 'servers', titre: 'Serveurs', champs: [
    nom, projet, { cle: 'provider', label: 'Fournisseur' }, { cle: 'region', label: 'Région' },
    { cle: 'ipAddress', label: 'Adresse IP' },
    { cle: 'cpu', label: 'CPU (cœurs)', type: 'number', min: 1 },
    { cle: 'ram', label: 'RAM (Go)', type: 'number', min: 1 },
    { cle: 'storage', label: 'Stockage (Go)', type: 'number', min: 1 },
    { cle: 'status', label: 'État', choix: ['OFFLINE', 'ONLINE', 'MAINTENANCE'] },
    { cle: 'cpuThreshold', label: 'Seuil CPU (%)', type: 'number', min: 0, max: 100, facultatif: true },
    { cle: 'ramThreshold', label: 'Seuil RAM (%)', type: 'number', min: 0, max: 100, facultatif: true },
  ] },
  { route: 'applications', titre: 'Applications', champs: [
    nom, { cle: 'version', label: 'Version' }, serveur,
    { cle: 'environmentId', label: 'Environnement', source: 'environments' },
    { cle: 'status', label: 'État', choix: ['STOPPED', 'RUNNING', 'ERROR'] },
  ] },
  { route: 'metrics', titre: 'Métriques', champs: [
    serveur, { cle: 'cpu', label: 'CPU (%)', type: 'number', min: 0, max: 100 },
    { cle: 'ram', label: 'RAM (%)', type: 'number', min: 0, max: 100 },
    { cle: 'available', label: 'Disponible', choix: ['Oui', 'Non'] },
  ] },
  { route: 'members', titre: 'Membres des projets', champs: [
    projet, { cle: 'userId', label: 'Utilisateur', source: 'users' },
  ] },
  { route: 'users', titre: 'Utilisateurs', champs: [
    nom, { cle: 'email', label: 'E-mail', type: 'email' },
    { cle: 'role', label: 'Rôle', choix: ['VIEWER', 'DEVOPS', 'ADMIN'] },
    { cle: 'password', label: 'Mot de passe', type: 'password' },
  ] },
];

export function afficher(champ: Champ, ligne: Ligne, donnees: Donnees): string {
  const valeur = ligne[champ.cle];
  if (champ.source) {
    const cible = donnees[champ.source]?.find(item => item.id === valeur);
    return cible?.name ?? String(valeur ?? '—');
  }
  if (typeof valeur === 'boolean') return valeur ? 'Oui' : 'Non';
  return String(valeur ?? '—');
}
