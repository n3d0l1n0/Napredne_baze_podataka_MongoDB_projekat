import { ApiService } from '../services/api.service.js';
import { UIHelpers } from '../helpers.js'; 

export async function renderProfile() {
    const container = document.createElement('div');
    container.className = 'profile-container papyrus-scroll';
    container.style.maxWidth = "600px";
    container.style.margin = "40px auto";
    container.style.textAlign = "center";

    try {
        const user = await ApiService.getProfile();

        const usernameDisplay = document.createElement('h2');
        usernameDisplay.textContent = "Username: "+ user.username;
        usernameDisplay.className = 'rustic-title';
        usernameDisplay.style.marginBottom = "5px";

        const roleDisplay = document.createElement('h4');
        roleDisplay.textContent = `Zvanje: ${user.role === 'Author' ? 'Pisac Hronike' : user.role}`;
        roleDisplay.style.fontStyle = "italic";
        roleDisplay.style.marginTop = "0";

        const emailInfo = document.createElement('p');
        const emailLabel = document.createElement('strong');
        emailLabel.textContent = "Elektronska pošta: ";
        emailInfo.append(emailLabel, user.email);
        emailInfo.style.fontSize = "1.2rem";

        const dateInfo = document.createElement('p');
        const joinDate = new Date(user.createdAt).toLocaleDateString('sr-RS');
        const dateLabel = document.createElement('strong');
        dateLabel.textContent = "Registrovan od: ";
        dateInfo.append(dateLabel, joinDate);
        dateInfo.style.fontSize = "1.2rem";

        const btnSettings = document.createElement('button');
        btnSettings.className = 'rustic-btn-small';
        btnSettings.textContent = "Podešavanja naloga";
        btnSettings.style.margin = "15px 0";

        const settingsForm = document.createElement('div');
        settingsForm.style.display = "none";
        settingsForm.style.textAlign = "left";
        settingsForm.style.padding = "20px";
        settingsForm.style.border = "1px solid var(--sepia)";
        settingsForm.style.backgroundColor = "rgba(112, 66, 20, 0.05)";
        settingsForm.style.marginBottom = "20px";

        const createInput = (placeholder, value, type = "text") => {
            const input = document.createElement('input');
            input.type = type;
            input.placeholder = placeholder;
            input.value = value;
            input.className = 'rustic-input-small';
            input.style.width = "100%";
            input.style.marginBottom = "10px";
            input.style.display = "block";
            return input;
        };

        const titleSettings = document.createElement('h3');
        titleSettings.textContent = "Tajni podaci";
        titleSettings.style.marginTop = "0";

        const inputUsername = createInput("Korisničko ime", user.username);
        const inputEmail = createInput("Email", user.email);
        
        const selectRole = document.createElement('select');
        selectRole.className = 'rustic-select-small';
        selectRole.style.width = "100%";
        selectRole.style.marginBottom = "10px";
        const roles = ['Author', 'Reader'];
        roles.forEach(r => {
            const opt = document.createElement('option');
            opt.value = r;
            opt.textContent = r === 'Author' ? 'Pisac Hronike' : 'Čitalac';
            if (r === user.role) opt.selected = true;
            selectRole.appendChild(opt);
        });

        const inputPassword = createInput("Nova lozinka", "", "password");

        const btnSaveSettings = document.createElement('button');
        btnSaveSettings.className = 'rustic-btn';
        btnSaveSettings.textContent = "Sačuvaj izmene";
        btnSaveSettings.style.width = "100%";

        btnSaveSettings.onclick = async () => {
            try {
                const updatedData = {
                    username: inputUsername.value,
                    email: inputEmail.value,
                    role: selectRole.value,
                    newPassword: inputPassword.value
                };

                await ApiService.updateSettings(updatedData);
                
                if (updatedData.username !== user.username) {
                    UIHelpers.showModal("Ime je promenjeno!", "alert", () => {
                        localStorage.removeItem('writer_token');
                        window.location.href = "/";
                    });
                } else {
                    usernameDisplay.textContent = "Username: " + updatedData.username;
                    emailInfo.lastChild.textContent = updatedData.email; 
                    roleDisplay.textContent = `Zvanje: ${updatedData.role === 'Author' ? 'Pisac Hronike' : 'Čitalac'}`;
                    settingsForm.style.display = "none";
                    UIHelpers.showModal("Podaci su uspešno urezani u arhivu!", "alert");
                }

            } catch (err) {
                UIHelpers.showModal("Greška pri izmeni podataka.", "alert");
            }
        };

        settingsForm.append(titleSettings, inputUsername, inputEmail, selectRole, inputPassword, btnSaveSettings);

        btnSettings.onclick = () => {
            settingsForm.style.display = settingsForm.style.display === "none" ? "block" : "none";
        };

        const bioBox = document.createElement('div');
        bioBox.style.marginTop = "30px";
        bioBox.style.padding = "20px";
        bioBox.style.borderTop = "2px dashed var(--sepia)";
        bioBox.style.borderBottom = "2px dashed var(--sepia)";
        bioBox.style.backgroundColor = "rgba(112, 66, 20, 0.05)";

        const bioTitle = document.createElement('h3');
        bioTitle.textContent = "O Piscu";
        bioTitle.style.fontFamily = "'Old Standard TT', serif";
        
        const bioText = document.createElement('p');
        bioText.textContent = user.bio ? user.bio : "Nema podataka o biografiji...";
        bioText.style.fontStyle = user.bio ? "normal" : "italic";
        bioText.style.fontSize = "1.2rem";
        bioText.style.lineHeight = "1.6";
        bioText.style.whiteSpace = "pre-wrap";

        const btnEditBio = document.createElement('button');
        btnEditBio.className = 'rustic-btn-small';
        btnEditBio.textContent = "Izmeni biografiju";
        btnEditBio.style.marginTop = "15px";

        btnEditBio.onclick = async () => {
            if (btnEditBio.textContent === "Izmeni biografiju") {
                const editArea = document.createElement('textarea');
                editArea.className = 'rustic-textarea';
                editArea.value = user.bio || ""; 
                editArea.style.minHeight = "120px";
                editArea.style.width = "100%";
                
                bioBox.replaceChild(editArea, bioText);
                btnEditBio.textContent = "Sačuvaj";
                btnEditBio.style.backgroundColor = "#8b5a2b";
                bioText._editArea = editArea;
            } else {
                const newBio = bioText._editArea.value;
                try {
                    await ApiService.updateBio(newBio);
                    
                    user.bio = newBio; 
                    bioText.textContent = newBio ? newBio : "Nema podataka o biografiji...";
                    bioText.style.fontStyle = newBio ? "normal" : "italic";

                    bioBox.replaceChild(bioText, bioText._editArea);
                    btnEditBio.textContent = "Izmeni biografiju";
                    btnEditBio.style.backgroundColor = "var(--sepia)";
                    
                    UIHelpers.showModal("Vaša biografija je uspešno upamćena!", "alert");
                } catch (err) {
                    UIHelpers.showModal("Greška pri čuvanju biografije.", "alert");
                }
            }
        };

       bioBox.append(bioTitle, bioText, btnEditBio);
       container.append(usernameDisplay, roleDisplay, emailInfo, dateInfo, btnSettings, settingsForm, bioBox);

    } catch (err) {
        const errorMsg = document.createElement('p');
        errorMsg.textContent = "Nismo uspeli da pronađemo podatke o vama.";
        errorMsg.style.color = "darkred";
        container.appendChild(errorMsg);
    }

    return container;
}