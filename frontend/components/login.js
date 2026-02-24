import { ApiService } from '../services/api.service.js';
import { UIHelpers } from '../helpers.js';

export function renderLogin(onLoginSuccess) {
    const container = document.createElement('div');
    container.className = 'login-container';

    const title = document.createElement('h2');
    title.textContent = "Pristupite svom profilu";
    title.style.textAlign = "center";

    const form = document.createElement('form');
    form.className = 'rustic-form';

    const emailLabel = document.createElement('label');
    emailLabel.textContent = "Elektronska pošta:";
    const emailInput = document.createElement('input');
    emailInput.type = 'email';
    emailInput.required = true;

    const passLabel = document.createElement('label');
    passLabel.textContent = "Lozinka:";
    const passInput = document.createElement('input');
    passInput.type = 'password';
    passInput.required = true;

    const btnSubmit = document.createElement('button');
    btnSubmit.type = 'submit';
    btnSubmit.textContent = "Prijavi se";
    btnSubmit.className = 'wax-seal-button';

    form.append(emailLabel, emailInput, passLabel, passInput, btnSubmit);

    form.onsubmit = async (e) => {
        e.preventDefault();
        try {
            await ApiService.login({
                email: emailInput.value,
                password: passInput.value
            });
            onLoginSuccess();
        } catch (err) {
            UIHelpers.showModal("Šifra nije prepoznata!", "alert");
        }
    };

    container.append(title, form);
    return container;
}