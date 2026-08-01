/**
 * Image to Text Converter (OCR) JavaScript File
 * Uses Tesseract.js v5 for optical character recognition.
 * 
 * Author: Salauddin Ahmed
 * Platform: CodeCanyon / Envato Market
 */

// Global Variables & DOM Elements
let selectedFile = null;

const dropZone = document.getElementById('dropZone');
const imageInput = document.getElementById('imageInput');
const previewContainer = document.getElementById('previewContainer');
const imagePreview = document.getElementById('imagePreview');
const removeImgBtn = document.getElementById('removeImgBtn');

const extractBtn = document.getElementById('extractBtn');
const copyBtn = document.getElementById('copyBtn');
const downloadBtn = document.getElementById('downloadBtn');

const progressContainer = document.getElementById('progressContainer');
const statusText = document.getElementById('statusText');
const progressPercent = document.getElementById('progressPercent');
const progressBar = document.getElementById('progressBar');
const outputText = document.getElementById('outputText');

/* ===================================================
   1. File Selection & Drag-and-Drop Handlers
   =================================================== */

// Event listener for file input change
imageInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) handleImageFile(file);
});

// Drag over animation
dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('drag-active');
});

// Drag leave
dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('drag-active');
});

// Drop file handler
dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-active');
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
        handleImageFile(file);
    } else {
        alert('Please upload a valid image file!');
    }
});

// Display Selected Image Preview
function handleImageFile(file) {
    selectedFile = file;
    const reader = new FileReader();

    reader.onload = (e) => {
        imagePreview.src = e.target.result;
        dropZone.classList.add('hidden');
        previewContainer.classList.remove('hidden');
        extractBtn.disabled = false; // Enable extract button
    };

    reader.readAsDataURL(file);
}

// Remove Selected Image
removeImgBtn.addEventListener('click', () => {
    selectedFile = null;
    imageInput.value = '';
    imagePreview.src = '';
    previewContainer.classList.add('hidden');
    dropZone.classList.remove('hidden');
    extractBtn.disabled = true;
    resetOutput();
});

/* ===================================================
   2. Core OCR Processing (Tesseract.js)
   =================================================== */

function extractText() {
    if (!selectedFile) {
        alert('Please select an image first!');
        return;
    }

    // Prepare UI for processing
    extractBtn.disabled = true;
    progressContainer.classList.remove('hidden');
    outputText.value = '';
    copyBtn.disabled = true;
    downloadBtn.disabled = true;

    // Run Tesseract.js OCR Engine
    Tesseract.recognize(
        selectedFile,
        'eng', // Language Code (English)
        {
            logger: (m) => updateProgress(m) // Track progress
        }
    )
    .then(({ data: { text } }) => {
        // Success
        outputText.value = text.trim() ? text : 'No text could be found in the image.';
        statusText.innerText = 'Completed!';
        progressPercent.innerText = '100%';
        progressBar.style.width = '100%';

        if (text.trim()) {
            copyBtn.disabled = false;
            downloadBtn.disabled = false;
        }
    })
    .catch((error) => {
        console.error('OCR Error:', error);
        outputText.value = 'An error occurred while processing the image.';
        statusText.innerText = 'Error occurred!';
    })
    .finally(() => {
        extractBtn.disabled = false;
    });
}

// Helper: Update Progress Bar
function updateProgress(message) {
    if (message.status === 'recognizing text') {
        const progress = Math.round(message.progress * 100);
        statusText.innerText = 'Recognizing Text...';
        progressPercent.innerText = `${progress}%`;
        progressBar.style.width = `${progress}%`;
    } else {
        statusText.innerText = message.status + '...';
    }
}

// Reset output section
function resetOutput() {
    outputText.value = '';
    progressContainer.classList.add('hidden');
    copyBtn.disabled = true;
    downloadBtn.disabled = true;
}

/* ===================================================
   3. Utility Functions (Copy & Download)
   =================================================== */

// Copy Text to Clipboard
function copyText() {
    if (!outputText.value) return;

    navigator.clipboard.writeText(outputText.value).then(() => {
        const originalText = copyBtn.innerHTML;
        copyBtn.innerHTML = `<i class="fa-solid fa-check"></i> Copied!`;
        setTimeout(() => {
            copyBtn.innerHTML = originalText;
        }, 2000);
    });
}

// Download Extracted Text as .txt File
function downloadText() {
    if (!outputText.value) return;

    const blob = new Blob([outputText.value], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    
    a.href = url;
    a.download = 'extracted-text.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}
/*Created By Salauddin Ahmed, Frontend Web Developer*/