const uniqueCodeLength = 12;

// handle URL parameters
function getUrlParam(searchString, param) {
    const urlParams = new URLSearchParams(searchString);
    return urlParams.get(param);
}

const URLClientMode = getUrlParam(window.location.search, "client");
const URLConnectCode = getUrlParam(window.location.search, "code");


let initialMode = 'host';
if (URLClientMode != null) {
    initialMode = URLClientMode;
}

selectClientMode(initialMode).then(() => {
    if (initialMode === 'host' && !URLConnectCode) {
        generateQRCodeHost();
    }
});

if (URLConnectCode != null) {
    connectJoin(URLConnectCode);
}

// client Host
const clientHost = document.getElementById("clientHost");
const connectionInfoHost = document.getElementById("connectionInfoHost");
const deviceCodeHost = document.getElementById("deviceCodeHost");
const qrcodeHost = document.getElementById("qrcodeHost");
const generateQRCodeButtonHost = document.getElementById("generateQRCodeButtonHost");

function generateCode(length) {
    let result = '';
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    const charactersLength = characters.length;
    let counter = 0;
    while (counter < length) {
        result += characters.charAt(Math.floor(Math.random() * charactersLength));
        counter += 1;
    }
    return result;
}

function generateQRCodeHost() {
    connectionInfoHost.classList.remove("hidden");
    chatbox.classList.remove("hidden");
    deviceCodeHost.innerHTML, qrcodeHost.innerHTML = "";
    const uniqueCodeHost = generateCode(uniqueCodeLength);
    const URLConnect = window.location.href.split('?')[0] + '?client=join&code=' + uniqueCodeHost;
    deviceCodeHost.textContent = uniqueCodeHost;
    deviceCodeHost.href = URLConnect;
    new QRCode(qrcodeHost, URLConnect);
    $("#chatbox").appendTo("#clientHost");
    listenForConnection(uniqueCodeHost);
}

//client Join
const clientJoin = document.getElementById("clientJoin");
const otherDeviceCodeInputJoin = document.getElementById("otherDeviceCodeInputJoin");
const connectButtonJoin = document.getElementById("connectButtonJoin");

function connectJoin(uniqueCodeJoin) {
    if (uniqueCodeJoin.length == 0) {
        alert("Enter connection code first.");
    } else if (uniqueCodeJoin.length != uniqueCodeLength) {
        alert("Wrong connection code length.");
    } else {
        chatbox.classList.remove("hidden");
        $("#chatbox").appendTo("#clientJoin");
        connectToPeer(uniqueCodeJoin);
    }
}

function scanQRJoin() {
    $("#qrscanner").appendTo("#clientJoin");
    let uniqueCodeJoin;
    startQRScanner((qrResultJoin) => {
        uniqueCodeJoin = getUrlParam(qrResultJoin.split('?')[1], "code");
        console.log(uniqueCodeJoin);
        connectJoin(uniqueCodeJoin);
    });
}

function scanQRPairAnother() {
    $("#qrscanner").appendTo("#clientJoin");
    startQRScanner((qrResult) => {
        const uniqueCode = getUrlParam(qrResult.split('?')[1], "code");
        console.log(uniqueCode);
        sendMessage({ type: "connectionData", content: [uniqueCode] });
    });
}

function pairDevicesHandle(message) {
    disconnect();
    connectToPeer(message["content"][0]);
}
