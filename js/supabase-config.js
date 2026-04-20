/**
 * Supabase Configuration
 * Configuración para conexión a Supabase
 */

// ⚠️ REEMPLAZA ESTOS VALORES CON TUS CREDENCIALES DE SUPABASE
const SUPABASE_URL = 'https://rxbaotdkrvcdxedphgnw.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ4YmFvdGRrcnZjZHhlZHBoZ253Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY2OTE2MTQsImV4cCI6MjA5MjI2NzYxNH0.Sv4iNVRy_B63YtYii15g1FoSZ-XTy1wTv_hXysTbF2w';

// Esperar brevemente a que el módulo ES se cargue
setTimeout(() => {
    console.log('🔍 supabase-config.js cargado.');
    
    // Generar ID de sesión único para cada cliente
    function getSessionId() {
        let sessionId = localStorage.getItem('kmoda_session_id');
        if (!sessionId) {
            sessionId = 'session-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
            localStorage.setItem('kmoda_session_id', sessionId);
        }
        return sessionId;
    }
    
    // Crear cliente Supabase
    async function createSupabaseClient() {
        console.log('🔍 Esperando que Supabase esté disponible...');
        
        let attempts = 0;
        const maxAttempts = 150; // 15 segundos
        
        while (attempts < maxAttempts) {
            // Buscar window.Supabase (inyectado por módulo ES)
            if (typeof window.Supabase !== 'undefined' && window.Supabase.createClient) {
                console.log('✅ Supabase disponible (módulo ES)');
                try {
                    const client = window.Supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
                    console.log('✅ Cliente Supabase creado correctamente');
                    return client;
                } catch (error) {
                    console.error('Error creando cliente:', error.message);
                    throw error;
                }
            }
            
            await new Promise(resolve => setTimeout(resolve, 100));
            attempts++;
        }
        
        console.error('❌ Supabase no cargó después de 15 segundos');
        throw new Error('CDN de Supabase no disponible');
    }
    
    // Inicializar
    window.supabaseReady = createSupabaseClient()
        .then(client => {
            console.log('✅ Cliente creado, asignando a window.supabase...');
            window.supabase = client;
            console.log('✅ window.supabase asignado');
            console.log('typeof window.supabase:', typeof window.supabase);
            console.log('window.supabase.from es función?:', typeof window.supabase.from === 'function');
            
            // Verificar después de 100ms que todavía esté ahí
            setTimeout(() => {
                console.log('🔍 Verificación post-asignación (100ms después):');
                console.log('window.supabase todavía existe?:', typeof window.supabase !== 'undefined');
                console.log('window.supabase.from todavía función?:', typeof window.supabase?.from === 'function');
            }, 100);
            
            window.SUPABASE_CONFIG = {
                url: SUPABASE_URL,
                key: SUPABASE_ANON_KEY,
                client: client,
                sessionId: getSessionId(),
                tables: {
                    products: 'products',
                    orders: 'orders',
                    stockAudit: 'stock_audit'
                }
            };
            
            console.log('✅ Supabase listo - window.supabase y SUPABASE_CONFIG disponibles');
            return client;
        })
        .catch(error => {
            console.error('❌ Error:', error.message);
            throw error;
        });
}, 100);