import { useEffect, useState } from 'react';
import { envoyerMetrique, modifierStatutAlerte, recupererAlertes, recupererHistorique, type RoleUtilisateur } from '../lib/api';
import type { Alerte, Evenement, StatutAlerte } from '../lib/types';

interface Props {
  token: string;
  role: RoleUtilisateur;
  serveurs: { id: number; name?: string }[];
}

const scenarios = [
  { nom: 'CPU élevé', cpu: 95, ram: 40, disponible: true },
  { nom: 'RAM élevée', cpu: 30, ram: 96, disponible: true },
  { nom: 'Serveur hors ligne', cpu: 0, ram: 0, disponible: false },
];
const statuts: StatutAlerte[] = ['Nouvelle', 'En cours', 'Résolue'];

export default function TableauAlertes({ token, role, serveurs }: Props) {
  const [alertes, setAlertes] = useState<Alerte[]>([]);
  const [selection, setSelection] = useState<number | null>(null);
  const [historique, setHistorique] = useState<Evenement[]>([]);
  const [recherche, setRecherche] = useState('');
  const [filtre, setFiltre] = useState('');
  const [serveur, setServeur] = useState(serveurs[0]?.id ?? 0);
  const [message, setMessage] = useState('');
  const [occupe, setOccupe] = useState(false);
  const [revision, setRevision] = useState(0);
  const incident = alertes.find(a => a.id === selection);
  const peutModifier = role === 'ADMIN' || role === 'DEVOPS';

  useEffect(() => {
    let actif = true;
    recupererAlertes(token).then(liste => {
      if (!actif) return;
      setAlertes(liste);
      setSelection(id => liste.some(a => a.id === id) ? id : liste[0]?.id ?? null);
    }).catch(() => { if (actif) setMessage('Impossible de charger les alertes.'); });
    return () => { actif = false; };
  }, [token, revision]);

  useEffect(() => {
    let actif = true;
    setHistorique([]);
    if (selection !== null) {
      recupererHistorique(selection, token).then(liste => {
        if (actif) setHistorique(liste);
      }).catch(() => { if (actif) setMessage('Impossible de lire l’historique.'); });
    }
    return () => { actif = false; };
  }, [selection, token, revision]);

  async function simuler(scenario: typeof scenarios[number]) {
    setOccupe(true);
    try {
      await envoyerMetrique(serveur, scenario.cpu, scenario.ram, scenario.disponible, token);
      setMessage('Mesure enregistrée. Les seuils du serveur déterminent les alertes.');
      setRevision(n => n + 1);
    } catch { setMessage('La simulation a échoué.'); }
    finally { setOccupe(false); }
  }

  async function changerStatut(statut: StatutAlerte) {
    if (!incident) return;
    setOccupe(true);
    try {
      await modifierStatutAlerte(incident.id, statut, token);
      setMessage('Statut enregistré.');
      setRevision(n => n + 1);
    } catch { setMessage('La modification du statut a échoué.'); }
    finally { setOccupe(false); }
  }

  const visibles = alertes.filter(a => (filtre === '' || a.statut === filtre) &&
    (a.titre + ' ' + a.serveur).toLowerCase().includes(recherche.trim().toLowerCase()));

  return <main className="contenu gestion">
    <header><p className="fil-ariane">CloudOps / Supervision</p><h1>Alertes et incidents</h1></header>
    <div className="indicateurs">{statuts.map(s => <button key={s} onClick={() => setFiltre(s)}>
      <strong>{alertes.filter(a => a.statut === s).length}</strong>{s}
    </button>)}</div>
    {peutModifier && <section className="fiche"><h2>Simuler un incident</h2>
      <label>Serveur<select value={serveur} onChange={e => setServeur(Number(e.target.value))}>
        {!serveurs.length && <option value={0}>Crée d’abord un serveur</option>}
        {serveurs.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
      <div>{scenarios.map(s => <button key={s.nom} disabled={occupe || !serveur} onClick={() => void simuler(s)}>{s.nom}</button>)}</div>
    </section>}
    {message && <p role="status">{message}</p>}
    <section className="fiche"><h2>Liste des alertes</h2>
      <label>Titre ou serveur<input type="search" value={recherche} onChange={e => setRecherche(e.target.value)}/></label>
      <label>Statut<select value={filtre} onChange={e => setFiltre(e.target.value)}>
        <option value="">Tous les statuts</option>{statuts.map(s => <option key={s}>{s}</option>)}
      </select></label>
      <div><button onClick={() => setRevision(n => n + 1)}>Actualiser</button></div>
    </section>
    {!visibles.length ? <p>Aucune alerte pour cette recherche.</p> :
      <div className="liste"><table><thead><tr><th>Alerte</th><th>Serveur</th><th>Gravité</th><th>Statut</th></tr></thead>
        <tbody>{visibles.map(a => <tr key={a.id}><td><button onClick={() => setSelection(a.id)}>{a.titre}</button></td>
          <td>{a.serveur}</td><td>{a.gravite}</td><td>{a.statut}</td></tr>)}</tbody>
      </table></div>}
    {incident && <section className="panneau"><h2>{incident.titre}</h2>
      <p>{incident.serveur} · {incident.statut} · {new Date(incident.date).toLocaleString('fr-FR')}</p>
      <p>{incident.description}</p>
      {peutModifier && incident.statut !== 'Résolue' && <button disabled={occupe}
        onClick={() => void changerStatut(incident.statut === 'Nouvelle' ? 'En cours' : 'Résolue')}>
        {incident.statut === 'Nouvelle' ? 'Prendre en charge' : 'Résoudre'}
      </button>}
      <h3>Historique</h3>
      {historique.length ? <ul>{historique.map((e, i) => <li key={i}>{new Date(e.date).toLocaleString('fr-FR')} — {e.message}</li>)}</ul> :
        <p>Aucun changement de statut enregistré.</p>}
    </section>}
  </main>;
}
