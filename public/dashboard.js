// dashboard.js
fetch("/auth/user")
    .then(res => res.json())
    .then(user => {
        if (!user) {
            window.location.href = "/login.html";
        } else {
            const welcomeElement = document.getElementById("welcome");
            if (welcomeElement) {
                welcomeElement.innerText = "Logged in as: " + user.name;
            }
            console.log("Weaver Authenticated:", user.name);
        }
    })
    .catch(err => {
        console.error("Session fetch error:", err);
        window.location.href = "/login.html";
    });

/* ── TUTORIAL SYSTEM ── */

let currentTutorialStep = 0;
let tutorialActive = false;
let currentTutorialMode = null; // 'create', 'learn', or 'full'
let currentTutorialStage = null; // 'setup', 'heddles', 'connection' for create mode

// Full overview tutorial (for returning users via Help Guide button)
const tutorialSteps = [
    {
        title: "Welcome to HABI-LIN",
        text: "Your Dashboard is the central hub for all weaving activities. Let's explore the key features to get you started.",
        hint: "Access this guide anytime using the Help button in the bottom-left corner",
        target: null,
        action: null
    },
    {
        title: "Create a New Weave",
        text: "Design original patterns from scratch. You'll configure your loom type, set thread counts, define heddle assignments, and then begin weaving.",
        hint: "Ideal for creating custom designs tailored to your loom",
        target: "dash-create-btn",
        action: null
    },
    {
        title: "Pattern Library",
        text: "Access all your saved patterns and community designs. Browse, resume work on incomplete projects, or study existing patterns to learn new techniques.",
        hint: "Your saved work is always preserved and ready to continue",
        target: "dash-lib-btn",
        action: null
    },
    {
        title: "Getting Help",
        text: "Use the Help button (bottom-left) to restart this overview. When you begin Create or Learn mode, context-specific guides will appear to explain each step.",
        hint: "You're ready to begin weaving",
        target: "tutorial-start-btn",
        action: null
    }
];

// STAGE 1: Setup Overlay (Pattern Name, Loom Type, Width)
const createPatternStepsSetup = [
    {
        title: "Step 1: Pattern Name",
        text: "Enter a descriptive name for your pattern. This helps you identify it later in your library. Examples: Plain Weave Practice, Chevron Pattern, Striped Design.",
        hint: "Use clear names that describe the weave type or design",
        target: "patternName",
        action: null
    },
    {
        title: "Step 2: Select Loom Type",
        text: "Choose your loom configuration:\n\nModern Loom: 4-pedal system for complex patterns\nTraditional Loom: 2-pedal system for simpler weaves\n\nYour selection determines the maximum number of shafts available.",
        hint: "Loom type directly affects what patterns you can create",
        target: "loomType",
        action: null
    },
    {
        title: "Step 3: Specify Width",
        text: "Enter your loom's working width in centimeters. Measure the distance between your loom's side rails to ensure accurate sizing for your pattern.",
        hint: "Precise measurements prevent sizing issues during weaving",
        target: "clothWidth",
        action: null
    }
];

// STAGE 2: Heddles Overlay (Thread Count & Heddle Setup)
const createPatternStepsHeddles = [
    {
        title: "Step 4: Thread Count",
        text: "Define how many threads form one complete pattern repeat (maximum 120 threads). This value controls pattern density and detail level. Beginners should start with 16-32 threads.",
        hint: "Lower values create simpler patterns; higher values add complexity",
        target: "patternSize",
        action: null
    },
    {
        title: "Step 5: Heddle Setup",
        text: "Assign thread numbers to each heddle shaft using comma-separated values.\n\nExample: Heddle 1 = 1, 5, 9, 13\n\nEach heddle group controls which threads lift together. Precise setup is essential for accurate pattern execution.",
        hint: "Double-check heddle assignments before proceeding",
        target: "heddle1",
        action: null
    }
];

// STAGE 3: Connection & Equipment Verification
const createPatternStepsConnection = [
    {
        title: "Important: Connect Equipment",
        text: "Before starting to weave, you must:\n1. Connect all hardware to HABI-LIN\n2. Mount equipment securely in your handloom\n3. Verify all USB/Bluetooth connections are active\n\nDo not proceed without confirming these steps.",
        hint: "Equipment connection failures are the main cause of weaving errors",
        target: null,
        action: null
    },
    {
        title: "Ready to Begin",
        text: "Your pattern configuration is complete and equipment is connected. Click Start Weaving to initialize the loom and begin creating your textile.",
        hint: "Monitor the console for any connection warnings",
        target: null,
        action: null
    }
];

const learnPatternSteps = [
    {
        title: "Learn Mode: Pattern Selection",
        text: "Choose from two categories:\n\nMy Patterns: Designs you have previously created\nCommunity Patterns: Shared designs from other weavers\n\nSelect a pattern to study its structure and practice threading techniques.",
        hint: "Learning mode is ideal for understanding different weave structures",
        target: null,
        action: null
    },
    {
        title: "Browse Available Patterns",
        text: "Each pattern card displays:\n• Pattern name and description\n• Weave type (plain weave, twill, etc.)\n• Shaft configuration (2 or 4)\n• Total number of rows\n\nStart with simpler patterns to understand fundamentals.",
        hint: "Review pattern details before selecting",
        target: null,
        action: null
    },
    {
        title: "Enter Learn Mode",
        text: "The 3D loom visualization will load your chosen pattern. You can:\n• View the complete weave structure\n• Practice threading sequences\n• Study color arrangements\n• Understand row-by-row pattern flow\n\nNo equipment needed — this is a safe learning environment.",
        hint: "Use this to build confidence before creating original patterns",
        target: null,
        action: null
    }
];

function initializeTutorial() {
    console.log("🎓 initializeTutorial called");

    // ALWAYS show the Help Guide button for ALL users (first-time and returning)
    const startBtn = document.getElementById("tutorial-start-btn");
    console.log("🔘 Help Guide button found:", !!startBtn);

    if (startBtn) {
        startBtn.style.display = "flex";
        console.log("✅ Help Guide button is now visible");
    }

    const tutorialSeen = localStorage.getItem("tutorialSeen");
    console.log("📌 tutorialSeen:", tutorialSeen);

    // Auto-launch tutorial ONLY on first visit (new users)
    if (!tutorialSeen) {
        console.log("🆕 First-time user - auto-launching tutorial");
        setTimeout(() => {
            startTutorialMode('full');
            localStorage.setItem("tutorialSeen", "true");
        }, 1200);
    }
}

// ── Detect which overlay is visible ──
function getCurrentActiveOverlay() {
    const setupOverlay = document.getElementById("setupOverlay");
    const heddlesOverlay = document.getElementById("heddlesOverlay");
    
    if (setupOverlay && setupOverlay.style.display !== "none") {
        return "setup";
    }
    if (heddlesOverlay && heddlesOverlay.style.display !== "none") {
        return "heddles";
    }
    return null;
}

// ── Context-Triggered Tutorial Starters ──
function startCreateTutorial() {
    console.log("🎨 Starting CREATE pattern tutorial");
    startTutorialMode('create');
}

function startLearnTutorial() {
    console.log("📚 Starting LEARN pattern tutorial");
    startTutorialMode('learn');
}

function startTutorialMode(mode) {
    tutorialActive = true;
    currentTutorialMode = mode;
    currentTutorialStep = 0;

    // For create mode, detect which overlay is visible
    if (mode === 'create') {
        const activeOverlay = getCurrentActiveOverlay();
        currentTutorialStage = activeOverlay || 'setup';
        console.log("📍 Create tutorial - Active stage:", currentTutorialStage);
    }

    let steps = getStepsForCurrentStage();
    document.getElementById("tutorial-step-total").textContent = steps.length;
    document.getElementById("tutorial-overlay").classList.add("active");
    showTutorialStep(0, steps);
}

// ── Get correct steps based on mode and stage ──
function getStepsForCurrentStage() {
    if (currentTutorialMode === 'create') {
        switch(currentTutorialStage) {
            case 'setup':
                return createPatternStepsSetup;
            case 'heddles':
                return createPatternStepsHeddles;
            case 'connection':
                return createPatternStepsConnection;
            default:
                return createPatternStepsSetup;
        }
    } else if (currentTutorialMode === 'learn') {
        return learnPatternSteps;
    }
    return tutorialSteps;
}

function startTutorial() {
    startTutorialMode('full');
}

function skipTutorial() {
    tutorialActive = false;
    hideTutorial();
    currentTutorialMode = null;
    currentTutorialStage = null;
}

function advanceTutorial() {
    let steps = getStepsForCurrentStage();
    currentTutorialStep++;

    // Check if we've completed the current stage
    if (currentTutorialStep >= steps.length) {
        if (currentTutorialMode === 'create') {
            // Move to next stage
            const stageTransition = {
                'setup': 'heddles',
                'heddles': 'connection',
                'connection': null
            };
            
            const nextStage = stageTransition[currentTutorialStage];
            
            if (nextStage) {
                console.log("📍 Transitioning from", currentTutorialStage, "to", nextStage);
                currentTutorialStage = nextStage;
                currentTutorialStep = 0;
                
                // Show the transition message
                let transitionStep = {
                    title: "Next Step: " + (nextStage === 'heddles' ? 'Thread Setup' : 'Equipment Connection'),
                    text: nextStage === 'heddles' 
                        ? "Great! You've configured the basic pattern settings. Now let's set up your thread configuration and heddle assignments."
                        : "Almost done! The system needs you to connect your equipment before weaving can begin.",
                    hint: nextStage === 'heddles'
                        ? "Configure threads and heddles for your specific loom"
                        : "Ensure all connections are secure before proceeding",
                    target: null,
                    action: null
                };
                
                steps = getStepsForCurrentStage();
                document.getElementById("tutorial-step-total").textContent = steps.length;
                document.getElementById("tutorial-step-counter").textContent = "1";
                
                // Show transition temporarily
                showTutorialStep(-1, [transitionStep]);
                
                setTimeout(() => {
                    showTutorialStep(0, steps);
                }, 2000);
            } else {
                // All stages complete
                console.log("✅ Tutorial complete!");
                tutorialActive = false;
                hideTutorial();
                currentTutorialMode = null;
                currentTutorialStage = null;
            }
        } else {
            // For other modes, just finish
            tutorialActive = false;
            hideTutorial();
            currentTutorialMode = null;
        }
    } else {
        showTutorialStep(currentTutorialStep, steps);
    }
}

function showTutorialStep(stepIndex, steps) {
    if (!steps) {
        steps = getStepsForCurrentStage();
    }

    // Handle transition message (stepIndex = -1)
    if (stepIndex === -1) {
        const step = steps[0]; // Use first item which is the transition message
        if (!step) return;
        
        const overlay = document.getElementById("tutorial-overlay");
        const tooltip = document.getElementById("tutorial-tooltip");
        const highlight = document.getElementById("tutorial-highlight");
        const title = document.getElementById("tutorial-title");
        const text = document.getElementById("tutorial-text");
        const hint = document.getElementById("tutorial-hint");
        const hintText = document.getElementById("tutorial-hint-text");

        title.textContent = step.title;
        text.textContent = step.text;
        hintText.textContent = step.hint;

        if (step.hint) {
            hint.style.display = "flex";
        } else {
            hint.style.display = "none";
        }

        highlight.style.display = "none";
        overlay.classList.add("active");
        tooltip.classList.add("active");
        positionTooltipCenter(tooltip);
        
        // Hide buttons for transition
        document.getElementById("tutorial-next-btn").style.display = "none";
        document.getElementById("tutorial-skip-btn").style.display = "none";
        
        return;
    }

    const step = steps[stepIndex];
    if (!step) return;

    const overlay = document.getElementById("tutorial-overlay");
    const tooltip = document.getElementById("tutorial-tooltip");
    const highlight = document.getElementById("tutorial-highlight");
    const title = document.getElementById("tutorial-title");
    const text = document.getElementById("tutorial-text");
    const hint = document.getElementById("tutorial-hint");
    const hintText = document.getElementById("tutorial-hint-text");
    const stepCounter = document.getElementById("tutorial-step-counter");
    const nextBtn = document.getElementById("tutorial-next-btn");

    // Update content
    title.textContent = step.title;
    text.textContent = step.text;
    hintText.textContent = step.hint;
    stepCounter.textContent = stepIndex + 1;

    // Show/hide hint
    if (step.hint) {
        hint.style.display = "flex";
    } else {
        hint.style.display = "none";
    }

    // Update button text
    nextBtn.textContent = stepIndex === steps.length - 1 ? "Finish" : "Next";
    
    // Show buttons
    nextBtn.style.display = "block";
    document.getElementById("tutorial-skip-btn").style.display = "block";

    overlay.classList.add("active");
    tooltip.classList.add("active");

    // Handle target highlight
    if (step.target) {
        const targetEl = document.getElementById(step.target);
        if (targetEl) {
            highlightElement(targetEl, highlight, tooltip);
            targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
        } else {
            highlight.style.display = "none";
            positionTooltipCenter(tooltip);
        }
    } else {
        highlight.style.display = "none";
        positionTooltipCenter(tooltip);
    }

    // Execute action if provided
    if (step.action) {
        step.action();
    }
}

function highlightElement(element, highlightBox, tooltip) {
    const rect = element.getBoundingClientRect();

    highlightBox.style.display = "block";
    highlightBox.style.left = (rect.left - 8) + "px";
    highlightBox.style.top = (rect.top - 8) + "px";
    highlightBox.style.width = (rect.width + 16) + "px";
    highlightBox.style.height = (rect.height + 16) + "px";

    positionTooltip(highlightBox, tooltip);
}

function positionTooltip(highlightBox, tooltip) {
    const highlightRect = highlightBox.getBoundingClientRect();
    const tooltipWidth = tooltip.offsetWidth || 400;
    const tooltipHeight = tooltip.offsetHeight || 200;
    const gap = 20;
    const padding = 20;

    let top, left;

    // Try positioning below
    if (highlightRect.bottom + tooltipHeight + gap < window.innerHeight) {
        top = highlightRect.bottom + gap;
    }
    // Try positioning above
    else if (highlightRect.top - tooltipHeight - gap > 0) {
        top = highlightRect.top - tooltipHeight - gap;
    }
    // Center vertically
    else {
        top = (window.innerHeight - tooltipHeight) / 2;
    }

    // Try positioning to the right
    if (highlightRect.right + tooltipWidth + gap < window.innerWidth) {
        left = highlightRect.right + gap;
    }
    // Try positioning to the left
    else if (highlightRect.left - tooltipWidth - gap > 0) {
        left = highlightRect.left - tooltipWidth - gap;
    }
    // Center horizontally
    else {
        left = (window.innerWidth - tooltipWidth) / 2;
    }

    // Ensure padding from edges
    left = Math.max(padding, Math.min(left, window.innerWidth - tooltipWidth - padding));
    top = Math.max(padding, top);

    tooltip.style.left = left + "px";
    tooltip.style.top = top + "px";
}

function positionTooltipCenter(tooltip) {
    const tooltipWidth = tooltip.offsetWidth || 400;
    const tooltipHeight = tooltip.offsetHeight || 200;

    const left = (window.innerWidth - tooltipWidth) / 2;
    const top = (window.innerHeight - tooltipHeight) / 2;

    tooltip.style.left = left + "px";
    tooltip.style.top = top + "px";
}

function hideTutorial() {
    const overlay = document.getElementById("tutorial-overlay");
    const tooltip = document.getElementById("tutorial-tooltip");
    const highlight = document.getElementById("tutorial-highlight");

    overlay.classList.remove("active");
    tooltip.classList.remove("active");
    highlight.style.display = "none";
}

// Close tutorial when clicking overlay (except tooltip)
document.addEventListener("DOMContentLoaded", () => {
    console.log("🎓 Tutorial system initializing...");

    const overlay = document.getElementById("tutorial-overlay");
    const startBtn = document.getElementById("tutorial-start-btn");
    const tooltip = document.getElementById("tutorial-tooltip");

    if (!overlay || !startBtn || !tooltip) {
        console.error("❌ Tutorial elements missing:", {
            overlay: !!overlay,
            startBtn: !!startBtn,
            tooltip: !!tooltip
        });
    } else {
        console.log("✅ Tutorial elements found");
    }

    if (overlay) {
        overlay.addEventListener("click", (e) => {
            if (tutorialActive && e.target === overlay) {
                const confirmSkip = confirm("Exit tutorial? You can restart it anytime from the Help Guide button.");
                if (confirmSkip) {
                    skipTutorial();
                }
            }
        });
    }

    // Handle window resize for repositioning
    window.addEventListener("resize", () => {
        if (tutorialActive) {
            let steps;
            switch(currentTutorialMode) {
                case 'create':
                    steps = createPatternSteps;
                    break;
                case 'learn':
                    steps = learnPatternSteps;
                    break;
                default:
                    steps = tutorialSteps;
            }

            const step = steps[currentTutorialStep];
            if (step && step.target) {
                const targetEl = document.getElementById(step.target);
                if (targetEl) {
                    const highlight = document.getElementById("tutorial-highlight");
                    const tooltip = document.getElementById("tutorial-tooltip");
                    highlightElement(targetEl, highlight, tooltip);
                }
            }
        }
    });

    // Initialize tutorial on page load
    setTimeout(() => {
        console.log("🎓 Calling initializeTutorial");
        initializeTutorial();
    }, 500);
});

// Ensure functions are global
window.startTutorial = startTutorial;
window.skipTutorial = skipTutorial;
window.advanceTutorial = advanceTutorial;
window.startCreateTutorial = startCreateTutorial;
window.startLearnTutorial = startLearnTutorial;
window.startTutorialMode = startTutorialMode;