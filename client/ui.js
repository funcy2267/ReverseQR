function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

const mainApp = document.getElementById("mainApp");
const clientSelect = document.getElementById("clientSelect");
const clients = document.getElementById("clients");

const mainAppTransitionDuration = 500;

$(document).ready(function () {
    $('.ui.accordion').accordion();
    $('.ui.checkbox').checkbox();
});



async function selectClientMode(id) {
    mainApp.classList.add("mainAppAnimation");
    await sleep(mainAppTransitionDuration);
    clients.style.display = "block";

    // Hide all clients
    for (const child of clients.children) {
        child.style.display = "none";
    }

    // Remove active class from all nav buttons
    document.getElementById(`navClientHost`).classList.remove('blue');
    document.getElementById(`navClientJoin`).classList.remove('blue');

    // Show selected client and highlight nav button
    switch (id) {
        case 'host':
            clientHost.style.display = "block";
            document.getElementById('navClientHost').classList.add('blue');
            break;
        case 'join':
            clientJoin.style.display = "block";
            document.getElementById('navClientJoin').classList.add('blue');
            break;
    }

    // Update URL without reloading
    const currentUrl = new URL(window.location);
    currentUrl.searchParams.set('client', id);
    window.history.pushState({}, '', currentUrl);

    mainApp.classList.remove("mainAppAnimation");
}
