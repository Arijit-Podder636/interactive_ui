// components.js
(function(){
  function renderNavbar(){
    return `
    <nav class="navbar navbar-expand-lg navbar-light bg-white shadow-sm">
      <div class="container">
        <a class="navbar-brand fw-bold" href="#">Interactive UI</a>
      </div>
    </nav>`;
  }


  function renderFooter(){
    const year = new Date().getFullYear();
    return `
    <footer class="bg-white mt-5 py-4 shadow-sm">
      <div class="container d-flex flex-column flex-md-row justify-content-between align-items-center">
        <div class="small">© ${year} Built with Passion • Powered by Imagination </div>
        <div class="small">🌐 Learn • Create • Innovate</div>
      </div>
    </footer>`;
  }

  document.addEventListener('DOMContentLoaded', function(){
    const navRoot = document.getElementById('navbar-root');
    const footRoot = document.getElementById('footer-root');
    if(navRoot) navRoot.innerHTML = renderNavbar();
    if(footRoot) footRoot.innerHTML = renderFooter();
  });
})();
