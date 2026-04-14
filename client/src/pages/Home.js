import { Link } from "react-router-dom";

function Home() {
  return (
    <div>
      <div className="hero">
        <h1>Projet de Fin de Module</h1>
        <p className="hero-subtitle">Développement d’une dApp pour le TP 3</p>
        <p className="hero-mini">Solidity, Truffle, Ganache et ReactJS</p>
      </div>

      <div className="page-card">
        <h2 className="section-title">Sommaire des exercices</h2>
        <p className="muted-text">
          Cette application permet d’interagir avec les 8 smart contracts du TP3
          via une interface Web moderne connectée à Ganache.
        </p>

        <div className="home-grid">
          <Link to="/ex1" className="home-link-card">
            <h3>Exercice 1</h3>
            <p>Somme de deux nombres avec fonctions view et pure.</p>
          </Link>

          <Link to="/ex2" className="home-link-card">
            <h3>Exercice 2</h3>
            <p>Conversion de cryptomonnaies : Ether vers Wei.</p>
          </Link>

          <Link to="/ex3" className="home-link-card">
            <h3>Exercice 3</h3>
            <p>Traitement et comparaison des chaînes de caractères.</p>
          </Link>

          <Link to="/ex4" className="home-link-card">
            <h3>Exercice 4</h3>
            <p>Tester si un nombre est positif ou non.</p>
          </Link>

          <Link to="/ex5" className="home-link-card">
            <h3>Exercice 5</h3>
            <p>Vérification de la parité d’un nombre entier.</p>
          </Link>

          <Link to="/ex6" className="home-link-card">
            <h3>Exercice 6</h3>
            <p>Gestion dynamique d’un tableau et calcul de somme.</p>
          </Link>

          <Link to="/ex7" className="home-link-card">
            <h3>Exercice 7</h3>
            <p>Programmation orientée objet avec Forme et Rectangle.</p>
          </Link>

          <Link to="/ex8" className="home-link-card">
            <h3>Exercice 8</h3>
            <p>Paiement, msg.sender, msg.value et retrait du solde.</p>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Home;