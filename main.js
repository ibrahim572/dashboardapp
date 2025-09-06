const form = document.getElementById("loginForm");
const loginPage = document.querySelector(".login-page");
const emailInput = document.getElementById("email");
const passInput = document.getElementById("password");
const emailErr = document.getElementById("emailErr");
const passErr = document.getElementById("passErr");
const header = document.querySelector(".header");
const tableWrap = document.getElementById("tableWrap");
const postsTbody = document.getElementById("postsTbody");
const pageInfo = document.getElementById("pageInfo");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const dashboard = document.getElementById("dashboard");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const pageSizeSelect = document.getElementById("pageSize");
const newPostBtn = document.getElementById("newPostBtn");
const editorSection = document.getElementById("editorSection");
const editorTitle = document.getElementById("editorTitle");
const postForm = document.getElementById("postForm");
const postTitle = document.getElementById("postTitle");
const postBody = document.getElementById("postBody");
const postId = document.getElementById("postId");
const logoutBtn = document.getElementById("logoutBtn");
const loadingState = document.getElementById("loadingState");
const errorState = document.getElementById("errorState");
const eemptyState = document.getElementById("emptyState");
const resetBtn = document.getElementById("resetBtn");
const cancelBtn = document.getElementById("cancelBtn");
const postsSection = document.getElementById("postsSection")
const saveBtn    = document.getElementById("saveBtn");

form.addEventListener("submit", (e) => {
  e.preventDefault();

  let valid = true;

  if (!emailInput.value || !emailInput.validity.valid) {
    emailErr.style.display = "block";
    valid = false;
  } else {
    emailErr.style.display = "none";
  }

  if (!passInput.value || passInput.value.length < 6) {
    passErr.style.display = "block";
    valid = false;
  } else {
    passErr.style.display = "none";
  }

  emailInput.addEventListener("input", () => (emailErr.style.display = "none"));
  passInput.addEventListener("input", () => (passErr.style.display = "none"));

  if (valid) {
    const userData = {
      email: emailInput.value,
      token: "mock-auth-token-" + Date.now(),
    };

    sessionStorage.setItem("auth", JSON.stringify(userData));
    routeLogin();
  }
});
logoutBtn.addEventListener("click", () => {
  routeLogout();
});

function routeLogin() {
  loginPage.style.display = "none";
  dashboard.style.display = "grid";
  header.style.display = "block";
}
function routeLogout() {
  loginPage.style.display = "flex";
  dashboard.style.display = "none";
  header.style.display = "none";
  sessionStorage.removeItem("auth");
  emailInput.value = "";
  passInput.value = "";
}
let posts = [];
let filterPosted = [];
let currentPage = 1;
let editingPost = null;
let pageSize = parseInt(pageSizeSelect.value, 10);
async function fetchData() {
  loadingState.style.display = "flex";
  try {
    const response = await fetch("https://jsonplaceholder.typicode.com/posts");
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    posts = await response.json();
    filterPosted =[...posts];
    if (posts.length == 0) {
      loadingState.style.display = "none";
      eemptyState.style.display = "flex";
      return;
    }
    loadingState.style.display = "none";
    tableWrap.style.display = "grid";
    renderdata()
  } catch (error) {
    loadingState.style.display = "none";
    eemptyState.style.display = "none";
    errorState.style.display = "flex";
    tableWrap.style.display = "none";
  }
}
fetchData();
function renderdata(){
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
     const pagePosts = filterPosted.slice(start, end);
     postsTbody.innerHTML = "";
    pagePosts.forEach(post =>{
        console.log(post)
        const tr = document.createElement("tr")
        tr.innerHTML= `
        <td>${post.id}</td>
        <td>${post.title}</td>
        <td>${post.body}</td>
        <td><button class="editBtn" data-id="${post.id}" data-title="${post.title}" 
      data-body="${post.body}">Edit</button></td>
        `;
        postsTbody.appendChild(tr)
    })
        const editBtns = postsTbody.querySelectorAll(".editBtn");
    editBtns.forEach(btn => {
        btn.addEventListener("click", () => {
        const id = parseInt(btn.dataset.id, 10);
        const title = btn.dataset.title;
        const body = btn.dataset.body;
        editingPost = { id, title, body };
        postId.value = id;
        postTitle.value = title;
        postBody.value = body;
        postsSection.style.display = "none";
        editorSection.style.display = "flex";

        });
  });
   pageInfo.innerText = `Page ${currentPage} of ${Math.ceil(filterPosted.length / pageSize)} pages`;
  const totalPages = Math.ceil(filterPosted.length / pageSize);

prevBtn.disabled = currentPage === 1;
nextBtn.disabled = currentPage === totalPages;
  
}
function applyfilter() {
  const search = searchInput.value.toLowerCase();

  filterPosted = posts.filter(post => {
    return (
      post.title.toLowerCase().includes(search) ||
      post.body.toLowerCase().includes(search)
    );
  });
  if (filterPosted.length === 0) {
    eemptyState.style.display = "block";
    tableWrap.style.display = "none";
  } else {
    eemptyState.style.display = "none";
    tableWrap.style.display = "grid";
  }

  const [key, dir] = sortSelect.value.split(":");
  filterPosted.sort((a, b) => {
    if (a[key] < b[key]) return dir === "asc" ? -1 : 1;
    if (a[key] > b[key]) return dir === "asc" ? 1 : -1;
    return 0;
  });

  currentPage = 1;
  renderdata();
}

searchInput.addEventListener("input", applyfilter);
sortSelect.addEventListener("change", applyfilter);
pageSizeSelect.addEventListener("change", () => {
  pageSize = parseInt(pageSizeSelect.value, 10);
  currentPage = 1;
   renderdata();
});
nextBtn.addEventListener('click',()=>{
    if (currentPage < Math.ceil(filterPosted.length / pageSize)){
        currentPage++;
        renderdata();
    }

})
prevBtn.addEventListener('click',()=>{
currentPage--;
renderdata();
})
cancelBtn.addEventListener("click", (e) => {
  e.preventDefault();

  // Discard changes
  editingPost = null;
  postForm.reset();

  // Back to posts table
  editorSection.style.display = "none";
  postsSection.style.display = "block";
});
resetBtn.addEventListener("click", (e) => {
  e.preventDefault();

  if (editingPost) {
    // Restore original values
    postId.value = editingPost.id;
    postTitle.value = editingPost.title;
    postBody.value = editingPost.body;
  }
});
newPostBtn.addEventListener("click", () => {
  postsSection.style.display = "none";
  editorSection.style.display = "flex";
  editorTitle.textContent = "Create Post";
  postId.value = "";
  postTitle.value = "";
  postBody.value = "";
  saveBtn.textContent = "Create";
  currentEditing = null;
});
saveBtn.addEventListener("click", (e) => {
  e.preventDefault();

  const id = parseInt(postId.value, 10);
  const updatedTitle = postTitle.value.trim();
  const updatedBody = postBody.value.trim();

  const titleErr = document.getElementById("titleErr");
  const bodyErr = document.getElementById("bodyErr");

  let valid = true;

  // ✅ Title validation
  if (updatedTitle.length < 3) {
    titleErr.textContent = "Title must be at least 3 characters long";
    titleErr.style.display = "block";
    valid = false;
  } else {
    titleErr.style.display = "none";
  }
  if (updatedBody.length < 10) {
    bodyErr.textContent = "Body must be at least 10 characters long";
    bodyErr.style.display = "block";
    valid = false;
  } else {
    bodyErr.style.display = "none";
  }
  postTitle.addEventListener("input", () => titleErr.style.display = "none");
postBody.addEventListener("input", () => bodyErr.style.display = "none");

  if (!valid) return; 

  if (isNaN(id)) {
    const lastId = posts.length > 0 ? Math.max(...posts.map(p => p.id)) : 0;
    const newPost = {
      id: lastId + 1,
      title: updatedTitle,
      body: updatedBody
    };
    posts.push(newPost);
    filterPosted = [...posts];
  } else {
    const index = posts.findIndex(post => post.id === id);
    if (index !== -1) {
      posts[index].title = updatedTitle;
      posts[index].body = updatedBody;
    }
  }

  // Reset editor
  editingPost = null;
  postForm.reset();
  editorSection.style.display = "none";
  postsSection.style.display = "block";

  renderdata();
});



