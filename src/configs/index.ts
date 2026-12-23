const configs = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081',
  WS_URL: import.meta.env.VITE_WS_URL || 'ws://localhost:8081/ws',
}

export default configs
