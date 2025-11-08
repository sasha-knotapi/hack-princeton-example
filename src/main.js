import KnotapiJS from 'knotapi-js';

const API_BASE_URL = window.location.origin;

const addEventLog = (type, eventType, details) => {
    const eventsList = document.getElementById('eventsList');
    const eventItem = document.createElement('div');
    eventItem.className = `event-item ${type}`;
    
    const timestamp = new Date().toLocaleTimeString();
    
    const typeDiv = document.createElement('div');
    typeDiv.className = 'event-type';
    typeDiv.textContent = eventType;
    
    const detailsDiv = document.createElement('div');
    detailsDiv.className = 'event-details';
    detailsDiv.textContent = details;
    
    const timestampDiv = document.createElement('div');
    timestampDiv.className = 'event-details';
    timestampDiv.style.marginTop = '4px';
    timestampDiv.style.opacity = '0.7';
    timestampDiv.textContent = timestamp;
    
    eventItem.appendChild(typeDiv);
    eventItem.appendChild(detailsDiv);
    eventItem.appendChild(timestampDiv);
    
    eventsList.insertBefore(eventItem, eventsList.firstChild);
};

const createSession = async (externalUserId, sessionType) => {
    const requestBody = {
        external_user_id: externalUserId,
        type: sessionType,
    };

    if (sessionType === 'card_switcher') {
        requestBody.card_id = `card_${Date.now()}`;
    }

    const response = await fetch(`${API_BASE_URL}/api/session/create`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to create session');
    }

    const data = await response.json();
    return data.session_id;
};

const openKnotSDK = async () => {
    const environment = document.getElementById('environment').value;
    const product = document.getElementById('product').value;
    const merchantIdsInput = document.getElementById('merchantIds').value;
    const entryPoint = document.getElementById('entryPoint').value;
    const useCategories = document.getElementById('useCategories').checked;
    const useSearch = document.getElementById('useSearch').checked;
    const openBtn = document.getElementById('openKnotBtn');

    openBtn.disabled = true;
    openBtn.textContent = 'Creating session...';

    try {
        const clientId = environment === 'development' 
            ? import.meta.env.VITE_KNOT_CLIENT_ID_DEV 
            : import.meta.env.VITE_KNOT_CLIENT_ID_PROD;

        if (!clientId) {
            throw new Error(`Missing client ID for ${environment} environment. Check your .env file.`);
        }

        const merchantIds = merchantIdsInput
            .split(',')
            .map(id => id.trim())
            .filter(id => id)
            .map(id => parseInt(id));

        const externalUserId = `user_${Date.now()}`;
        addEventLog('', 'SESSION_REQUEST', `Creating session for user: ${externalUserId}`);

        const sessionId = await createSession(externalUserId, product);
        addEventLog('success', 'SESSION_CREATED', `Session ID: ${sessionId}`);

        const knotapi = new KnotapiJS();

        const config = {
            sessionId,
            clientId,
            environment,
            product,
            entryPoint,
            useCategories,
            useSearch,
            onSuccess: (product, details) => {
                console.log('✅ SUCCESS CALLBACK FIRED');
                console.log('  Product:', product);
                console.log('  Details:', details);
                addEventLog('success', 'SUCCESS', `Card switched successfully at ${details.merchantName}`);
            },
            onError: (product, errorCode, message) => {
                console.error('🚨 ERROR CALLBACK FIRED');
                console.error('  Product:', product);
                console.error('  Error Code:', errorCode);
                console.error('  Message:', message);
                addEventLog('error', 'ERROR', `${errorCode}: ${message}`);
            },
            onEvent: (product, event, merchant, merchantId, payload, taskId) => {
                console.log('📊 EVENT CALLBACK:', event);
                console.log('  Product:', product);
                console.log('  Merchant:', merchant || 'N/A');
                console.log('  Merchant ID:', merchantId || 'N/A');
                console.log('  Task ID:', taskId || 'N/A');
                console.log('  Payload:', payload);
                const details = merchant ? `Merchant: ${merchant} (ID: ${merchantId})` : 'Event triggered';
                addEventLog('', event, details);
            },
            onExit: (product) => {
                console.log('👋 EXIT CALLBACK FIRED');
                console.log('  Product:', product);
                addEventLog('', 'EXIT', `User closed the SDK`);
            }
        };

        if (merchantIds.length > 0) {
            config.merchantIds = merchantIds;
        }

        addEventLog('', 'SDK_OPENING', 'Opening Knot SDK...');
        
        console.log('═══════════════════════════════════════');
        console.log('🔍 KNOT SDK DEBUG INFO');
        console.log('═══════════════════════════════════════');
        console.log('Session ID:', sessionId);
        console.log('Client ID:', clientId);
        console.log('Environment:', environment);
        console.log('Product:', product);
        console.log('Entry Point:', entryPoint);
        console.log('Use Categories:', useCategories);
        console.log('Use Search:', useSearch);
        console.log('Merchant IDs:', merchantIds.length > 0 ? merchantIds : 'None specified');
        console.log('SDK Package:', 'knotapi-js@next');
        console.log('Timestamp:', new Date().toISOString());
        console.log('═══════════════════════════════════════');
        
        knotapi.open(config);

    } catch (error) {
        addEventLog('error', 'ERROR', error.message);
        console.error('🚨 SDK Open Error:', error);
        console.error('Error Stack:', error.stack);
    } finally {
        openBtn.disabled = false;
        openBtn.textContent = 'Open Knot SDK';
    }
};

document.getElementById('openKnotBtn').addEventListener('click', openKnotSDK);

addEventLog('success', 'READY', 'Application initialized. Configure settings and click "Open Knot SDK"');

