async function sendMessage() {
    const input = document.getElementById("user-input");
    const chatBox = document.getElementById("chat-box");
    const text = input.value.trim();

    if (!text) return;

    // 1. Append User Message (matches the new CSS styling)
    chatBox.innerHTML += `
        <div class="message user">
            <div class="bubble">${text}</div>
        </div>
    `;

    // Clear input field immediately for a snappy feel
    input.value = "";
    
    // Auto-scroll to show user's message
    chatBox.scrollTop = chatBox.scrollHeight;

    // 2. Append Neon "Typing..." Indicator
    chatBox.innerHTML += `
        <div class="message bot typing" id="typing">
            <div class="avatar-mini"><i class="fa-solid fa-robot"></i></div>
            <div class="bubble">
                <i class="fa-solid fa-ellipsis fa-bounce"></i> Generating response...
            </div>
        </div>
    `;
    
    chatBox.scrollTop = chatBox.scrollHeight;

    try {
        // 3. Fetch backend data
        const response = await fetch("/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ message: text })
        });

        const data = await response.json();

        // Remove the typing indicator
        const typingIndicator = document.getElementById("typing");
        if (typingIndicator) typingIndicator.remove();

        // 4. Append Actual Bot Response with the premium theme classes
        chatBox.innerHTML += `
            <div class="message bot">
                <div class="avatar-mini"><i class="fa-solid fa-robot"></i></div>
                <div class="bubble">${data.reply}</div>
            </div>
        `;

    } catch (error) {
        // Error handling fallback
        const typingIndicator = document.getElementById("typing");
        if (typingIndicator) typingIndicator.remove();
        
        chatBox.innerHTML += `
            <div class="message bot">
                <div class="avatar-mini" style="color: #ef4444;"><i class="fa-solid fa-triangle-exclamation"></i></div>
                <div class="bubble" style="border-color: rgba(239, 68, 68, 0.2);">
                    Systems offline. Please try again.
                </div>
            </div>
        `;
    }

    // Final scroll adjustment
    chatBox.scrollTop = chatBox.scrollHeight;
}

// Event listener for Enter Key
document.getElementById("user-input").addEventListener("keypress", function(e) {
    if (e.key === "Enter") {
        sendMessage();
    }
});