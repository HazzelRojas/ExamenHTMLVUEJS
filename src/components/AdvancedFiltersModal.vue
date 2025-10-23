<template>
  <div v-if="show" class="modal fade show" style="display: block;" tabindex="-1">
    <div class="modal-dialog modal-lg">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Filtros Avanzados</h5>
          <button type="button" class="btn-close" @click="$emit('close')"></button>
        </div>
        <div class="modal-body">
          <div class="row">
            <div class="col-md-6 mb-3">
              <label class="form-label">Monto Desde</label>
              <input 
                type="number" 
                class="form-control" 
                v-model="advancedFilters.amountFrom" 
                step="0.01" 
                min="0"
                placeholder="0.00"
              >
            </div>
            <div class="col-md-6 mb-3">
              <label class="form-label">Monto Hasta</label>
              <input 
                type="number" 
                class="form-control" 
                v-model="advancedFilters.amountTo" 
                step="0.01" 
                min="0"
                placeholder="0.00"
              >
            </div>
            <div class="col-md-6 mb-3">
              <label class="form-label">Responsable (Iniciales)</label>
              <select class="form-select" v-model="advancedFilters.responsible">
                <option value="">Todos los responsables</option>
                <option value="JGH">JGH - Juan García Hernández</option>
                <option value="MRL">MRL - María Rodríguez López</option>
                <option value="CAM">CAM - Carlos Álvarez Martínez</option>
                <option value="LPV">LPV - Laura Pérez Vázquez</option>
                <option value="RMC">RMC - Roberto Morales Castro</option>
              </select>
            </div>
            <div class="col-md-6 mb-3">
              <label class="form-label">Departamento</label>
              <select class="form-select" v-model="advancedFilters.department">
                <option value="">Todos los departamentos</option>
                <option value="ADMIN">Administración</option>
                <option value="OBRAS">Obras Públicas</option>
                <option value="SALUD">Salud</option>
                <option value="EDUCACION">Educación</option>
                <option value="SEGURIDAD">Seguridad Pública</option>
              </select>
            </div>
            <div class="col-md-12 mb-3">
              <label class="form-label">Palabras Clave en Descripción</label>
              <input 
                type="text" 
                class="form-control" 
                v-model="advancedFilters.keywords" 
                placeholder="Ej: computadora, papel, construcción"
              >
            </div>
            <div class="col-md-6 mb-3">
              <label class="form-label">Prioridad</label>
              <select class="form-select" v-model="advancedFilters.priority">
                <option value="">Todas las prioridades</option>
                <option value="ALTA">Alta</option>
                <option value="MEDIA">Media</option>
                <option value="BAJA">Baja</option>
              </select>
            </div>
            <div class="col-md-6 mb-3">
              <label class="form-label">Estado de Entrega</label>
              <select class="form-select" v-model="advancedFilters.deliveryStatus">
                <option value="">Todos los estados</option>
                <option value="ENTREGADO">Entregado</option>
                <option value="EN_TRANSITO">En Tránsito</option>
                <option value="PENDIENTE_ENTREGA">Pendiente de Entrega</option>
                <option value="RETRASADO">Retrasado</option>
              </select>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" @click="$emit('close')">Cancelar</button>
          <button type="button" class="btn btn-warning" @click="clearAdvancedFilters">Limpiar Filtros</button>
          <button type="button" class="btn btn-primary" @click="applyFilters">Aplicar Filtros</button>
        </div>
      </div>
    </div>
  </div>
  <div v-if="show" class="modal-backdrop fade show"></div>
</template>

<script setup>
import { reactive } from 'vue'

// Props
const props = defineProps({
  show: {
    type: Boolean,
    default: false
  }
})

// Emits
const emit = defineEmits(['close', 'apply'])

// Reactive data
const advancedFilters = reactive({
  amountFrom: '',
  amountTo: '',
  responsible: '',
  department: '',
  keywords: '',
  priority: '',
  deliveryStatus: ''
})

// Methods
const clearAdvancedFilters = () => {
  advancedFilters.amountFrom = ''
  advancedFilters.amountTo = ''
  advancedFilters.responsible = ''
  advancedFilters.department = ''
  advancedFilters.keywords = ''
  advancedFilters.priority = ''
  advancedFilters.deliveryStatus = ''
}

const applyFilters = () => {
  // Filtrar valores vacíos
  const filteredFilters = {}
  Object.keys(advancedFilters).forEach(key => {
    if (advancedFilters[key] !== '') {
      filteredFilters[key] = advancedFilters[key]
    }
  })
  
  emit('apply', filteredFilters)
}
</script>

<style scoped>
.modal-header {
  background: linear-gradient(135deg, #0D4B76 0%, #1A6B9F 100%);
  color: white;
  border-bottom: none;
}

.modal-title {
  font-weight: 600;
}

.btn-close {
  filter: invert(1);
}

.form-label {
  font-weight: 600;
  color: #0D4B76;
  margin-bottom: 8px;
}

.form-control, .form-select {
  border: 2px solid #E9ECEF;
  border-radius: 8px;
  padding: 12px 15px;
  font-size: 0.95rem;
  transition: all 0.3s ease;
}

.form-control:focus, .form-select:focus {
  border-color: #1A6B9F;
  box-shadow: 0 0 0 0.2rem rgba(26, 107, 159, 0.25);
}

.btn-primary {
  background: linear-gradient(135deg, #0D4B76 0%, #1A6B9F 100%);
  border: none;
  border-radius: 8px;
  padding: 12px 25px;
  font-weight: 600;
  transition: all 0.3s ease;
}

.btn-warning {
  background: linear-gradient(135deg, #F39C12 0%, #E67E22 100%);
  border: none;
  border-radius: 8px;
  padding: 12px 25px;
  font-weight: 600;
  color: white;
  transition: all 0.3s ease;
}
</style>
