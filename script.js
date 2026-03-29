const html = document.documentElement;
const canvas = document.getElementById("hero-lightpass");
const context = canvas.getContext("2d");

const frameCount = 80;
const container = document.querySelector('.animation-container');
const steps = document.querySelectorAll('.step');

// Format the index properly for the image names: 000 to 079
const currentFrame = index => (
  `Renee_Lipcombo_D_Video_Generated_${index.toString().padStart(3, '0')}.jpg`
);

let imgList = [];
let loadedCount = 0;
const firstImage = new Image();

// Resize canvas to match window while simulating object-fit: cover
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    // Check if we have drawn images yet, if so, redraw current
    if (imgList[0] && imgList[0].complete) {
        // Find current scroll position to know what to draw on resize
        const scrollTop = html.scrollTop;
        const maxScrollTop = container.scrollHeight - window.innerHeight;
        const scrollFraction = maxScrollTop > 0 ? scrollTop / maxScrollTop : 0;
        const frameIndex = Math.min(
            frameCount - 1,
            Math.floor(scrollFraction * frameCount)
        );
        drawImage(imgList[frameIndex]);
    }
}

// Function to draw image centered on canvas preserving aspect ratio ("cover")
function drawImage(img) {
    if (!img) return;
    
    const canvasRatio = canvas.width / canvas.height;
    const imgRatio = img.width / img.height;
    
    let drawWidth, drawHeight, offsetX = 0, offsetY = 0;

    // The canvas is wider than the image: scale image by its width
    if (canvasRatio > imgRatio) {
        drawWidth = canvas.width;
        drawHeight = canvas.width / imgRatio;
        offsetY = (canvas.height - drawHeight) / 2;
    } 
    // The canvas is taller than the image: scale image by its height
    else {
        drawHeight = canvas.height;
        drawWidth = canvas.height * imgRatio;
        offsetX = (canvas.width - drawWidth) / 2;
    }

    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
}


// Initialize preloading mechanism
firstImage.src = currentFrame(0);
firstImage.onload = () => {
    resizeCanvas();
    imgList[0] = firstImage;
    drawImage(firstImage);
    
    // Load remaining frames asynchronously
    for (let i = 1; i < frameCount; i++) {
        const img = new Image();
        img.src = currentFrame(i);
        img.onload = () => { loadedCount++; };
        imgList[i] = img;
    }
};

window.addEventListener('resize', resizeCanvas);

// Hook into scroll events to update frame and text overlays
window.addEventListener('scroll', () => {
    const scrollTop = html.scrollTop;
    const maxScrollTop = container.scrollHeight - window.innerHeight;
    // Bound scrollFraction between 0 and 1
    const scrollFraction = maxScrollTop > 0 
        ? Math.max(0, Math.min(1, scrollTop / maxScrollTop)) 
        : 0;
    
    // Determine target frame index
    const frameIndex = Math.min(
        frameCount - 1,
        Math.floor(scrollFraction * frameCount)
    );
    
    // Paint the corresponding image to canvas efficiently 
    requestAnimationFrame(() => {
        if (imgList[frameIndex] && imgList[frameIndex].complete) {
            drawImage(imgList[frameIndex]);
        }
    });

    // Handle fading text sections in and out
    // Distribute active states across the length of the scroll segment
    const stepCount = steps.length;
    // Tweak to ensure the last step STAYS visibly active near the bottom
    const currentStepIndex = Math.floor(scrollFraction * stepCount * 0.95);
    
    steps.forEach((step, index) => {
        if (index === currentStepIndex) {
            step.classList.add('active');
        } else {
            step.classList.remove('active');
        }
    });
});

// Immediately invoke active state for the first step on load
setTimeout(() => {
    if (html.scrollTop < 10 && steps[0]) {
        steps[0].classList.add('active');
    }
}, 300);
