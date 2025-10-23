// Servicio para consumir las APIs de pedidos
// Basado en la colección Postman proporcionada

import { API_CONFIG } from '../config/api.js'

const API_BASE_URL = API_CONFIG.BASE_URL
const AUTH_URL = API_CONFIG.AUTH_URL

class PedidoService {
  constructor() {
    this.token = null
    this.tokenExpiry = null
  }

  // Obtener token de autenticación
  async getToken() {
    // Si el token existe y no ha expirado, devolverlo
    if (this.token && this.tokenExpiry && Date.now() < this.tokenExpiry) {
      return this.token
    }

    try {
      const response = await fetch(AUTH_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'password',
          username: API_CONFIG.CREDENTIALS.username,
          password: API_CONFIG.CREDENTIALS.password
        })
      })

      if (!response.ok) {
        throw new Error(`Error de autenticación: ${response.status}`)
      }

      const data = await response.json()
      this.token = data.access_token
      
      // Calcular expiración del token (asumiendo 1 hora de duración)
      this.tokenExpiry = Date.now() + (60 * 60 * 1000)
      
      return this.token
    } catch (error) {
      console.error('Error al obtener token:', error)
      throw new Error('No se pudo autenticar con el servidor')
    }
  }

  // Método para hacer peticiones autenticadas
  async makeAuthenticatedRequest(url, options = {}) {
    const token = await this.getToken()
    
    const defaultOptions = {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        ...options.headers
      }
    }

    const requestOptions = { ...defaultOptions, ...options }
    
    try {
      const response = await fetch(url, requestOptions)
      
      if (response.status === 401) {
        // Token expirado, intentar renovar
        this.token = null
        this.tokenExpiry = null
        const newToken = await this.getToken()
        
        requestOptions.headers.Authorization = `Bearer ${newToken}`
        return await fetch(url, requestOptions)
      }
      
      return response
    } catch (error) {
      console.error('Error en petición autenticada:', error)
      throw error
    }
  }

  // Obtener lista de pedidos con filtros
  async getOrders(params = {}) {
    try {
      const queryParams = new URLSearchParams({
        startRowIndex: params.startRowIndex || 1,
        maximumRows: params.maximumRows || 10,
        ...params
      })

      const url = `${API_BASE_URL}/pedido/ListaSelAll?${queryParams}`
      
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'GET'
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error('Error response:', errorText)
        throw new Error(`Error al obtener pedidos: ${response.status} - ${errorText}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Error al obtener pedidos:', error)
      throw error
    }
  }

  // Obtener un pedido por ID
  async getOrder(id) {
    try {
      const url = `${API_BASE_URL}/pedido/Get?id=${id}`
      
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'GET'
      })

      if (!response.ok) {
        throw new Error(`Error al obtener pedido: ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Error al obtener pedido:', error)
      throw error
    }
  }

  // Crear un nuevo pedido
  async createOrder(pedidoData) {
    try {
      const url = `${API_BASE_URL}/pedido/Post`
      
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'POST',
        body: JSON.stringify(pedidoData)
      })

      if (!response.ok) {
        throw new Error(`Error al crear pedido: ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Error al crear pedido:', error)
      throw error
    }
  }

  // Actualizar un pedido existente
  async updateOrder(id, pedidoData) {
    try {
      const url = `${API_BASE_URL}/pedido/Put?Id=${id}`
      
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'PUT',
        body: JSON.stringify({
          id_pedido: id,
          ...pedidoData
        })
      })

      if (!response.ok) {
        throw new Error(`Error al actualizar pedido: ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Error al actualizar pedido:', error)
      throw error
    }
  }

  // Eliminar un pedido
  async deleteOrder(id) {
    try {
      const url = `${API_BASE_URL}/pedido/Delete?id=${id}`
      
      const response = await this.makeAuthenticatedRequest(url, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error(`Error al eliminar pedido: ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Error al eliminar pedido:', error)
      throw error
    }
  }

  // Obtener catálogos para los filtros
  async getCatalogs() {
    try {
      console.log('Iniciando carga de catálogos...')
      
      // Obtener proveedores
      const proveedoresResponse = await this.makeAuthenticatedRequest(`${API_BASE_URL}/cat_proveedor/ListaSelAll`, {
        method: 'GET'
      })
      
      const proveedores = proveedoresResponse.ok ? await proveedoresResponse.json() : []
      console.log('Respuesta proveedores:', proveedores)

      // Obtener tipos de pedido
      const tiposPedidoResponse = await this.makeAuthenticatedRequest(`${API_BASE_URL}/cat_tipo_pedido/ListaSelAll`, {
        method: 'GET'
      })
      
      const tiposPedido = tiposPedidoResponse.ok ? await tiposPedidoResponse.json() : []
      console.log('Respuesta tipos pedido:', tiposPedido)

      // Obtener estados de pedido
      const estadosPedidoResponse = await this.makeAuthenticatedRequest(`${API_BASE_URL}/cat_estado_pedido/ListaSelAll`, {
        method: 'GET'
      })
      
      const estadosPedido = estadosPedidoResponse.ok ? await estadosPedidoResponse.json() : []
      console.log('Respuesta estados pedido:', estadosPedido)

      // Obtener estados de surtido
      const estadosSurtidoResponse = await this.makeAuthenticatedRequest(`${API_BASE_URL}/cat_estado_surtido/ListaSelAll`, {
        method: 'GET'
      })
      
      const estadosSurtido = estadosSurtidoResponse.ok ? await estadosSurtidoResponse.json() : []
      console.log('Respuesta estados surtido:', estadosSurtido)

      return {
        proveedores: proveedores || [],
        tiposPedido: tiposPedido || [],
        estadosPedido: estadosPedido || [],
        estadosSurtido: estadosSurtido || []
      }
    } catch (error) {
      console.error('Error al obtener catálogos:', error)
      return {
        proveedores: [],
        tiposPedido: [],
        estadosPedido: [],
        estadosSurtido: []
      }
    }
  }

  // Obtener departamentos
  async getDepartments() {
    try {
      const response = await this.makeAuthenticatedRequest(`${API_BASE_URL}/cat_departamento/ListaSelAll`, {
        method: 'GET'
      })

      if (!response.ok) {
        throw new Error(`Error al obtener departamentos: ${response.status}`)
      }

      const data = await response.json()
      return data.data || []
    } catch (error) {
      console.error('Error al obtener departamentos:', error)
      return []
    }
  }

  // Obtener unidades de medida
  async getUnits() {
    try {
      const response = await this.makeAuthenticatedRequest(`${API_BASE_URL}/cat_unidad_medida/ListaSelAll`, {
        method: 'GET'
      })

      if (!response.ok) {
        throw new Error(`Error al obtener unidades de medida: ${response.status}`)
      }

      const data = await response.json()
      return data.data || []
    } catch (error) {
      console.error('Error al obtener unidades de medida:', error)
      return []
    }
  }

  // Obtener claves presupuestales
  async getBudgetKeys() {
    try {
      const response = await this.makeAuthenticatedRequest(`${API_BASE_URL}/clave_presupuestal/ListaSelAll`, {
        method: 'GET'
      })

      if (!response.ok) {
        throw new Error(`Error al obtener claves presupuestales: ${response.status}`)
      }

      const data = await response.json()
      return data.data || []
    } catch (error) {
      console.error('Error al obtener claves presupuestales:', error)
      return []
    }
  }
}

// Crear instancia singleton del servicio
export const pedidoService = new PedidoService()
