// chatbox
const chatbox = document.getElementById("chatbox");
const connectionStatus = document.getElementById("connectionStatus");
const messageInputContainer = document.getElementById("messageInputContainer");
const messageInput = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const messageArea = document.getElementById("messageArea");
const messageMaxLength = 1500;

messageInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendButton.click();
    }
});
let lastMessageDate = 0;
let peer;
let conn;
let lastUniqueCode = null;
let lastConnectionType = null; // "listen" or "connect"

function getPeerConfig() {
    return { debug: 2 }; // Default to PeerJS public server
}

function setupConnection(connection) {
    conn = connection;
    conn.on('open', () => {
        connectionStatus.textContent = "Connected!";
        document.getElementById('reconnectButton').classList.add('hidden');
        messageInputContainer.classList.remove("loading");
        sendButton.removeAttribute("disabled");
        // We can just show it for join
        if (document.getElementById('clientJoin').style.display !== "none") {
            document.getElementById('pairAnotherHostButton').classList.remove('hidden');
        } else {
            document.getElementById('pairAnotherHostButton').classList.add('hidden');
        }
    });

    conn.on('data', (data) => {
        const message = typeof data === 'string' ? JSON.parse(data) : data;
        if (message["type"] == "chatMessage") {
            messageArea.innerHTML += `<p class="chatboxUserOther chatboxMessage">Other user</p><p class="chatboxMessage">: ${message["content"]}</p><br>`;
        } else if (message["type"] == "connectionData") {
            pairDevicesHandle(message);
        }
    });

    conn.on('close', () => {
        chatboxReset();
    });
}

// Client 1 calls this to listen
async function listenForConnection(uniqueCode) {
    lastUniqueCode = uniqueCode;
    lastConnectionType = "listen";
    chatboxReset();
    connectionStatus.textContent = "Waiting for connection...";
    const config = getPeerConfig();
    peer = new Peer(uniqueCode, config);

    peer.on('connection', (connection) => {
        setupConnection(connection);
    });

    peer.on('error', (err) => {
        console.error(err);
        connectionStatus.textContent = "Error: " + err.type;
        if (lastUniqueCode) document.getElementById('reconnectButton').classList.remove('hidden');
    });
}

// Client 2 calls this to connect
async function connectToPeer(uniqueCode) {
    lastUniqueCode = uniqueCode;
    lastConnectionType = "connect";
    chatboxReset();
    connectionStatus.textContent = "Connecting to peer...";
    const config = getPeerConfig();
    peer = new Peer(config);

    peer.on('open', (id) => {
        const connection = peer.connect(uniqueCode);
        setupConnection(connection);
    });

    peer.on('error', (err) => {
        console.error(err);
        connectionStatus.textContent = "Error: " + err.type;
        if (lastUniqueCode) document.getElementById('reconnectButton').classList.remove('hidden');
    });
}

function reconnect() {
    if (!lastUniqueCode || !lastConnectionType) return;
    if (lastConnectionType === "listen") {
        listenForConnection(lastUniqueCode);
    } else if (lastConnectionType === "connect") {
        connectToPeer(lastUniqueCode);
    }
}

function disconnect() {
    if (typeof conn !== "undefined" && conn.open) {
        conn.close();
    }
    if (typeof peer !== "undefined" && !peer.destroyed) {
        peer.destroy();
    }
}

function clearChat() {
    messageArea.innerHTML = "";
}

function chatboxReset() {
    connectionStatus.textContent = "Waiting for connection...";
    messageInputContainer.classList.add("loading");
    sendButton.setAttribute("disabled", "");
    document.getElementById('pairAnotherHostButton').classList.add('hidden');
    if (lastUniqueCode) {
        document.getElementById('reconnectButton').classList.remove('hidden');
    }
    disconnect();
    clearChat();
}

function disconnectButton() {
    disconnect();
    chatbox.classList.add("hidden");
}

function returnCurrentDate() {
    return Math.floor(Date.now() / 1000);
}

function sendMessage(message) {
    if (returnCurrentDate() - lastMessageDate < 2) {
        alert("Wait a couple seconds before sending next message.");
    } else if (message["content"].length > messageMaxLength) {
        alert("Your message is over " + messageMaxLength.toString() + " characters.");
    } else if (message["content"].length == 0) { } else {
        messageArea.innerHTML += `<p class="chatboxUserYou chatboxMessage">You</p><p class="chatboxMessage">: ${message["content"]}</p><br>`;
        conn.send(JSON.stringify(message));
        lastMessageDate = returnCurrentDate();
    }
}

function formatMessage(inputText) {
    var replacedText, replacePattern1, replacePattern2, replacePattern3;

    //URLs starting with http://, https://, or ftp://
    replacePattern1 = /(\b(https?|ftp):\/\/[-A-Z0-9+&@#\/%?=~_|!:,.;]*[-A-Z0-9+&@#\/%=~_|])/gim;
    replacedText = inputText.replace(replacePattern1, '<a href="$1" target="_blank">$1</a>');

    //URLs starting with "www." (without // before it, or it'd re-link the ones done above).
    replacePattern2 = /(^|[^\/])(www\.[\S]+(\b|$))/gim;
    replacedText = replacedText.replace(replacePattern2, '$1<a href="http://$2" target="_blank">$2</a>');

    //Change email addresses to mailto:: links.
    replacePattern3 = /(([a-zA-Z0-9\-\_\.])+@[a-zA-Z\_]+?(\.[a-zA-Z]{2,6})+)/gim;
    replacedText = replacedText.replace(replacePattern3, '<a href="mailto:$1">$1</a>');

    return replacedText;
}

// QR Scanner
const qrScanner = document.getElementById("qrscanner");
const html5QrCode = new Html5Qrcode("qr-reader");
const qrreader_config = {
    fps: 10,
    qrbox: 300
}

function startQRScanner(_callback) {
    qrScanner.style.display = "block";
    html5QrCode.start({
        facingMode: "environment"
    }, qrreader_config, qrCodeMessage => {
        console.log(`QR Code detected: ${qrCodeMessage}`);
        stopQRScanner();
        _callback(qrCodeMessage);
    }).catch(err => {
        alert(`Unable to start scanning, error: ${err}`);
    });
}

function stopQRScanner() {
    html5QrCode.stop();
    qrScanner.style.display = "none";
}
