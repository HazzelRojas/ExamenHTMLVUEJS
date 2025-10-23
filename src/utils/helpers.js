// Utilidades y funciones helper para el sistema

/**
 * Formatea una fecha en formato mexicano
 * @param {string} dateString - Fecha en formato string
 * @returns {string} - Fecha formateada
 */
export const formatDate = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleDateString('es-MX', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
}

/**
 * Formatea un número como moneda mexicana
 * @param {number} amount - Cantidad a formatear
 * @returns {string} - Cantidad formateada como moneda
 */
export const formatCurrency = (amount) => {
  if (!amount) return '$0.00'
  return '$' + amount.toLocaleString('es-MX', { minimumFractionDigits: 2 })
}

/**
 * Formatea una cantidad con su unidad
 * @param {number} quantity - Cantidad
 * @param {string} unit - Unidad de medida
 * @returns {string} - Cantidad formateada con unidad
 */
export const formatQuantity = (quantity, unit) => {
  if (!quantity) return '0'
  return quantity.toLocaleString() + (unit ? ' ' + unit : '')
}

/**
 * Calcula el subtotal de un pedido
 * @param {number} quantity - Cantidad
 * @param {number} price - Precio unitario
 * @returns {number} - Subtotal
 */
export const calculateSubtotal = (quantity, price) => {
  if (!quantity || !price) return 0
  return quantity * price
}

/**
 * Calcula el total con IVA
 * @param {number} quantity - Cantidad
 * @param {number} price - Precio unitario
 * @param {number} taxRate - Tasa de IVA (por defecto 0.16)
 * @returns {number} - Total con IVA
 */
export const calculateTotal = (quantity, price, taxRate = 0.16) => {
  const subtotal = calculateSubtotal(quantity, price)
  const tax = subtotal * taxRate
  return subtotal + tax
}

/**
 * Valida si un email es válido
 * @param {string} email - Email a validar
 * @returns {boolean} - True si es válido
 */
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * Valida si un RFC es válido
 * @param {string} rfc - RFC a validar
 * @returns {boolean} - True si es válido
 */
export const isValidRFC = (rfc) => {
  const rfcRegex = /^[A-ZÑ&]{3,4}[0-9]{6}[A-Z0-9]{3}$/
  return rfcRegex.test(rfc.toUpperCase())
}

/**
 * Genera un nombre de archivo único
 * @param {string} prefix - Prefijo del archivo
 * @param {string} extension - Extensión del archivo
 * @returns {string} - Nombre de archivo único
 */
export const generateFileName = (prefix = 'archivo', extension = 'xlsx') => {
  const now = new Date()
  const timestamp = now.getFullYear() + '_' + 
                   String(now.getMonth() + 1).padStart(2, '0') + '_' + 
                   String(now.getDate()).padStart(2, '0')
  return `${prefix}_${timestamp}.${extension}`
}

/**
 * Debounce function para optimizar búsquedas
 * @param {Function} func - Función a ejecutar
 * @param {number} wait - Tiempo de espera en ms
 * @returns {Function} - Función con debounce
 */
export const debounce = (func, wait) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

/**
 * Convierte un objeto a parámetros de URL
 * @param {Object} params - Objeto con parámetros
 * @returns {string} - Parámetros como string de URL
 */
export const objectToURLParams = (params) => {
  const searchParams = new URLSearchParams()
  Object.keys(params).forEach(key => {
    if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
      searchParams.append(key, params[key])
    }
  })
  return searchParams.toString()
}

/**
 * Maneja errores de API de forma consistente
 * @param {Error} error - Error capturado
 * @returns {string} - Mensaje de error amigable
 */
export const handleAPIError = (error) => {
  console.error('API Error:', error)
  
  if (error.message.includes('401')) {
    return 'Error de autenticación. Por favor, verifique sus credenciales.'
  } else if (error.message.includes('403')) {
    return 'No tiene permisos para realizar esta acción.'
  } else if (error.message.includes('404')) {
    return 'El recurso solicitado no fue encontrado.'
  } else if (error.message.includes('500')) {
    return 'Error interno del servidor. Por favor, intente más tarde.'
  } else if (error.message.includes('Network')) {
    return 'Error de conexión. Verifique su conexión a internet.'
  } else {
    return 'Ha ocurrido un error inesperado. Por favor, intente nuevamente.'
  }
}

/**
 * Obtiene el año actual (2025 para el sistema)
 * @returns {string} - Año actual como string
 */
export const getCurrentYear = () => {
  return '2025' // Cambiado a 2025 para el sistema
}

/**
 * Obtiene el primer día del año especificado
 * @param {string} year - Año (por defecto 2025)
 * @returns {string} - Fecha en formato YYYY-MM-DD
 */
export const getFirstDayOfYear = (year = '2025') => {
  return `${year}-01-01`
}

/**
 * Obtiene el último día del año especificado
 * @param {string} year - Año (por defecto 2025)
 * @returns {string} - Fecha en formato YYYY-MM-DD
 */
export const getLastDayOfYear = (year = '2025') => {
  return `${year}-12-31`
}
