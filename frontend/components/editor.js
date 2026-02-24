import { UIHelpers } from "../helpers.js";

export function renderEditor(onSave) {
    const container = document.createElement('div');
    container.className = 'editor-page';

    const formPaper = document.createElement('div');
    formPaper.className = 'papyrus-scroll'; 

    const titleInput = document.createElement('input');
    titleInput.className = 'rustic-title-input';
    titleInput.placeholder = "Naslov tvoje priče...";

    const tagSelect = document.createElement('select');
    tagSelect.className = 'rustic-select';
    
    const defaultOption = document.createElement('option');
    defaultOption.textContent = "Odaberi žanr priče...";
    defaultOption.value = "";
    defaultOption.disabled = true;
    defaultOption.selected = true;
    tagSelect.appendChild(defaultOption);

    const zanrovi = ["Fantastika", "Horor", "Misterija", "Romansa", "Poezija", "Istorija"];
    zanrovi.forEach(z => {
        const opt = document.createElement('option');
        opt.value = z;
        opt.textContent = z;
        tagSelect.appendChild(opt);
    });

    const textarea = document.createElement('textarea');
    textarea.className = "rustic-textarea";
    textarea.placeholder = "Nekada davno...";

    const btnSave = document.createElement('button');
    btnSave.textContent = "Objavi priču";
    btnSave.className = 'rustic-btn';

    btnSave.onclick = () => {
        if (!titleInput.value || !textarea.value || !tagSelect.value) {
            UIHelpers.showModal("Moraš uneti naslov, tekst i žanr priče!", "alert");
            return;
        }

        onSave({
            title: titleInput.value,
            content: textarea.value,
            contentType: "Priča",
            tags: [tagSelect.value], 
            isAnonymous: false
        });
    };

    formPaper.append(titleInput, tagSelect, textarea, btnSave);
    container.appendChild(formPaper);
    
    return container;
}