// SocialGym Dev Dashboard MVP - Lane A (Read-Only Consumer)
// Consumes GET /v1/admin/meta and GET /v1/catalog/practice

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Get base URL from input field, normalized (trim, remove trailing slash)
 */
function getBaseUrl() {
    const input = document.getElementById('baseUrl');
    let url = input.value.trim();
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    return url;
}

/**
 * Safely parse JSON from response, handling non-JSON responses
 */
async function safeJson(response) {
    try {
        const value = await response.json();
        return { ok: true, value };
    } catch (err) {
        return { ok: false, error: err.message || 'Failed to parse JSON response' };
    }
}

/**
 * Parse canonical envelope and extract META_EVERYWHERE_V1 fields
 * Returns ParsedResult object for rendering
 */
function parseEnvelope(envelope) {
    // Check if envelope has ok field
    if (envelope.ok === true) {
        // Success case - extract META_EVERYWHERE_V1 fields from data.meta.*
        const metaRevision = envelope.data?.meta?.metaRevision ?? null;
        const versionHash = envelope.data?.meta?.versionHash ?? null;
        const timestamp = envelope.meta?.timestamp ?? null;
        const requestId = envelope.meta?.requestId ?? null;

        // BLOCKER: If metaRevision or versionHash missing, treat as error
        if (metaRevision === null || versionHash === null) {
            return {
                success: false,
                errorCode: 'MISSING_META_FIELDS',
                errorMessage: 'Expected data.meta.metaRevision and data.meta.versionHash are missing or null',
                timestamp: timestamp,
                requestId: requestId,
                fullEnvelope: envelope
            };
        }

        return {
            success: true,
            metaRevision,
            versionHash,
            timestamp,
            requestId,
            fullEnvelope: envelope
        };
    } else if (envelope.ok === false) {
        // Error case - extract error fields
        const errorCode = envelope.error?.code ?? 'UNKNOWN';
        const errorMessage = envelope.error?.message ?? 'Unknown error';
        const timestamp = envelope.meta?.timestamp ?? null;
        const requestId = envelope.meta?.requestId ?? null;

        return {
            success: false,
            errorCode,
            errorMessage,
            timestamp,
            requestId,
            fullEnvelope: envelope
        };
    } else {
        // Malformed envelope (missing ok field)
        return {
            success: false,
            errorCode: 'INVALID_ENVELOPE',
            errorMessage: 'Response does not have "ok" field (canonical envelope violation)',
            timestamp: null,
            requestId: null,
            fullEnvelope: envelope
        };
    }
}

/**
 * Render parsed result to UI
 * @param {string} prefix - either "meta" or "catalog"
 * @param {object} result - ParsedResult from parseEnvelope
 */
function renderResult(prefix, result) {
    const statusEl = document.getElementById(`${prefix}Status`);
    const errorEl = document.getElementById(`${prefix}Error`);
    const fieldsEl = document.getElementById(`${prefix}Fields`);
    const jsonEl = document.getElementById(`${prefix}Json`);

    // Render status
    if (result.success) {
        statusEl.textContent = 'Success';
        statusEl.className = 'status success';
        errorEl.style.display = 'none';
    } else {
        statusEl.textContent = 'Error';
        statusEl.className = 'status error';

        // Render error panel
        errorEl.innerHTML = `
            <h4>Error Details</h4>
            <div class="error-item"><strong>Code:</strong> ${result.errorCode}</div>
            <div class="error-item"><strong>Message:</strong> ${result.errorMessage}</div>
            <div class="error-item"><strong>Request ID:</strong> ${result.requestId || 'N/A'}</div>
        `;
        errorEl.style.display = 'block';
    }

    // Render extracted fields
    if (result.success) {
        fieldsEl.innerHTML = `
            <div class="field-item">
                <div class="field-label">metaRevision:</div>
                <div class="field-value">${result.metaRevision || 'N/A'}</div>
            </div>
            <div class="field-item">
                <div class="field-label">versionHash:</div>
                <div class="field-value">${result.versionHash || 'N/A'}</div>
            </div>
            <div class="field-item">
                <div class="field-label">timestamp:</div>
                <div class="field-value">${result.timestamp || 'N/A'}</div>
            </div>
            <div class="field-item">
                <div class="field-label">requestId:</div>
                <div class="field-value">${result.requestId || 'N/A'}</div>
            </div>
        `;
    } else {
        fieldsEl.innerHTML = `
            <div class="field-item">
                <div class="field-label">timestamp:</div>
                <div class="field-value ${result.timestamp ? '' : 'na'}">${result.timestamp || 'N/A'}</div>
            </div>
            <div class="field-item">
                <div class="field-label">requestId:</div>
                <div class="field-value ${result.requestId ? '' : 'na'}">${result.requestId || 'N/A'}</div>
            </div>
        `;
    }

    // Render full envelope JSON
    jsonEl.textContent = JSON.stringify(result.fullEnvelope, null, 2);
}

/**
 * Fetch endpoint and return ParsedResult
 * @param {string} path - endpoint path (e.g., "admin/meta" or "catalog/practice")
 */
async function fetchEndpoint(path) {
    const baseUrl = getBaseUrl();
    const url = `${baseUrl}/v1/${path}`;

    try {
        const response = await fetch(url, {
            method: 'GET'
        });

        // Attempt to parse JSON
        const jsonResult = await safeJson(response);

        if (!jsonResult.ok) {
            // Non-JSON response
            return {
                success: false,
                errorCode: 'NON_JSON_RESPONSE',
                errorMessage: `Server returned non-JSON response: ${jsonResult.error}. HTTP ${response.status}`,
                timestamp: 'N/A',
                requestId: 'N/A',
                fullEnvelope: { error: jsonResult.error, httpStatus: response.status }
            };
        }

        // Parse the envelope
        return parseEnvelope(jsonResult.value);

    } catch (err) {
        // Network error, CORS, or fetch failure
        return {
            success: false,
            errorCode: 'NETWORK_ERROR',
            errorMessage: err.message || 'Network request failed (CORS or connection error)',
            timestamp: 'N/A',
            requestId: 'N/A',
            fullEnvelope: { error: err.message, errorType: err.name }
        };
    }
}

// ============================================================================
// ACTION HANDLERS
// ============================================================================

async function loadMeta() {
    console.log('[Load Meta] Starting...');
    const result = await fetchEndpoint('admin/meta');
    renderResult('meta', result);
    console.log('[Load Meta] Complete', result);
}

async function loadCatalog() {
    console.log('[Load Catalog] Starting...');
    const result = await fetchEndpoint('catalog/practice');
    renderResult('catalog', result);
    console.log('[Load Catalog] Complete', result);
}

async function loadAllSequential() {
    console.log('[Load Everything] Starting sequential load...');

    // Load Meta first
    await loadMeta();

    // Then load Catalog
    await loadCatalog();

    console.log('[Load Everything] Complete');
}

// ============================================================================
// INITIALIZATION
// ============================================================================

document.addEventListener('DOMContentLoaded', () => {
    // Wire up button event handlers
    document.getElementById('btnMeta').addEventListener('click', loadMeta);
    document.getElementById('btnCatalog').addEventListener('click', loadCatalog);
    document.getElementById('btnAll').addEventListener('click', loadAllSequential);

    console.log('SocialGym Dev Dashboard MVP initialized');
    console.log('Base URL:', getBaseUrl());
});
