
/* ======================================================
   CUC MedAI - Fondo tecnológico animado
   Red neuronal interactiva sin dependencias externas
   ====================================================== */

const canvas = document.querySelector('#neural-background');
const ctx = canvas.getContext('2d');


// ======================================================
// CONFIGURACIÓN
// ======================================================

const settings = Object.freeze({
    desktopParticles: 100,
    mobileParticles: 40,
    connectionDistance: 130,
    mouseDistance: 160,
    speed: 0.45,
    nodeColor: '#345775',
    accentColor: '#08776E'
});

const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
);

let width = 0;
let height = 0;
let particles = [];
let animationId = null;

const mouse = {
    x: -1000,
    y: -1000
};


// ======================================================
// CREACIÓN DE PARTÍCULAS
// ======================================================

function createParticle() {
    return {
        x: Math.random() * width,
        y: Math.random() * height,

        vx: (Math.random() - 0.5) * settings.speed,
        vy: (Math.random() - 0.5) * settings.speed,

        radius: 2 + Math.random() * 6,

        accent: Math.random() < 0.3
    };
}


// ======================================================
// ADAPTACIÓN AL TAMAÑO DE LA PANTALLA
// ======================================================

function resize() {
    width = window.innerWidth;
    height = window.innerHeight;

    const ratio = Math.min(
        window.devicePixelRatio || 1,
        2
    );

    canvas.width = width * ratio;
    canvas.height = height * ratio;

    ctx.setTransform(
        ratio, 0, 0, ratio, 0, 0
    );

    const count = width < 600
        ? settings.mobileParticles
        : settings.desktopParticles;

    particles = Array.from(
        { length: count },
        createParticle
    );

    drawFrame();
}


// ======================================================
// MOVIMIENTO DE PARTÍCULAS
// ======================================================

function moveParticle(particle) {
    particle.x += particle.vx;
    particle.y += particle.vy;

    if (
        particle.x <= 0 ||
        particle.x >= width
    ) {
        particle.vx *= -1;
        particle.x = Math.max(
            0,
            Math.min(width, particle.x)
        );
    }

    if (
        particle.y <= 0 ||
        particle.y >= height
    ) {
        particle.vy *= -1;
        particle.y = Math.max(
            0,
            Math.min(height, particle.y)
        );
    }
}


// ======================================================
// CONEXIONES ENTRE NODOS
// ======================================================

function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
        const a = particles[i];

        for (
            let j = i + 1;
            j < particles.length;
            j++
        ) {
            const b = particles[j];

            const distance = Math.hypot(
                a.x - b.x,
                a.y - b.y
            );

            if (
                distance < settings.connectionDistance
            ) {
                const opacity =
                    (1 - distance /
                        settings.connectionDistance) * 60;

                ctx.beginPath();

                ctx.strokeStyle =
                    `rgba(13, 110, 135, ${opacity})`;

                ctx.lineWidth = 1;

                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);

                ctx.stroke();
            }
        }
    }
}


// ======================================================
// INTERACCIÓN CON EL CURSOR
// ======================================================

function drawMouseConnections() {
    if (reducedMotion.matches) {
        return;
    }

    for (const particle of particles) {
        const distance = Math.hypot(
            particle.x - mouse.x,
            particle.y - mouse.y
        );

        if (distance < settings.mouseDistance) {
            const opacity =
                (1 - distance /
                    settings.mouseDistance) * 0.65;

            ctx.beginPath();

            ctx.strokeStyle =
                `rgba(13, 148, 136, ${opacity})`;

            ctx.lineWidth = 1;

            ctx.moveTo(
                particle.x,
                particle.y
            );

            ctx.lineTo(
                mouse.x,
                mouse.y
            );

            ctx.stroke();
        }
    }
}


// ======================================================
// DIBUJO DE LOS NODOS
// ======================================================

function drawParticles() {
    for (const particle of particles) {
        ctx.beginPath();

        ctx.fillStyle = particle.accent
            ? settings.accentColor
            : settings.nodeColor;

        ctx.arc(
            particle.x,
            particle.y,
            particle.radius,
            0,
            Math.PI * 2
        );

        ctx.fill();
    }
}


// ======================================================
// ANIMACIÓN
// ======================================================

function drawFrame() {
    ctx.clearRect(0, 0, width, height);

    if (!reducedMotion.matches) {
        particles.forEach(moveParticle);
    }

    drawConnections();
    drawMouseConnections();
    drawParticles();
}


function animate() {
    drawFrame();

    animationId = requestAnimationFrame(
        animate
    );
}


function stopAnimation() {
    if (animationId !== null) {
        cancelAnimationFrame(animationId);

        animationId = null;
    }
}


function startAnimation() {
    stopAnimation();

    if (
        reducedMotion.matches ||
        document.hidden
    ) {
        drawFrame();
        return;
    }

    animate();
}


// ======================================================
// EVENTOS
// ======================================================

window.addEventListener('resize', resize);

window.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse') {
        mouse.x = event.clientX;
        mouse.y = event.clientY;
    }
}, { passive: true });


document.addEventListener('pointerleave', () => {
    mouse.x = -1000;
    mouse.y = -1000;
});


document.addEventListener(
    'visibilitychange',
    startAnimation
);


reducedMotion.addEventListener(
    'change',
    startAnimation
);


window.addEventListener(
    'beforeprint',
    stopAnimation
);


window.addEventListener(
    'afterprint',
    startAnimation
);


// ======================================================
// INICIALIZACIÓN
// ======================================================

resize();
startAnimation();
