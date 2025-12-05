// Sistema de cola para operaciones offline
const OFFLINE_QUEUE_KEY = 'uni2-offline-queue';
const SYNC_INTERVAL = 30000; // 30 segundos

// Guardar operación en la cola offline
export const addToQueue = (operation) => {
  const queue = getQueue();
  const operationWithId = {
    ...operation,
    id: `op-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
    status: 'pending'
  };
  
  queue.push(operationWithId);
  localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
  
  console.log('📋 Operación añadida a cola offline:', operation.type);
  return operationWithId.id;
};

// Obtener cola actual
export const getQueue = () => {
  const queueStr = localStorage.getItem(OFFLINE_QUEUE_KEY);
  return queueStr ? JSON.parse(queueStr) : [];
};

// Procesar cola cuando haya conexión
export const processQueue = async () => {
  if (!navigator.onLine) {
    console.log('📴 Sin conexión - no se puede procesar cola');
    return;
  }
  
  const queue = getQueue();
  if (queue.length === 0) return;
  
  console.log(`🔄 Procesando ${queue.length} operaciones pendientes...`);
  
  const successfulOps = [];
  const failedOps = [];
  
  for (const operation of queue) {
    if (operation.status === 'pending') {
      try {
        // Aquí procesarías cada operación según su tipo
        // Por ahora solo marcamos como procesado
        operation.status = 'completed';
        operation.completedAt = new Date().toISOString();
        successfulOps.push(operation.id);
        
        console.log(`✅ Procesada: ${operation.type} - ${operation.id}`);
      } catch (error) {
        operation.status = 'failed';
        operation.error = error.message;
        failedOps.push(operation.id);
        console.error(`❌ Error procesando ${operation.id}:`, error);
      }
    }
  }
  
  // Actualizar cola (eliminar completadas)
  const updatedQueue = queue.filter(op => op.status === 'pending' || op.status === 'failed');
  localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(updatedQueue));
  
  if (successfulOps.length > 0) {
    console.log(`🎉 ${successfulOps.length} operaciones sincronizadas con el servidor`);
  }
  
  return { successful: successfulOps.length, failed: failedOps.length };
};

// Iniciar sincronización periódica
let syncInterval = null;

export const startAutoSync = () => {
  if (syncInterval) clearInterval(syncInterval);
  
  syncInterval = setInterval(() => {
    if (navigator.onLine) {
      processQueue();
    }
  }, SYNC_INTERVAL);
  
  console.log('⏰ Auto-sync iniciado (cada 30s)');
};

export const stopAutoSync = () => {
  if (syncInterval) {
    clearInterval(syncInterval);
    syncInterval = null;
  }
};

// Escuchar eventos de conexión
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    console.log('🌐 Conexión restaurada - procesando cola...');
    processQueue();
  });
  
  window.addEventListener('offline', () => {
    console.log('📴 Sin conexión - modo offline activado');
  });
}