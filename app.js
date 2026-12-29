const API = "/api";
let token = localStorage.getItem("qc_token") || "";
let currentUser = JSON.parse(localStorage.getItem("qc_user") || "null");
let products = [], cart = JSON.parse(localStorage.getItem("qc_cart") || "[]"), activeCategory = "All";
const $ = s => document.querySelector(s);
const money = n => "₹" + Number(n).toLocaleString("en-IN", {maximumFractionDigits:2});
const headers = () => ({ "Content-Type":"application/json", ...(token ? {Authorization:`Bearer ${token}`} : {}) });
async function request(url, options={}) {
  const res = await fetch(API+url, { ...options, headers:{...headers(), ...(options.headers||{})} });
  const data = await res.json().catch(()=>({}));
  if (!res.ok) throw new Error(data.message || "Something went wrong.");
  return data;
}
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2500)}
function updateHeader(){ $("#accountBtn").textContent=currentUser?`Hi, ${currentUser.name.split(" ")[0]}`:"Sign in"; $("#cartCount").textContent=cart.reduce((n,x)=>n+x.quantity,0); $("#adminPanel").classList.toggle("hidden",currentUser?.role!=="admin"); }
function saveCart(){localStorage.setItem("qc_cart",JSON.stringify(cart));updateHeader()}
async function loadProducts(){
  try{products=await request("/products");renderProducts();renderCategories()}
  catch(e){$("#products").innerHTML=`<p class="empty">${e.message} Make sure the server and database are running.</p>`}
}
function renderCategories(){
 const cats=["All",...new Set(products.map(p=>p.category).filter(Boolean))];
 $("#categories").innerHTML=cats.map(c=>`<button class="category-btn ${activeCategory===c?"active":""}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join("");
 $("#categories").querySelectorAll("button").forEach(b=>b.onclick=()=>{activeCategory=b.dataset.cat;renderCategories();renderProducts()});
}
function renderProducts(){
 const q=$("#searchInput").value.toLowerCase();
 const shown=products.filter(p=>(activeCategory==="All"||p.category===activeCategory)&&(`${p.name} ${p.description}`).toLowerCase().includes(q));
 $("#productCount").textContent=`${shown.length} FINDS TO LOVE`;
 $("#products").innerHTML=shown.length?shown.map(p=>`<article class="product-card"><div class="product-image">${p.image?`<img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" onerror="this.remove()">`:`<span class="product-placeholder">${escapeHtml(p.name.slice(0,1))}</span>`}</div><div class="product-info"><div class="product-meta"><span>${escapeHtml(p.category||"General")}</span><span>${p.stock>0?`${p.stock} left`:"Sold out"}</span></div><h3>${escapeHtml(p.name)}</h3><div class="product-bottom"><span class="price">${money(p.price)}</span><button class="add-btn" data-add="${p._id}" ${p.stock<1?"disabled":""}>${p.stock<1?"SOLD OUT":"+ ADD TO BAG"}</button></div></div></article>`).join(""):`<p class="empty">No products found. Try another search.</p>`;
 $("#products").querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>addToCart(b.dataset.add));
}
function addToCart(id){const p=products.find(x=>x._id===id);if(!p)return;const line=cart.find(x=>x.productId===id);if(line){if(line.quantity>=p.stock)return toast("You've added all available stock.");line.quantity++}else cart.push({productId:id,name:p.name,price:p.price,image:p.image,quantity:1});saveCart();toast("Added to your bag ✳")}
function openModal(html){$("#modalContent").innerHTML=html;$("#modalOverlay").classList.remove("hidden")}
function closeModal(){$("#modalOverlay").classList.add("hidden")}
function authModal(mode="login"){
 const register=mode==="register";
 openModal(`<p class="eyebrow">WELCOME TO QUICKCART</p><h2>${register?"Create your account.":"Good to see you."}</h2><form id="authForm">${register?`<div class="form-field"><label>Your name</label><input name="name" required></div>`:""}<div class="form-field"><label>Email address</label><input name="email" type="email" required></div><div class="form-field"><label>Password</label><input name="password" type="password" minlength="8" required></div><button class="primary-btn">${register?"Create account":"Sign in"} <span>↗</span></button></form><p class="switch-link" id="switchAuth">${register?"Already have an account? Sign in":"New around here? Create an account"}</p>`);
 $("#authForm").onsubmit=async e=>{e.preventDefault();const body=Object.fromEntries(new FormData(e.target));try{const data=await request(`/auth/${register?"register":"login"}`,{method:"POST",body:JSON.stringify(body)});token=data.token;currentUser=data.user;localStorage.setItem("qc_token",token);localStorage.setItem("qc_user",JSON.stringify(currentUser));updateHeader();closeModal();toast("You're signed in!");if(currentUser.role==="admin")loadAdmin()}catch(err){toast(err.message)}};
 $("#switchAuth").onclick=()=>authModal(register?"login":"register");
}
function cartModal(){
 const total=cart.reduce((n,x)=>n+x.price*x.quantity,0);
 openModal(`<p class="eyebrow">YOUR LITTLE COLLECTION</p><h2>Your bag.</h2>${cart.length?cart.map(x=>`<div class="cart-line"><span>${escapeHtml(x.name)} × ${x.quantity}</span><span>${money(x.price*x.quantity)} <button data-remove="${x.productId}">Remove</button></span></div>`).join(""):`<p class="muted">Your bag is taking a little break. Add something you love.</p>`}${cart.length?`<div class="cart-total"><span>Total</span><span>${money(total)}</span></div><button class="primary-btn" id="checkoutBtn">Continue to checkout <span>↗</span></button>`:""}`);
 $("#modalContent").querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{cart=cart.filter(x=>x.productId!==b.dataset.remove);saveCart();cartModal()});
 if($("#checkoutBtn"))$("#checkoutBtn").onclick=()=>{if(!currentUser){closeModal();authModal();return}checkoutModal()};
}
function checkoutModal(){
 openModal(`<p class="eyebrow">ALMOST YOURS</p><h2>Delivery details.</h2><form id="checkoutForm"><div class="form-field"><label>Full name</label><input name="fullName" value="${escapeHtml(currentUser.name)}" required></div><div class="form-field"><label>Phone number</label><input name="phone" required></div><div class="form-field"><label>Address</label><input name="address" required></div><div class="form-field"><label>City</label><input name="city" required></div><div class="form-field"><label>Postal code</label><input name="postalCode" required></div><button class="primary-btn">Place order · ${money(cart.reduce((n,x)=>n+x.price*x.quantity,0))} <span>↗</span></button></form>`);
 $("#checkoutForm").onsubmit=async e=>{e.preventDefault();const shippingAddress=Object.fromEntries(new FormData(e.target));try{const order=await request("/orders",{method:"POST",body:JSON.stringify({items:cart.map(x=>({productId:x.productId,quantity:x.quantity})),shippingAddress})});cart=[];saveCart();closeModal();toast(`Order placed! #${order._id.slice(-6).toUpperCase()}`);loadProducts();showOrders()}catch(err){toast(err.message)}};
}
async function showOrders(){
 if(!currentUser){authModal();return}
 try{const orders=await request("/orders/mine");openModal(`<p class="eyebrow">YOUR QUICKCART ACTIVITY</p><h2>Your orders.</h2>${orders.length?orders.map(o=>`<div class="order-row"><b>Order #${o._id.slice(-6).toUpperCase()}</b> · ${new Date(o.createdAt).toLocaleDateString()}<p>${o.items.map(i=>`${escapeHtml(i.name)} × ${i.quantity}`).join(", ")}</p><b>${money(o.total)}</b> <span style="color:#bd7869">· ${o.status}</span></div>`).join(""):`<p class="muted">No orders yet. Your next favourite is waiting.</p>`}`)}catch(e){toast(e.message)}
}
async function loadAdmin(){
 if(currentUser?.role!=="admin")return;
 try{const orders=await request("/orders");$("#adminOrders").innerHTML=orders.length?orders.map(o=>`<div class="order-row"><b>#${o._id.slice(-6).toUpperCase()}</b> · ${escapeHtml(o.user?.name||"Customer")} · ${money(o.total)}<br><select data-status="${o._id}">${["Placed","Processing","Shipped","Delivered","Cancelled"].map(s=>`<option ${o.status===s?"selected":""}>${s}</option>`).join("")}</select></div>`).join(""):"<p class='muted'>No orders yet.</p>";$("#adminOrders").querySelectorAll("select").forEach(s=>s.onchange=async()=>{try{await request(`/orders/${s.dataset.status}/status`,{method:"PATCH",body:JSON.stringify({status:s.value})});toast("Order status updated.")}catch(e){toast(e.message)}})}catch(e){toast(e.message)}
}
$("#productForm").onsubmit=async e=>{e.preventDefault();try{const body=Object.fromEntries(new FormData(e.target));await request("/products",{method:"POST",body:JSON.stringify(body)});e.target.reset();toast("Product added.");loadProducts()}catch(err){toast(err.message)}};
$("#accountBtn").onclick=()=>currentUser?openModal(`<p class="eyebrow">YOUR ACCOUNT</p><h2>Hello, ${escapeHtml(currentUser.name)}.</h2><p class="muted">${escapeHtml(currentUser.email)} · ${currentUser.role}</p><button class="primary-btn" id="ordersBtn">Track my orders <span>↗</span></button><button class="outline-btn" id="logoutBtn" style="margin-top:12px">Sign out</button>`):authModal();
$("#modalContent").addEventListener("click",e=>{if(e.target.id==="ordersBtn")showOrders();if(e.target.id==="logoutBtn"){token="";currentUser=null;localStorage.removeItem("qc_token");localStorage.removeItem("qc_user");updateHeader();closeModal();toast("Signed out.")}});
$("#cartBtn").onclick=cartModal;$("#closeModal").onclick=closeModal;$("#modalOverlay").onclick=e=>{if(e.target.id==="modalOverlay")closeModal()};$("#searchInput").oninput=renderProducts;$("#refreshAdmin").onclick=loadAdmin;
function escapeHtml(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
updateHeader();loadProducts();
