// ============================================
// STATE MANAGEMENT
// ============================================
const state = {
    width: 800,
    height: 600,
    bgColor: '#6366f1',
    currentEmoji: '⭐',
    emojiSize: 48,
    emojis: [] // Array of {emoji, x, y, size}
};

// ============================================
// DOM ELEMENTS
// ============================================
const elements = {
    canvas: document.getElementById('canvas'),
    canvasWrapper: document.getElementById('canvasWrapper'),
    widthInput: document.getElementById('width'),
    heightInput: document.getElementById('height'),
    bgColorInput: document.getElementById('bgColor'),
    emojiInput: document.getElementById('emojiInput'),
    emojiSizeInput: document.getElementById('emojiSize'),
    emojiSizeValue: document.getElementById('emojiSizeValue'),
    canvasDimensions: document.querySelector('.canvas-dimensions'),
    downloadPNG: document.getElementById('downloadPNG'),
    downloadJPG: document.getElementById('downloadJPG'),
    clearEmojis: document.getElementById('clearEmojis')
};

const ctx = elements.canvas.getContext('2d');

// ============================================
// INITIALIZATION
// ============================================
function init() {
    // Set initial canvas size
    updateCanvasSize();
    
    // Setup event listeners
    setupEventListeners();
    
    // Initial render
    drawCanvas();
    
    // Animate canvas entrance
    elements.canvas.style.opacity = '0';
    elements.canvas.style.transform = 'scale(0.95)';
    setTimeout(() => {
        elements.canvas.style.transition = 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
        elements.canvas.style.opacity = '1';
        elements.canvas.style.transform = 'scale(1)';
    }, 100);
}

// ============================================
// EVENT LISTENERS
// ============================================
function setupEventListeners() {
    // Size controls
    elements.widthInput.addEventListener('input', (e) => {
        state.width = Math.max(1, Math.min(4000, parseInt(e.target.value) || 800));
        updateCanvasSize();
        drawCanvas();
    });
    
    elements.heightInput.addEventListener('input', (e) => {
        state.height = Math.max(1, Math.min(4000, parseInt(e.target.value) || 600));
        updateCanvasSize();
        drawCanvas();
    });
    
    // Quick size buttons
    document.querySelectorAll('.quick-size-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const width = parseInt(btn.dataset.width);
            const height = parseInt(btn.dataset.height);
            
            state.width = width;
            state.height = height;
            elements.widthInput.value = width;
            elements.heightInput.value = height;
            
            updateCanvasSize();
            drawCanvas();
            
            // Visual feedback
            btn.style.transform = 'scale(0.95)';
            setTimeout(() => {
                btn.style.transform = '';
            }, 150);
        });
    });
    
    // Background color
    elements.bgColorInput.addEventListener('input', (e) => {
        state.bgColor = e.target.value;
        drawCanvas();
    });
    
    // Color presets
    document.querySelectorAll('.color-preset').forEach(btn => {
        btn.addEventListener('click', () => {
            const color = btn.dataset.color;
            state.bgColor = color;
            elements.bgColorInput.value = color;
            drawCanvas();
            
            // Update active state
            document.querySelectorAll('.color-preset').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });
    
    // Emoji input
    elements.emojiInput.addEventListener('input', (e) => {
        state.currentEmoji = e.target.value || '⭐';
    });
    
    // Emoji presets
    document.querySelectorAll('.emoji-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const emoji = btn.dataset.emoji;
            state.currentEmoji = emoji;
            elements.emojiInput.value = emoji;
            
            // Visual feedback
            btn.style.transform = 'scale(0.9)';
            setTimeout(() => {
                btn.style.transform = '';
            }, 150);
        });
    });
    
    // Emoji size slider
    elements.emojiSizeInput.addEventListener('input', (e) => {
        state.emojiSize = parseInt(e.target.value);
        elements.emojiSizeValue.textContent = state.emojiSize;
    });
    
    // Canvas click to add emoji
    elements.canvas.addEventListener('click', (e) => {
        const rect = elements.canvas.getBoundingClientRect();
        const scaleX = elements.canvas.width / rect.width;
        const scaleY = elements.canvas.height / rect.height;
        
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;
        
        addEmoji(x, y);
        
        // Visual feedback
        createClickRipple(e.clientX, e.clientY);
    });
    
    // Clear emojis
    elements.clearEmojis.addEventListener('click', () => {
        state.emojis = [];
        drawCanvas();
        
        // Visual feedback
        elements.clearEmojis.style.transform = 'scale(0.95)';
        setTimeout(() => {
            elements.clearEmojis.style.transform = '';
        }, 150);
    });
    
    // Download buttons
    elements.downloadPNG.addEventListener('click', () => downloadImage('png'));
    elements.downloadJPG.addEventListener('click', () => downloadImage('jpg'));
}

// ============================================
// CANVAS OPERATIONS
// ============================================
function updateCanvasSize() {
    elements.canvas.width = state.width;
    elements.canvas.height = state.height;
    elements.canvasDimensions.textContent = `${state.width} × ${state.height} px`;
}

function drawCanvas() {
    // Clear canvas
    ctx.clearRect(0, 0, state.width, state.height);
    
    // Draw background
    ctx.fillStyle = state.bgColor;
    ctx.fillRect(0, 0, state.width, state.height);
    
    // Draw emojis
    state.emojis.forEach(emojiData => {
        ctx.font = `${emojiData.size}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(emojiData.emoji, emojiData.x, emojiData.y);
    });
}

function addEmoji(x, y) {
    state.emojis.push({
        emoji: state.currentEmoji,
        x: x,
        y: y,
        size: state.emojiSize
    });
    
    drawCanvas();
}

// ============================================
// DOWNLOAD FUNCTIONALITY
// ============================================
function downloadImage(format) {
    // Create a temporary canvas for export
    const exportCanvas = document.createElement('canvas');
    const exportCtx = exportCanvas.getContext('2d');
    
    exportCanvas.width = state.width;
    exportCanvas.height = state.height;
    
    // Draw white background for JPG
    if (format === 'jpg') {
        exportCtx.fillStyle = '#FFFFFF';
        exportCtx.fillRect(0, 0, state.width, state.height);
    }
    
    // Draw the main canvas content
    exportCtx.fillStyle = state.bgColor;
    exportCtx.fillRect(0, 0, state.width, state.height);
    
    // Draw emojis
    state.emojis.forEach(emojiData => {
        exportCtx.font = `${emojiData.size}px Arial`;
        exportCtx.textAlign = 'center';
        exportCtx.textBaseline = 'middle';
        exportCtx.fillText(emojiData.emoji, emojiData.x, emojiData.y);
    });
    
    // Convert to blob and download
    const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
    const extension = format === 'png' ? 'png' : 'jpg';
    
    exportCanvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `blank-canvas-${state.width}x${state.height}.${extension}`;
        link.click();
        
        // Cleanup
        URL.revokeObjectURL(url);
        
        // Visual feedback
        showDownloadSuccess(format);
    }, mimeType, 0.95);
}

// ============================================
// VISUAL EFFECTS
// ============================================
function createClickRipple(x, y) {
    const ripple = document.createElement('div');
    ripple.style.position = 'fixed';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    ripple.style.width = '20px';
    ripple.style.height = '20px';
    ripple.style.borderRadius = '50%';
    ripple.style.background = 'rgba(99, 102, 241, 0.5)';
    ripple.style.transform = 'translate(-50%, -50%) scale(1)';
    ripple.style.pointerEvents = 'none';
    ripple.style.zIndex = '1000';
    ripple.style.transition = 'all 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
    
    document.body.appendChild(ripple);
    
    requestAnimationFrame(() => {
        ripple.style.transform = 'translate(-50%, -50%) scale(3)';
        ripple.style.opacity = '0';
    });
    
    setTimeout(() => {
        ripple.remove();
    }, 600);
}

function showDownloadSuccess(format) {
    const notification = document.createElement('div');
    notification.style.position = 'fixed';
    notification.style.bottom = '2rem';
    notification.style.right = '2rem';
    notification.style.padding = '1rem 1.5rem';
    notification.style.background = 'linear-gradient(135deg, #10b981, #059669)';
    notification.style.color = 'white';
    notification.style.borderRadius = '0.75rem';
    notification.style.fontFamily = 'var(--font-display)';
    notification.style.fontWeight = '700';
    notification.style.fontSize = '0.95rem';
    notification.style.boxShadow = '0 8px 32px rgba(16, 185, 129, 0.4)';
    notification.style.zIndex = '1000';
    notification.style.opacity = '0';
    notification.style.transform = 'translateY(20px)';
    notification.style.transition = 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
    notification.textContent = `✓ Downloaded as ${format.toUpperCase()}`;
    
    document.body.appendChild(notification);
    
    requestAnimationFrame(() => {
        notification.style.opacity = '1';
        notification.style.transform = 'translateY(0)';
    });
    
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateY(20px)';
        setTimeout(() => notification.remove(), 400);
    }, 3000);
}

// ============================================
// KEYBOARD SHORTCUTS
// ============================================
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + S to download PNG
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        downloadImage('png');
    }
    
    // Delete/Backspace to clear emojis (when not focused on input)
    if ((e.key === 'Delete' || e.key === 'Backspace') && 
        !e.target.matches('input')) {
        e.preventDefault();
        state.emojis = [];
        drawCanvas();
    }
});

// ============================================
// START APPLICATION
// ============================================
init();
