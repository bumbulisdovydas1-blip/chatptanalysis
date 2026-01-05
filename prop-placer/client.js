import * as alt from 'alt-client';
import * as native from 'natives';

let webView = null;
let isMenuOpen = false;
let currentObject = null;
let selectedPropHash = null;
let selectedPropName = null;
let placedObjects = [];

// Props list
let propsData = [];

// Editing mode
let editMode = false;
let objectDistance = 3.0;
let objectHeight = 0.0;
let objectRotation = 0.0;
let objectPitch = 0.0;
let objectRoll = 0.0;

// Init
alt.on('connectionComplete', () => {
    alt.log('~g~Prop Placer loaded!');
});

// F5 toggle menu
alt.on('keyup', (key) => {
    if (key === 116) { // F5
        toggleMenu();
    }

    if (!editMode) {
        // DELETE nearest object
        if (key === 46) {
            deleteNearestObject();
        }
        return;
    }

    // Edit mode controls
    if (key === 69) { // E - Place object
        placeObject();
    }

    if (key === 27) { // ESC - Cancel
        cancelPlacement();
    }
});

// Tick - update object position
alt.everyTick(() => {
    if (!editMode || !currentObject) return;

    // Disable controls
    native.disableControlAction(0, 24, true); // Attack
    native.disableControlAction(0, 25, true); // Aim
    native.disableControlAction(0, 1, true); // LookLR
    native.disableControlAction(0, 2, true); // LookUD

    const player = alt.Player.local;
    const playerPos = player.pos;
    const heading = native.getEntityHeading(player.scriptID);

    // Calculate position in front of player
    const radians = (heading * Math.PI) / 180;
    const x = playerPos.x + Math.sin(-radians) * objectDistance;
    const y = playerPos.y + Math.cos(-radians) * objectDistance;
    const z = playerPos.z + objectHeight;

    // Update object position
    native.setEntityCoords(currentObject, x, y, z, false, false, false, false);
    native.setEntityRotation(currentObject, objectPitch, objectRoll, objectRotation, 2, true);

    // Controls
    handleControls();

    // Draw help text
    native.beginTextCommandDisplayHelp('STRING');
    native.addTextComponentSubstringPlayerName(
        '~g~E~w~ - Padeti | ~r~ESC~w~ - Atsaukti~n~' +
        'Scroll - Artyn/Toliau | ~y~Arrows~w~ - Rotacija~n~' +
        'PageUp/Down - Aukstyn/Zemyn | ~b~Q/Z~w~ - Pitch | ~b~R/F~w~ - Roll'
    );
    native.endTextCommandDisplayHelp(0, false, true, -1);
});

function handleControls() {
    // Scroll - distance
    const scrollUp = native.isDisabledControlJustPressed(0, 241);
    const scrollDown = native.isDisabledControlJustPressed(0, 242);

    if (scrollUp) objectDistance = Math.min(objectDistance + 0.2, 15);
    if (scrollDown) objectDistance = Math.max(objectDistance - 0.2, 0.5);

    // Arrow keys - rotation Z
    if (native.isDisabledControlPressed(0, 189)) { // Left
        objectRotation += 2.0;
        if (objectRotation >= 360) objectRotation -= 360;
    }
    if (native.isDisabledControlPressed(0, 190)) { // Right
        objectRotation -= 2.0;
        if (objectRotation < 0) objectRotation += 360;
    }

    // PageUp/PageDown - height
    if (native.isDisabledControlPressed(0, 10)) { // PageUp (or check keycode)
        objectHeight += 0.05;
    }
    if (native.isDisabledControlPressed(0, 11)) { // PageDown
        objectHeight -= 0.05;
    }

    // Arrow Up/Down - pitch
    if (native.isDisabledControlPressed(0, 188)) { // Up
        objectPitch += 2.0;
        if (objectPitch >= 360) objectPitch -= 360;
    }
    if (native.isDisabledControlPressed(0, 187)) { // Down
        objectPitch -= 2.0;
        if (objectPitch < 0) objectPitch += 360;
    }

    // Q/Z - roll
    if (alt.isKeyDown(0x51)) { // Q
        objectRoll += 2.0;
        if (objectRoll >= 360) objectRoll -= 360;
    }
    if (alt.isKeyDown(0x5A)) { // Z
        objectRoll -= 2.0;
        if (objectRoll < 0) objectRoll += 360;
    }
}

// Menu toggle
function toggleMenu() {
    if (isMenuOpen) {
        closeMenu();
    } else {
        openMenu();
    }
}

function openMenu() {
    if (!webView) {
        webView = new alt.WebView('http://resource/html/index.html', true);
        webView.focus();

        webView.on('propSelected', (propName, propHash) => {
            alt.log(`Selected: ${propName}`);
            startPlacement(propName, propHash);
        });

        webView.on('closeMenu', () => {
            closeMenu();
        });

        webView.on('requestProps', () => {
            if (propsData.length === 0) {
                propsData = generatePropsList();
            }
            webView.emit('propsData', propsData);
        });
    }

    webView.isVisible = true;
    webView.focus();
    alt.showCursor(true);
    alt.toggleGameControls(false);
    isMenuOpen = true;
}

function closeMenu() {
    if (webView) {
        webView.isVisible = false;
        webView.unfocus();
    }
    alt.showCursor(false);
    alt.toggleGameControls(true);
    isMenuOpen = false;
}

// Start placement
function startPlacement(propName, propHash) {
    selectedPropName = propName;
    selectedPropHash = alt.hash(propHash);

    closeMenu();

    // Request model
    native.requestModel(selectedPropHash);

    const checkInterval = alt.setInterval(() => {
        if (native.hasModelLoaded(selectedPropHash)) {
            alt.clearInterval(checkInterval);
            createPreviewObject();
        }
    }, 100);
}

function createPreviewObject() {
    const player = alt.Player.local;
    const pos = player.pos;

    // Create object
    currentObject = native.createObject(
        selectedPropHash,
        pos.x,
        pos.y,
        pos.z,
        false,
        false,
        false
    );

    native.setEntityAlpha(currentObject, 200, false);
    native.setEntityCollision(currentObject, false, false);

    // Reset values
    objectDistance = 3.0;
    objectHeight = 0.0;
    objectRotation = 0.0;
    objectPitch = 0.0;
    objectRoll = 0.0;

    editMode = true;

    showNotification('~g~Edit Mode~n~~w~Scroll - Artyn/Toliau | Arrows - Rotacija~n~~g~E~w~ - Padeti | ~r~ESC~w~ - Atsaukti');
}

// Place object
function placeObject() {
    if (!currentObject) return;

    const pos = native.getEntityCoords(currentObject, false);
    const rot = native.getEntityRotation(currentObject, 2);

    // Create real object
    const placedObject = native.createObject(
        selectedPropHash,
        pos.x,
        pos.y,
        pos.z,
        true,
        true,
        false
    );

    native.setEntityRotation(placedObject, rot.x, rot.y, rot.z, 2, true);
    native.setEntityCollision(placedObject, true, false);
    native.freezeEntityPosition(placedObject, true);

    // Save to list
    placedObjects.push({
        object: placedObject,
        name: selectedPropName,
        pos: { x: pos.x, y: pos.y, z: pos.z }
    });

    showNotification(`~g~Padetas: ~w~${selectedPropName}`);
    alt.log(`~g~Placed: ${selectedPropName} at ${pos.x.toFixed(2)}, ${pos.y.toFixed(2)}, ${pos.z.toFixed(2)}`);

    // Delete preview
    native.deleteObject(currentObject);
    currentObject = null;
    editMode = false;
}

// Cancel placement
function cancelPlacement() {
    if (currentObject) {
        native.deleteObject(currentObject);
        currentObject = null;
    }
    editMode = false;
    showNotification('~y~Atsaukta');
}

// Delete nearest
function deleteNearestObject() {
    if (placedObjects.length === 0) {
        showNotification('~r~Nera objektu!');
        return;
    }

    const playerPos = alt.Player.local.pos;
    let nearest = null;
    let nearestDist = 5.0;
    let nearestIndex = -1;

    placedObjects.forEach((obj, index) => {
        const dist = Math.sqrt(
            Math.pow(playerPos.x - obj.pos.x, 2) +
            Math.pow(playerPos.y - obj.pos.y, 2) +
            Math.pow(playerPos.z - obj.pos.z, 2)
        );

        if (dist < nearestDist) {
            nearestDist = dist;
            nearest = obj;
            nearestIndex = index;
        }
    });

    if (nearest) {
        native.deleteObject(nearest.object);
        placedObjects.splice(nearestIndex, 1);
        showNotification(`~r~Istrintas: ~w~${nearest.name}`);
    } else {
        showNotification('~y~Nera objektu arti (max 5m)');
    }
}

// Generate props list
function generatePropsList() {
    return [
        { name: 'Barjeras', hash: 'prop_barrier_work05' },
        { name: 'Konteineris', hash: 'prop_container_01a' },
        { name: 'Kedes', hash: 'prop_chair_01a' },
        { name: 'Stalas', hash: 'prop_table_01' },
        { name: 'Skydas', hash: 'prop_sign_road_01a' },
        { name: 'Lenta', hash: 'prop_bench_01a' },
        { name: 'Sviesa', hash: 'prop_streetlight_01' },
        { name: 'Medziasi', hash: 'prop_tree_cedar_02' },
        { name: 'Akmuo', hash: 'prop_rock_1_a' },
        { name: 'Dėžė', hash: 'prop_box_wood01a' },
        { name: 'Statinė', hash: 'prop_barrel_01a' },
        { name: 'Tvora', hash: 'prop_fncconstruc_01a' },
        { name: 'Rampa', hash: 'prop_mp_ramp_01' },
        { name: 'Teleskopas', hash: 'prop_telescope_01' },
        { name: 'Fontanas', hash: 'prop_water_fountain_01' }
    ];
}

// Notification
function showNotification(message) {
    native.beginTextCommandThefeedPost('STRING');
    native.addTextComponentSubstringPlayerName(message);
    native.endTextCommandThefeedPostTicker(false, true);
}
