// Hotzy 3D Experience and Cart System
// Integrated with Three.js and GSAP/Vanilla Transitions

// --- State Management ---
const AppState = {
    currentFlavor: 'snake', // 'snake', 'scorpion', 'dragon'
    cart: [],
    flavors: {
        snake: {
            name: "Snake Bite",
            tagline: "Serrated Heat. Direct Strike.",
            desc: "Crafted from fresh red Habaneros and bird's eye chilies, Snake Bite hits you instantly with a bright, sharp sting of clean heat, rounded off with local Sri Lankan garlic and natural vinegar.",
            shu: "85,000 SHU",
            scoville: 85000,
            heat: 3,
            price: 9.50,
            color: "#e11d48", // Crimson
            liquidColor: 0x99000c,
            labelGrad: ["#3f0006", "#99000c", "#e11d48"],
            badge: "Bestseller",
            ingredients: "Red Habanero, Bird's Eye Chili, Sea Salt, Garlic, Organic Vinegar"
        },
        scorpion: {
            name: "Scorpion Sting",
            tagline: "Venomous Heat. Creeping Burn.",
            desc: "Formulated with pure Trinidad Moruga Scorpion peppers. This sauce features a slow-creeping volcanic burn that peaks with intense tropical fruitiness and leaves a memorable smokey, venomous trail.",
            shu: "650,000 SHU",
            scoville: 650000,
            heat: 5,
            price: 12.00,
            color: "#ea580c", // Orange
            liquidColor: 0xb22d00,
            labelGrad: ["#440b00", "#b22d00", "#ea580c"],
            badge: "Award Winner",
            ingredients: "Trinidad Moruga Scorpion, Red Bell Pepper, Lime Juice, Smoked Paprika, Cane Sugar"
        },
        dragon: {
            name: "Dragon's Fury",
            tagline: "Insane Fire. Absolute Power.",
            desc: "Warning: Extreme Heat. Blending the legendary Ghost Pepper (Bhut Jolokia) with Sri Lankan local Kochchi chilies and sweet mango pulp. A ferocious fire that dominates the palate with exotic, fruity intensity.",
            shu: "1,200,000 SHU",
            scoville: 1200000,
            heat: 6,
            price: 14.50,
            color: "#eab308", // Golden Yellow
            liquidColor: 0x6e0000, // Very deep red/black
            labelGrad: ["#2d0000", "#6e0000", "#a10000"],
            badge: "Insane Level",
            ingredients: "Ghost Pepper, Sri Lankan Kochchi Chili, Mango Pulp, Ginger, Cider Vinegar"
        }
    }
};

// --- Three.js Variables ---
let scene, camera, renderer, bottleGroup;
let glassBottle, liquidContents, bottleLabel, bottleCap;
let labelCanvas, labelCtx, labelTexture;
let mouseX = 0, mouseY = 0;
let targetX = 0, targetY = 0;

// --- Initialize App ---
document.addEventListener("DOMContentLoaded", () => {
    initPreloader();
    init3D();
    initUI();
    initCart();
    updateTheme(AppState.currentFlavor);
});

// --- Preloader Functionality ---
function initPreloader() {
    const preloader = document.getElementById("preloader");
    const progress = document.querySelector(".loader-progress");
    let pct = 0;
    
    const interval = setInterval(() => {
        pct += Math.floor(Math.random() * 8) + 4;
        if (pct >= 100) {
            pct = 100;
            clearInterval(interval);
            setTimeout(() => {
                preloader.style.opacity = 0;
                setTimeout(() => preloader.style.display = "none", 800);
            }, 500);
        }
        progress.style.width = pct + "%";
    }, 80);
}

// --- Three.js 3D Engine Setup ---
function init3D() {
    const container = document.getElementById("canvas-container");
    if (!container) return;

    // 1. Scene
    scene = new THREE.Scene();

    // 2. Camera
    const width = container.clientWidth;
    const height = container.clientHeight;
    camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.5, 7.5);

    // 3. Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    container.appendChild(renderer.domElement);

    // 4. Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const keyLight = new THREE.SpotLight(0xffffff, 6);
    keyLight.position.set(5, 8, 5);
    keyLight.angle = 0.3;
    keyLight.penumbra = 0.8;
    keyLight.castShadow = true;
    scene.add(keyLight);

    const fillLight = new THREE.SpotLight(0xffb894, 3); // Warm orange fill
    fillLight.position.set(-5, -2, 3);
    fillLight.angle = 0.5;
    scene.add(fillLight);

    const rimLight = new THREE.SpotLight(0xffffff, 8); // Intense rim glow
    rimLight.position.set(-3, 6, -5);
    rimLight.angle = 0.4;
    rimLight.penumbra = 0.5;
    scene.add(rimLight);

    // 5. Bottle Group
    bottleGroup = new THREE.Group();
    bottleGroup.position.y = -1.5; // Centered vertically
    scene.add(bottleGroup);

    // 6. Build Bottle
    createLabelCanvas();
    buildWoozyBottle();

    // 7. Mouse track listeners
    window.addEventListener("mousemove", (e) => {
        mouseX = (e.clientX / window.innerWidth) - 0.5;
        mouseY = (e.clientY / window.innerHeight) - 0.5;
    });

    // 8. Handle Resize
    window.addEventListener("resize", onWindowResize);

    // 9. Start Animation loop
    animate();
}

// --- Procedural Woozy Bottle Construction ---
function buildWoozyBottle() {
    // A lathe path that traces a standard woozy bottle:
    // Points represent (radius, height) from bottom to top
    const outerPoints = [];
    outerPoints.push(new THREE.Vector2(0, 0));
    outerPoints.push(new THREE.Vector2(0.9, 0));
    outerPoints.push(new THREE.Vector2(0.95, 0.1));
    outerPoints.push(new THREE.Vector2(1.0, 0.3));
    outerPoints.push(new THREE.Vector2(1.0, 2.4)); // Main cylinder body
    outerPoints.push(new THREE.Vector2(0.95, 2.6));
    outerPoints.push(new THREE.Vector2(0.48, 3.8)); // Shoulder neck transition
    outerPoints.push(new THREE.Vector2(0.42, 4.0)); 
    outerPoints.push(new THREE.Vector2(0.42, 4.8)); // Neck
    outerPoints.push(new THREE.Vector2(0.48, 4.9)); // Top lip rim
    outerPoints.push(new THREE.Vector2(0.35, 4.9)); // Neck inner hole top

    // Bottle Glass Geometry
    const glassGeo = new THREE.LatheGeometry(outerPoints, 48);
    const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transmission: 0.95,
        opacity: 1,
        roughness: 0.05,
        metalness: 0.05,
        ior: 1.52, // Glass Index of Refraction
        thickness: 0.12,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        transparent: true,
        side: THREE.DoubleSide
    });
    glassBottle = new THREE.Mesh(glassGeo, glassMat);
    bottleGroup.add(glassBottle);

    // Inner Liquid Geometry (slightly smaller lathe shape, cut off below neck)
    const liquidPoints = [];
    liquidPoints.push(new THREE.Vector2(0, 0.05));
    liquidPoints.push(new THREE.Vector2(0.85, 0.05));
    liquidPoints.push(new THREE.Vector2(0.9, 0.12));
    liquidPoints.push(new THREE.Vector2(0.95, 0.3));
    liquidPoints.push(new THREE.Vector2(0.95, 2.4));
    liquidPoints.push(new THREE.Vector2(0.9, 2.58));
    liquidPoints.push(new THREE.Vector2(0.44, 3.75)); // Fills up to the shoulder
    liquidPoints.push(new THREE.Vector2(0, 3.75));     // Liquid surface

    const liquidGeo = new THREE.LatheGeometry(liquidPoints, 32);
    const liquidMat = new THREE.MeshPhysicalMaterial({
        color: AppState.flavors[AppState.currentFlavor].liquidColor,
        roughness: 0.3,
        metalness: 0.05,
        transmission: 0.45,
        thickness: 0.8,
        ior: 1.34, // Thick chili sauce IOR
        clearcoat: 0.2
    });
    liquidContents = new THREE.Mesh(liquidGeo, liquidMat);
    bottleGroup.add(liquidContents);

    // Bottle Label Cylinder Geometry (Wraps perfectly around main body cylinder)
    // Radius slightly larger than bottle body (1.005), height 1.5, positioned on the cylinder body
    const labelGeo = new THREE.CylinderGeometry(1.01, 1.01, 1.5, 48, 1, true);
    labelTexture = new THREE.CanvasTexture(labelCanvas);
    labelTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const labelMat = new THREE.MeshStandardMaterial({
        map: labelTexture,
        roughness: 0.4,
        metalness: 0.05,
        side: THREE.DoubleSide
    });
    bottleLabel = new THREE.Mesh(labelGeo, labelMat);
    bottleLabel.position.y = 1.35; // Position on body
    bottleLabel.rotation.y = Math.PI; // Spin label front facing camera
    bottleGroup.add(bottleLabel);

    // Black Glossy Cap
    const capGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.7, 32);
    const capMat = new THREE.MeshStandardMaterial({
        color: 0x141414,
        roughness: 0.25,
        metalness: 0.7
    });
    bottleCap = new THREE.Mesh(capGeo, capMat);
    bottleCap.position.y = 5.2; // Placed at top lip
    bottleGroup.add(bottleCap);
}

// --- Dynamic Canvas Label Creator ---
function createLabelCanvas() {
    labelCanvas = document.createElement("canvas");
    labelCanvas.width = 1024;
    labelCanvas.height = 512;
    labelCtx = labelCanvas.getContext("2d");
    drawLabelTexture();
}

function drawLabelTexture() {
    const ctx = labelCtx;
    const w = labelCanvas.width;
    const h = labelCanvas.height;
    const flavor = AppState.flavors[AppState.currentFlavor];

    // Clear and draw background gradient
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, flavor.labelGrad[0]);
    grad.addColorStop(0.5, flavor.labelGrad[1]);
    grad.addColorStop(1, flavor.labelGrad[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Decorative Borders (Gold/Silver line details)
    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = 6;
    ctx.strokeRect(20, 20, w - 40, h - 40);
    ctx.strokeStyle = "rgba(255,255,255,0.2)";
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, w - 60, h - 60);

    // Center Branding Box
    const centerX = w / 2;
    
    // Large Brand Logo "HOTZY"
    ctx.font = "bold 90px 'Playfair Display', serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 10;
    ctx.fillText("HOTZY", centerX, 150);
    ctx.shadowBlur = 0; // Reset

    // Divider Line
    ctx.fillStyle = "#eab308";
    ctx.fillRect(centerX - 120, 180, 240, 4);

    // Flavor Title (e.g. "SNAKE BITE")
    ctx.font = "bold 44px 'Outfit', sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.letterSpacing = "2px";
    ctx.fillText(flavor.name.toUpperCase(), centerX, 240);

    // Spicy Graphic/Symbol Silhouette based on flavor
    ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
    ctx.font = "140px 'Outfit', sans-serif";
    if (AppState.currentFlavor === 'snake') {
        // Draw a Snake Silhouette or character
        ctx.fillText("🐍", centerX, 380);
    } else if (AppState.currentFlavor === 'scorpion') {
        // Scorpion Symbol
        ctx.fillText("🦂", centerX, 380);
    } else {
        // Dragon / Fire
        ctx.fillText("🐉", centerX, 380);
    }

    // Scoville Tag
    ctx.font = "700 24px 'Outfit', sans-serif";
    ctx.fillStyle = "#eab308";
    ctx.fillText(flavor.shu + " SCOVILLE", centerX, 440);

    // Left Panel Details (Ingredients)
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.font = "500 16px 'Outfit', sans-serif";
    ctx.fillText("INGREDIENTS:", 60, 100);
    
    ctx.font = "400 14px 'Outfit', sans-serif";
    const ingText = flavor.ingredients;
    const ingWords = ingText.split(", ");
    let ingLine = "";
    let ingY = 130;
    for (let i = 0; i < ingWords.length; i++) {
        if (ctx.measureText(ingLine + ingWords[i]).width > 240) {
            ctx.fillText(ingLine, 60, ingY);
            ingLine = ingWords[i] + ", ";
            ingY += 22;
        } else {
            ingLine += ingWords[i] + (i === ingWords.length - 1 ? "" : ", ");
        }
    }
    ctx.fillText(ingLine, 60, ingY);

    ctx.font = "bold 14px 'Outfit', sans-serif";
    ctx.fillStyle = "#10b981"; // Green organic stamp text
    ctx.fillText("✓ 100% ORGANIC & NATURAL", 60, ingY + 40);
    ctx.fillText("✓ NO ARTIFICIAL PRESERVATIVES", 60, ingY + 65);

    // Right Panel Details (Bar Code, Nutrition Facts, Slogan)
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.font = "italic 16px 'Playfair Display', serif";
    ctx.fillText('"' + flavor.tagline + '"', w - 60, 100);

    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.font = "400 14px 'Outfit', sans-serif";
    ctx.fillText("PRODUCED & BOTTLED BY", w - 60, 150);
    ctx.fillText("Zest Lanka International, Polonnaruwa", w - 60, 172);
    ctx.fillText("ISO 22000:2018 Certified Facility", w - 60, 194);

    // Draw Simulated Barcode Lines
    ctx.fillStyle = "#ffffff";
    const barcodeX = w - 210;
    const barcodeY = 360;
    const barcodeW = 150;
    const barcodeH = 50;
    ctx.fillRect(barcodeX, barcodeY, barcodeW, barcodeH);
    
    // Barcode black lines
    ctx.fillStyle = "#000000";
    let bx = barcodeX + 10;
    while (bx < barcodeX + barcodeW - 10) {
        const lineW = Math.random() > 0.5 ? 2 : 5;
        ctx.fillRect(bx, barcodeY + 2, lineW, barcodeH - 10);
        bx += lineW + (Math.random() > 0.4 ? 2 : 4);
    }
    ctx.fillStyle = "#000000";
    ctx.font = "9px monospace";
    ctx.fillText("9 780201 379624", barcodeX + barcodeW - 10, barcodeY + barcodeH - 2);
}

// --- Real-time 3D Animation Loop ---
function animate() {
    requestAnimationFrame(animate);

    // Smooth lerp mouse tracking
    targetX = mouseX * 0.8;
    targetY = mouseY * 0.5;

    if (bottleGroup) {
        // Slow constant idle spin
        bottleGroup.rotation.y += 0.003;
        
        // Add subtle mouse responsive rotation
        bottleGroup.rotation.y += (targetX - bottleGroup.rotation.y) * 0.05;
        bottleGroup.rotation.x += (targetY - bottleGroup.rotation.x) * 0.05;

        // Subtle bobbing effect
        bottleGroup.position.y = -1.5 + Math.sin(Date.now() * 0.0015) * 0.08;
    }

    renderer.render(scene, camera);
}

function onWindowResize() {
    const container = document.getElementById("canvas-container");
    if (!container) return;
    
    const width = container.clientWidth;
    const height = container.clientHeight;
    
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    
    renderer.setSize(width, height);
}

// --- Dynamic Theme Customizer ---
function updateTheme(flavorKey) {
    const flavor = AppState.flavors[flavorKey];
    
    // Update active visual tags
    document.documentElement.style.setProperty('--theme-primary', flavor.color);
    document.documentElement.style.setProperty('--theme-glow', flavor.color + "30"); // Alpha hex

    // Fade and replace hero details
    const textTitle = document.querySelector(".hero-title");
    const textTagline = document.querySelector(".hero-tagline");
    const textDesc = document.querySelector(".hero-desc");
    const labelShu = document.querySelector(".scoville-number");

    // Animate details transition
    gsap.to([textTitle, textTagline, textDesc], { opacity: 0, y: -10, duration: 0.3, onComplete: () => {
        if (flavorKey === 'snake') {
            textTitle.innerHTML = `Pure taste.<br><span class="text-gradient-red">Pure Promise.</span>`;
        } else if (flavorKey === 'scorpion') {
            textTitle.innerHTML = `Venomous Heat.<br><span class="text-gradient-orange">Creeping Burn.</span>`;
        } else {
            textTitle.innerHTML = `Insane Fire.<br><span class="text-gradient-gold">Absolute Power.</span>`;
        }
        textTagline.textContent = flavor.tagline;
        textDesc.textContent = flavor.desc;
        labelShu.textContent = flavor.shu;
        
        gsap.to([textTitle, textTagline, textDesc], { opacity: 1, y: 0, duration: 0.4 });
    }});

    // Update Three.js liquid material color and regenerate canvas texture
    if (liquidContents) {
        gsap.to(liquidContents.material.color, {
            r: ((flavor.liquidColor >> 16) & 255) / 255,
            g: ((flavor.liquidColor >> 8) & 255) / 255,
            b: (flavor.liquidColor & 255) / 255,
            duration: 0.8
        });
    }

    drawLabelTexture();
    if (labelTexture) labelTexture.needsUpdate = true;

    // Highlight active product card in grid
    document.querySelectorAll(".product-card").forEach(card => {
        card.classList.remove("active-3d");
        if (card.dataset.flavor === flavorKey) {
            card.classList.add("active-3d");
        }
    });
}

// --- Front-end Interactivity (UI/UX Setup) ---
function initUI() {
    // Header Scroll behavior
    const header = document.querySelector("header");
    window.addEventListener("scroll", () => {
        if (window.scrollY > 50) {
            header.classList.add("scrolled");
        } else {
            header.classList.remove("scrolled");
        }
        
        // Scroll-linked 3D bottle rotation
        if (bottleGroup) {
            const scrollFraction = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight);
            bottleGroup.position.z = Math.min(scrollFraction * 3, 2);
        }
    });

    // Dynamic product triggers
    document.querySelectorAll(".btn-card-3d").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const card = e.currentTarget.closest(".product-card");
            const flavor = card.dataset.flavor;
            AppState.currentFlavor = flavor;
            updateTheme(flavor);
            
            // Scroll smoothly back to hero viewport to view the custom bottle
            document.getElementById("hero").scrollIntoView({ behavior: 'smooth' });
        });
    });

    // Contact Form Spiciness level interactivity
    const spiceInput = document.getElementById("spiceRange");
    const spiceBadge = document.querySelector(".spice-badge");
    const spiceCard = document.querySelector(".contact-form-container");
    
    const spiceMessages = [
        "Mild: Just asking hello! 😊",
        "Medium: Got a recipe recommendation? 🤔",
        "Hot: Spicy suggestion/inquiry! 🌶️",
        "Fiery: Scorching feedback! 🔥",
        "Insane: Pure lava question! 🌋"
    ];

    if (spiceInput) {
        spiceInput.addEventListener("input", (e) => {
            const val = parseInt(e.target.value);
            spiceBadge.textContent = spiceMessages[val - 1];
            
            // Modify form theme dynamically as they slider goes hotter
            if (val === 1) {
                spiceCard.style.borderColor = "var(--clr-green)";
                spiceCard.style.boxShadow = "0 10px 40px rgba(16, 185, 129, 0.15)";
            } else if (val === 2) {
                spiceCard.style.borderColor = "var(--clr-gold)";
                spiceCard.style.boxShadow = "0 10px 40px rgba(234, 179, 8, 0.15)";
            } else if (val === 3) {
                spiceCard.style.borderColor = "var(--clr-orange)";
                spiceCard.style.boxShadow = "0 10px 40px rgba(234, 88, 12, 0.2)";
            } else {
                spiceCard.style.borderColor = "var(--clr-crimson)";
                spiceCard.style.boxShadow = "0 10px 40px rgba(225, 29, 72, 0.35)";
            }
        });
    }

    // Contact form submission
    const contactForm = document.getElementById("contactForm");
    if (contactForm) {
        contactForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const btn = contactForm.querySelector("button[type='submit']");
            btn.innerHTML = `<span class="loading-spin"></span> Sending fire...`;
            
            setTimeout(() => {
                contactForm.innerHTML = `
                    <div style="text-align: center; padding: 2rem 0; animation: popBubble 0.5s ease;">
                        <div style="font-size: 4rem; margin-bottom: 1rem;">🔥</div>
                        <h3 style="font-family: var(--font-luxury); font-size: 2rem; margin-bottom: 0.5rem;">Message Received!</h3>
                        <p style="color: var(--text-muted);">We've loaded your message into our tanks. We'll crawl back to you shortly.</p>
                    </div>
                `;
            }, 1500);
        });
    }
}

// --- Stateful Shopping Cart Implementation ---
function initCart() {
    const drawer = document.getElementById("cartDrawer");
    const overlay = document.getElementById("bodyOverlay");
    const cartTrigger = document.querySelector(".cart-trigger");
    const closeBtn = document.querySelector(".cart-close");
    const countBubble = document.querySelector(".cart-count");
    
    // Toggle Cart Drawer open/close
    const openCart = () => {
        drawer.classList.add("open");
        overlay.classList.add("active");
    };
    
    const closeCart = () => {
        drawer.classList.remove("open");
        overlay.classList.remove("active");
        
        // If invoice is showing, reset cart view when closing
        resetCartUI();
    };

    cartTrigger.addEventListener("click", openCart);
    closeBtn.addEventListener("click", closeCart);
    overlay.addEventListener("click", closeCart);

    // Attach Add to Cart triggers
    document.querySelectorAll(".btn-add-cart").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const card = e.currentTarget.closest(".product-card");
            const flavorKey = card.dataset.flavor;
            addToCart(flavorKey);
            
            // Bouncing micro-animation on cart trigger icon
            cartTrigger.classList.add("bounce");
            setTimeout(() => cartTrigger.classList.remove("bounce"), 300);
            
            // Auto open cart to show checkout options
            openCart();
        });
    });

    // Checkout form trigger
    const btnCheckout = document.querySelector(".btn-checkout");
    const cartSummary = document.querySelector(".cart-summary-group");
    const checkoutForm = document.getElementById("checkoutForm");
    
    if (btnCheckout) {
        btnCheckout.addEventListener("click", () => {
            if (AppState.cart.length === 0) return;
            
            // Shift layout from item summary to payment delivery details
            cartSummary.style.display = "none";
            checkoutForm.classList.add("active");
            btnCheckout.style.display = "none";
        });
    }

    // Checkout Details Form Submission
    if (checkoutForm) {
        checkoutForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const btnSubmit = checkoutForm.querySelector("button[type='submit']");
            btnSubmit.innerHTML = `<span class="loading-spin"></span> Processing payment...`;
            
            setTimeout(() => {
                generateInvoiceReceipt();
            }, 2000);
        });
    }
}

function addToCart(flavorKey) {
    const flavor = AppState.flavors[flavorKey];
    const existing = AppState.cart.find(item => item.flavorKey === flavorKey);
    
    if (existing) {
        existing.quantity++;
    } else {
        AppState.cart.push({
            flavorKey: flavorKey,
            name: flavor.name,
            price: flavor.price,
            quantity: 1,
            illus: flavorKey === 'snake' ? '🐍' : (flavorKey === 'scorpion' ? '🦂' : '🐉')
        });
    }
    
    updateCartDOM();
}

function updateCartDOM() {
    const container = document.querySelector(".cart-items");
    const countBubble = document.querySelector(".cart-count");
    const subtotalLabel = document.getElementById("cartSubtotal");
    const totalLabel = document.getElementById("cartTotal");
    const checkoutBtn = document.querySelector(".btn-checkout");
    
    if (AppState.cart.length === 0) {
        container.innerHTML = `
            <div class="empty-cart-view">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <circle cx="9" cy="21" r="1"/>
                    <circle cx="20" cy="21" r="1"/>
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
                </svg>
                <p>Your cart is empty.<br>Go spice it up!</p>
            </div>
        `;
        countBubble.style.display = "none";
        subtotalLabel.textContent = "$0.00";
        totalLabel.textContent = "$0.00";
        checkoutBtn.setAttribute("disabled", "true");
        return;
    }

    countBubble.style.display = "flex";
    checkoutBtn.removeAttribute("disabled");
    
    let totalItems = 0;
    let subtotal = 0;
    container.innerHTML = "";

    AppState.cart.forEach(item => {
        totalItems += item.quantity;
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;

        const row = document.createElement("div");
        row.className = "cart-item";
        row.innerHTML = `
            <div style="font-size: 2.2rem; text-align: center;">${item.illus}</div>
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <span>$${item.price.toFixed(2)} each</span>
                <div class="cart-item-qty">
                    <button class="qty-btn minus" onclick="changeQty('${item.flavorKey}', -1)">-</button>
                    <span class="qty-val" style="font-weight: 600;">${item.quantity}</span>
                    <button class="qty-btn plus" onclick="changeQty('${item.flavorKey}', 1)">+</button>
                </div>
            </div>
            <div class="cart-item-price">
                <span class="cart-item-total">$${itemTotal.toFixed(2)}</span>
                <button class="cart-item-remove" onclick="removeItem('${item.flavorKey}')">REMOVE</button>
            </div>
        `;
        container.appendChild(row);
    });

    countBubble.textContent = totalItems;
    subtotalLabel.textContent = `$${subtotal.toFixed(2)}`;
    
    // Add $4.50 simulated shipping
    const grandTotal = subtotal + 4.50;
    totalLabel.textContent = `$${grandTotal.toFixed(2)}`;
}

// Global functions exposed to inline cart buttons
window.changeQty = (flavorKey, amount) => {
    const item = AppState.cart.find(i => i.flavorKey === flavorKey);
    if (!item) return;
    
    item.quantity += amount;
    if (item.quantity <= 0) {
        removeItem(flavorKey);
    } else {
        updateCartDOM();
    }
};

window.removeItem = (flavorKey) => {
    AppState.cart = AppState.cart.filter(i => i.flavorKey !== flavorKey);
    updateCartDOM();
};

function resetCartUI() {
    const cartSummary = document.querySelector(".cart-summary-group");
    const checkoutForm = document.getElementById("checkoutForm");
    const invoiceReceipt = document.getElementById("invoiceReceipt");
    const btnCheckout = document.querySelector(".btn-checkout");
    const cartItems = document.querySelector(".cart-items");
    
    cartSummary.style.display = "block";
    checkoutForm.classList.remove("active");
    checkoutForm.reset();
    invoiceReceipt.classList.remove("active");
    invoiceReceipt.innerHTML = "";
    btnCheckout.style.display = "block";
    
    // Restore buttons states
    const btnSubmit = checkoutForm.querySelector("button[type='submit']");
    if (btnSubmit) btnSubmit.innerHTML = `PLACE ORDER`;
}

// --- Generate Gourmet Digital Receipt Invoice ---
function generateInvoiceReceipt() {
    const invoice = document.getElementById("invoiceReceipt");
    const checkoutForm = document.getElementById("checkoutForm");
    const container = document.querySelector(".cart-items");
    const btnCheckout = document.querySelector(".btn-checkout");
    
    // Gather client details
    const name = document.getElementById("custName").value || "Gourmet Customer";
    const phone = document.getElementById("custPhone").value || "074 220 0200";
    const address = document.getElementById("custAddress").value || "Kurunegala, Sri Lanka";
    
    let itemsHTML = "";
    let subtotal = 0;
    
    AppState.cart.forEach(item => {
        const cost = item.price * item.quantity;
        subtotal += cost;
        itemsHTML += `
            <div class="invoice-item-row">
                <span>${item.name} x${item.quantity}</span>
                <span>$${cost.toFixed(2)}</span>
            </div>
        `;
    });
    
    const shipping = 4.50;
    const grandTotal = subtotal + shipping;
    const orderNo = Math.floor(Math.random() * 90000) + 10000;
    
    invoice.innerHTML = `
        <div class="invoice-header">
            <h3>HOTZY FOODS</h3>
            <p>100% NATURAL & PLANT-BASED</p>
            <p>Polonnaruwa, Sri Lanka</p>
            <p>Order ID: #HTZ-${orderNo}</p>
            <p>${new Date().toLocaleString()}</p>
        </div>
        <div style="width: 100%; border-bottom: 2px dashed #94a3b8; padding-bottom: 0.5rem; margin-bottom: 0.8rem;">
            <strong>CUSTOMER DETAILS:</strong><br>
            Name: ${name}<br>
            Phone: ${phone}<br>
            Deliv: ${address}
        </div>
        <div class="invoice-items">
            ${itemsHTML}
        </div>
        <div class="invoice-summary">
            <div class="invoice-summary-row">
                <span>Subtotal</span>
                <span>$${subtotal.toFixed(2)}</span>
            </div>
            <div class="invoice-summary-row">
                <span>Shipping Fee</span>
                <span>$${shipping.toFixed(2)}</span>
            </div>
            <div class="invoice-summary-row total">
                <span>GRAND TOTAL</span>
                <span>$${grandTotal.toFixed(2)}</span>
            </div>
        </div>
        <div class="invoice-qr">
            SCAN TO TRACK ORDER
        </div>
        <p style="font-weight: 700; color: #10b981; margin: 0.5rem 0;">✓ ORDER PLACED SUCCESSFULLY!</p>
        <div class="invoice-footer">
            <p>Thank you for choosing Hotzy!</p>
            <p>Re-sterilizing glass bottles & saving the planet.</p>
        </div>
    `;
    
    // Hide inputs/items showing success receipt
    container.innerHTML = "";
    checkoutForm.classList.remove("active");
    invoice.classList.add("active");
    
    // Clear out active state cart
    AppState.cart = [];
    document.querySelector(".cart-count").style.display = "none";
}
