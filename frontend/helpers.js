export const UIHelpers = {

    showModal(message, type = 'alert', onConfirm = null) {
        const existingOverlay = document.getElementById('rustic-modal-overlay');
        if (existingOverlay) existingOverlay.remove();

        const overlay = document.createElement('div');
        overlay.id = 'rustic-modal-overlay';

        const modal = document.createElement('div');
        modal.className = 'rustic-modal papyrus-scroll';

        const textNode = document.createElement('p');
        textNode.textContent = message;
        textNode.style.fontSize = '1.3rem';
        textNode.style.textAlign = 'center';
        textNode.style.color = 'var(--ink)';
        textNode.style.marginBottom = '30px';

        const btnContainer = document.createElement('div');
        btnContainer.style.display = 'flex';
        btnContainer.style.justifyContent = 'center';
        btnContainer.style.gap = '20px';

        if (type === 'confirm') {
            const btnYes = document.createElement('button');
            btnYes.className = 'rustic-btn';
            btnYes.textContent = "Da, siguran sam";
            btnYes.onclick = () => {
                overlay.remove();
                if (onConfirm) onConfirm();
            };

            const btnNo = document.createElement('button');
            btnNo.className = 'rustic-btn';
            btnNo.textContent = "Odustani";
            btnNo.onclick = () => overlay.remove();

            btnContainer.append(btnYes, btnNo);
        } else {
            const btnOk = document.createElement('button');
            btnOk.className = 'rustic-btn';
            btnOk.textContent = "Razumem";
            btnOk.onclick = () => overlay.remove();
            
            btnContainer.appendChild(btnOk);
        }

        modal.append(textNode, btnContainer);
        overlay.appendChild(modal);
        document.body.appendChild(overlay);
    },

    showStoryModal(title, text) {
        const existingOverlay = document.getElementById('rustic-modal-overlay');
        if (existingOverlay) existingOverlay.remove();

        const overlay = document.createElement('div');
        overlay.id = 'rustic-modal-overlay';
        overlay.onclick = (e) => {
            if (e.target === overlay) overlay.remove();
        };

        const modal = document.createElement('div');
        modal.className = 'rustic-modal papyrus-scroll';
        modal.style.maxWidth = '750px'; 
        modal.style.width = '90%';
        modal.style.maxHeight = '85vh'; 
        modal.style.overflowY = 'auto'; 
        modal.style.textAlign = 'left'; 

        const titleNode = document.createElement('h2');
        titleNode.textContent = title;
        titleNode.className = 'rustic-title';
        titleNode.style.textAlign = 'center';
        titleNode.style.borderBottom = '1px solid var(--sepia)';
        titleNode.style.paddingBottom = '10px';
        titleNode.style.marginBottom = '20px';

        const textNode = document.createElement('p');
        textNode.textContent = text;
        textNode.style.fontSize = '1.25rem';
        textNode.style.lineHeight = '1.8';
        textNode.style.color = 'var(--ink)';
        textNode.style.whiteSpace = 'pre-wrap';
        textNode.style.marginBottom = '40px';

        const btnContainer = document.createElement('div');
        btnContainer.style.textAlign = 'center';

        const btnClose = document.createElement('button');
        btnClose.className = 'rustic-btn';
        btnClose.textContent = "Zatvori priču";
        btnClose.onclick = () => overlay.remove();

        btnContainer.appendChild(btnClose);
        modal.append(titleNode, textNode, btnContainer);
        overlay.appendChild(modal);
        document.body.appendChild(overlay);
    }, 

    showProfileModal(user) {
        const existingOverlay = document.getElementById('rustic-modal-overlay');
        if (existingOverlay) existingOverlay.remove();

        const overlay = document.createElement('div');
        overlay.id = 'rustic-modal-overlay';
        overlay.onclick = (e) => {
            if (e.target === overlay) overlay.remove();
        };

        const modal = document.createElement('div');
        modal.className = 'rustic-modal papyrus-scroll';
        modal.style.maxWidth = '500px'; 
        modal.style.width = '90%';
        modal.style.textAlign = 'center';

        const usernameDisplay = document.createElement('h2');
        usernameDisplay.textContent = user.username;
        usernameDisplay.className = 'rustic-title';
        usernameDisplay.style.margin = "0 0 10px 0";

        const roleDisplay = document.createElement('h4');
        roleDisplay.textContent = `Zvanje: ${user.role === 'Author' ? 'Pisac Hronike' : user.role}`;
        roleDisplay.style.color = "var(--sepia)";
        roleDisplay.style.fontStyle = "italic";
        roleDisplay.style.margin = "0 0 20px 0";

        const emailDisplay = document.createElement('p');
        emailDisplay.style.margin = "0 0 20px 0";
        emailDisplay.style.fontSize = "1.1rem";

        const emailLabel = document.createElement('strong');
        emailLabel.textContent = "Kontakt: ";
        emailLabel.style.color = "var(--sepia)";

        emailDisplay.append(emailLabel, user.email);

        const bioBox = document.createElement('div');
        bioBox.style.padding = "15px";
        bioBox.style.borderTop = "1px dashed var(--sepia)";
        bioBox.style.borderBottom = "1px dashed var(--sepia)";
        bioBox.style.backgroundColor = "rgba(112, 66, 20, 0.05)";
        bioBox.style.marginBottom = "20px";
        
        const bioText = document.createElement('p');
        bioText.textContent = user.bio ? user.bio : "Nema podataka o biografiji ovog pisca...";
        bioText.style.fontStyle = user.bio ? "normal" : "italic";
        bioText.style.fontSize = "1.1rem";
        bioText.style.whiteSpace = "pre-wrap"; 

        bioBox.appendChild(bioText);

        const btnClose = document.createElement('button');
        btnClose.className = 'rustic-btn';
        btnClose.textContent = "Zatvori";
        btnClose.onclick = () => overlay.remove();

        modal.append(usernameDisplay, roleDisplay, emailDisplay, bioBox, btnClose);
        overlay.appendChild(modal);
        document.body.appendChild(overlay);
    }
};