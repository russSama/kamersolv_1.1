// ===== Application Kamersolve =====
// Gestion des problèmes, solutions, comptes et partage

class KamersolveApp {
  constructor() {
    // Données stockées en localStorage
    this.problems = JSON.parse(localStorage.getItem('problems')) || [];
    this.users = JSON.parse(localStorage.getItem('users')) || [];
    this.currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
    this.solutions = JSON.parse(localStorage.getItem('solutions')) || {};

    // Initialisation des données par défaut
    if (this.problems.length === 0) {
      this.initializeDefaultProblems();
    }

    this.currentProblemId = null;
    this.init();
  }

  // Initialisation des problèmes par défaut
  initializeDefaultProblems() {
    const defaultProblems = [
      {
        id: 1,
        title: 'Retard dans l\'obtention du certificat de nationalité',
        category: 'Administration',
        description: 'J\'attends depuis 6 mois mon certificat de nationalité. Les délais sont très longs et je ne sais pas comment accélérer le processus.',
        solution: 'Contacter le centre communal de Douala, déposer une réclamation en ligne sur le portail du ministère, ou faire appel à une association partenaire.',
        author: 'Admin',
        date: new Date().toLocaleDateString('fr-FR'),
        solutionCount: 3
      },
      {
        id: 2,
        title: 'Problème de connexion internet instable',
        category: 'Petite technique',
        description: 'Ma connexion internet coupe régulièrement, ce qui m\'empêche de travailler correctement.',
        solution: 'Vérifier le routeur, redémarrer la box, contacter le fournisseur d\'accès, ou changer de forfait.',
        author: 'Admin',
        date: new Date().toLocaleDateString('fr-FR'),
        solutionCount: 5
      },
      {
        id: 3,
        title: 'Coût élevé des transports en commun',
        category: 'Transport',
        description: 'Les tarifs des transports augmentent constamment et c\'est devenu difficile pour les travailleurs.',
        solution: 'Utiliser les transports en commun en groupe, chercher des covoiturages, ou utiliser les motos-taxis.',
        author: 'Admin',
        date: new Date().toLocaleDateString('fr-FR'),
        solutionCount: 4
      },
      {
        id: 4,
        title: 'Accès difficile à l\'eau potable dans certains quartiers',
        category: 'Maison',
        description: 'Dans mon quartier, l\'eau n\'est disponible que quelques heures par jour.',
        solution: 'Installer des réservoirs d\'eau, utiliser des filtres, ou se regrouper avec les voisins pour une pétition.',
        author: 'Admin',
        date: new Date().toLocaleDateString('fr-FR'),
        solutionCount: 6
      },
      {
        id: 5,
        title: 'Trouver un emploi stable',
        category: 'Petits boulots',
        description: 'Difficile de trouver un emploi stable avec une bonne rémunération.',
        solution: 'Consulter les sites d\'emploi locaux, réseauter, suivre des formations, ou créer son propre business.',
        author: 'Admin',
        date: new Date().toLocaleDateString('fr-FR'),
        solutionCount: 8
      }
    ];

    this.problems = defaultProblems;
    localStorage.setItem('problems', JSON.stringify(this.problems));

    // Initialiser les solutions par défaut
    defaultProblems.forEach(problem => {
      this.solutions[problem.id] = [
        {
          author: 'Jean',
          text: 'J\'ai suivi cette solution et ça a marché pour moi !',
          date: '2025-01-10'
        },
        {
          author: 'Marie',
          text: 'Essayez aussi de contacter directement le ministère.',
          date: '2025-01-12'
        }
      ];
    });

    localStorage.setItem('solutions', JSON.stringify(this.solutions));
  }

  // Initialisation de l'application
  init() {
    this.setupEventListeners();
    this.displayHome();
    this.updateAuthUI();
  }

  // Configuration des écouteurs d'événements
  setupEventListeners() {
    // Navigation
    document.getElementById('navHome').addEventListener('click', (e) => {
      e.preventDefault();
      this.setActiveNav(e.target);
      this.displayHome();
      this.closeMobileMenu();
    });

    document.getElementById('navProblems').addEventListener('click', (e) => {
      e.preventDefault();
      this.setActiveNav(e.target);
      this.displayProblems();
      this.closeMobileMenu();
    });

    document.getElementById('navPropose').addEventListener('click', (e) => {
      e.preventDefault();
      this.setActiveNav(e.target);
      if (!this.currentUser) {
        this.showAuthModal();
      } else {
        this.displayForm();
      }
      this.closeMobileMenu();
    });

    document.getElementById('navAccount').addEventListener('click', (e) => {
      e.preventDefault();
      this.setActiveNav(e.target);
      if (this.currentUser) {
        this.showAccountMenu();
      } else {
        this.showAuthModal();
      }
      this.closeMobileMenu();
    });

    // Boutons d'ajout
    document.getElementById('heroAddBtn').addEventListener('click', () => {
      if (!this.currentUser) {
        this.showAuthModal();
      } else {
        this.displayForm();
      }
    });

    document.getElementById('allPro').addEventListener('click', () => {
      if (!this.currentUser) {
        this.showAuthModal();
      } else {
        this.displayForm();
      }
    });

    // Formulaire
    document.getElementById('submitPr').addEventListener('click', () => this.submitProblem());
    document.getElementById('cancelF').addEventListener('click', () => this.displayHome());

    // Modal d'authentification
    document.querySelector('.close-modal').addEventListener('click', () => this.closeAuthModal());
    document.getElementById('showSignup').addEventListener('click', (e) => {
      e.preventDefault();
      this.toggleAuthForms();
    });
    document.getElementById('showLogin').addEventListener('click', (e) => {
      e.preventDefault();
      this.toggleAuthForms();
    });

    document.getElementById('btnLogin').addEventListener('click', () => this.login());
    document.getElementById('btnSignup').addEventListener('click', () => this.signup());

    // Retour depuis la page de détail
    document.getElementById('backToList').addEventListener('click', () => this.displayProblems());

    // Partage
    document.getElementById('shareFB').addEventListener('click', () => this.shareProblem('facebook'));
    document.getElementById('shareTW').addEventListener('click', () => this.shareProblem('twitter'));
    document.getElementById('shareWA').addEventListener('click', () => this.shareProblem('whatsapp'));

    // Soumettre une solution
    document.getElementById('submitSolution').addEventListener('click', () => this.submitSolution());

    // Recherche
    document.getElementById('searchInput').addEventListener('input', (e) => this.filterProblems(e.target.value));

    // Navigation footer
    document.querySelectorAll('.footer-nav').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = e.target.dataset.target;
        this.showSection(target);
        this.closeMobileMenu();
      });
    });

    // Menu mobile
    document.querySelector('.menu_open').addEventListener('click', () => this.toggleMobileMenu());
    document.querySelector('.menu_close').addEventListener('click', () => this.toggleMobileMenu());
  }

  // Affichage de la page d'accueil
  displayHome() {
    this.showSection('homeSection');
    this.renderProblems(this.problems.slice(0, 6), 'problist');
  }

  // Affichage de tous les problèmes
  displayProblems() {
    this.showSection('problemsSection');
    this.renderProblems(this.problems, 'allpb');
  }

  // Affichage du formulaire
  displayForm() {
    this.showSection('formSection');
    document.getElementById('probTitle').value = '';
    document.getElementById('probdesc').value = '';
    document.getElementById('probSolution').value = '';
    document.getElementById('probCategory').value = 'Administration';
  }

  // Rendu des cartes de problèmes
  renderProblems(problems, containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';

    if (problems.length === 0) {
      container.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #999; padding: 2rem;">Aucun problème trouvé.</p>';
      return;
    }

    problems.forEach(problem => {
      const card = document.createElement('div');
      card.className = 'problem-card';
      const solutionCount = this.solutions[problem.id]?.length || 0;
      card.innerHTML = `
        <div class="category">${problem.category}</div>
        <h3>${problem.title}</h3>
        <p>${problem.description.substring(0, 100)}...</p>
        <div class="meta">
          <span>${problem.date}</span>
          <span class="solutions-count">${solutionCount} solution${solutionCount > 1 ? 's' : ''}</span>
        </div>
      `;
      card.addEventListener('click', () => this.displayProblemDetail(problem.id));
      container.appendChild(card);
    });
  }

  // Affichage du détail d'un problème
  displayProblemDetail(problemId) {
    this.currentProblemId = problemId;
    const problem = this.problems.find(p => p.id === problemId);

    if (!problem) return;

    const detailContent = document.getElementById('problemDetailContent');
    detailContent.innerHTML = `
      <div class="problem-detail-header">
        <div class="category">${problem.category}</div>
        <h2>${problem.title}</h2>
        <div class="meta">
          <p><strong>Auteur:</strong> ${problem.author} | <strong>Date:</strong> ${problem.date}</p>
        </div>
        <div class="description">
          <h4>Description du problème:</h4>
          <p>${problem.description}</p>
        </div>
        <div class="solution">
          <strong>Solution proposée:</strong>
          <p>${problem.solution}</p>
        </div>
      </div>
    `;

    this.renderSolutions(problemId);
    this.showSection('problemDetailSection');
  }

  // Rendu des solutions
  renderSolutions(problemId) {
    const solutionsList = document.getElementById('solutionsList');
    const solutions = this.solutions[problemId] || [];

    solutionsList.innerHTML = '';

    if (solutions.length === 0) {
      solutionsList.innerHTML = '<p style="color: #999;">Aucune solution proposée pour le moment.</p>';
      return;
    }

    solutions.forEach(solution => {
      const solutionDiv = document.createElement('div');
      solutionDiv.className = 'solution-item';
      solutionDiv.innerHTML = `
        <div class="author">👤 ${solution.author}</div>
        <div class="text">${solution.text}</div>
        <div class="date">${solution.date}</div>
      `;
      solutionsList.appendChild(solutionDiv);
    });
  }

  // bouton animation

  

  // Soumettre un problème
  submitProblem() {
    const title = document.getElementById('probTitle').value.trim();
    const category = document.getElementById('probCategory').value;
    const description = document.getElementById('probdesc').value.trim();
    const solution = document.getElementById('probSolution').value.trim();

    if (!title || !description || !solution) {
      alert('Veuillez remplir tous les champs.');
      return;
    }

    const newProblem = {
      id: Date.now(),
      title,
      category,
      description,
      solution,
      author: this.currentUser.name,
      date: new Date().toLocaleDateString('fr-FR'),
      solutionCount: 0
    };

    this.problems.unshift(newProblem);
    this.solutions[newProblem.id] = [];
    localStorage.setItem('problems', JSON.stringify(this.problems));
    localStorage.setItem('solutions', JSON.stringify(this.solutions));

    alert('Problème publié avec succès !');
    this.displayHome();
  }

  // Soumettre une solution
  submitSolution() {
    if (!this.currentUser) {
      this.showAuthModal();
      return;
    }

    const text = document.getElementById('newSolutionText').value.trim();

    if (!text) {
      alert('Veuillez entrer une solution.');
      return;
    }

    if (!this.solutions[this.currentProblemId]) {
      this.solutions[this.currentProblemId] = [];
    }

    this.solutions[this.currentProblemId].push({
      author: this.currentUser.name,
      text,
      date: new Date().toLocaleDateString('fr-FR')
    });

    localStorage.setItem('solutions', JSON.stringify(this.solutions));
    document.getElementById('newSolutionText').value = '';
    this.renderSolutions(this.currentProblemId);
    alert('Solution ajoutée avec succès !');
  }

  // Partage sur les réseaux sociaux
  shareProblem(platform) {
    const problem = this.problems.find(p => p.id === this.currentProblemId);
    if (!problem) return;

    const text = `Découvrez ce problème sur Kamersolve: "${problem.title}" - ${problem.description.substring(0, 50)}...`;
    const url = window.location.href;

    let shareUrl = '';

    switch (platform) {
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text)}`;
        break;
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
        break;
      case 'whatsapp':
        shareUrl = `https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`;
        break;
    }

    if (shareUrl) {
      window.open(shareUrl, '_blank', 'width=600,height=400');
    }
  }

  // Filtrage des problèmes
  filterProblems(searchTerm) {
    const filtered = this.problems.filter(problem =>
      problem.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      problem.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      problem.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    this.renderProblems(filtered, 'allpb');
  }

  // Affichage du modal d'authentification
  showAuthModal() {
    document.getElementById('authModal').classList.add('show');
    document.getElementById('loginForm').classList.remove('hidden');
    document.getElementById('signupForm').classList.add('hidden');
  }

  // Fermeture du modal d'authentification
  closeAuthModal() {
    document.getElementById('authModal').classList.remove('show');
  }

  // Basculer entre les formulaires de connexion et inscription
  toggleAuthForms() {
    document.getElementById('loginForm').classList.toggle('hidden');
    document.getElementById('signupForm').classList.toggle('hidden');
  }

  // Connexion
  login() {
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value.trim();

    if (!email || !password) {
      alert('Veuillez remplir tous les champs.');
      return;
    }

    const user = this.users.find(u => u.email === email && u.password === password);

    if (user) {
      this.currentUser = user;
      localStorage.setItem('currentUser', JSON.stringify(user));
      this.closeAuthModal();
      this.updateAuthUI();
      alert(`Bienvenue ${user.name} !`);
      this.displayHome();
    } else {
      alert('Email ou mot de passe incorrect.');
    }
  }

  // Inscription
  signup() {
    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value.trim();

    if (!name || !email || !password) {
      alert('Veuillez remplir tous les champs.');
      return;
    }

    if (this.users.find(u => u.email === email)) {
      alert('Cet email est déjà utilisé.');
      return;
    }

    const newUser = {
      id: Date.now(),
      name,
      email,
      password,
      createdAt: new Date().toLocaleDateString('fr-FR')
    };

    this.users.push(newUser);
    localStorage.setItem('users', JSON.stringify(this.users));

    this.currentUser = newUser;
    localStorage.setItem('currentUser', JSON.stringify(newUser));
    this.closeAuthModal();
    this.updateAuthUI();
    alert(`Compte créé avec succès ! Bienvenue ${name} !`);
    this.displayHome();
  }

  // Mise à jour de l'interface d'authentification
  updateAuthUI() {
    const navAccount = document.getElementById('navAccount');

    if (this.currentUser) {
      navAccount.textContent = `👤 ${this.currentUser.name}`;
    } else {
      navAccount.textContent = 'Mon Compte';
    }
  }

  // Affichage du menu de compte
  showAccountMenu() {
    const options = `Bienvenue ${this.currentUser.name}!\n\nOptions:\n1. Voir mon profil\n2. Mes problèmes\n3. Déconnexion`;
    const choice = prompt(options);

    if (choice === '3') {
      this.logout();
    }
  }

  // Déconnexion
  logout() {
    this.currentUser = null;
    localStorage.removeItem('currentUser');
    this.updateAuthUI();
    alert('Vous avez été déconnecté.');
    this.displayHome();
  }

  // Affichage d'une section
  showSection(sectionId) {
    document.querySelectorAll('main > section').forEach(section => {
      section.classList.add('hidden');
    });

    const section = document.getElementById(sectionId);
    if (section) {
      section.classList.remove('hidden');
    }

    this.closeMobileMenu();
  }

  // Met à jour la classe active sur les liens de navigation
  setActiveNav(el) {
    document.querySelectorAll('.nav a').forEach(a => a.classList.remove('active_link'));
    if (el && el.classList) el.classList.add('active_link');
  }

  // Basculer le menu mobile
  toggleMobileMenu() {
    const nav = document.querySelector('.nav');
    const menu = document.querySelector('.menu');
    const header = document.querySelector('header');

    nav.classList.toggle('show');
    menu.classList.toggle('active');
    header.classList.toggle('menu_active');
  }

  // Fermer le menu mobile
  closeMobileMenu() {
    const nav = document.querySelector('.nav');
    const menu = document.querySelector('.menu');
    const header = document.querySelector('header');

    if (!nav || !menu || !header) return;

    nav.classList.remove('show');
    menu.classList.remove('active');
    header.classList.remove('menu_active');
  }
}

// Initialisation de l'application au chargement de la page
document.addEventListener('DOMContentLoaded', () => {
  new KamersolveApp();
});
