import { FormEvent, useState } from 'react';
import { requete } from '../lib/api';
import { afficher, type Donnees, type Ligne, type Section } from '../lib/ressources';
import type { RoleUtilisateur } from '../lib/api';

interface Props {
  section: Section;
  donnees: Donnees;
  role: RoleUtilisateur;
  token: string;
  recharger: () => Promise<void>;
}

export default function Ressources({ section, donnees, role, token, recharger }: Props) {
  const [edition, setEdition] = useState<Ligne | null>(null);
  const [formulaire, setFormulaire] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const [message, setMessage] = useState('');
  const [serveurId, setServeurId] = useState('');
  const lignes = donnees[section.route] ?? [];
  const colonnes = section.champs.filter(champ => champ.type !== 'password');
  const supprimable = !['metrics', 'users'].includes(section.route);
  const modifiable = supprimable && section.route !== 'members';

  function ouvrir(ligne: Ligne | null) {
    setEdition(ligne);
    setServeurId(String(ligne?.serverId ?? ''));
    setMessage('');
    setFormulaire(true);
  }

  async function enregistrer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const saisie = new FormData(event.currentTarget);
    const valeurs: Record<string, unknown> = {};
    for (const champ of section.champs) {
      const valeur = String(saisie.get(champ.cle) ?? '').trim();
      if (valeur === '') {
        if (edition && champ.cle === 'description') valeurs.description = '';
        if (edition && champ.cle === 'teamId') valeurs.teamId = null;
        continue;
      }
      if (champ.type === 'number' || champ.source) valeurs[champ.cle] = Number(valeur);
      else if (champ.cle === 'available') valeurs.available = valeur === 'Oui';
      else valeurs[champ.cle] = champ.type === 'password' ? saisie.get(champ.cle) : valeur;
    }
    const chemin = section.route + (edition ? '/' + edition.id : '');
    setOccupe(true);
    try {
      await requete(chemin, token, edition ? 'PATCH' : 'POST', valeurs);
      setFormulaire(false);
      setMessage('Enregistrement effectué.');
      await recharger();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Échec de l’enregistrement.');
    } finally {
      setOccupe(false);
    }
  }

  async function supprimer(ligne: Ligne) {
    if (!window.confirm('Supprimer « ' + (ligne.name ?? ligne.id) + ' » ?')) return;
    setOccupe(true);
    try {
      await requete(section.route + '/' + ligne.id, token, 'DELETE');
      setFormulaire(false);
      setMessage('Élément supprimé.');
      await recharger();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Suppression impossible.');
    } finally {
      setOccupe(false);
    }
  }

  return <main className="contenu gestion">
    <header><p className="fil-ariane">CloudOps / Inventaire</p><h1>{section.titre}</h1></header>
    {role !== 'VIEWER' && !formulaire && <button onClick={() => ouvrir(null)}>Ajouter</button>}
    {message && <p role="status">{message}</p>}
    {formulaire && <form key={edition?.id ?? "nouveau"} className="fiche" onSubmit={enregistrer}>
      <h2>{edition ? 'Modifier' : 'Ajouter'}</h2>
      {section.champs.map(champ => {
        const valeur = edition?.[champ.cle];
        let options = champ.source ? donnees[champ.source] ?? [] : [];
        if (champ.cle === 'environmentId') {
          const serveur = donnees.servers.find(s => s.id === Number(serveurId));
          options = options.filter(env => serveur && env.projectId === serveur.projectId);
        }
        return <label key={champ.cle}>{champ.label}
          {champ.source || champ.choix ?
            <select key={champ.cle === 'environmentId' ? serveurId : champ.cle} name={champ.cle}
              defaultValue={String(valeur ?? '')} required={!champ.facultatif}
              onChange={champ.cle === 'serverId' ? e => setServeurId(e.target.value) : undefined}>
              <option value="">Choisir…</option>
              {options.map(item => <option key={item.id} value={item.id}>{item.name} (#{item.id})</option>)}
              {champ.choix?.map(item => <option key={item}>{item}</option>)}
            </select> :
            <input name={champ.cle} type={champ.type ?? 'text'} defaultValue={String(valeur ?? '')}
              min={champ.min} max={champ.max} required={!champ.facultatif} />}
        </label>;
      })}
      <div><button disabled={occupe}>Enregistrer</button> <button type="button" disabled={occupe} onClick={() => setFormulaire(false)}>Annuler</button></div>
    </form>}
    {lignes.length === 0 ? <p>Aucun élément enregistré.</p> : <div className="liste"><table>
      <thead><tr>{section.route === 'metrics' && <th>Date</th>}{colonnes.map(c => <th key={c.cle}>{c.label}</th>)}
      {supprimable && role !== 'VIEWER' && <th>Actions</th>}</tr></thead>
      <tbody>{lignes.map(ligne => <tr key={ligne.id}>
        {section.route === 'metrics' && <td>{new Date(String(ligne.timestamp)).toLocaleString('fr-FR')}</td>}
        {colonnes.map(c => <td key={c.cle}>{afficher(c, ligne, donnees)}</td>)}
        {supprimable && role !== 'VIEWER' && <td>{modifiable && <button disabled={occupe} onClick={() => ouvrir(ligne)}>Modifier</button>}
        {role === 'ADMIN' && <button disabled={occupe} onClick={() => void supprimer(ligne)}>Supprimer</button>}</td>}
      </tr>)}</tbody></table></div>}
  </main>;
}
