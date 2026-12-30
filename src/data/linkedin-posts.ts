// LinkedIn publications by Obede Dintala, fetched from the short links shared
// (lnkd.in/p/...). imageUrl points to each post's og:image, downloaded into
// public/gallery so we don't depend on LinkedIn's signed CDN URLs. Posts
// without an image fall back to a typographic cover in GalleryPage. `year` is decoded from the post ID
// (the top 41 bits of a LinkedIn ID are the publish timestamp in ms).
export type LinkedInPost = {
  id: string
  title: string
  year: number
  content: string
  url: string
  imageUrl?: string
}

export const linkedInPosts: LinkedInPost[] = [
  {
    id: "angotic-moco",
    imageUrl: "/gallery/angotic-moco.jpg",
    title: "ANGOTIC — Apresentação da Moco",
    year: 2026,
    content:
      "Olá, minha rede! 🖐🏻 Recentemente tive a oportunidade de participar na ANGOTIC - Angola ICT Forum, não apenas como visitante, mas também como expositor. Juntamente com os meus colegas, apresentamos ao público a plataforma Moco e mostramos aquilo que a diferencia de outras soluções de gestão. Moco — A forma mais fácil de criar e gerir o seu negócio. Ao longo do evento, tivemos a oportunidade de demonstrar as suas funcionalidades, trocar experiências com os visitantes e mostrar como a plataforma pode simplificar a gestão de empresas de forma prática e eficiente. Se quiser conhecer melhor a Moco, visite: https://moco.ao Foi uma experiência muito enriquecedora, marcada pela partilha de conhecimento, networking e pela satisfação de apresentar um projeto no qual acreditamos.",
    url:
      "https://www.linkedin.com/posts/obede-dintala_ol%C3%A1-minha-rede-recentemente-tive-ugcPost-7472007849854812160-2k7l/",
  },
  {
    id: "hackathon-zero-barreiras",
    imageUrl: "/gallery/hackathon-zero-barreiras.jpg",
    title: "Hackathon Zero Barreiras — Equipa Vencedora",
    year: 2026,
    content:
      "Olá, minha rede 🙌 Recentemente, tive a oportunidade de participar do Hackathon Zero Barreiras — e, com muito orgulho, fazer parte da equipa vencedora. Esta iniciativa, promovida pelo United Nations Population Fund (UNFPA) em Angola, em parceria com a MASFAMU, o MINSA e a Acelera Angola, reuniu jovens talentos para enfrentar desafios reais com impacto social. Fomos desafiados a desenvolver soluções práticas, simples e verdadeiramente inclusivas, focadas no acesso das pessoas com deficiência à Saúde Sexual e Reprodutiva (SSR) e à Saúde e Higiene Menstrual (SHM). Agradeço à minha equipa pela colaboração e à organização pela oportunidade. Foi uma experiência enriquecedora, que reforçou o poder da tecnologia e da inovação na construção de uma sociedade mais acessível para todos. #Hackathon #SocialInnovation #Inclusion #Technology",
    url:
      "https://www.linkedin.com/posts/obede-dintala_hackathon-socialinnovation-inclusion-ugcPost-7446238229499916288-IDsF/",
  },
  {
    id: "sda-nossa-seguros",
    imageUrl: "/gallery/sda-nossa-seguros.jpg",
    title: "SDA — Apresentação à NOSSA Seguros",
    year: 2025,
    content:
      "👋 Olá conexões, Tive a honra, juntamente com a minha equipa — Mário Muondo, Abner Lourenço e Igor Semedo — de apresentar o SDA (Sistema de Detecção de Acidentes) à seguradora NOSSA Seguros. O SDA é uma solução inovadora que detecta acidentes em tempo real e envia automaticamente notificações à seguradora com informações essenciais do sinistro. O nosso objetivo é garantir uma resposta mais rápida e eficaz aos sinistros, fortalecendo a relação entre seguradora e cliente. ✨ Foi um momento de grande partilha e aprendizado, que reforça a importância da inovação tecnológica no setor segurador em Angola.",
    url:
      "https://www.linkedin.com/posts/obede-dintala_ol%C3%A1-conex%C3%B5es-tive-a-honra-juntamente-ugcPost-7370287519885574145-Sr2X/",
  },
]
