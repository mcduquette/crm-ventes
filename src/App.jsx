import React, { useState, useEffect, useCallback } from 'react'
import { supabase } from './supabase'
import './styles.css'

const ETAPES = ['nouveau', 'contacte', 'qualifie', 'proposition', 'negociation']
const ETAPES_LABELS = { nouveau: 'Nouveau', contacte: 'Contacté', qualifie: 'Qualifié', proposition: 'Proposition', negociation: 'Négociation' }
const POTENTIEL_LABELS = { fort: 'Fort potentiel', moyen: 'Moyen', a_valider: 'À valider', strategique: 'Stratégique' }
const POTENTIEL_BADGE = { fort: 'badge-green', moyen: 'badge-amber', a_valider: 'badge-gray', strategique: 'badge-blue' }
const TEMP_BADGE = { chaud: 'badge-red', tiede: 'badge-amber', froid: 'badge-blue' }
const TEMP_LABEL = { chaud: 'Chaud', tiede: 'Tiède', froid: 'Froid' }

function formatMoney(v) {
  if (!v) return '$0'
  return '$' + Number(v).toLocaleString('fr-CA')
}

function formatDate(d) {
  if (!d) return ''
  const date = new Date(d + 'T12:00:00')
  return date.toLocaleDateString('fr-CA', { day: 'numeric', month: 'short' })
}

function isToday(d) {
  if (!d) return false
  return new Date(d + 'T12:00:00').toDateString() === new Date().toDateString()
}

function isPast(d) {
  if (!d) return false
  return new Date(d + 'T12:00:00') < new Date(new Date().setHours(0,0,0,0))
}

// ---- ICONS ----
const Icon = ({ name }) => {
  const icons = {
    pipeline: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="1" y="3" width="3" height="10" rx="1"/><rect x="6" y="5" width="3" height="8" rx="1"/><rect x="11" y="1" width="3" height="12" rx="1"/></svg>,
    bell: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M8 1a5 5 0 0 1 5 5v3l1.5 2.5H1.5L3 9V6a5 5 0 0 1 5-5z"/><path d="M6.5 13.5a1.5 1.5 0 0 0 3 0"/></svg>,
    chart: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2 12 6 8l3 3 5-7"/></svg>,
    bulb: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="8" cy="6" r="4"/><path d="M6 12h4M6.5 14h3"/></svg>,
    plus: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M8 3v10M3 8h10"/></svg>,
    x: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 3l10 10M13 3L3 13"/></svg>,
    check: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2.5 8.5l4 4 7-8"/></svg>,
    edit: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M11 2l3 3-9 9H2v-3L11 2z"/></svg>,
    trash: <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M2 4h12M5 4V2h6v2M6 7v5M10 7v5M3 4l1 10h8l1-10"/></svg>,
  }
  return icons[name] || null
}

// ---- MODAL ADD/EDIT LEAD ----
function LeadModal({ lead, onClose, onSave }) {
  const [form, setForm] = useState(lead || { nom: '', entreprise: '', secteur: '', valeur: '', etape: 'nouveau', temperature: 'tiede', vendeur: 'Émilie', notes: '', prochain_rappel: '' })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async () => {
    if (!form.nom.trim()) return
    await onSave(form)
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">{lead ? 'Modifier le lead' : 'Nouveau lead'}</span>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><Icon name="x" /></button>
        </div>
        <div className="modal-body">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Nom du contact *</label>
              <input className="form-input" value={form.nom} onChange={e => set('nom', e.target.value)} placeholder="Jean Tremblay" />
            </div>
            <div className="form-group">
              <label className="form-label">Entreprise</label>
              <input className="form-input" value={form.entreprise} onChange={e => set('entreprise', e.target.value)} placeholder="Nom de l'entreprise" />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Secteur</label>
              <input className="form-input" value={form.secteur} onChange={e => set('secteur', e.target.value)} placeholder="Construction, TI..." />
            </div>
            <div className="form-group">
              <label className="form-label">Valeur ($)</label>
              <input className="form-input" type="number" value={form.valeur} onChange={e => set('valeur', e.target.value)} placeholder="5000" />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Étape</label>
              <select className="form-select" value={form.etape} onChange={e => set('etape', e.target.value)}>
                {ETAPES.map(e => <option key={e} value={e}>{ETAPES_LABELS[e]}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Température</label>
              <select className="form-select" value={form.temperature} onChange={e => set('temperature', e.target.value)}>
                <option value="chaud">Chaud</option>
                <option value="tiede">Tiède</option>
                <option value="froid">Froid</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Vendeur</label>
              <select className="form-select" value={form.vendeur} onChange={e => set('vendeur', e.target.value)}>
                <option>Émilie</option>
                <option>Marie-Claude</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Prochain rappel</label>
              <input className="form-input" type="date" value={form.prochain_rappel || ''} onChange={e => set('prochain_rappel', e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea className="form-textarea" value={form.notes || ''} onChange={e => set('notes', e.target.value)} placeholder="Notes sur ce lead..." />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Annuler</button>
          <button className="btn btn-primary" onClick={handleSave}>Sauvegarder</button>
        </div>
      </div>
    </div>
  )
}

// ---- MODAL ADD RAPPEL ----
function RappelModal({ leads, onClose, onSave }) {
  const [form, setForm] = useState({ lead_id: '', titre: '', description: '', date_rappel: new Date().toISOString().split('T')[0], vendeur: 'Émilie', priorite: 'normale' })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">Nouveau rappel</span>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><Icon name="x" /></button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Lead associé</label>
            <select className="form-select" value={form.lead_id} onChange={e => set('lead_id', e.target.value)}>
              <option value="">— Général (sans lead) —</option>
              {leads.map(l => <option key={l.id} value={l.id}>{l.nom} {l.entreprise ? `(${l.entreprise})` : ''}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Titre *</label>
            <input className="form-input" value={form.titre} onChange={e => set('titre', e.target.value)} placeholder="Appel de suivi, Envoyer soumission..." />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Date</label>
              <input className="form-input" type="date" value={form.date_rappel} onChange={e => set('date_rappel', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Priorité</label>
              <select className="form-select" value={form.priorite} onChange={e => set('priorite', e.target.value)}>
                <option value="urgente">Urgente</option>
                <option value="haute">Haute</option>
                <option value="normale">Normale</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Vendeur</label>
              <select className="form-select" value={form.vendeur} onChange={e => set('vendeur', e.target.value)}>
                <option>Émilie</option>
                <option>Marie-Claude</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea className="form-textarea" value={form.description || ''} onChange={e => set('description', e.target.value)} placeholder="Détails du rappel..." />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Annuler</button>
          <button className="btn btn-primary" onClick={async () => { if (!form.titre.trim()) return; await onSave(form); onClose() }}>Créer</button>
        </div>
      </div>
    </div>
  )
}

// ---- MODAL ADD IDÉE ----
function IdeeModal({ onClose, onSave }) {
  const [form, setForm] = useState({ titre: '', description: '', potentiel: 'a_valider', ajoutee_par: 'Émilie' })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">Nouvelle idée</span>
          <button className="btn btn-ghost btn-sm" onClick={onClose}><Icon name="x" /></button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Titre *</label>
            <input className="form-input" value={form.titre} onChange={e => set('titre', e.target.value)} placeholder="Secteur visé, type de client..." />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-textarea" value={form.description || ''} onChange={e => set('description', e.target.value)} placeholder="Détails, context, prochaines étapes..." />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Potentiel</label>
              <select className="form-select" value={form.potentiel} onChange={e => set('potentiel', e.target.value)}>
                <option value="fort">Fort potentiel</option>
                <option value="moyen">Moyen</option>
                <option value="a_valider">À valider</option>
                <option value="strategique">Stratégique</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Ajoutée par</label>
              <select className="form-select" value={form.ajoutee_par} onChange={e => set('ajoutee_par', e.target.value)}>
                <option>Émilie</option>
                <option>Direction</option>
                <option>Autre</option>
              </select>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Annuler</button>
          <button className="btn btn-primary" onClick={async () => { if (!form.titre.trim()) return; await onSave(form); onClose() }}>Ajouter</button>
        </div>
      </div>
    </div>
  )
}

// ---- PIPELINE ----
function Pipeline({ leads, onAddLead, onEditLead, onMoveLead, onDeleteLead }) {
  const byEtape = ETAPES.reduce((acc, e) => { acc[e] = leads.filter(l => l.etape === e); return acc }, {})
  const totalPipeline = leads.filter(l => !['gagne','perdu'].includes(l.etape)).reduce((s, l) => s + Number(l.valeur || 0), 0)
  const gagnes = leads.filter(l => l.etape === 'gagne').reduce((s, l) => s + Number(l.valeur || 0), 0)
  const overdueLeads = leads.filter(l => l.prochain_rappel && isPast(l.prochain_rappel) && !['gagne','perdu'].includes(l.etape)).length

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Pipeline des ventes</div>
          <div className="page-sub">{leads.filter(l => !['gagne','perdu'].includes(l.etape)).length} opportunités actives</div>
        </div>
        <button className="btn btn-primary" onClick={onAddLead}><Icon name="plus" /> Nouveau lead</button>
      </div>

      <div className="metrics-grid">
        <div className="metric-card"><div className="metric-label">Pipeline total</div><div className="metric-value">{formatMoney(totalPipeline)}</div></div>
        <div className="metric-card"><div className="metric-label">Fermés (gains)</div><div className="metric-value success">{formatMoney(gagnes)}</div></div>
        <div className="metric-card"><div className="metric-label">Opportunités</div><div className="metric-value">{leads.filter(l => !['gagne','perdu'].includes(l.etape)).length}</div></div>
        <div className="metric-card"><div className="metric-label">Rappels en retard</div><div className={`metric-value ${overdueLeads > 0 ? 'danger' : ''}`}>{overdueLeads}</div></div>
      </div>

      <div className="pipeline-board">
        {ETAPES.map(etape => {
          const col = byEtape[etape] || []
          const total = col.reduce((s, l) => s + Number(l.valeur || 0), 0)
          return (
            <div key={etape} className="pipeline-col">
              <div className="col-header">
                <span className="col-title">{ETAPES_LABELS[etape]}</span>
                <span className="col-count">{col.length}</span>
              </div>
              {total > 0 && <div className="col-total">{formatMoney(total)}</div>}
              {col.map(lead => (
                <div key={lead.id} className="lead-card" onClick={() => onEditLead(lead)}>
                  <div className="lead-name">{lead.nom}</div>
                  {lead.entreprise && <div className="lead-company">{lead.entreprise}</div>}
                  <div className="lead-footer">
                    <div className="lead-value">{formatMoney(lead.valeur)}</div>
                    <span className={`badge ${TEMP_BADGE[lead.temperature] || 'badge-gray'}`}>{TEMP_LABEL[lead.temperature]}</span>
                  </div>
                  {lead.prochain_rappel && (
                    <div style={{ marginTop: 6, fontSize: 11, color: isPast(lead.prochain_rappel) ? 'var(--red)' : 'var(--text-3)' }}>
                      {isPast(lead.prochain_rappel) ? '⚠ Retard · ' : ''}Rappel {formatDate(lead.prochain_rappel)}
                    </div>
                  )}
                </div>
              ))}
              {col.length === 0 && <div style={{ fontSize: 12, color: 'var(--text-3)', textAlign: 'center', marginTop: 20 }}>Aucun lead</div>}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ---- RAPPELS ----
function Rappels({ rappels, leads, onAddRappel, onComplete, onDelete }) {
  const enRetard = rappels.filter(r => r.statut === 'a_faire' && isPast(r.date_rappel))
  const aujourdhui = rappels.filter(r => r.statut === 'a_faire' && isToday(r.date_rappel))
  const avenir = rappels.filter(r => r.statut === 'a_faire' && !isPast(r.date_rappel) && !isToday(r.date_rappel))
  const faits = rappels.filter(r => r.statut === 'fait').slice(0, 5)

  const getLead = (id) => leads.find(l => l.id === id)

  const RappelItem = ({ r, cls }) => {
    const lead = getLead(r.lead_id)
    return (
      <div className={`reminder-item ${cls}`}>
        <div className="reminder-body">
          <div className="reminder-title">{r.titre}</div>
          <div className="reminder-meta">
            {formatDate(r.date_rappel)} · {r.vendeur}
            {lead && <> · <span style={{ color: 'var(--text)' }}>{lead.nom}{lead.entreprise ? ` (${lead.entreprise})` : ''}</span></>}
            {lead?.valeur > 0 && <> · {formatMoney(lead.valeur)}</>}
          </div>
          {r.description && <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 4 }}>{r.description}</div>}
        </div>
        <div className="reminder-actions">
          <button className="btn btn-ghost btn-sm" title="Marquer fait" onClick={() => onComplete(r.id)}>
            <Icon name="check" />
          </button>
          <button className="btn btn-ghost btn-sm" title="Supprimer" onClick={() => onDelete(r.id)}>
            <Icon name="trash" />
          </button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Rappels & relances</div>
          <div className="page-sub">{enRetard.length} en retard · {aujourdhui.length} aujourd'hui</div>
        </div>
        <button className="btn btn-primary" onClick={onAddRappel}><Icon name="plus" /> Nouveau rappel</button>
      </div>

      <div className="metrics-grid">
        <div className="metric-card"><div className="metric-label">En retard</div><div className={`metric-value ${enRetard.length > 0 ? 'danger' : ''}`}>{enRetard.length}</div></div>
        <div className="metric-card"><div className="metric-label">Aujourd'hui</div><div className={`metric-value ${aujourdhui.length > 0 ? 'warning' : ''}`}>{aujourdhui.length}</div></div>
        <div className="metric-card"><div className="metric-label">À venir</div><div className="metric-value">{avenir.length}</div></div>
        <div className="metric-card"><div className="metric-label">Complétés (total)</div><div className="metric-value success">{rappels.filter(r => r.statut === 'fait').length}</div></div>
      </div>

      {enRetard.length > 0 && (
        <>
          <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--red)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.4px' }}>En retard</div>
          <div className="reminder-list" style={{ marginBottom: 20 }}>
            {enRetard.map(r => <RappelItem key={r.id} r={r} cls="urgent" />)}
          </div>
        </>
      )}

      {aujourdhui.length > 0 && (
        <>
          <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--amber)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Aujourd'hui</div>
          <div className="reminder-list" style={{ marginBottom: 20 }}>
            {aujourdhui.map(r => <RappelItem key={r.id} r={r} cls="today" />)}
          </div>
        </>
      )}

      {avenir.length > 0 && (
        <>
          <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-2)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.4px' }}>À venir</div>
          <div className="reminder-list" style={{ marginBottom: 20 }}>
            {avenir.map(r => <RappelItem key={r.id} r={r} cls="upcoming" />)}
          </div>
        </>
      )}

      {faits.length > 0 && (
        <>
          <div className="section-divider" />
          <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-3)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.4px' }}>Complétés récemment</div>
          <div className="reminder-list">
            {faits.map(r => (
              <div key={r.id} className="reminder-item" style={{ opacity: 0.5 }}>
                <div className="reminder-body">
                  <div className="reminder-title" style={{ textDecoration: 'line-through' }}>{r.titre}</div>
                  <div className="reminder-meta">{formatDate(r.date_rappel)} · {r.vendeur}</div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {rappels.filter(r => r.statut === 'a_faire').length === 0 && (
        <div className="empty-state">
          <div style={{ fontSize: 32 }}>✓</div>
          <p>Aucun rappel en attente. Excellent travail !</p>
        </div>
      )}
    </div>
  )
}

// ---- PERFORMANCE ----
function Performance({ leads }) {
  const vendeurs = ['Émilie', 'Marie-Claude']
  const objectifs = { 'Émilie': 33000, 'Marie-Claude': 50000 }
  const seuils = { 'Émilie': 23400, 'Marie-Claude': null }
  const roles = { 'Émilie': 'Représentante des ventes', 'Marie-Claude': 'Présidente — Ventes & Administration' }

  const statsVendeur = (v) => {
    const leadsV = leads.filter(l => l.vendeur === v)
    const actifs = leadsV.filter(l => !['gagne', 'perdu'].includes(l.etape))
    const gagnes = leadsV.filter(l => l.etape === 'gagne')
    const total = gagnes.reduce((s, l) => s + Number(l.valeur || 0), 0)
    const obj = objectifs[v] || 20000
    const pct = Math.min(100, Math.round((total / obj) * 100))
    const contactes = leadsV.filter(l => !['nouveau'].includes(l.etape)).length
    const convPct = leadsV.length > 0 ? Math.round((gagnes.length / leadsV.length) * 100) : 0
    return { leadsV, actifs, gagnes, total, obj, pct, contactes, convPct }
  }

  const totalGagne = leads.filter(l => l.etape === 'gagne').reduce((s, l) => s + Number(l.valeur || 0), 0)
  const totalObj = Object.values(objectifs).reduce((s, v) => s + v, 0)
  const pctGlobal = Math.min(100, Math.round((totalGagne / totalObj) * 100))

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Performance des ventes</div>
          <div className="page-sub">Suivi mensuel par vendeur</div>
        </div>
      </div>

      <div className="metrics-grid">
        <div className="metric-card"><div className="metric-label">Objectif global</div><div className="metric-value">{formatMoney(totalObj)}</div></div>
        <div className="metric-card"><div className="metric-label">Réalisé</div><div className={`metric-value ${pctGlobal >= 80 ? 'success' : pctGlobal >= 50 ? 'warning' : 'danger'}`}>{formatMoney(totalGagne)}</div></div>
        <div className="metric-card"><div className="metric-label">Progression</div><div className={`metric-value ${pctGlobal >= 80 ? 'success' : pctGlobal >= 50 ? 'warning' : 'danger'}`}>{pctGlobal}%</div></div>
        <div className="metric-card"><div className="metric-label">Total leads actifs</div><div className="metric-value">{leads.filter(l => !['gagne','perdu'].includes(l.etape)).length}</div></div>
      </div>

      <div className="perf-grid">
        {vendeurs.map((v, i) => {
          const s = statsVendeur(v)
          const initials = v.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
          const avatarCls = i === 0 ? 'avatar-pink' : 'avatar-blue'
          const seuil = seuils[v]
          const seuilPct = seuil ? Math.min(100, Math.round((s.total / seuil) * 100)) : null
          return (
            <div key={v} className="perf-card">
              <div className="perf-header">
                <div className={`avatar ${avatarCls}`}>{initials}</div>
                <div>
                  <div className="perf-name">{v}</div>
                  <div className="perf-role">{roles[v]}</div>
                </div>
              </div>

              {seuil && (
                <div style={{ marginBottom: 14, padding: '10px 12px', background: s.total >= seuil ? 'var(--green-bg)' : 'var(--amber-bg)', borderRadius: 'var(--radius-sm)', border: `1px solid ${s.total >= seuil ? '#b8dfc5' : '#f0c96a'}` }}>
                  <div style={{ fontSize: 11, fontWeight: 500, color: s.total >= seuil ? 'var(--green)' : 'var(--amber)', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 4 }}>
                    {s.total >= seuil ? '✓ Seuil de rentabilité atteint' : '⚠ Seuil de rentabilité non atteint'}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-2)' }}>{formatMoney(s.total)} / {formatMoney(seuil)} requis ce mois</div>
                  <div style={{ marginTop: 6, height: 4, background: 'rgba(0,0,0,0.08)', borderRadius: 2, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${seuilPct}%`, background: s.total >= seuil ? 'var(--green)' : 'var(--amber)', borderRadius: 2 }} />
                  </div>
                </div>
              )}
              <div className="progress-row">
                <div className="progress-label"><span>Objectif mensuel</span><span>{formatMoney(s.total)} / {formatMoney(s.obj)}</span></div>
                <div className="progress-track"><div className="progress-fill fill-green" style={{ width: `${s.pct}%` }} /></div>
              </div>
              <div className="progress-row">
                <div className="progress-label"><span>Leads dans le pipeline</span><span>{s.actifs.length}</span></div>
                <div className="progress-track"><div className="progress-fill fill-blue" style={{ width: `${Math.min(100, s.actifs.length * 10)}%` }} /></div>
              </div>
              <div className="progress-row">
                <div className="progress-label"><span>Taux de conversion</span><span>{s.convPct}%</span></div>
                <div className="progress-track"><div className="progress-fill fill-amber" style={{ width: `${s.convPct}%` }} /></div>
              </div>
              <div className="progress-row">
                <div className="progress-label"><span>Dossiers avancés</span><span>{s.contactes} leads</span></div>
                <div className="progress-track"><div className="progress-fill fill-green" style={{ width: `${s.leadsV.length > 0 ? Math.round((s.contactes / s.leadsV.length) * 100) : 0}%` }} /></div>
              </div>

              <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border)', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, textAlign: 'center' }}>
                <div><div style={{ fontSize: 18, fontWeight: 500 }}>{s.actifs.length}</div><div style={{ fontSize: 11, color: 'var(--text-3)' }}>Actifs</div></div>
                <div><div style={{ fontSize: 18, fontWeight: 500, color: 'var(--green)' }}>{s.gagnes.length}</div><div style={{ fontSize: 11, color: 'var(--text-3)' }}>Gagnés</div></div>
                <div><div style={{ fontSize: 18, fontWeight: 500 }}>{s.convPct}%</div><div style={{ fontSize: 11, color: 'var(--text-3)' }}>Conversion</div></div>
              </div>
            </div>
          )
        })}
      </div>

      {leads.filter(l => l.etape === 'gagne').length === 0 && (
        <div style={{ marginTop: 16, padding: '14px 16px', background: 'var(--amber-bg)', border: '1px solid #f0c96a', borderRadius: 'var(--radius)', fontSize: 13, color: 'var(--amber)' }}>
          Aucune vente conclue pour l'instant — les métriques s'afficheront dès les premiers gains.
        </div>
      )}

      {/* Grille de performance Émilie */}
      <div style={{ marginTop: 20, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '16px 20px' }}>
        <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 4 }}>Grille de performance — Émilie</div>
        <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 12 }}>Base garantie : 12 500 $/mois (clients MC) · Prospection requise : 20 500 $/mois en nouveaux clients</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
          {[
            { zone: '🔴 Perte', mensuel: '< 23 400 $', annuel: '< 280 000 $', desc: 'Coûte plus qu\'elle rapporte', bg: '#fdecea', color: '#c0392b' },
            { zone: '🟠 Minimal', mensuel: '23 400 $', annuel: '280 000 $', desc: 'Couvre son coût — poste non performant', bg: '#fff3e0', color: '#e65100' },
            { zone: '🟡 Acceptable', mensuel: '29 200 $', annuel: '350 000 $', desc: 'Seuil poste performant', bg: '#fffde7', color: '#f57f17' },
            { zone: '🟢 Objectif', mensuel: '33 000 $', annuel: '396 000 $', desc: 'Objectif atteint ✓', bg: 'var(--green-bg)', color: 'var(--green)' },
            { zone: '🚀 Bonus', mensuel: '45 000 $+', annuel: '540 000 $+', desc: 'Commission 19% à réviser dans 1 an', bg: '#e8f1fb', color: 'var(--blue)' },
          ].map(g => (
            <div key={g.zone} style={{ background: g.bg, borderRadius: 'var(--radius-sm)', padding: '10px 12px', border: `1px solid ${g.color}33` }}>
              <div style={{ fontSize: 11, fontWeight: 600, marginBottom: 4, color: g.color }}>{g.zone}</div>
              <div style={{ fontSize: 12, fontWeight: 500 }}>{g.mensuel}/mois</div>
              <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>{g.annuel}/an</div>
              <div style={{ fontSize: 11, color: 'var(--text-2)', marginTop: 4, lineHeight: 1.4 }}>{g.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Commission Marie-Claude */}
      <div style={{ marginTop: 12, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '16px 20px' }}>
        <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 4 }}>Suivi commission — Marie-Claude</div>
        <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 12 }}>Commissions trackées mais non versées → alimentent le fonds de roulement (objectif 50 000 $)</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          {[
            { label: 'Clients existants', taux: '8% sur profit brut', desc: 'Votre portefeuille impression + promotionnel' },
            { label: 'Nouveaux clients', taux: '12% sur profit brut', desc: 'Clients que vous apportez personnellement' },
            { label: 'Fonds de roulement', taux: 'Objectif 50 000 $', desc: 'Commissions accumulées non versées' },
          ].map(c => (
            <div key={c.label} style={{ background: 'var(--bg)', borderRadius: 'var(--radius-sm)', padding: '10px 12px' }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--blue)', marginBottom: 4 }}>{c.label}</div>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{c.taux}</div>
              <div style={{ fontSize: 11, color: 'var(--text-2)', marginTop: 4, lineHeight: 1.4 }}>{c.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ---- IDÉES ----
function Idees({ idees, onAddIdee, onDelete }) {
  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Idées de développement</div>
          <div className="page-sub">Opportunités à explorer et marchés potentiels</div>
        </div>
        <button className="btn btn-primary" onClick={onAddIdee}><Icon name="plus" /> Nouvelle idée</button>
      </div>

      <div className="metrics-grid">
        <div className="metric-card"><div className="metric-label">Total idées</div><div className="metric-value">{idees.length}</div></div>
        <div className="metric-card"><div className="metric-label">Fort potentiel</div><div className="metric-value success">{idees.filter(i => i.potentiel === 'fort').length}</div></div>
        <div className="metric-card"><div className="metric-label">Stratégiques</div><div className="metric-value" style={{ color: 'var(--blue)' }}>{idees.filter(i => i.potentiel === 'strategique').length}</div></div>
        <div className="metric-card"><div className="metric-label">À valider</div><div className="metric-value warning">{idees.filter(i => i.potentiel === 'a_valider').length}</div></div>
      </div>

      {idees.length === 0 && (
        <div className="empty-state">
          <div style={{ fontSize: 32 }}>💡</div>
          <p>Aucune idée pour l'instant. Commencez à capturer vos opportunités !</p>
        </div>
      )}

      {idees.map(idee => (
        <div key={idee.id} className="idea-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div className="idea-title">{idee.titre}</div>
            <button className="btn btn-ghost btn-sm" onClick={() => onDelete(idee.id)} style={{ marginLeft: 8, flexShrink: 0 }}><Icon name="trash" /></button>
          </div>
          {idee.description && <div className="idea-desc">{idee.description}</div>}
          <div className="idea-footer">
            <span className={`badge ${POTENTIEL_BADGE[idee.potentiel] || 'badge-gray'}`}>{POTENTIEL_LABELS[idee.potentiel]}</span>
            {idee.ajoutee_par && <span style={{ fontSize: 11, color: 'var(--text-3)' }}>par {idee.ajoutee_par}</span>}
            <span style={{ fontSize: 11, color: 'var(--text-3)', marginLeft: 'auto' }}>{formatDate(idee.created_at?.split('T')[0])}</span>
          </div>
        </div>
      ))}
    </div>
  )
}

// ---- SETUP SCREEN (shown when no Supabase config) ----
function SetupScreen() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
      <div style={{ maxWidth: 520, width: '100%' }}>
        <h1 style={{ fontSize: 24, fontWeight: 500, marginBottom: 8, letterSpacing: '-0.5px' }}>CRM Ventes — Configuration</h1>
        <p style={{ color: 'var(--text-2)', marginBottom: 28, fontSize: 14, lineHeight: 1.6 }}>
          Pour activer la sauvegarde des données, ajoutez vos clés Supabase dans le fichier <code style={{ background: 'var(--surface2)', padding: '1px 6px', borderRadius: 4, fontFamily: 'var(--font-mono)', fontSize: 13 }}>.env</code>.
        </p>

        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 24, marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.4px', color: 'var(--text-2)' }}>Fichier .env à créer</div>
          <pre style={{ background: 'var(--bg)', padding: 14, borderRadius: 6, fontSize: 13, fontFamily: 'var(--font-mono)', lineHeight: 1.7, color: 'var(--text)', overflow: 'auto' }}>{`VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`}</pre>
        </div>

        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 24, marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.4px', color: 'var(--text-2)' }}>Tables Supabase — SQL à exécuter</div>
          <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 12 }}>Dans votre projet Supabase → SQL Editor → New query, collez et exécutez le SQL contenu dans <code style={{ background: 'var(--surface2)', padding: '1px 5px', borderRadius: 4, fontFamily: 'var(--font-mono)' }}>src/supabase.js</code> (variable SCHEMA_SQL).</p>
        </div>

        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: 24 }}>
          <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.4px', color: 'var(--text-2)' }}>Déployer sur Vercel</div>
          <pre style={{ background: 'var(--bg)', padding: 14, borderRadius: 6, fontSize: 13, fontFamily: 'var(--font-mono)', lineHeight: 1.7, color: 'var(--text)' }}>{`npm install
npm run build
# Puis : vercel deploy`}</pre>
          <p style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 10 }}>N'oubliez pas d'ajouter les variables d'environnement dans les paramètres Vercel.</p>
        </div>
      </div>
    </div>
  )
}

// ---- MAIN APP ----
export default function App() {
  const [tab, setTab] = useState('pipeline')
  const [leads, setLeads] = useState([])
  const [rappels, setRappels] = useState([])
  const [idees, setIdees] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [editLead, setEditLead] = useState(null)
  const [toast, setToast] = useState(null)
  const [supabaseReady, setSupabaseReady] = useState(false)

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2500)
  }

  const checkSupabase = () => {
    const url = import.meta.env.VITE_SUPABASE_URL
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY
    return url && key && url.includes('supabase.co')
  }

  const loadData = useCallback(async () => {
    if (!checkSupabase()) { setLoading(false); return }
    setSupabaseReady(true)
    try {
      const [l, r, i] = await Promise.all([
        supabase.from('leads').select('*').order('created_at', { ascending: false }),
        supabase.from('rappels').select('*').order('date_rappel'),
        supabase.from('idees').select('*').order('created_at', { ascending: false })
      ])
      if (l.data) setLeads(l.data)
      if (r.data) setRappels(r.data)
      if (i.data) setIdees(i.data)
    } catch (e) { console.error(e) }
    setLoading(false)
  }, [])

  useEffect(() => { loadData() }, [loadData])

  if (!checkSupabase()) return <SetupScreen />

  // ---- CRUD ops ----
  const saveLead = async (form) => {
    if (editLead?.id) {
      const { error } = await supabase.from('leads').update({ ...form, updated_at: new Date().toISOString() }).eq('id', editLead.id)
      if (!error) { showToast('Lead mis à jour'); loadData() }
    } else {
      const { error } = await supabase.from('leads').insert([form])
      if (!error) { showToast('Lead ajouté'); loadData() }
    }
    setEditLead(null)
  }

  const saveRappel = async (form) => {
    const { error } = await supabase.from('rappels').insert([form])
    if (!error) { showToast('Rappel créé'); loadData() }
  }

  const completeRappel = async (id) => {
    await supabase.from('rappels').update({ statut: 'fait' }).eq('id', id)
    showToast('Rappel complété ✓')
    loadData()
  }

  const deleteRappel = async (id) => {
    await supabase.from('rappels').delete().eq('id', id)
    loadData()
  }

  const saveIdee = async (form) => {
    const { error } = await supabase.from('idees').insert([form])
    if (!error) { showToast('Idée ajoutée'); loadData() }
  }

  const deleteIdee = async (id) => {
    await supabase.from('idees').delete().eq('id', id)
    loadData()
  }

  const overdueCount = rappels.filter(r => r.statut === 'a_faire' && isPast(r.date_rappel)).length
  const todayCount = rappels.filter(r => r.statut === 'a_faire' && isToday(r.date_rappel)).length
  const alertCount = overdueCount + todayCount

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <img src="/triton-logo.png" alt="Triton" style={{ width: 130, height: 'auto', display: 'block', marginBottom: 6 }} />
          <span>Département des ventes</span>
        </div>
        <nav className="sidebar-nav">
          {[
            { id: 'pipeline', label: 'Pipeline', icon: 'pipeline' },
            { id: 'rappels', label: 'Rappels', icon: 'bell', badge: alertCount },
            { id: 'performance', label: 'Performance', icon: 'chart' },
            { id: 'idees', label: 'Idées clients', icon: 'bulb' },
          ].map(item => (
            <button key={item.id} className={`nav-item ${tab === item.id ? 'active' : ''}`} onClick={() => setTab(item.id)}>
              <Icon name={item.icon} />
              {item.label}
              {item.badge > 0 && <span className="nav-badge">{item.badge}</span>}
            </button>
          ))}
        </nav>
        <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border)', fontSize: 11, color: 'var(--text-3)' }}>
          {leads.length} leads · {idees.length} idées
        </div>
      </aside>

      <main className="main-content">
        {loading ? (
          <div style={{ padding: 40, color: 'var(--text-3)' }}>Chargement...</div>
        ) : (
          <>
            {tab === 'pipeline' && (
              <Pipeline
                leads={leads}
                onAddLead={() => { setEditLead(null); setModal('lead') }}
                onEditLead={(l) => { setEditLead(l); setModal('lead') }}
                onDeleteLead={async (id) => { await supabase.from('leads').delete().eq('id', id); loadData() }}
              />
            )}
            {tab === 'rappels' && (
              <Rappels
                rappels={rappels}
                leads={leads}
                onAddRappel={() => setModal('rappel')}
                onComplete={completeRappel}
                onDelete={deleteRappel}
              />
            )}
            {tab === 'performance' && <Performance leads={leads} />}
            {tab === 'idees' && (
              <Idees
                idees={idees}
                onAddIdee={() => setModal('idee')}
                onDelete={deleteIdee}
              />
            )}
          </>
        )}
      </main>

      {modal === 'lead' && (
        <LeadModal
          lead={editLead}
          onClose={() => { setModal(null); setEditLead(null) }}
          onSave={saveLead}
        />
      )}
      {modal === 'rappel' && (
        <RappelModal
          leads={leads}
          onClose={() => setModal(null)}
          onSave={saveRappel}
        />
      )}
      {modal === 'idee' && (
        <IdeeModal
          onClose={() => setModal(null)}
          onSave={saveIdee}
        />
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}
