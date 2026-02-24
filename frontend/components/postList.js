import { ApiService } from '../services/api.service.js';
import { UIHelpers } from '../helpers.js';

function parseJwt(token) {
    if (!token) return null;
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        return JSON.parse(window.atob(base64));
    } catch (e) {
        return null;
    }
}

export async function renderPostList() {
    const container = document.createElement('div');
    container.className = 'chronicle-container';

    const headerDiv = document.createElement('div');
    headerDiv.className = 'chronicle-header';
    headerDiv.style.textAlign = "center";
    headerDiv.style.marginBottom = "30px";

    const title = document.createElement('h2');
    title.textContent = "Dostupne priče";
    title.className = 'rustic-title';

    const filterDiv = document.createElement('div');
    filterDiv.className = 'filter-section';
    
    const filterSelect = document.createElement('select');
    filterSelect.className = 'rustic-select-small';
    const zanrovi = ['Sve priče', 'Fantastika', 'Horor', 'Misterija', 'Romansa', 'Poezija', 'Istorija'];
    
    zanrovi.forEach(f => {
        const opt = document.createElement('option');
        opt.value = f === 'Sve priče' ? '' : f;
        opt.textContent = f;
        filterSelect.appendChild(opt);
    });

    const filterBtn = document.createElement('button');
    filterBtn.textContent = "Pretraži";
    filterBtn.className = 'rustic-btn-small';

    filterDiv.append(filterSelect, filterBtn);
    headerDiv.append(title, filterDiv);
    container.appendChild(headerDiv);

    const postsContainer = document.createElement('div');
    container.appendChild(postsContainer);

    const loadPosts = async (tag = "") => {
        postsContainer.replaceChildren(); 
        
        try {
            const posts = tag ? await ApiService.getPostsByTag(tag) : await ApiService.getPosts();

            if (!posts || posts.length === 0) {
                const emptyMsg = document.createElement('p');
                emptyMsg.textContent = tag ? `Nema zapisa u hronici za žanr: ${tag}...` : "Još uvek nema zapisa.";
                emptyMsg.className = 'empty-msg';
                emptyMsg.style.textAlign = "center";
                postsContainer.appendChild(emptyMsg);
                return;
            }

            const currentUserId = parseJwt(ApiService.getToken())?.nameid;

            posts.forEach(post => {
                const card = document.createElement('article');
                card.className = 'post-card papyrus-scroll';

                const postTitle = document.createElement('h3');
                postTitle.textContent = post.title;
                postTitle.style.borderBottom = "1px dashed var(--sepia)";
                postTitle.style.paddingBottom = "10px";

                const meta = document.createElement('small');
                meta.className = 'post-meta';
                
                const date = new Date(post.createdAt).toLocaleDateString('sr-RS');
                const postTag = (post.tags && post.tags.length > 0) ? post.tags[0] : 'Opšte';
                const autorIme = (post.authorName && post.authorName !== "null") ? post.authorName : "Nepoznati Pisac";

                const prefixText = document.createTextNode("Autor: ");
                
                const authorLink = document.createElement('span');
                authorLink.textContent = autorIme;
                authorLink.style.color = "var(--sepia)";
                authorLink.style.fontWeight = "bold";
                authorLink.style.cursor = "pointer";
                authorLink.style.textDecoration = "underline";
                
                if (post.authorId) {
                    authorLink.onclick = async () => {
                        try {
                            const userProfile = await ApiService.getUserProfile(post.authorId);
                            UIHelpers.showProfileModal(userProfile);
                        } catch (err) {
                            UIHelpers.showModal("Nije moguće prikazati podatke o piscu.", "alert");
                        }
                    };
                }

                const suffixText = document.createTextNode(`  Žanr: ${postTag} • ${date}`);

                meta.append(prefixText, authorLink, suffixText);

                const content = document.createElement('p');
                const readMoreHint = document.createElement('span');
                readMoreHint.className = 'read-more-hint';
                readMoreHint.textContent = "Otvori priču...";

                if (post.content.length > 250) {
                    content.className = 'post-content truncated';
                    content.textContent = post.content;
                    content.title = "Klikni da pročitaš celo delo";

                    const openModal = () => UIHelpers.showStoryModal(post.title, post.content);
                    content.onclick = openModal;
                    readMoreHint.onclick = openModal;
                } else {
                    content.className = 'post-content';
                    content.textContent = post.content;
                    readMoreHint.style.display = 'none'; 
                }

                const actions = document.createElement('div');
                actions.className = 'post-actions';

                const likeBtn = document.createElement('button');
                const isLiked = post.likedByUsers?.includes(currentUserId);
                
                likeBtn.className = isLiked ? 'rustic-btn liked' : 'rustic-btn';
                likeBtn.textContent = `${isLiked ? '❤' : '♡'} Lajkuj (${post.likesCount || 0})`;
                
                likeBtn.onclick = async () => {
                    const token = ApiService.getToken();
                    if (!token) {
                        UIHelpers.showModal("Morate biti prijavljeni da biste ostavili lajk.", "alert");
                        return;
                    }

                    try {
                        const res = await fetch(`http://localhost:5298/api/Posts/like/${post.id}`, {
                            method: 'PATCH',
                            headers: { 'Authorization': `Bearer ${token}` }
                        });

                        if (res.ok) {
                            let count = parseInt(likeBtn.textContent.match(/\d+/)[0]);
                            if (likeBtn.classList.contains('liked')) {
                                likeBtn.classList.remove('liked');
                                count--;
                                likeBtn.textContent = `♡ Lajkuj (${count})`;
                            } else {
                                likeBtn.classList.add('liked');
                                count++;
                                likeBtn.textContent = `❤ Lajkuj (${count})`;
                            }
                        }
                    } catch (err) {
                        console.error("Greška pri lajkovanju:", err);
                    }
                };

                const commentBtn = document.createElement('button');
                commentBtn.className = 'rustic-btn';
                commentBtn.textContent = "✎ Komentariši";
                commentBtn.style.marginLeft = "10px";

                actions.append(likeBtn, commentBtn);

                const commentsSection = document.createElement('div');
                commentsSection.className = 'comments-section';
                commentsSection.style.display = 'none';

                const renderComments = () => {
                    commentsSection.replaceChildren();
                    
                    if (post.comments && post.comments.length > 0) {
                        post.comments.forEach(c => {
                            const cDiv = document.createElement('div');
                            cDiv.className = 'comment-item';
                            
                            const cAuthor = document.createElement('strong');
                            cAuthor.textContent = `${c.authorName}: `;
                            cAuthor.style.color = "var(--sepia)";
                            
                            const cText = document.createElement('span');
                            cText.textContent = c.text;
                            
                            cDiv.append(cAuthor, cText);

                            if (currentUserId && c.userId === currentUserId) {
                                const actionDiv = document.createElement('div');
                                actionDiv.style.marginTop = "5px";

                                const btnEdit = document.createElement('button');
                                btnEdit.className = 'rustic-btn-small';
                                btnEdit.textContent = "Izmeni";
                                btnEdit.style.padding = "2px 8px";
                                btnEdit.style.fontSize = "0.8rem";
                                btnEdit.style.marginRight = "5px";

                                const btnDel = document.createElement('button');
                                btnDel.className = 'rustic-btn-small';
                                btnDel.textContent = "Obriši";
                                btnDel.style.padding = "2px 8px";
                                btnDel.style.fontSize = "0.8rem";
                                btnDel.style.backgroundColor = "#8b5a2b";

                                btnDel.onclick = () => {
                                    UIHelpers.showModal("Da li si siguran da želiš da obrišeš ovaj komentar?", "confirm", async () => {
                                        try {
                                            await ApiService.deleteComment(post.id, c.id);
                                            cDiv.remove(); 
                                        } catch (err) {
                                            UIHelpers.showModal("Greška pri brisanju komentara.", "alert");
                                        }
                                    });
                                };

                                btnEdit.onclick = async () => {
                                    if (btnEdit.textContent === "Izmeni") {
                                        const editInput = document.createElement('input');
                                        editInput.className = 'rustic-input-small';
                                        editInput.value = c.text;
                                        editInput.style.width = "70%";
                                        
                                        cDiv.replaceChild(editInput, cText);
                                        btnEdit.textContent = "Sačuvaj";
                                        cText._editInput = editInput;
                                    } else {
                                        const newText = cText._editInput.value;
                                        try {
                                            await ApiService.updateComment(post.id, c.id, newText);
                                            c.text = newText;
                                            cText.textContent = newText;
                                            cDiv.replaceChild(cText, cText._editInput);
                                            btnEdit.textContent = "Izmeni";
                                        } catch (err) {
                                            UIHelpers.showModal("Greška pri čuvanju izmene komentara.", "alert");
                                        }
                                    }
                                };

                                actionDiv.append(btnEdit, btnDel);
                                cDiv.appendChild(actionDiv);
                            }

                            commentsSection.appendChild(cDiv);
                        });
                    }

                    const commentForm = document.createElement('div');
                    commentForm.className = 'comment-form';
                    
                    const cInput = document.createElement('input');
                    cInput.placeholder = "Dodajte komentar";
                    cInput.className = 'rustic-input-small';
                    
                    const cBtn = document.createElement('button');
                    cBtn.textContent = "Dodaj komentar";
                    cBtn.className = 'rustic-btn-send';

                    cBtn.onclick = async () => {
                        if (!cInput.value.trim()) return;
                        try {
                            await ApiService.addComment(post.id, cInput.value);
                            cInput.value = ""; 

                            const sviPostovi = await ApiService.getPosts();
                            const osvezenPost = sviPostovi.find(p => p.id === post.id);

                            if (osvezenPost) {
                                post.comments = osvezenPost.comments;                                
                                renderComments(); 
                            }

                            UIHelpers.showModal("Komentar je uspešno dodat!", "alert");

                        } catch (err) {
                            UIHelpers.showModal("Morate biti prijavljeni da biste ostavili komentar.", "alert");
                        }
                    };
                    commentForm.append(cInput, cBtn);
                    commentsSection.appendChild(commentForm);
                };

                commentBtn.onclick = () => {
                    const isHidden = commentsSection.style.display === 'none';
                    if (isHidden) {
                        renderComments();
                        commentsSection.style.display = 'block';
                    } else {
                        commentsSection.style.display = 'none';
                    }
                };

                if (currentUserId && post.authorId === currentUserId) {
                    const editBtn = document.createElement('button');
                    editBtn.className = 'rustic-btn';
                    editBtn.textContent = "Izmeni";
                    editBtn.style.marginLeft = "10px";
                    editBtn.style.backgroundColor = "#8b5a2b"; 

                    const deleteBtn = document.createElement('button');
                    deleteBtn.className = 'rustic-btn';
                    deleteBtn.textContent = "Obriši";
                    deleteBtn.style.marginLeft = "10px";
                    deleteBtn.style.backgroundColor = "#8b5a2b";

                    deleteBtn.onclick = () => {
                    UIHelpers.showModal(
                        "Da li si siguran da želiš da izbrišeš svoju priču?", 
                        "confirm", 
                        async () => {
                            try {
                                await ApiService.deletePost(post.id);
                                card.remove(); 
                            } catch (err) {
                                UIHelpers.showModal("Brisanje nije dozvoljeno.", "alert");
                            }
                        }
                    );
                };

                    editBtn.onclick = async () => {
                        if (editBtn.textContent === "Izmeni") {
                            const editInput = document.createElement('input');
                            editInput.className = 'rustic-title-input';
                            editInput.value = post.title;
                            
                            const editTextarea = document.createElement('textarea');
                            editTextarea.className = 'rustic-textarea';
                            editTextarea.value = post.content;

                            card.replaceChild(editInput, postTitle);
                            card.replaceChild(editTextarea, content);
                            
                            editBtn.textContent = "Sačuvaj";
                            editBtn.style.backgroundColor = "#8b5a2b"; 

                            readMoreHint.style.display = 'none';

                            postTitle._editInput = editInput;
                            content._editTextarea = editTextarea;
                        } else {
                            const newTitle = postTitle._editInput.value;
                            const newContent = content._editTextarea.value;

                            try {
                                await ApiService.updatePost(post.id, {
                                    id: post.id,
                                    title: newTitle,
                                    content: newContent,
                                    contentType: post.contentType,
                                    tags: post.tags,
                                    isAnonymous: post.isAnonymous
                                });

                                post.title = newTitle;
                                post.content = newContent;

                                postTitle.textContent = newTitle;
                                content.textContent = newContent;

                                if (newContent.length > 250) {
                                    content.className = 'post-content truncated';
                                    readMoreHint.style.display = 'inline-block';
                                } else {
                                    content.className = 'post-content';
                                    readMoreHint.style.display = 'none';
                                }

                                card.replaceChild(postTitle, postTitle._editInput);
                                card.replaceChild(content, content._editTextarea);

                                editBtn.textContent = "Izmeni";
                                editBtn.style.backgroundColor = "#8b5a2b";
                            } catch (err) {
                                UIHelpers.showModal("Greška pri čuvanju izmena.", "alert");
                            }
                        }
                    };

                    actions.append(editBtn, deleteBtn);
                }

                card.append(postTitle, meta, content, readMoreHint, actions, commentsSection);
                postsContainer.appendChild(card);
            });

        } catch (err) {
            console.error(err);
            const errorMsg = document.createElement('p');
            errorMsg.textContent = "Hronika je trenutno nedostupna.";
            errorMsg.style.color = "red";
            postsContainer.appendChild(errorMsg);
        }
    };

    filterBtn.onclick = () => loadPosts(filterSelect.value);
    await loadPosts();

    return container;
}