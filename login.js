const users = JSON.parse(localStorage.getItem('users')||'[]');
const session = sessionStorage.getItem('user');
const loginCont=document.getElementById('login-container');
const main=document.getElementById('main-content');

if(!session){
  loginCont.innerHTML=`
  <div id="login-box">
  <h2>Login</h2>
  <label>Email</label><input id="lemail">
  <label>Password</label><input type="password" id="lpw">
  <button onclick="login()">Login</button>
  <button onclick="showSignup()" style="background:#11998e;margin-top:10px">Sign Up</button>
  <div id="login-err"></div></div>`; }

else {loginCont.style.display='none'; main.style.display='block';}

function login(){
 let e=document.getElementById('lemail').value, p=document.getElementById('lpw').value;
 const user=users.find(u=>u.email===e && u.pw===p);
 if(user){sessionStorage.setItem('user',e); loginCont.style.display='none'; main.style.display='block';}
 else document.getElementById('login-err').textContent='Invalid credentials.';
}
function showSignup(){
 loginCont.innerHTML=`<div id="login-box">
 <h2>Sign Up</h2><label>Email</label><input id="semail">
 <label>Password</label><input type="password" id="spw">
 <button onclick="signup()">Register</button>
 <button onclick="location.reload()" style="background:#667eea;">Back</button>
 <div id="login-err"></div></div>`;
}
function signup(){
 let e=document.getElementById('semail').value,p=document.getElementById('spw').value;
 users.push({email:e,pw:p}); localStorage.setItem('users',JSON.stringify(users));
 sessionStorage.setItem('user',e); loginCont.style.display='none'; main.style.display='block';
}
