import api from './axios'

/**
 * Get all projects
 * @returns {Promise} Response with projects array
 */
export async function getAllProjects() {
  const response = await api.get('/api/projects')
  return response.data
}

/**
 * Get project by ID
 * @param {string} projectId - Project ID
 * @returns {Promise} Response with project data
 */
export async function getProjectById(projectId) {
  const response = await api.get(`/api/projects/${projectId}`)
  return response.data
}

/**
 * Create a new project
 * @param {Object} projectData - Project data { title, description, regionCode, qualityTier }
 * @returns {Promise} Response with created project
 */
export async function createProject(projectData) {
  const response = await api.post('/api/projects', projectData)
  return response.data
}

/**
 * Update a project
 * @param {string} projectId - Project ID
 * @param {Object} updates - Project updates
 * @returns {Promise} Response with updated project
 */
export async function updateProject(projectId, updates) {
  const response = await api.put(`/api/projects/${projectId}`, updates)
  return response.data
}

/**
 * Delete a project
 * @param {string} projectId - Project ID
 * @returns {Promise} Response
 */
export async function deleteProject(projectId) {
  const response = await api.delete(`/api/projects/${projectId}`)
  return response.data
}

/**
 * Upload a 3D model file
 * @param {string} projectId - Project ID
 * @param {File} file - Model file (.glb or .gltf)
 * @returns {Promise} Response with assetModelId and file metadata
 */
export async function uploadModel(projectId, file) {
  const formData = new FormData()
  formData.append('projectId', projectId)
  formData.append('model', file)

  console.log('Uploading model:', { projectId, fileName: file.name, fileSize: file.size })
  
  const response = await api.post('/api/upload-model', formData)

  return response.data
}

/**
 * Analyze a 3D model to extract geometry
 * @param {string} assetModelId - Asset Model ID
 * @returns {Promise} Response with geometry data
 */
export async function analyzeModel(assetModelId) {
  const response = await api.post('/api/analyze-model', {
    assetModelId,
  })

  return response.data
}

/**
 * Run advanced analysis on model geometry
 * @param {string} assetModelId - Asset Model ID
 * @returns {Promise} Response with comprehensive analysis data
 */
export async function runAdvancedAnalysis(assetModelId) {
  const response = await api.post('/api/advanced-analysis', {
    assetModelId,
  })

  return response.data
}

/**
 * Generate BOQ and cost estimate
 * @param {string} projectId - Project ID
 * @param {string} assetModelId - Asset Model ID
 * @returns {Promise} Response with estimate data (BOQ, costing, timeline)
 */
export async function createEstimate(projectId, assetModelId) {
  const response = await api.post('/api/estimate', {
    projectId,
    assetModelId,
  })

  return response.data
}

/**
 * Stream sensor reading data
 * @param {string} projectId - Project ID
 * @param {string} assetModelId - Asset Model ID
 * @param {Object} reading - Sensor reading object { tempC, humidity, vibration, crackScore }
 * @returns {Promise} Response with maintenance data
 */
export async function streamSensorData(projectId, assetModelId, reading) {
  const response = await api.post('/api/maintenance/stream', {
    projectId,
    assetModelId,
    reading,
  })

  return response.data
}

/**
 * Predict maintenance risk and health
 * @param {string} projectId - Project ID
 * @returns {Promise} Response with prediction data (healthScore, failureRisk, remainingUsefulLifeDays, alerts)
 */
export async function predictMaintenance(projectId) {
  const response = await api.post('/api/maintenance/predict', {
    projectId,
  })

  return response.data
}

