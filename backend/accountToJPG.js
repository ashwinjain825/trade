/**
 * Generates a stylish banking card image from an account array, 
 * with a clean design (no chip) and "A/c :" prefix.
 * @param {Array} account - [Name, AcNum, BankName, IFSC, Branch, Address]
 */
async function convertBankToJPG(holderName, acNumber, bankName, ifscCode, branchName, bankAddress) {
    // 1. Destructure the input array based on your specific order
    

    // 2. Create a canvas element (High Resolution: 300 DPI equivalent for 3.5x2 inch)
    const canvas = document.createElement('canvas');
    const width = 1050; // 3.5 inches * 300 px
    const height = 600; // 2 inches * 300 px
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // --- DESIGN START ---

    // 3. Background: Premium Deep Blue Gradient (Kept for the stylish look)
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "#0f2027"); // Dark Slate
    gradient.addColorStop(0.5, "#203a43"); // Navy
    gradient.addColorStop(1, "#2c5364"); // Blue-Grey
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    
    // **NOTE: The 'Chip' code has been removed here.**

    // 4. Text Styling Setup
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffffff"; // White text

    // -- Bank Name (Top Right) --
    ctx.font = "bold 50px 'Segoe UI', Arial, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(bankName.toUpperCase(), width - 60, 80);

    // -- Label: Payment Details --
    ctx.font = "italic 24px 'Segoe UI', Arial, sans-serif";
    ctx.fillStyle = "#a8c0ff"; // Light blue text for labels
    ctx.fillText("BANKING PAYMENT CARD", width - 60, 130);
    
    // --- ACCOUNT NUMBER SECTION ---
    
    // 5. Account Number (Center - Large & Monospace)
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    
    // Format number with spaces every 4 digits for readability
    const formattedAc = acNumber.replace(/\s/g, '').replace(/(.{4})/g, '$1 ').trim();
    const acText = `A/c : ${formattedAc}`; // **A/c : ADDED HERE**

    ctx.font = "bold 65px 'Courier New', monospace"; // Monospace for numbers
    ctx.shadowColor = "rgba(0,0,0,0.5)"; // Drop shadow for depth
    ctx.shadowBlur = 10;
    
    ctx.fillText(acText, width / 2, height / 2 + 20);
    
    // Reset Shadow
    ctx.shadowBlur = 0;

    // -- Bottom Section --
    ctx.textAlign = "left";
    const xOffset = 60; // Start content further to the left for better balance

    // 1. Holder Name (Bottom Left)
    ctx.fillStyle = "#a8c0ff"; // Label color
    ctx.font = "20px 'Segoe UI', Arial, sans-serif";
    ctx.fillText("ACCOUNT HOLDER", xOffset, 420);
    
    ctx.fillStyle = "#ffffff"; // Value color
    ctx.font = "bold 34px 'Segoe UI', Arial, sans-serif";
    ctx.fillText(holderName.toUpperCase(), xOffset, 460);

    // 2. IFSC Code (Bottom Right, aligned with name)
    const ifscX = 700;
    ctx.fillStyle = "#a8c0ff"; // Label color
    ctx.font = "20px 'Segoe UI', Arial, sans-serif";
    ctx.fillText("IFSC CODE", ifscX, 420);

    ctx.fillStyle = "#ffffff"; // Value color
    ctx.font = "bold 34px 'Courier New', monospace";
    ctx.fillText(ifscCode, ifscX, 460);

    // -- Footer: Branch & Address (Small text at very bottom) --
    ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
    ctx.font = "22px 'Segoe UI', Arial, sans-serif";
    ctx.textAlign = "center";
    const footerText = `${branchName} | ${bankAddress}`;
    ctx.fillText(footerText, width / 2, height - 40);

    // --- EXPORT TO JPG ---

    // Convert canvas to data URL
    const imgData = canvas.toDataURL("image/jpeg", 0.9); // 0.9 = 90% quality

    const response = await fetch(imgData);
    const blob = await response.blob();
    const file = new File([blob], `${holderName.replace(/\s+/g, '_')}_BankCard_Clean.jpg`, { type: "image/jpeg" });

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
            title: "Bank Card",
            text: "Sharing generated bank card",
            files: [file]
        });
    } else {
        alert("Sharing not supported on this device/browser");
    }

}

