document.addEventListener('DOMContentLoaded', function() {
    const wakeButton = document.getElementById('wakeButton');
    const statusMessage = document.getElementById('statusMessage');
    const macAddressInput = document.getElementById('macAddress');
    const ipAddressInput = document.getElementById('ipAddress');
    const portInput = document.getElementById('port');
    
    // Botones de dispositivos guardados
    const wakeButtons = document.querySelectorAll('.wake-btn');
    
    // Función para enviar la señal Wake-on-LAN
    async function sendWakeSignal(mac, ip, port) {
        // Validar dirección MAC
        const macRegex = /^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/;
        if (!macRegex.test(mac)) {
            showStatus('Por favor, introduce una dirección MAC válida', 'error');
            return;
        }
        
        // Validar IP
        const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
        if (!ipRegex.test(ip)) {
            showStatus('Por favor, introduce una dirección IP válida', 'error');
            return;
        }
        
        // Validar puerto
        if (!port || isNaN(port) || port < 1 || port > 65535) {
            showStatus('Por favor, introduce un puerto válido (1-65535)', 'error');
            return;
        }
        
        // Mostrar mensaje de "enviando"
        showStatus('Enviando señal Wake-on-LAN...', 'success');
        
        try {
            // Construir la URL de la API (usando el mismo servidor)
            const apiUrl = `/api/wake?macAddress=${mac}&ip=${ip}&port=${port}`;
            
            // Realizar la petición
            const response = await fetch(apiUrl, {
                method: 'GET'
            });
            
            if (response.ok) {
                showStatus('Señal Wake-on-LAN enviada correctamente', 'success');
            } else {
                const errorData = await response.json();
                showStatus('Error al enviar la señal: ' + (errorData.error || response.status), 'error');
            }
        } catch (error) {
            console.error('Error:', error);
            showStatus('Error de conexión: ' + error.message, 'error');
        }
    }
    
    // Función para mostrar mensajes de estado
    function showStatus(message, type) {
        statusMessage.textContent = message;
        statusMessage.className = 'status ' + type;
        statusMessage.style.display = 'block';
        
        // Ocultar el mensaje después de 5 segundos
        setTimeout(() => {
            statusMessage.style.display = 'none';
        }, 5000);
    }
    
    // Evento para el botón principal
    wakeButton.addEventListener('click', function() {
        const mac = macAddressInput.value.trim();
        const ip = ipAddressInput.value.trim();
        const port = portInput.value.trim();
        
        sendWakeSignal(mac, ip, port);
    });
    
    // Eventos para los botones de dispositivos guardados
    wakeButtons.forEach(button => {
        button.addEventListener('click', function() {
            const mac = this.getAttribute('data-mac');
            macAddressInput.value = mac;
            
            // Enviar señal con valores por defecto
            sendWakeSignal(mac, ipAddressInput.value, portInput.value);
        });
    });
});