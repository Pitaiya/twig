import en from './locales/en.json'
import ptBR from './locales/pt-BR.json'

export const graphResources = { graph: { 'pt-BR': ptBR, en } }
export { GraphCanvas } from './components/graph-canvas'
export { GraphFilters } from './components/graph-filters'
export { ServiceList } from './components/service-list'
export { filterServices, visibleGraph, type Filters } from './model/view'
