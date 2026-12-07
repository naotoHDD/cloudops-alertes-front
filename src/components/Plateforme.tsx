import { useCallback, useEffect, useState } from 'react';
import { requete, type RoleUtilisateur } from '../lib/api';
import { sections, type Donnees, type Ligne } from '../lib/ressources';
import Ressources from './Ressources';
import TableauAlertes from './TableauAlertes';

interface Props {
  token: string;
  role: RoleUtilisateur;
  onLogout: () => void;
}

export default function Plateforme({ token, role, onLogout }: Props) {
  const [page, setPage] = useState('dashboard');
  const [donnees, setDonnees] = useState<Donnees>({});
  const [erreur, setErreur] = useState('');
  const [charge, setCharge] = useState(false);
  const accessibles = sections.filter(s => !['users', 'members'].includes(s.route) || role === 'ADMIN');
  const section = accessibles.find(s => s.route === page);

  const recharger = useCallback(async () => {
    const routes = sections.filter(s => !['users', 'members'].includes(s.route) || role === 'ADMIN').map(s => s.route);
    routes.push('alerts');
    try {
      const resultats = await Promise.all(routes.map(async route => {
        const lignes = await requete<Ligne[]>(route, token);
        return [route, lignes] as const;
      }));
      setDonnees(Object.fromEntries(resultats));
      setErreur('');
      setCharge(true);
    } catch (error) {
      setErreur(error instanceof Error ? error.message : 'Chargement impossible.');
    }
  }, [token, role]);

  useEffect(() => { void recharger(); }, [recharger]);

  function naviguer(route: string) {
    setPage(route);
    void recharger();
  }

  const pages = [{ route: 'dashboard', titre: 'Vue d’ensemble' },
    { route: 'alerts', titre: 'Alertes et incidents' }, ...accessibles];
  const serveurs = donnees.servers ?? [];
  const alertes = donnees.alerts ?? [];
  return <div className="application">
    <aside className="navigation">
      <div className="marque">CloudOps <small>MANAGER</small></div>
      <nav aria-label="Menu principal">{pages.map(item =>
        <button key={item.route} aria-current={page === item.route ? 'page' : undefined}
          onClick={() => naviguer(item.route)}>{item.titre}</button>
      )}</nav>
      <p>{role}</p><button onClick={onLogout}>Déconnexion</button>
    </aside>
    <div className="espace">
      {erreur && <div role="alert">{erreur} <button onClick={() => void recharger()}>Réessayer</button></div>}
      {!charge ? <p>{erreur ? 'Données indisponibles.' : 'Chargement…'}</p> :
        page === 'alerts' ? <TableauAlertes token={token} role={role} serveurs={serveurs} /> :
        section ? <Ressources key={section.route} section={section} donnees={donnees}
          role={role} token={token} recharger={recharger} /> :
        <main className="contenu gestion">
          <header><p className="fil-ariane">CloudOps / Supervision</p><h1>Vue d’ensemble</h1></header>
          <div className="indicateurs">
            {[['Projets', donnees.projects.length, 'projects'], ['Serveurs', serveurs.length, 'servers'],
              ['Applications', donnees.applications.length, 'applications'],
              ['Alertes ouvertes', alertes.filter(a => a.status !== 'RESOLVED').length, 'alerts']].map(([titre, total, route]) =>
              <button key={titre} onClick={() => naviguer(String(route))}><strong>{total}</strong>{titre}</button>)}
          </div>
          <h2>Dernières mesures</h2>
          {donnees.metrics.length === 0 ? <p>Aucune mesure enregistrée.</p> :
            <div className="liste"><table><thead><tr><th>Serveur</th><th>Date</th><th>CPU</th><th>RAM</th><th>Disponibilité</th></tr></thead>
            <tbody>{donnees.metrics.slice(0, 5).map(m => <tr key={m.id}>
              <td>{serveurs.find(s => s.id === m.serverId)?.name ?? String(m.serverId)}</td>
              <td>{new Date(String(m.timestamp)).toLocaleString('fr-FR')}</td><td>{String(m.cpu)} %</td>
              <td>{String(m.ram)} %</td><td>{m.available ? 'Disponible' : 'Hors ligne'}</td>
            </tr>)}</tbody></table></div>}
        </main>}
    </div>
  </div>;
}
