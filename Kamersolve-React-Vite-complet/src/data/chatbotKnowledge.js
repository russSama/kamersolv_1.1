export const responses = {
  'comment poser un problème': 'Pour poser un problème, cliquez sur « + Proposer » dans le menu. Vous devrez être connecté. Remplissez le titre, la catégorie, la description et proposez une solution initiale.',
  'comment ajouter une solution': 'Ouvrez un problème, puis utilisez le champ « Ajouter une solution » en bas de la page. Votre solution sera visible immédiatement.',
  'quelles sont les catégories': 'Les catégories disponibles sont : Administration, Outils, Santé, Transport, Maison, Education, Petits boulots, Petite technique et Autre.',
  'comment créer un compte': 'Cliquez sur « Mon Compte ». Si vous n’êtes pas connecté, le formulaire d’inscription s’affichera. Remplissez votre nom, email et mot de passe.',
  'comment me connecter': 'Cliquez sur « Mon Compte » et utilisez votre email et votre mot de passe.',
  'comment me déconnecter': 'Ouvrez votre compte puis choisissez « Déconnexion ».',
  "j'ai oublié mon mot de passe": 'Les comptes sont gérés par le serveur. La récupération de mot de passe n’est pas encore disponible.',
  'comment rechercher un problème': 'Allez dans « Problèmes » et utilisez la barre de recherche. La recherche porte sur le titre, la description et la catégorie.',
  'comment partager un problème': 'Ouvrez un problème puis utilisez les boutons Facebook, Twitter ou WhatsApp.',
  'comment voir tous les problèmes': 'Cliquez sur « Problèmes » dans le menu de navigation.',
  "qu'est-ce que kamersolve": "Kamersolve est une plateforme collaborative où les utilisateurs partagent leurs problèmes du quotidien et proposent des solutions testées par la communauté.",
  'comment ça marche': 'Vous pouvez consulter les problèmes, proposer vos propres problèmes avec une solution initiale, ajouter des solutions et partager les problèmes.',
  'qui peut utiliser kamersolve': 'Tout le monde peut utiliser Kamersolve. Un compte gratuit est nécessaire pour participer.',
  'est-ce gratuit': 'Oui, Kamersolve est actuellement gratuit.',
  'mes données sont-elles sauvegardées': 'Oui. Les comptes, problèmes, solutions et réactions sont enregistrés dans la base de données du serveur.',
  'le site ne fonctionne pas': 'Essayez de rafraîchir la page. Si le problème persiste, videz le cache du navigateur.',
  'bonjour': 'Bonjour ! 👋 Comment puis-je vous aider avec Kamersolve ?',
  'salut': 'Salut ! 😊 Que puis-je faire pour vous ?',
  'aide': "Je peux vous aider avec :\n• créer un compte\n• poser un problème\n• ajouter une solution\n• rechercher un problème\n• partager sur les réseaux\n\nQue souhaitez-vous savoir ?",
  'merci': 'De rien ! 😊 N’hésitez pas si vous avez d’autres questions.'
};

export function generateResponse(input) {
  const message = input.toLowerCase().trim();
  for (const [key, value] of Object.entries(responses)) if (message.includes(key)) return value;
  return 'Je ne suis pas sûr de comprendre. Reformulez votre question ou tapez « aide » pour connaître mes possibilités.';
}
