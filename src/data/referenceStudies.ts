import { ReferenceItem } from '../types/encaje';
import studyPlasterBust from '../assets/images/study_plaster_bust_1797277313227.jpg';
import studyCeramicStillLife from '../assets/images/study_ceramic_still_life_1797277311560.jpg';
import studyArchitecturalCourtyard from '../assets/images/study_architectural_courtyard_1797277315238.jpg';

export const BUILT_IN_STUDIES: ReferenceItem[] = [
  {
    id: 'study-plaster-bust',
    title: 'Busto clásico en yeso',
    category: 'Retrato académico',
    aspectLabel: '3:4',
    studyFocus: 'Ejes faciales, inclinación de cejas y claroscuro',
    src: studyPlasterBust,
    suggestedLine: {
      label: 'Eje cejas y mirada',
      start: { x: 0.43, y: 0.36 },
      end: { x: 0.67, y: 0.33 },
    },
  },
  {
    id: 'study-ceramic-still-life',
    title: 'Bodegón cerámico y esfera',
    category: 'Naturaleza muerta',
    aspectLabel: '4:3',
    studyFocus: 'Relación de alturas, elipses y sombras diagonales',
    src: studyCeramicStillLife,
    suggestedLine: {
      label: 'Inclinación de alturas',
      start: { x: 0.42, y: 0.35 },
      end: { x: 0.74, y: 0.59 },
    },
  },
  {
    id: 'study-architectural-courtyard',
    title: 'Escalinata y arcos de piedra',
    category: 'Arquitectura',
    aspectLabel: '4:3',
    studyFocus: 'Perspectiva lineal, fugas y regla de los tercios',
    src: studyArchitecturalCourtyard,
    suggestedLine: {
      label: 'Diagonal de sombra',
      start: { x: 0.14, y: 0.78 },
      end: { x: 0.56, y: 0.21 },
    },
  },
];
