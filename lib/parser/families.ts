import { normalize } from './numbers.ts';
import type { FamilyId } from './types.ts';

export interface FamilyInfo {
  id: FamilyId;
  label: string;
  explanation: string;
}

export const FAMILIES: FamilyInfo[] = [
  {
    id: 'sante',
    label: 'Santé',
    explanation:
      'Assurance maladie, maternité, invalidité-décès, et votre complémentaire santé / prévoyance.',
  },
  {
    id: 'accident',
    label: 'Accidents du travail',
    explanation:
      "Couvre les accidents du travail et maladies professionnelles. Payée uniquement par l'employeur.",
  },
  {
    id: 'retraite',
    label: 'Retraite',
    explanation:
      'Vos droits à la retraite : régime de base (Sécurité sociale) et complémentaire (Agirc-Arrco).',
  },
  {
    id: 'famille',
    label: 'Famille',
    explanation: "Finance les allocations familiales (CAF). Payée uniquement par l'employeur.",
  },
  {
    id: 'chomage',
    label: 'Chômage',
    explanation: "Assurance chômage (France Travail), et l'APEC pour les cadres.",
  },
  {
    id: 'csg',
    label: 'CSG / CRDS',
    explanation:
      "Impôts sociaux qui financent la protection sociale et la dette sociale. Une partie est déductible de l'impôt sur le revenu.",
  },
  {
    id: 'autres',
    label: 'Autres contributions',
    explanation:
      "Formation, apprentissage, logement, mobilité, dialogue social… Essentiellement à la charge de l'employeur.",
  },
  {
    id: 'exonerations',
    label: 'Exonérations et allègements',
    explanation:
      'Réductions de cotisations (heures supplémentaires, allègements généraux) : elles diminuent ce qui est prélevé.',
  },
];

const BY_LABEL: [RegExp, FamilyId][] = [
  [/exoneration|allegement|reduction/, 'exonerations'],
  [/\bcsg\b|\bcrds\b/, 'csg'],
  [/accidents? du travail|\bat ?\/ ?mp\b/, 'accident'],
  [/famil/, 'famille'],
  [/chomage|\bapec\b|\bags\b/, 'chomage'],
];

const BY_CONTEXT: [RegExp, FamilyId][] = [
  [/sante|maladie|incap|inval|prevoyance|mutuelle|deces/, 'sante'],
  [/retraite|vieillesse|tranche|plafonnee|agirc|arrco/, 'retraite'],
  [/chomage/, 'chomage'],
];

/** Range une ligne de cotisation dans une famille, d'après son libellé puis sa rubrique. */
export function classifyContribution(label: string, section?: string): FamilyId {
  const normalizedLabel = normalize(label);
  for (const [pattern, family] of BY_LABEL) if (pattern.test(normalizedLabel)) return family;
  for (const text of [section ? normalize(section) : '', normalizedLabel]) {
    for (const [pattern, family] of BY_CONTEXT) if (pattern.test(text)) return family;
  }
  return 'autres';
}
