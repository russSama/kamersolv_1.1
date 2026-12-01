// ===== Chatbot Module =====
class KamersolveCharbot {
  constructor() {
    this.chatbotToggle = document.getElementById('chatbotToggle');
    this.chatbotWidget = document.getElementById('chatbotWidget');
    this.chatbotMessages = document.getElementById('chatbotMessages');
    this.chatbotInput = document.getElementById('chatbotInput');
    this.sendChatbot = document.getElementById('sendChatbot');
    this.closeChatbot = document.getElementById('closeChatbot');
    
    this.isOpen = false;
    this.conversationHistory = [];
    
    this.init();
  }

  init() {
    // Événements
    this.chatbotToggle.addEventListener('click', () => this.toggleChatbot());
    this.closeChatbot.addEventListener('click', () => this.closeChatbotWindow());
    this.sendChatbot.addEventListener('click', () => this.sendMessage());
    this.chatbotInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        this.sendMessage();
      }
    });

    // Message de bienvenue
    this.addBotMessage('Bonjour! 👋 Je suis l\'assistant Kamersolve. Comment puis-je vous aider?');
  }

  toggleChatbot() {
    this.isOpen = !this.isOpen;
    if (this.isOpen) {
      this.chatbotWidget.classList.remove('hidden');
      this.chatbotInput.focus();
    } else {
      this.chatbotWidget.classList.add('hidden');
    }
  }

  closeChatbotWindow() {
    this.isOpen = false;
    this.chatbotWidget.classList.add('hidden');
  }

  sendMessage() {
    const message = this.chatbotInput.value.trim();
    if (!message) return;

    // Ajouter le message de l'utilisateur
    this.addUserMessage(message);
    this.chatbotInput.value = '';

    // Générer une réponse
    setTimeout(() => {
      const response = this.generateResponse(message);
      this.addBotMessage(response);
    }, 500);
  }

  addUserMessage(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'chatbot-message user';
    messageDiv.innerHTML = `<div class="message-content user">${this.escapeHtml(message)}</div>`;
    this.chatbotMessages.appendChild(messageDiv);
    this.scrollToBottom();
  }

  addBotMessage(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'chatbot-message bot';
    messageDiv.innerHTML = `<div class="message-content bot">${message}</div>`;
    this.chatbotMessages.appendChild(messageDiv);
    this.scrollToBottom();
  }

  scrollToBottom() {
    this.chatbotMessages.scrollTop = this.chatbotMessages.scrollHeight;
  }

  generateResponse(userMessage) {
    const message = userMessage.toLowerCase().trim();

    // Base de connaissances avec réponses
    const responses = {
      // Problèmes et solutions
      'comment poser un problème': 'Pour poser un problème, cliquez sur le bouton "+ Proposer" dans le menu de navigation. Vous devrez être connecté. Remplissez le titre, la catégorie, la description et proposez une solution initiale.',
      'comment ajouter une solution': 'Allez sur la page "Problèmes", cliquez sur un problème qui vous intéresse, puis remplissez le champ "Ajouter une solution" en bas de la page. Votre solution sera visible immédiatement.',
      'quelles sont les catégories': 'Les catégories disponibles sont: Administration, Outils, Santé, Transport, Maison, Education, Petits boulots, Petite technique, et Autre.',
      
      // Compte et authentification
      'comment créer un compte': 'Cliquez sur "Mon Compte" dans le menu. Si vous n\'êtes pas connecté, un formulaire d\'inscription s\'affichera. Remplissez votre nom, email et mot de passe.',
      'comment me connecter': 'Cliquez sur "Mon Compte" et utilisez vos identifiants (email et mot de passe) pour vous connecter.',
      'comment me déconnecter': 'Cliquez sur votre nom (affiché en haut à droite) et sélectionnez "Déconnexion".',
      'j\'ai oublié mon mot de passe': 'Actuellement, les mots de passe sont stockés localement. Vous pouvez créer un nouveau compte avec un autre email ou réinitialiser vos données en vidant le cache de votre navigateur.',
      
      // Navigation et fonctionnalités
      'comment rechercher un problème': 'Allez sur la page "Problèmes" et utilisez la barre de recherche en haut. Vous pouvez chercher par titre, description ou catégorie.',
      'comment partager un problème': 'Ouvrez un problème, puis cliquez sur les boutons de partage (Facebook, Twitter, WhatsApp) en bas de la page.',
      'comment voir tous les problèmes': 'Cliquez sur "Problèmes" dans le menu de navigation pour voir la liste complète de tous les problèmes.',
      
      // À propos et aide
      'qu\'est-ce que kamersolve': 'Kamersolve est une plateforme collaborative où les utilisateurs partagent leurs problèmes du quotidien et proposent des solutions testées par la communauté. C\'est un espace d\'entraide et de débrouille positive.',
      'comment ça marche': 'Vous pouvez consulter les problèmes existants, ajouter vos propres problèmes avec une solution initiale, proposer des solutions à d\'autres problèmes, et partager sur les réseaux sociaux.',
      'qui peut utiliser kamersolve': 'Tout le monde! Vous devez simplement créer un compte gratuit pour participer.',
      'est-ce gratuit': 'Oui, Kamersolve est entièrement gratuit et ouvert à tous.',
      
      // Problèmes techniques
      'mes données sont-elles sauvegardées': 'Oui, vos données sont sauvegardées localement dans votre navigateur. Elles persisteront même si vous fermez l\'onglet.',
      'comment supprimer mon compte': 'Vous pouvez vider le cache de votre navigateur pour réinitialiser toutes les données.',
      'le site ne fonctionne pas': 'Essayez de rafraîchir la page (F5 ou Ctrl+R). Si le problème persiste, videz le cache de votre navigateur.',
      
      // Accueil
      'bonjour': 'Bonjour! 👋 Comment puis-je vous aider avec Kamersolve?',
      'salut': 'Salut! 😊 Que puis-je faire pour vous?',
      'aide': 'Je peux vous aider avec:\n• Comment créer un compte\n• Comment poser un problème\n• Comment ajouter une solution\n• Comment rechercher un problème\n• Comment partager sur les réseaux\n• Et bien d\'autres questions!\n\nQue souhaitez-vous savoir?',
      'merci': 'De rien! 😊 N\'hésitez pas si vous avez d\'autres questions.',
      'oui': 'Parfait! Que puis-je faire d\'autre pour vous?',
      'non': 'D\'accord. Y a-t-il autre chose que je peux faire pour vous?',
    };

    // Chercher une correspondance exacte ou partielle
    for (const [key, value] of Object.entries(responses)) {
      if (message.includes(key)) {
        return value;
      }
    }

    // Réponse par défaut si aucune correspondance
    const defaultResponses = [
      'Je ne suis pas sûr de comprendre votre question. Pouvez-vous reformuler?',
      'Hmm, je n\'ai pas trouvé de réponse à cette question. Essayez de demander comment créer un compte, poser un problème, ou partager une solution.',
      'Désolé, je ne peux pas répondre à cela. Tapez "aide" pour voir ce que je peux faire.',
      'Je ne suis pas certain. Avez-vous d\'autres questions sur Kamersolve?',
    ];

    return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// Initialiser le chatbot au chargement
document.addEventListener('DOMContentLoaded', () => {
  new KamersolveCharbot();
});
