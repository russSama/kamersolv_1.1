export function shareProblem(platform, problem) {
  const text = `Découvrez ce problème sur Kamersolve : "${problem.title}" - ${problem.description.substring(0, 50)}...`;
  const url = window.location.href;
  const encodedText = encodeURIComponent(text);
  const encodedUrl = encodeURIComponent(url);
  const links = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedText}`,
    twitter: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
    whatsapp: `https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`
  };
  if (links[platform]) window.open(links[platform], '_blank', 'width=600,height=400');
}
