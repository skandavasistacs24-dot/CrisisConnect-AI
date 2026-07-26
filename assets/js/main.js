document.addEventListener('DOMContentLoaded', () => {
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      navLinks.classList.toggle('show');
      navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
      navLinks.style.flexDirection = 'column';
      navLinks.style.position = 'absolute';
      navLinks.style.top = '70px';
      navLinks.style.right = '1rem';
      navLinks.style.padding = '1rem';
      navLinks.style.borderRadius = '16px';
      navLinks.style.background = 'rgba(6, 15, 28, 0.97)';
      navLinks.style.border = '1px solid rgba(255,255,255,0.12)';
    });
  }

  const mapMarkers = document.querySelectorAll('.map-marker');
  const mapInfo = document.getElementById('mapInfo');

  mapMarkers.forEach((marker) => {
    marker.addEventListener('click', () => {
      if (mapInfo) {
        mapInfo.textContent = marker.getAttribute('data-info') || 'Detailed emergency information';
      }
    });
  });

  const requestForm = document.getElementById('requestForm');
  const aiPreview = document.getElementById('aiPreview');

  if (requestForm && aiPreview) {
    requestForm.addEventListener('submit', (event) => {
      event.preventDefault();
      aiPreview.innerHTML = `
        <h3>AI emergency classification</h3>
        <p><strong>Request received:</strong> Your report is being reviewed by the network.</p>
        <p><strong>Suggested resources:</strong> Emergency responders and nearby volunteers have been notified.</p>
      `;
    });
  }
});
