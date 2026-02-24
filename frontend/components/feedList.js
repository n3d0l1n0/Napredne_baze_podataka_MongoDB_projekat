import { ApiService } from '../services/api.service.js';

export async function renderFeed() {
    const container = document.createElement('div');
    container.className = 'chronicle-container';

    const title = document.createElement('h2');
    title.textContent = "Moja istorija objava";
    title.className = 'rustic-title';
    title.style.textAlign = "center";
    container.appendChild(title);

    const feedContainer = document.createElement('div');
    container.appendChild(feedContainer);

    try {
        const [archivePosts, activePosts] = await Promise.all([
            ApiService.getLatestFeed(),
            ApiService.getPosts()
        ]);

        const activeIds = new Set(activePosts.map(p => p.id));

        feedContainer.replaceChildren();

        if (!archivePosts || archivePosts.length === 0) {
            const emptyMsg = document.createElement('p');
            emptyMsg.textContent = "Arhiva je prazna...";
            emptyMsg.className = 'empty-msg';
            feedContainer.appendChild(emptyMsg);
            return container;
        }

        archivePosts.forEach(post => {
            const card = document.createElement('article');
            card.className = 'post-card papyrus-scroll history-card';
            
            if (!activeIds.has(post.id)) {
                const watermark = document.createElement('div');
                watermark.className = 'feed-watermark';
                watermark.textContent = "ARHIVSKI ZAPIS";
                card.appendChild(watermark);
                
                card.style.opacity = "0.75";
                card.style.filter = "sepia(0.6)";
            }

            const postTitle = document.createElement('h3');
            postTitle.textContent = post.title;

            const meta = document.createElement('small');
            const date = new Date(post.createdAt).toLocaleString('sr-RS');
            meta.textContent = `Zapisano: ${date}  Žanr: ${post.tags ? post.tags[0] : 'Opšte'}`;
            meta.className = 'post-meta';

            const content = document.createElement('p');
            content.textContent = post.content;
            content.className = 'post-content';

            card.append(postTitle, meta, content);
            feedContainer.appendChild(card);
        });

    } catch (err) {
        console.error("Greška u arhivi:", err);
        const errorMsg = document.createElement('p');
        errorMsg.textContent = "Greška pri otvaranju arhive.";
        feedContainer.replaceChildren(errorMsg);
    }

    return container;
}