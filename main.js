document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');

  // Show/hide password toggles
  const toggle = (btnId, inputId) => {
    const btn = document.getElementById(btnId);
    const inp = document.getElementById(inputId);
    if (!btn || !inp) return;
    btn.addEventListener('click', () => {
      if (inp.type === 'password') {
        inp.type = 'text';
        btn.innerHTML = '<i class="bi bi-eye-slash"></i>';
      } else {
        inp.type = 'password';
        btn.innerHTML = '<i class="bi bi-eye"></i>';
      }
    });
  };
  toggle('loginTogglePwd', 'loginPassword');
  toggle('regTogglePwd', 'regPassword');
  toggle('regTogglePwd2', 'regConfirmPassword');

  const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
  const showAlert = (container, type, message) => {
    const el = container;
    el.innerHTML = `<div class="alert alert-${type} alert-sm">${message}</div>`;
    setTimeout(() => (el.innerHTML = ''), 3500);
  };

  async function checkExistence({ username, email }) {
    try {
      const resp = await fetch('check_user.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          action: 'check',
          username: username || '',
          email: email || ''
        })
      });
      if (!resp.ok) throw new Error('Server returned ' + resp.status);
      const json = await resp.json();
      return json;
    } catch (err) {
      console.warn('PHP check failed, using fallback data:', err);
      const takenUsers = ['bruno', 'user1', 'admin'];
      const takenEmails = ['user1@gmail.com', 'admin@gmail.com'];
      return {
        usernameExists: username ? takenUsers.includes(username.trim().toLowerCase()) : false,
        emailExists: email ? takenEmails.includes(email.trim().toLowerCase()) : false
      };
    }
  }

  // Username live check
  const regUsername = document.getElementById('regUsername');
  const usernameCheckText = document.getElementById('usernameCheckText');
  let typingTimer;
  const delay = 300;

  regUsername && regUsername.addEventListener('keyup', () => {
    clearTimeout(typingTimer);
    const v = regUsername.value.trim();
    usernameCheckText.textContent = '';
    usernameCheckText.className = 'form-text small';
    if (!v || v.length < 3) return;
    usernameCheckText.textContent = 'Checking...';
    typingTimer = setTimeout(async () => {
      const result = await checkExistence({ username: v });
      if (result.usernameExists) {
        usernameCheckText.textContent = '❌ Username already taken';
        usernameCheckText.className = 'form-text small small-bad';
      } else {
        usernameCheckText.textContent = '✅ Username available';
        usernameCheckText.className = 'form-text small small-ok';
      }
    }, delay);
  });

  // Email blur check
  const regEmail = document.getElementById('regEmail');
  const emailCheckText = document.getElementById('emailCheckText');
  regEmail && regEmail.addEventListener('blur', async () => {
    const v = regEmail.value.trim();
    emailCheckText.textContent = '';
    emailCheckText.className = 'form-text small';
    if (!v || !isEmail(v)) return;
    emailCheckText.textContent = 'Checking...';
    const result = await checkExistence({ email: v });
    if (result.emailExists) {
      emailCheckText.textContent = '❌ Email already registered';
      emailCheckText.className = 'form-text small small-bad';
    } else {
      emailCheckText.textContent = '✅ Email available';
      emailCheckText.className = 'form-text small small-ok';
    }
  });

  // Register submit
  registerForm && registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const u = document.getElementById('regUsername').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const pwd = document.getElementById('regPassword').value;
    const cpwd = document.getElementById('regConfirmPassword').value;
    const alertPlace = document.getElementById('registerAlertPlaceholder');

    if (u.length < 3 || u.length > 20) {
      showAlert(alertPlace, 'danger', 'Username should be 3-20 chars.');
      return;
    }
    if (!isEmail(email)) {
      showAlert(alertPlace, 'danger', 'Enter a valid email.');
      return;
    }
    if (pwd.length < 8) {
      showAlert(alertPlace, 'danger', 'Password must be at least 8 characters.');
      return;
    }
    if (pwd !== cpwd) {
      showAlert(alertPlace, 'danger', 'Passwords do not match.');
      return;
    }

    const { usernameExists, emailExists } = await checkExistence({ username: u, email });
    if (usernameExists) {
      showAlert(alertPlace, 'danger', 'Username already taken — choose another.');
      return;
    }
    if (emailExists) {
      showAlert(alertPlace, 'danger', 'Email already registered — try login.');
      return;
    }

    showAlert(alertPlace, 'success', 'Account created (demo). Redirecting to login...');
    setTimeout(() => {
      registerForm.reset();
      const loginTab = document.querySelector('#login-tab');
      const bsTab = bootstrap.Tab.getOrCreateInstance(loginTab);
      bsTab.show();
    }, 1000);
  });

  // Login submit
  loginForm && loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const user = document.getElementById('loginUser').value.trim();
    const pwd = document.getElementById('loginPassword').value;
    const alertPlace = document.getElementById('loginAlertPlaceholder');

    if (!user) {
      showAlert(alertPlace, 'danger', 'Enter username or email');
      return;
    }
    if (!pwd) {
      showAlert(alertPlace, 'danger', 'Enter password');
      return;
    }

    showAlert(alertPlace, 'success', 'Login successful (demo). Preparing dashboard...');
    setTimeout(() => {
      document.getElementById('loginUser').value = '';
      document.getElementById('loginPassword').value = '';
    }, 900);
  });

  // Password-match live feedback
  const regPassword = document.getElementById('regPassword');
  const regConfirm = document.getElementById('regConfirmPassword');
  const confirmFeedback = document.getElementById('confirmFeedback');

  function checkMatch() {
    const p = regPassword.value;
    const q = regConfirm.value;
    if (!q) {
      confirmFeedback.innerHTML = '';
      confirmFeedback.className = 'form-text';
      return;
    }
    if (p === q) {
      confirmFeedback.innerHTML = '✅ Passwords match.';
      confirmFeedback.className = 'form-text text-success';
    } else {
      confirmFeedback.innerHTML = '❌ Passwords do not match.';
      confirmFeedback.className = 'form-text text-danger';
    }
  }
  if (regConfirm && regPassword) {
    regConfirm.addEventListener('input', checkMatch);
    regPassword.addEventListener('input', checkMatch);
  }

  // ----- Fake Google chooser demo -----
  const demoAccounts = [
    { name: "Guest", email: "user1@gmail.com", color: "#2d9cdb" },
    { name: "Demo User", email: "demo@gmail.com", color: "#6fbf73" },
    { name: "Test Account", email: "test123@gmail.com", color: "#a66ed8" }
  ];

  const demoCreds = {
    "user1@gmail.com": "user1pass",
    "demo@gmail.com": "demo1234",
    "test123@gmail.com": "test123"
  };

  function showChooser() {
    document.getElementById('fakeGoogleChooser').classList.remove('d-none');
    document.getElementById('fakeGoogleChooser').setAttribute('aria-hidden','false');
    renderAccountList();
  }

  function hideChooser() {
    document.getElementById('fakeGoogleChooser').classList.add('d-none');
    document.getElementById('fakeGoogleChooser').setAttribute('aria-hidden','true');
    hidePasswordStep();
    const loginTab = document.querySelector('#login-tab');
    if (loginTab) {
      const bsTab = bootstrap.Tab.getOrCreateInstance(loginTab);
      bsTab.show();
    }
  }

  function renderAccountList() {
    const list = document.getElementById('fgAccountList');
    list.innerHTML = '';

    demoAccounts.forEach(acc => {
      const item = document.createElement('div');
      item.className = 'fg-account';

      item.innerHTML = `
        <div class="fg-avatar" style="background:${acc.color}">
          ${acc.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <div class="fg-acc-name">${acc.name}</div>
          <div class="fg-acc-email">${acc.email}</div>
        </div>
      `;

      item.addEventListener('click', () => openPasswordStep(acc));
      list.appendChild(item);
    });

    const useAnother = document.getElementById('fgUseAnother');
    if (useAnother) {
      useAnother.onclick = () => {
        const email = prompt("Enter an email to use (demo):", "");
        if (!email) return;
        const acc = { name: email.split('@')[0], email: email, color: '#777' };
        demoAccounts.unshift(acc);
        renderAccountList(); // re-render to show new account
        openPasswordStep(acc);
      };
    }
  }


  function openPasswordStep(account) {
    document.getElementById('fgSelectedName').textContent = account.name;
    document.getElementById('fgSelectedEmail').textContent = account.email;
    const avatar = document.getElementById('fgSelectedAvatar');
    avatar.className = 'fg-avatar';
    avatar.style.background = account.color;
    avatar.textContent = account.name.charAt(0).toUpperCase();

    document.getElementById('fakeGoogleChooser').classList.add('d-none');
    document.getElementById('fgPasswordStep').classList.remove('d-none');
    document.getElementById('fgPassMsg').textContent = '';
    document.getElementById('fgPasswordInput').value = '';
  }


  function hidePasswordStep() {
    document.getElementById('fgPasswordStep').classList.add('d-none');
    document.getElementById('fakeGoogleChooser').classList.remove('d-none');
  }

  // Sign-In Handler
  document.getElementById('fgSignInBtn')?.addEventListener('click', () => {
    const email = document.getElementById('fgSelectedEmail').textContent;
    const pwd = document.getElementById('fgPasswordInput').value.trim();
    const msg = document.getElementById('fgPassMsg');

    if (!pwd) {
      msg.textContent = 'Please enter a password.';
      return;
    }

    const expected = demoCreds[email];
    if ((expected && pwd === expected) || !expected) {
      alert('✅ Signed in as ' + email + ' (demo)');
      hideChooser();
      setTimeout(() => {
        const loginTab = document.querySelector('#login-tab');
        if (loginTab) {
          const bsTab = bootstrap.Tab.getOrCreateInstance(loginTab);
          bsTab.show();
        }
        document.getElementById('loginUser').value = email;
        document.getElementById('loginPassword').value = '';
      }, 500);
    } else {
      msg.textContent = 'Incorrect password. Try again.';
    }
  });

  // Open chooser when Google login clicked
  document.querySelector('#googleLogin')?.addEventListener('click', (e) => {
    e.preventDefault();
    showChooser();
  });

  // Close chooser
  document.getElementById('fgCloseBtn')?.addEventListener('click', hideChooser);
  document.getElementById('fgCancelBtn')?.addEventListener('click', hideChooser);

  // Click outside to close
  document.getElementById('fakeGoogleChooser')?.addEventListener('click', (e) => {
    if (e.target === document.getElementById('fakeGoogleChooser')) {
      hideChooser();
    }
  });

  // Back button
  document.getElementById('fgBackBtn')?.addEventListener('click', () => {
    hidePasswordStep();
    document.getElementById('fakeGoogleChooser').classList.remove('d-none');
  });

});
