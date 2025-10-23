<template>
  <div v-if="show" class="modal fade show" style="display: block;" tabindex="-1">
    <div class="modal-dialog modal-xl">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title">Detalle del Pedido</h5>
          <button type="button" class="btn-close" @click="$emit('close')"></button>
        </div>
        <div class="modal-body" v-if="order">
          <div class="row">
            <div class="col-md-6">
              <h6 class="text-primary mb-3">Información General</h6>
              <div class="detail-row">
                <span class="detail-label">Folio:</span>
                <span class="detail-value">{{ order.folio || '-' }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Fecha:</span>
                <span class="detail-value">{{ formatDate(order.fecha_pedido) }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Tipo:</span>
                <span class="detail-value">{{ order.tipo || '-' }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Iniciales:</span>
                <span class="detail-value">{{ order.iniciales || '-' }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Estado:</span>
                <span class="detail-value">{{ order.estado || '-' }}</span>
              </div>
            </div>
            <div class="col-md-6">
              <h6 class="text-primary mb-3">Información del Proveedor</h6>
              <div class="detail-row">
                <span class="detail-label">Proveedor:</span>
                <span class="detail-value">{{ order.proveedor || '-' }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">R.F.C:</span>
                <span class="detail-value">{{ order.rfc || '-' }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Contacto:</span>
                <span class="detail-value">{{ order.contacto || '-' }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Teléfono:</span>
                <span class="detail-value">{{ order.telefono || '-' }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Email:</span>
                <span class="detail-value">{{ order.email || '-' }}</span>
              </div>
            </div>
          </div>
          
          <hr class="my-4">
          
          <div class="row">
            <div class="col-12">
              <h6 class="text-primary mb-3">Información Presupuestal</h6>
              <div class="row">
                <div class="col-md-4">
                  <div class="detail-row">
                    <span class="detail-label">Clave Presupuestal:</span>
                    <span class="detail-value">{{ order.clave_presupuestal || '-' }}</span>
                  </div>
                </div>
                <div class="col-md-8">
                  <div class="detail-row">
                    <span class="detail-label">Nombre de Partida:</span>
                    <span class="detail-value">{{ order.nombre_partida || '-' }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <hr class="my-4">
          
          <div class="row">
            <div class="col-md-3">
              <div class="detail-row">
                <span class="detail-label">Cantidad:</span>
                <span class="detail-value">{{ formatQuantity(order.cantidad, order.unidad) }}</span>
              </div>
            </div>
            <div class="col-md-3">
              <div class="detail-row">
                <span class="detail-label">Cantidad Surtida:</span>
                <span class="detail-value">{{ formatQuantity(order.cantidad_surtida, order.unidad) }}</span>
              </div>
            </div>
            <div class="col-md-3">
              <div class="detail-row">
                <span class="detail-label">Precio Unitario:</span>
                <span class="detail-value">{{ formatCurrency(order.precio) }}</span>
              </div>
            </div>
            <div class="col-md-3">
              <div class="detail-row">
                <span class="detail-label">Unidad:</span>
                <span class="detail-value">{{ order.unidad || '-' }}</span>
              </div>
            </div>
          </div>
          
          <div class="row mt-3">
            <div class="col-md-6">
              <div class="detail-row">
                <span class="detail-label">Subtotal:</span>
                <span class="detail-value">{{ formatCurrency(subtotalValue) }}</span>
              </div>
            </div>
            <div class="col-md-6">
              <div class="detail-row">
                <span class="detail-label">Total:</span>
                <span class="detail-value fw-bold">{{ formatCurrency(totalValue) }}</span>
              </div>
            </div>
          </div>
          
          <hr class="my-4">
          
          <div class="row">
            <div class="col-12">
              <h6 class="text-primary mb-3">Información Adicional</h6>
              <div class="detail-row">
                <span class="detail-label">Descripción:</span>
                <span class="detail-value">{{ order.descripcion || '-' }}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Observaciones:</span>
                <span class="detail-value">{{ order.observaciones || '-' }}</span>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" @click="$emit('close')">Cerrar</button>
          <button type="button" class="btn btn-primary" @click="printOrderDetail">Imprimir Detalle</button>
        </div>
      </div>
    </div>
  </div>
  <div v-if="show" class="modal-backdrop fade show"></div>
</template>

<script setup>
import { computed } from 'vue'
import { 
  formatDate, 
  formatCurrency, 
  formatQuantity, 
  calculateSubtotal, 
  calculateTotal 
} from '../utils/helpers.js'

// Props
const props = defineProps({
  order: {
    type: Object,
    default: null
  },
  show: {
    type: Boolean,
    default: false
  }
})

// Emits
const emit = defineEmits(['close'])

// Computed
const subtotalValue = computed(() => {
  if (!props.order || !props.order.cantidad || !props.order.precio) return 0
  return calculateSubtotal(props.order.cantidad, props.order.precio)
})

const totalValue = computed(() => {
  if (!props.order || !props.order.cantidad || !props.order.precio) return 0
  return calculateTotal(props.order.cantidad, props.order.precio)
})

// Methods - Las funciones formatDate, formatCurrency y formatQuantity ahora se importan desde helpers.js

const printOrderDetail = () => {
  try {
    if (!props.order) {
      Swal.fire({
        icon: 'warning',
        title: 'Sin datos',
        text: 'No hay información del pedido para imprimir.',
        confirmButtonText: 'Entendido',
        confirmButtonColor: '#0D4B76'
      })
      return
    }

    Swal.fire({
      title: '¿Imprimir detalle del pedido?',
      text: `Se imprimirá el detalle del pedido: ${props.order.folio || 'Sin folio'}`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#0D4B76',
      cancelButtonColor: '#6C757D',
      confirmButtonText: 'Sí, imprimir',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        // Crear ventana de impresión
        const printWindow = window.open('', '_blank', 'width=800,height=600')
        
        // Preparar contenido HTML para impresión del detalle
        const printContent = generateOrderDetailPrintContent()
        
        printWindow.document.write(printContent)
        printWindow.document.close()
        
        // Esperar un poco para que se cargue completamente el contenido
        setTimeout(() => {
          printWindow.focus()
          
          // Detectar si el usuario cancela la impresión
          const beforePrint = () => {
            console.log('Iniciando impresión del detalle...')
          }
          
          const afterPrint = () => {
            console.log('Impresión del detalle completada o cancelada')
            // Cerrar la ventana después de un delay
            setTimeout(() => {
              printWindow.close()
            }, 500)
          }
          
          // Agregar event listeners
          printWindow.addEventListener('beforeprint', beforePrint)
          printWindow.addEventListener('afterprint', afterPrint)
          
          // Ejecutar la impresión
          printWindow.print()
          
          // Fallback: cerrar después de 3 segundos si no se detecta el evento
          setTimeout(() => {
            if (!printWindow.closed) {
              printWindow.close()
            }
          }, 3000)
          
        }, 500)
      }
    })
  } catch (error) {
    console.error('Error al imprimir detalle:', error)
    Swal.fire({
      icon: 'error',
      title: 'Error al imprimir',
      text: 'No se pudo generar la vista de impresión del detalle',
      confirmButtonText: 'Entendido',
      confirmButtonColor: '#E74C3C'
    })
  }
}

const generateOrderDetailPrintContent = () => {
  const currentDate = new Date().toLocaleDateString('es-MX')
  const currentTime = new Date().toLocaleTimeString('es-MX')
  
  return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Detalle del Pedido - ${props.order.folio || 'Sin folio'}</title>
      <style>
        @page {
          margin: 1cm;
          size: A4;
        }
        
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          font-size: 12px;
          line-height: 1.4;
          color: #333;
          background: white;
        }
        
        .print-header {
          text-align: center;
          margin-bottom: 30px;
          border-bottom: 3px solid #0D4B76;
          padding-bottom: 20px;
        }
        
        .print-title {
          font-size: 28px;
          font-weight: bold;
          color: #0D4B76;
          margin-bottom: 10px;
        }
        
        .print-subtitle {
          font-size: 16px;
          color: #666;
          margin-bottom: 15px;
        }
        
        .print-info {
          display: flex;
          justify-content: space-between;
          margin-bottom: 30px;
          font-size: 11px;
          color: #666;
        }
        
        .print-section {
          margin-bottom: 25px;
          page-break-inside: avoid;
        }
        
        .print-section-title {
          font-size: 16px;
          font-weight: bold;
          color: #0D4B76;
          margin-bottom: 15px;
          padding-bottom: 5px;
          border-bottom: 2px solid #0D4B76;
        }
        
        .print-detail-row {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
          border-bottom: 1px solid #E9ECEF;
          margin-bottom: 5px;
        }
        
        .print-detail-label {
          font-weight: 600;
          color: #0D4B76;
          flex: 1;
        }
        
        .print-detail-value {
          color: #2C3E50;
          flex: 2;
          text-align: right;
        }
        
        .print-detail-value.bold {
          font-weight: bold;
          font-size: 14px;
        }
        
        .print-detail-value.large {
          font-size: 16px;
          font-weight: bold;
          color: #0D4B76;
        }
        
        .print-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin-bottom: 20px;
        }
        
        .print-full-width {
          grid-column: 1 / -1;
        }
        
        .print-summary {
          margin-top: 30px;
          padding: 20px;
          background-color: #f8f9fa;
          border: 2px solid #0D4B76;
          border-radius: 8px;
        }
        
        .print-summary-title {
          font-size: 18px;
          font-weight: bold;
          color: #0D4B76;
          margin-bottom: 15px;
          text-align: center;
        }
        
        .print-summary-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 10px;
          font-size: 14px;
        }
        
        .print-summary-total {
          font-weight: bold;
          font-size: 16px;
          border-top: 2px solid #0D4B76;
          padding-top: 10px;
          margin-top: 15px;
        }
        
        .print-footer {
          margin-top: 40px;
          text-align: center;
          font-size: 10px;
          color: #666;
          border-top: 1px solid #ddd;
          padding-top: 15px;
        }
        
        @media print {
          body { -webkit-print-color-adjust: exact; }
          .print-section-title { -webkit-print-color-adjust: exact; }
          .print-detail-label { -webkit-print-color-adjust: exact; }
          .print-summary { -webkit-print-color-adjust: exact; }
        }
      </style>
    </head>
    <body>
      <div class="print-header">
        <h1 class="print-title">DETALLE DEL PEDIDO</h1>
        <div class="print-subtitle">Folio: ${props.order.folio || 'Sin folio'}</div>
      </div>
      
      <div class="print-info">
        <div>
          <strong>Fecha de generación:</strong> ${currentDate}<br>
          <strong>Hora:</strong> ${currentTime}
        </div>
        <div>
          <strong>Fecha del pedido:</strong> ${formatDate(props.order.fecha_pedido) || 'Sin fecha'}<br>
          <strong>Estado:</strong> ${props.order.estado || 'Sin estado'}
        </div>
      </div>
      
      <div class="print-section">
        <h2 class="print-section-title">Información General</h2>
        <div class="print-grid">
          <div class="print-detail-row">
            <span class="print-detail-label">Folio:</span>
            <span class="print-detail-value">${props.order.folio || '-'}</span>
          </div>
          <div class="print-detail-row">
            <span class="print-detail-label">Fecha:</span>
            <span class="print-detail-value">${formatDate(props.order.fecha_pedido) || '-'}</span>
          </div>
          <div class="print-detail-row">
            <span class="print-detail-label">Tipo:</span>
            <span class="print-detail-value">${props.order.tipo || '-'}</span>
          </div>
          <div class="print-detail-row">
            <span class="print-detail-label">Iniciales:</span>
            <span class="print-detail-value">${props.order.iniciales || '-'}</span>
          </div>
          <div class="print-detail-row print-full-width">
            <span class="print-detail-label">Estado:</span>
            <span class="print-detail-value">${props.order.estado || '-'}</span>
          </div>
        </div>
      </div>
      
      <div class="print-section">
        <h2 class="print-section-title">Información del Proveedor</h2>
        <div class="print-grid">
          <div class="print-detail-row print-full-width">
            <span class="print-detail-label">Proveedor:</span>
            <span class="print-detail-value">${props.order.proveedor || '-'}</span>
          </div>
          <div class="print-detail-row">
            <span class="print-detail-label">R.F.C:</span>
            <span class="print-detail-value">${props.order.rfc || '-'}</span>
          </div>
          <div class="print-detail-row">
            <span class="print-detail-label">Contacto:</span>
            <span class="print-detail-value">${props.order.contacto || '-'}</span>
          </div>
          <div class="print-detail-row">
            <span class="print-detail-label">Teléfono:</span>
            <span class="print-detail-value">${props.order.telefono || '-'}</span>
          </div>
          <div class="print-detail-row">
            <span class="print-detail-label">Email:</span>
            <span class="print-detail-value">${props.order.email || '-'}</span>
          </div>
        </div>
      </div>
      
      <div class="print-section">
        <h2 class="print-section-title">Información Presupuestal</h2>
        <div class="print-detail-row">
          <span class="print-detail-label">Clave Presupuestal:</span>
          <span class="print-detail-value">${props.order.clave_presupuestal || '-'}</span>
        </div>
        <div class="print-detail-row">
          <span class="print-detail-label">Nombre de Partida:</span>
          <span class="print-detail-value">${props.order.nombre_partida || '-'}</span>
        </div>
      </div>
      
      <div class="print-section">
        <h2 class="print-section-title">Detalles del Producto/Servicio</h2>
        <div class="print-grid">
          <div class="print-detail-row">
            <span class="print-detail-label">Cantidad:</span>
            <span class="print-detail-value">${formatQuantity(props.order.cantidad, props.order.unidad) || '-'}</span>
          </div>
          <div class="print-detail-row">
            <span class="print-detail-label">Cantidad Surtida:</span>
            <span class="print-detail-value">${formatQuantity(props.order.cantidad_surtida, props.order.unidad) || '-'}</span>
          </div>
          <div class="print-detail-row">
            <span class="print-detail-label">Precio Unitario:</span>
            <span class="print-detail-value">${formatCurrency(props.order.precio) || '-'}</span>
          </div>
          <div class="print-detail-row">
            <span class="print-detail-label">Unidad:</span>
            <span class="print-detail-value">${props.order.unidad || '-'}</span>
          </div>
        </div>
        <div class="print-detail-row print-full-width">
          <span class="print-detail-label">Descripción:</span>
          <span class="print-detail-value">${props.order.descripcion || '-'}</span>
        </div>
      </div>
      
      <div class="print-summary">
        <h3 class="print-summary-title">RESUMEN FINANCIERO</h3>
        <div class="print-summary-row">
          <span>Subtotal:</span>
          <span>${formatCurrency(subtotalValue.value)}</span>
        </div>
        <div class="print-summary-row">
          <span>IVA:</span>
          <span>${formatCurrency(totalValue.value - subtotalValue.value)}</span>
        </div>
        <div class="print-summary-row print-summary-total">
          <span>TOTAL:</span>
          <span>${formatCurrency(totalValue.value)}</span>
        </div>
      </div>
      
      <div class="print-section">
        <h2 class="print-section-title">Información Adicional</h2>
        <div class="print-detail-row">
          <span class="print-detail-label">Observaciones:</span>
          <span class="print-detail-value">${props.order.observaciones || '-'}</span>
        </div>
      </div>
      
      <div class="print-footer">
        <p>Detalle generado automáticamente por el Sistema de Consulta de Pedidos CAASIM</p>
        <p>${currentDate} - ${currentTime}</p>
      </div>
    </body>
    </html>
  `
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

.detail-row {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid #E9ECEF;
}

.detail-label {
  font-weight: 600;
  color: #0D4B76;
}

.detail-value {
  color: #2C3E50;
}
</style>
