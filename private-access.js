import {initializeApp} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js';
import {getAuth,initializeAuth,browserSessionPersistence,sendSignInLinkToEmail,isSignInWithEmailLink,signInWithEmailLink,signOut} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js';
import {getFirestore,getDoc,doc} from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js';

export function privateAccess(app) {
  const customer = getAuth(app);
  const secondary = initializeApp(app.options, 'recipient');
  const auth = initializeAuth(secondary,{persistence:browserSessionPersistence});
  const guest = getFirestore(secondary);
  const prefix = 'remag-return-';
  const support = 'https://wa.me/233547850142';

  async function read(primary,collection,id) {
    await Promise.all([customer.authStateReady(),auth.authStateReady()]);
    const sessions = [];
    if (customer.currentUser && !customer.currentUser.isAnonymous) sessions.push(primary);
    if (auth.currentUser?.emailVerified) sessions.push(guest);
    for (const db of sessions) {
      try {
        const snapshot = await getDoc(doc(db,collection,id));
        return {db,snapshot};
      } catch (e) {
        if (e.code !== 'permission-denied') throw e;
      }
    }
    return null;
  }

  function prompt(container,kind,value,callback=null) {
    const finishing = !!callback;
    container.innerHTML = `<form class="recipient">
      <h2>${finishing?'Confirm your email':'Private access'}</h2>
      <p>${finishing?'Enter the email where you received this link.':'Use the email on your '+kind+'. Open the link in this browser. This signs you in with Firebase and may create a sign-in account.'}</p>
      <label>Email address<input name="email" autocomplete="email" required type="email" maxlength="254"></label>
      <button>${finishing?'Continue':'Email me a sign-in link'}</button>
      <p role="status" aria-live="polite"></p>
      <p>${kind==='order'&&!finishing?'<a href="client-dashboard.html">Sign in to your customer account</a> · ':''}<a href="${support}" rel="noreferrer">Contact the atelier</a></p>
    </form>`;
    const form = container.querySelector('form');
    const status = form.querySelector('[role=status]');
    const button = form.querySelector('button');
    form.onsubmit = async event => {
      event.preventDefault();
      if(button.disabled) return;
      const email = form.elements.email.value.trim();
      button.disabled=true;
      status.textContent=finishing?'Checking your link…':'Sending…';
      let key;
      try {
        if(finishing) {
          if(!isSignInWithEmailLink(auth,callback)) throw Error();
          const nonce=new URL(callback).searchParams.get('request');
          key=prefix+nonce;
          const route=JSON.parse(localStorage.getItem(key)||'null');
          if(!route || !Number.isFinite(route.until) || route.until<=Date.now() || !['order','document'].includes(route.kind)) {
            status.textContent='Open this link in the browser where you requested it, or request a new link.';
            return;
          }
          const credential = await signInWithEmailLink(auth,email,callback);
          if (!credential.user.emailVerified) {
            await signOut(auth);
            throw Error('Email verification required');
          }
          localStorage.removeItem(key);
          const target = new URL(route.kind==='order'?'/track-order.html':'/account.html',location.origin);
          target.searchParams.set(route.kind==='order'?'order':'token',route.value);
          location.replace(target.href);
          return;
        }
        const url = new URL('/verify.html',location.origin);
        const nonce=crypto.randomUUID();
        key=prefix+nonce;
        url.searchParams.set('request',nonce);
        for(const old of Object.keys(localStorage).filter(k=>k.startsWith(prefix))) {
          try { if(!(JSON.parse(localStorage.getItem(old)).until>Date.now())) localStorage.removeItem(old); }
          catch { localStorage.removeItem(old); }
        }
        localStorage.setItem(key,JSON.stringify({kind,value,until:Date.now()+1800000}));
        await sendSignInLinkToEmail(auth,email,{url:url.href,handleCodeInApp:true});
        status.textContent='Check your inbox and spam folder. Open the link in this browser within 30 minutes.';
        setTimeout(()=>{button.disabled=false;},60000);
      } catch {
        if(!finishing && key) { try { localStorage.removeItem(key); } catch {} }
        status.textContent=finishing?'Check your email address. If the link has expired, request a new link.':'We could not send a link. Try again later or contact the atelier.';
        button.disabled=false;
      }
    };
  }

  async function sessionControl() {
    await auth.authStateReady();
    if (!auth.currentUser) return;
    const button=document.createElement('button');
    button.textContent='End private session';
    button.className='end-private';
    button.onclick=async()=>{
      button.disabled=true;
      try {
        await signOut(auth);
        location.replace('/track-order.html');
      } catch {
        button.disabled=false;
        button.textContent='Could not sign out. Try again';
      }
    };
    document.querySelector('main').prepend(button);
  }
  return {read,prompt,sessionControl};
}
