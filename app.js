document.addEventListener('DOMContentLoaded', () => {
    // ==========================================================================
    // 1. Theme Toggle Logic
    // ==========================================================================
    const themeToggleBtn = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;

    // Load theme preference
    const savedTheme = localStorage.getItem('theme') || 'dark';
    htmlElement.setAttribute('data-theme', savedTheme);

    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = htmlElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        htmlElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    });

    // ==========================================================================
    // 2. Hero Section: K1 vs K2 Info switcher
    // ==========================================================================
    const btnK1 = document.getElementById('btn-k1');
    const btnK2 = document.getElementById('btn-k2');
    const k1Detail = document.getElementById('k1-detail');
    const k2Detail = document.getElementById('k2-detail');

    function switchKType(type) {
        if (type === 'k1') {
            btnK1.classList.add('active');
            btnK2.classList.remove('active');
            k1Detail.classList.remove('hidden');
            k2Detail.classList.add('hidden');
        } else {
            btnK1.classList.remove('active');
            btnK2.classList.add('active');
            k1Detail.classList.add('hidden');
            k2Detail.classList.remove('hidden');
        }
    }

    btnK1.addEventListener('click', () => switchKType('k1'));
    btnK2.addEventListener('click', () => switchKType('k2'));


    // ==========================================================================
    // 3. Simulator 1: Osteocalcina Activation & Calcium Binding
    // ==========================================================================
    const simContainer = document.getElementById('osteocalcin-sim-container');
    const particlesArea = document.getElementById('particles-area');
    const btnActivateK2 = document.getElementById('btn-activate-k2');
    const btnResetSim1 = document.getElementById('btn-reset-sim-1');
    const boneTarget = document.getElementById('bone-target-element');
    const simStatus1 = document.querySelector('#sim-status-banner-1 span');

    let calciumIons = [];
    let osteocalcinIons = [];
    let animationFrameId = null;
    let simActive = false;
    let activatedState = false;

    const containerWidth = simContainer.clientWidth;
    const containerHeight = simContainer.clientHeight;

    // Helper: Random helper
    function randomRange(min, max) {
        return Math.random() * (max - min) + min;
    }

    // Initialize Simulator Particles
    function initSim1() {
        // Clear previous
        particlesArea.innerHTML = '';
        calciumIons = [];
        osteocalcinIons = [];
        activatedState = false;
        simActive = true;
        
        simStatus1.textContent = 'Osteocalcina Inactiva (Calcio Libre)';
        simStatus1.className = 'status-val inactive-text';
        boneTarget.classList.remove('glowing');
        btnResetSim1.classList.add('hidden');
        btnActivateK2.classList.remove('hidden');
        btnActivateK2.disabled = false;

        // Spawn Calcium Ions (8 blue circles)
        for (let i = 0; i < 8; i++) {
            const ion = document.createElement('div');
            ion.className = 'calcium-ion';
            particlesArea.appendChild(ion);

            // Positioning avoiding the center bone block
            let x = randomRange(20, containerWidth - 40);
            let y = randomRange(20, containerHeight - 40);
            // Simple check: if too close to center, push to edges
            if (x > containerWidth/2 - 80 && x < containerWidth/2 + 80 &&
                y > containerHeight/2 - 80 && y < containerHeight/2 + 80) {
                x = x < containerWidth/2 ? x - 80 : x + 80;
            }

            const ionObj = {
                element: ion,
                x: x,
                y: y,
                vx: randomRange(-0.8, 0.8),
                vy: randomRange(-0.8, 0.8),
                bound: false
            };
            calciumIons.push(ionObj);
            updateElementPos(ionObj);
        }

        // Spawn Inactive Osteocalcin (4 gray dashed circles)
        for (let i = 0; i < 4; i++) {
            const ion = document.createElement('div');
            ion.className = 'osteocalcin-ion';
            ion.innerHTML = 'OC';
            particlesArea.appendChild(ion);

            let x = randomRange(30, containerWidth - 50);
            let y = randomRange(30, containerHeight - 50);
            if (x > containerWidth/2 - 80 && x < containerWidth/2 + 80 &&
                y > containerHeight/2 - 80 && y < containerHeight/2 + 80) {
                y = y < containerHeight/2 ? y - 80 : y + 80;
            }

            const ionObj = {
                element: ion,
                x: x,
                y: y,
                vx: randomRange(-0.5, 0.5),
                vy: randomRange(-0.5, 0.5),
                active: false,
                targetCalcium: null,
                headingToBone: false
            };
            osteocalcinIons.push(ionObj);
            updateElementPos(ionObj);
        }

        // Start Physics Loop
        if (animationFrameId) cancelAnimationFrame(animationFrameId);
        runSim1Loop();
    }

    function updateElementPos(obj) {
        obj.element.style.left = `${obj.x}px`;
        obj.element.style.top = `${obj.y}px`;
    }

    // Main animation loop for Simulator 1
    function runSim1Loop() {
        if (!simActive) return;

        // 1. Move Calcium
        calciumIons.forEach(cal => {
            if (!cal.bound) {
                cal.x += cal.vx;
                cal.y += cal.vy;

                // Wall bounce
                if (cal.x <= 0 || cal.x >= containerWidth - 12) cal.vx *= -1;
                if (cal.y <= 0 || cal.y >= containerHeight - 12) cal.vy *= -1;
                
                updateElementPos(cal);
            }
        });

        // 2. Move Osteocalcin
        osteocalcinIons.forEach(oc => {
            if (!oc.active) {
                // Inactive floating
                oc.x += oc.vx;
                oc.y += oc.vy;

                if (oc.x <= 0 || oc.x >= containerWidth - 24) oc.vx *= -1;
                if (oc.y <= 0 || oc.y >= containerHeight - 24) oc.vy *= -1;
                updateElementPos(oc);
            } else if (oc.active && !oc.headingToBone) {
                // Activated: Seek calcium target
                if (oc.targetCalcium && !oc.targetCalcium.bound) {
                    const dx = oc.targetCalcium.x - oc.x;
                    const dy = oc.targetCalcium.y - oc.y;
                    const dist = Math.hypot(dx, dy);

                    if (dist < 10) {
                        // Bind calcium!
                        oc.targetCalcium.bound = true;
                        oc.headingToBone = true;
                        oc.element.innerHTML = 'OC+Ca';
                        oc.element.style.background = 'radial-gradient(circle, var(--accent-k2) 0%, var(--accent-calcium) 100%)';
                        // Remove calcium element visually
                        oc.targetCalcium.element.classList.add('hidden');
                    } else {
                        // Move toward calcium
                        oc.x += (dx / dist) * 2.5;
                        oc.y += (dy / dist) * 2.5;
                        updateElementPos(oc);
                    }
                } else {
                    // Find new unbound calcium
                    oc.targetCalcium = calciumIons.find(c => !c.bound);
                    if (!oc.targetCalcium) {
                        // No calcium left, just go to bone
                        oc.headingToBone = true;
                    }
                }
            } else if (oc.headingToBone) {
                // Heading to the bone center
                const boneX = containerWidth / 2 - 12; // Adjusted for origin alignment
                const boneY = containerHeight / 2 - 12;
                const dx = boneX - oc.x;
                const dy = boneY - oc.y;
                const dist = Math.hypot(dx, dy);

                if (dist < 15) {
                    // Absorb!
                    oc.element.classList.add('hidden');
                    // Remove from list
                    osteocalcinIons = osteocalcinIons.filter(item => item !== oc);
                    
                    // Flash bone target
                    boneTarget.classList.add('glowing');
                    setTimeout(() => {
                        if (osteocalcinIons.length > 0) {
                            boneTarget.classList.remove('glowing');
                        }
                    }, 300);

                    // Check if all absorbed
                    if (osteocalcinIons.length === 0) {
                        simStatus1.textContent = '¡Simulación Completada! Calcio absorbido por el tejido óseo.';
                        simStatus1.className = 'status-val active-text';
                        btnResetSim1.classList.remove('hidden');
                        btnActivateK2.classList.add('hidden');
                        boneTarget.classList.add('glowing');
                    }
                } else {
                    oc.x += (dx / dist) * 3;
                    oc.y += (dy / dist) * 3;
                    updateElementPos(oc);
                }
            }
        });

        animationFrameId = requestAnimationFrame(runSim1Loop);
    }

    // Activate button clicked
    btnActivateK2.addEventListener('click', () => {
        if (activatedState) return;
        activatedState = true;
        btnActivateK2.disabled = true;

        simStatus1.textContent = '¡Carboxilando Osteocalcina con K2!...';
        simStatus1.className = 'status-val active-text';

        // Animate all osteocalcin items to activated state
        osteocalcinIons.forEach((oc, idx) => {
            setTimeout(() => {
                oc.element.classList.add('carboxilada');
                oc.element.innerHTML = 'OC*';
                oc.active = true;
                // Assign a calcium target
                oc.targetCalcium = calciumIons[idx % calciumIons.length];
            }, idx * 250);
        });
    });

    btnResetSim1.addEventListener('click', initSim1);

    // Initialize Simulator 1 on load
    initSim1();


    // ==========================================================================
    // 4. Simulator 2: El GPS del Calcio (SVG animations)
    // ==========================================================================
    const btnGpsNoK = document.getElementById('btn-gps-no-k');
    const btnGpsYesK = document.getElementById('btn-gps-yes-k');
    const gpsOverlayMsg = document.getElementById('gps-status-msg');
    const svgArteryBg = document.getElementById('svg-artery-bg');
    const svgBoneBg = document.getElementById('svg-bone-bg');
    const gpsNodeK = document.getElementById('gps-node-k');
    const gpsNodeText = document.getElementById('gps-node-text');
    const calciumPathK = document.getElementById('calcium-path-k');
    const arteryPlaquesG = document.getElementById('artery-plaques');
    const calciumParticlesG = document.getElementById('calcium-particles');

    let gpsInterval = null;
    let gpsMode = 'no-k'; // 'no-k' or 'yes-k'

    function setGpsMode(mode) {
        gpsMode = mode;
        // Clean animations
        if (gpsInterval) clearInterval(gpsInterval);
        calciumParticlesG.innerHTML = '';
        
        if (mode === 'no-k') {
            btnGpsNoK.classList.add('active');
            btnGpsYesK.classList.remove('active');
            
            // Set styles
            svgArteryBg.style.fill = 'rgba(239, 68, 68, 0.08)';
            svgArteryBg.style.stroke = 'var(--danger)';
            svgBoneBg.style.fill = 'var(--bg-tertiary)';
            svgBoneBg.style.stroke = 'var(--glass-border)';
            
            gpsNodeK.classList.add('hidden');
            gpsNodeText.classList.add('hidden');
            calciumPathK.classList.add('hidden');

            gpsOverlayMsg.innerHTML = '<span class="warning-marker">⚠</span> El calcio no sabe a dónde ir. Comienza a incrustarse en las paredes de las arterias, dañando tu salud cardiovascular.';
            gpsOverlayMsg.className = 'gps-overlay-message';

            // Start spawning stray calcium
            startCalciumFlowNoK();
        } else {
            btnGpsNoK.classList.remove('active');
            btnGpsYesK.classList.add('active');

            // Set styles
            svgArteryBg.style.fill = 'var(--bg-tertiary)';
            svgArteryBg.style.stroke = 'var(--glass-border)';
            svgBoneBg.style.fill = 'rgba(16, 185, 129, 0.08)';
            svgBoneBg.style.stroke = 'var(--accent-k1)';

            gpsNodeK.classList.remove('hidden');
            gpsNodeText.classList.remove('hidden');
            calciumPathK.classList.remove('hidden');

            // Clear plaques in artery
            arteryPlaquesG.innerHTML = '';

            gpsOverlayMsg.innerHTML = '<span class="success-marker">✔</span> ¡Vitamina K2 Activa! Las proteínas MGP bloquean el paso a las arterias y la Osteocalcina lo fija en los huesos.';
            gpsOverlayMsg.className = 'gps-overlay-message success-state';

            startCalciumFlowYesK();
        }
    }

    function createSvgCircle(cx, cy, r, color, glowColor) {
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', cx);
        circle.setAttribute('cy', cy);
        circle.setAttribute('r', r);
        circle.setAttribute('fill', color);
        if (glowColor) {
            circle.setAttribute('style', `filter: drop-shadow(0px 0px 4px ${glowColor});`);
        }
        return circle;
    }

    function startCalciumFlowNoK() {
        // Clear old plaques
        arteryPlaquesG.innerHTML = '';

        gpsInterval = setInterval(() => {
            // Spawn a calcium particle
            const circle = createSvgCircle(40, 85, 5, 'var(--accent-calcium)', 'rgba(59,130,246,0.6)');
            calciumParticlesG.appendChild(circle);

            let posX = 40;
            let posY = 85;
            const targetX = randomRange(120, 520);
            // Drift toward walls
            const targetY = Math.random() > 0.5 ? randomRange(52, 60) : randomRange(110, 118);

            const speed = randomRange(2, 4);

            function animate() {
                if (gpsMode !== 'no-k') {
                    if (circle.parentNode) circle.parentNode.removeChild(circle);
                    return;
                }

                if (posX < targetX) {
                    posX += speed;
                    // Move closer to y target as it progresses
                    const progress = (posX - 40) / (targetX - 40);
                    posY = 85 + (targetY - 85) * progress;
                    
                    circle.setAttribute('cx', posX);
                    circle.setAttribute('cy', posY);
                    requestAnimationFrame(animate);
                } else {
                    // Turn into a plaque spot on the artery wall
                    if (circle.parentNode) circle.parentNode.removeChild(circle);
                    
                    // Permanent plaque
                    const plaque = createSvgCircle(targetX, targetY, randomRange(6, 9), '#fbbf24', 'rgba(251,191,36,0.8)');
                    plaque.setAttribute('fill-opacity', '0.95');
                    arteryPlaquesG.appendChild(plaque);
                }
            }
            animate();
        }, 800);
    }

    function startCalciumFlowYesK() {
        gpsInterval = setInterval(() => {
            const circle = createSvgCircle(40, 85, 5, 'var(--accent-calcium)', 'rgba(59,130,246,0.6)');
            calciumParticlesG.appendChild(circle);

            let posX = 40;
            let posY = 85;
            let state = 'artery'; // 'artery', 'bending', 'bone'
            const speed = 3;

            function animate() {
                if (gpsMode !== 'yes-k') {
                    if (circle.parentNode) circle.parentNode.removeChild(circle);
                    return;
                }

                if (state === 'artery') {
                    posX += speed;
                    circle.setAttribute('cx', posX);
                    if (posX >= 300) {
                        state = 'bending';
                        // Pulse the K node shield
                        gpsNodeK.setAttribute('r', '24');
                        setTimeout(() => gpsNodeK.setAttribute('r', '18'), 150);
                    }
                    requestAnimationFrame(animate);
                } else if (state === 'bending') {
                    // Move down towards bone junction (y 240)
                    posY += speed * 2;
                    // Centered slightly
                    circle.setAttribute('cy', posY);
                    
                    if (posY >= 240) {
                        state = 'bone';
                    }
                    requestAnimationFrame(animate);
                } else if (state === 'bone') {
                    // Spread into bone left or right randomly
                    const boneDir = Math.random() > 0.5 ? 1 : -1;
                    const finalX = posX + randomRange(40, 150) * boneDir;
                    const finalY = randomRange(230, 250);

                    function spread() {
                        const dx = finalX - posX;
                        const dy = finalY - posY;
                        const dist = Math.hypot(dx, dy);

                        if (dist > 5) {
                            posX += (dx / dist) * speed;
                            posY += (dy / dist) * speed;
                            circle.setAttribute('cx', posX);
                            circle.setAttribute('cy', posY);
                            requestAnimationFrame(spread);
                        } else {
                            // Fade calcium into bone
                            circle.setAttribute('fill', 'var(--accent-k1)');
                            circle.setAttribute('style', 'transition: opacity 1s; opacity: 0;');
                            setTimeout(() => {
                                if (circle.parentNode) circle.parentNode.removeChild(circle);
                            }, 1000);
                        }
                    }
                    spread();
                }
            }
            animate();
        }, 700);
    }

    // Set initial mode on GPS
    setGpsMode('no-k');

    btnGpsNoK.addEventListener('click', () => setGpsMode('no-k'));
    btnGpsYesK.addEventListener('click', () => setGpsMode('yes-k'));


    // ==========================================================================
    // 5. Simulator 3: Artery Calcification Slider
    // ==========================================================================
    const kLevelSlider = document.getElementById('k-level-slider');
    const arteryView = document.getElementById('artery-view');
    const wallTop = document.getElementById('wall-top');
    const wallBottom = document.getElementById('wall-bottom');
    const bloodFlowArea = document.getElementById('blood-flow-area');
    const elasticityVal = document.getElementById('elasticity-val');
    const bloodFlowVal = document.getElementById('blood-flow-val');
    const sliderStateLabel = document.getElementById('slider-state-label');

    const maxBloodCells = 20;
    let bloodCells = [];

    // Initialize Blood Stream
    function initBloodStream() {
        bloodFlowArea.innerHTML = '';
        bloodCells = [];

        for (let i = 0; i < maxBloodCells; i++) {
            const cell = document.createElement('div');
            cell.className = 'blood-cell';
            
            // Random styling for authentic look
            const size = randomRange(10, 18);
            cell.style.width = `${size}px`;
            cell.style.height = `${size}px`;
            cell.style.top = `${randomRange(5, 75)}%`;
            cell.style.animationDelay = `${randomRange(0, 4)}s`;
            
            bloodFlowArea.appendChild(cell);
            bloodCells.push(cell);
        }
    }

    function updateArteryState(kLevel) {
        // Clear previous plaques in simulator
        const existingPlaques = arteryView.querySelectorAll('.calcium-block');
        existingPlaques.forEach(p => p.remove());

        // Low Vitamin K (0 - 35) -> Critical Deficient
        if (kLevel <= 35) {
            sliderStateLabel.textContent = 'Deficiencia Crítica';
            sliderStateLabel.style.color = 'var(--danger)';

            // Thicken walls (narrow passage)
            wallTop.style.height = '42px';
            wallBottom.style.height = '42px';
            bloodFlowArea.style.top = '42px';
            bloodFlowArea.style.bottom = '42px';

            // Set low stats
            const elasticity = Math.round(10 + kLevel * 0.5);
            elasticityVal.textContent = `${elasticity}% (Muy Rígida)`;
            elasticityVal.style.color = 'var(--danger)';
            bloodFlowVal.textContent = 'Restringido';
            bloodFlowVal.style.color = 'var(--danger)';

            // Spawn plaque blockers
            const plaqueCount = kLevel <= 15 ? 4 : 2;
            const positions = [
                { left: '25%', top: '35%' },
                { left: '55%', top: '15%' },
                { left: '70%', top: '45%' },
                { left: '40%', top: '60%' }
            ];
            
            for (let i = 0; i < plaqueCount; i++) {
                const plaque = document.createElement('div');
                plaque.className = 'calcium-block';
                plaque.style.left = positions[i].left;
                plaque.style.top = positions[i].top;
                arteryView.appendChild(plaque);
            }

            // Blood cells flow slowly
            bloodCells.forEach(cell => {
                cell.style.animationDuration = '5s';
                cell.style.backgroundColor = '#991b1b'; // Darker/congested red
            });
        }
        // Moderate Vitamin K (36 - 70)
        else if (kLevel > 35 && kLevel <= 70) {
            sliderStateLabel.textContent = 'Nivel Moderado';
            sliderStateLabel.style.color = 'var(--accent-k2)';

            // Semi-thick walls
            wallTop.style.height = '33px';
            wallBottom.style.height = '33px';
            bloodFlowArea.style.top = '33px';
            bloodFlowArea.style.bottom = '33px';

            // Stats
            const elasticity = Math.round(30 + (kLevel - 35) * 1.25);
            elasticityVal.textContent = `${elasticity}% (Media)`;
            elasticityVal.style.color = 'var(--accent-k2)';
            bloodFlowVal.textContent = 'Flujo Normalizado';
            bloodFlowVal.style.color = 'var(--accent-k2)';

            // 1 small plaque
            const plaque = document.createElement('div');
            plaque.className = 'calcium-block';
            plaque.style.left = '50%';
            plaque.style.top = '40%';
            plaque.style.width = '16px';
            plaque.style.height = '16px';
            arteryView.appendChild(plaque);

            // Medium flow speed
            bloodCells.forEach(cell => {
                cell.style.animationDuration = '3s';
                cell.style.backgroundColor = '#dc2626';
            });
        }
        // Healthy Vitamin K (71 - 100) -> Optimal
        else {
            sliderStateLabel.textContent = 'Nivel Óptimo (Saludable)';
            sliderStateLabel.style.color = 'var(--accent-k1)';

            // Thin elastic walls
            wallTop.style.height = '24px';
            wallBottom.style.height = '24px';
            bloodFlowArea.style.top = '24px';
            bloodFlowArea.style.bottom = '24px';

            // Stats
            const elasticity = Math.round(75 + (kLevel - 70) * 0.83);
            elasticityVal.textContent = `${elasticity}% (Flexible)`;
            elasticityVal.style.color = 'var(--accent-k1)';
            bloodFlowVal.textContent = 'Excelente (Flujo Ágil)';
            bloodFlowVal.style.color = 'var(--accent-k1)';

            // Fast smooth flow
            bloodCells.forEach(cell => {
                cell.style.animationDuration = '1.5s';
                cell.style.backgroundColor = '#f87171'; // Vibrant glowing red
            });
        }
    }

    initBloodStream();
    updateArteryState(parseInt(kLevelSlider.value));

    kLevelSlider.addEventListener('input', (e) => {
        updateArteryState(parseInt(e.target.value));
    });


    // ==========================================================================
    // 6. Food Grid Filter Logic
    // ==========================================================================
    const filterButtons = document.querySelectorAll('.filter-btn');
    const foodCards = document.querySelectorAll('.food-card');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active class
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            const filterType = button.getAttribute('data-filter');

            foodCards.forEach(card => {
                const cardType = card.getAttribute('data-type');
                if (filterType === 'all' || cardType === filterType) {
                    card.classList.remove('hidden');
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    });


    // ==========================================================================
    // 7. Supplementation Assessment Quiz
    // ==========================================================================
    let currentQuizStep = 1;
    const totalQuizSteps = 5;
    const quizAnswers = {};

    const quizProgress = document.getElementById('quiz-progress');
    const btnRestartQuiz = document.getElementById('btn-restart-quiz');
    const resultPanel = document.getElementById('quiz-result');
    
    // Select all option buttons across all quiz steps
    const optButtons = document.querySelectorAll('.quiz-opt-btn');

    optButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            // Find which step this button belongs to
            const parentStep = button.closest('.quiz-step');
            if (!parentStep) return;

            const stepIdStr = parentStep.id;
            const stepNum = parseInt(stepIdStr.replace('quiz-step-', ''));
            const selectedVal = button.getAttribute('data-value');

            // Store response
            quizAnswers[`step-${stepNum}`] = selectedVal;

            if (stepNum < totalQuizSteps) {
                // Navigate to next step
                parentStep.classList.add('hidden');
                const nextStep = document.getElementById(`quiz-step-${stepNum + 1}`);
                nextStep.classList.remove('hidden');
                
                currentQuizStep = stepNum + 1;
                updateProgressBar();
            } else {
                // We reached the end! Calculate and show result
                parentStep.classList.add('hidden');
                currentQuizStep = totalQuizSteps;
                updateProgressBar(true); // Full bar
                calculateQuizResult();
            }
        });
    });

    function updateProgressBar(isComplete = false) {
        const percentage = isComplete ? 100 : ((currentQuizStep - 1) / totalQuizSteps) * 100 + 10;
        quizProgress.style.width = `${percentage}%`;
    }

    function calculateQuizResult() {
        // scoring logic based on answers
        // step-1: veggie consumption (K1) -> high (good), medium (moderate), low (bad)
        // step-2: fermented food (K2) -> high (good), medium (moderate), low (bad)
        // step-3: supplements Calcio/D3 -> d3-calcio, only-d3, only-calcio, none
        // step-4: niacin B3 -> yes, no
        // step-5: health goal -> bones, cardio, general

        let score = 0; // Higher score = greater need for K2 supplementation

        // Evaluate Diet K1 (Veggie)
        if (quizAnswers['step-1'] === 'low') score += 3;
        if (quizAnswers['step-1'] === 'medium') score += 1.5;

        // Evaluate Diet K2 (Fermented)
        if (quizAnswers['step-2'] === 'low') score += 4;
        if (quizAnswers['step-2'] === 'medium') score += 2;

        // Evaluate Supplement Usage (Calcium & D3)
        // This is highly critical! Taking calcium or D3 without K2 is a massive indicator of supplementation need.
        if (quizAnswers['step-3'] === 'd3-calcio') score += 5;
        if (quizAnswers['step-3'] === 'only-calcio') score += 4.5;
        if (quizAnswers['step-3'] === 'only-d3') score += 3.5;

        // Evaluate Niacin B3
        if (quizAnswers['step-4'] === 'yes') score += 2;

        // Determine badge and descriptions
        const badgeElement = document.getElementById('recommendation-badge');
        const titleElement = document.getElementById('result-title');
        const textElement = document.getElementById('result-text');

        resultPanel.classList.remove('hidden');

        if (score >= 9) {
            badgeElement.textContent = 'Altamente Aconsejable';
            badgeElement.style.backgroundColor = 'var(--danger)';
            titleElement.textContent = '¡Sinergia Urgente Necesaria!';
            
            let explanation = 'Tus respuestas indican una ingesta dietética muy baja de Vitamina K y una demanda elevada. ';
            if (quizAnswers['step-3'] !== 'none') {
                explanation += 'Dado que ya suplementas con ' + 
                    (quizAnswers['step-3'] === 'd3-calcio' ? 'Calcio y Vitamina D3' : 
                     (quizAnswers['step-3'] === 'only-calcio' ? 'Calcio' : 'Vitamina D3')) + 
                    ', tu cuerpo necesita Vitamina K2 de manera crítica para guiar ese calcio eficientemente hacia los huesos y evitar que se acumule en tus arterias y riñones. ';
            }
            if (quizAnswers['step-4'] === 'yes') {
                explanation += 'Además, la suplementación con Vitamina B3 acelera procesos que incrementan aún más tu demanda de proteínas carboxiladas dependientes de K2.';
            } else {
                explanation += 'Te beneficiarías significativamente de incorporar Vitamina K2 en su forma MK-7.';
            }
            textElement.textContent = explanation;
        } 
        else if (score >= 4 && score < 9) {
            badgeElement.textContent = 'Recomendado / Preventivo';
            badgeElement.style.backgroundColor = 'var(--accent-k2)';
            titleElement.textContent = 'Apoyo Nutricional Recomendable';

            let explanation = 'Tienes hábitos nutricionales moderados, pero hay espacio para optimizar. ';
            if (quizAnswers['step-1'] === 'low' || quizAnswers['step-2'] === 'low') {
                explanation += 'Aumentar el consumo de hojas verdes o quesos maduros ayudará, pero un suplemento de K2 MK-7 de dosis baja sería un excelente seguro de salud, ';
            }
            if (quizAnswers['step-5'] === 'bones') {
                explanation += 'especialmente enfocado en tu meta de fortalecer la densidad mineral ósea y dental.';
            } else if (quizAnswers['step-5'] === 'cardio') {
                explanation += 'especialmente enfocado en mantener tus vasos sanguíneos limpios y libres de rigidez arterial a largo plazo.';
            } else {
                explanation += 'para un envejecimiento saludable y bienestar celular integral.';
            }
            textElement.textContent = explanation;
        } 
        else {
            badgeElement.textContent = 'Necesidad Baja / Mantenimiento';
            badgeElement.style.backgroundColor = 'var(--accent-k1)';
            titleElement.textContent = '¡Excelente Balance Nutricional!';
            textElement.textContent = 'Consumes regularmente buenas fuentes de Vitamina K1 (vegetales) y K2 (fermentados/animales), y no tomas suplementos que fuercen la demanda de calcio. Tu cuerpo probablemente tiene niveles óptimos. Mantén tu dieta equilibrada y contempla la suplementación solo si inicias suplementos de Calcio o D3 en el futuro.';
        }
    }

    btnRestartQuiz.addEventListener('click', () => {
        // Reset quiz state
        currentQuizStep = 1;
        // Reset answers
        for (const key in quizAnswers) delete quizAnswers[key];

        // Hide results
        resultPanel.classList.add('hidden');
        
        // Hide all steps, show step 1
        for (let i = 1; i <= totalQuizSteps; i++) {
            const stepEl = document.getElementById(`quiz-step-${i}`);
            stepEl.classList.add('hidden');
        }
        document.getElementById('quiz-step-1').classList.remove('hidden');

        updateProgressBar();
    });

});
