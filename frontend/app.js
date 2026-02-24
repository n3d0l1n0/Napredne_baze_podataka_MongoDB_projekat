import { renderEditor } from './components/editor.js';
import { renderLogin } from './components/login.js';
import { renderPostList } from './components/postList.js';
import { renderProfile } from './components/profile.js';
import { ApiService } from './services/api.service.js';
import { UIHelpers } from './helpers.js';
import { renderFeed } from './components/feedList.js';

const app = document.getElementById('app');
const nav = document.getElementById('main-nav');

async function router() {
    const hash = window.location.hash || '#home';
    updateNav();
    app.replaceChildren(); 

    switch (hash) {
        case '#home':
            const postList = await renderPostList();
            app.appendChild(postList);
            break;

        case '#write':
            if (!ApiService.getToken()) {
                window.location.hash = '#login';
                return;
            }
            const editorPage = renderEditor(async (postData) => {
                try {
                    await ApiService.createPost(postData);
                    UIHelpers.showModal("Priča je uspešno objavljena!", "alert");
                    window.location.hash = '#home';
                } catch (err) {
                    console.error(err);
                    alert("Nismo uspeli da sačuvamo priču.");
                }
            });
            app.appendChild(editorPage);
            break;

        case '#login':
            const loginPage = renderLogin(() => {
        UIHelpers.showModal("Dobrodošli nazad!", "alert");
                window.location.hash = '#home';
                updateNav();
            });
            app.appendChild(loginPage);
            break;

        case '#profile':
            if (!ApiService.getToken()) {
                window.location.hash = '#login';
                return;
            }
            app.appendChild(await renderProfile());
            break;

        case '#archive':
            if (!ApiService.getToken()) {
                UIHelpers.showModal("Morate biti prijavljeni da biste pristupili svojoj arhivi.", "alert");
                window.location.hash = '#login';
                return;
            }
            app.appendChild(await renderFeed());
            break;

        case '#logout':
            localStorage.removeItem('writer_token');
            UIHelpers.showModal("Uspešna odjava", "alert");
            window.location.hash = '#home';
            updateNav(); 
            break;

        default:
            app.textContent = "Stranica nije pronađena u hronikama.";
    }
}

function updateNav() {
    nav.replaceChildren();

    const homeLink = createNavLink("#home", "Hronika");
    
    nav.append(homeLink);

    if (ApiService.getToken()) {
        const archiveLink = createNavLink("#archive", "Moja arhiva");
        const writeLink = createNavLink("#write", "Kreiraj priču");
        const profileLink = createNavLink("#profile", "Moj Profil");
        const logoutLink = createNavLink("#logout", "Odjavi se");
        nav.append(archiveLink, writeLink, profileLink, logoutLink);
    } else {
        const loginLink = createNavLink("#login", "Prijavi se");
        nav.append(loginLink);
    }
}

function createNavLink(hash, text) {
    const link = document.createElement('a');
    link.href = hash;
    link.textContent = text;
    link.className = 'nav-item';
    return link;
}

window.addEventListener('hashchange', router);
window.addEventListener('load', router);