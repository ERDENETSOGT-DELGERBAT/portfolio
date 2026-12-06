import { useEffect, useMemo, useState } from 'react';
import {
  HashRouter,
  Link,
  NavLink,
  Outlet,
  Route,
  Routes,
  useLocation,
  useParams
} from 'react-router-dom';
import ProjectList from './components/ProjectList.jsx';
import FilterBar from './components/FilterBar.jsx';
import localProjects from './data/projects.js';
import useFetch from './hooks/useFetch.js';
import { COMMIT_LIMIT, GITHUB_USERNAME, REPOSITORY_LIMIT } from './data.js';

const API_ROOT = 'https://api.github.com';
const WEB_PROGRAMMING_ROOT = 'https://github.com/ERDENETSOGT-DELGERBAT/Web-Programming/tree/main/week%2015/node-projects';
const WEEK15_PAGE = 'https://erdenetsogt-delgerbat.github.io/Web-Programming/week%2015/';
const moneyDate = (value) => value ? new Date(value).toLocaleDateString() : 'Not available';

const extraStyles = `
.router-main{width:min(1160px,calc(100% - 64px));margin:36px auto 80px;min-height:58vh}
.router-layout .site-header{position:sticky;top:0;z-index:100}
.router-nav-active{color:var(--burgundy)!important}
.route-heading{margin:24px 0 32px}
.route-heading h1{font-size:clamp(36px,5vw,58px);letter-spacing:-2px;line-height:1.1;margin:8px 0 14px}
.route-lead{color:var(--muted);max-width:720px;line-height:1.8}
.route-panel{background:var(--surface);border:1px solid var(--line);padding:24px;margin:22px 0}
.route-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.github-card{display:flex;flex-direction:column;gap:10px;min-width:0;padding:20px;background:var(--surface);border:1px solid var(--line);color:var(--ink);transition:transform .15s,border-color .15s}
.github-card:hover{transform:translateY(-2px);border-color:var(--burgundy)}
.github-card h3{font-size:20px;margin:0;overflow-wrap:anywhere}
.github-card p{color:var(--muted);font-size:13px;line-height:1.7;margin:0;overflow-wrap:anywhere}
.github-meta{display:flex;flex-wrap:wrap;gap:7px;margin-top:auto}
.github-badge{padding:5px 9px;background:var(--surface-alt);color:var(--burgundy-dark);font-size:10px;font-weight:800}
.route-filter{display:flex;gap:12px;align-items:end;flex-wrap:wrap;margin:22px 0}
.route-filter label,.route-form label{display:block;font-size:11px;font-weight:800;margin-bottom:7px}
.route-filter select,.route-form input,.route-form textarea{width:100%;padding:12px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font:inherit}
.route-filter select{min-width:190px}
.route-form{display:grid;gap:16px;max-width:720px}
.route-form textarea{resize:vertical;min-height:140px}
.route-form button,.route-button{border:0;padding:12px 18px;background:var(--burgundy);color:#fff;font-weight:800;cursor:pointer;width:max-content}
.route-form button:disabled{opacity:.5;cursor:not-allowed}
.route-error{padding:13px;background:#fce9e8;color:#922b2b;border-left:4px solid #c13d3d}
.route-status{color:var(--muted);padding:18px 0}
.route-profile{display:flex;align-items:center;gap:24px;padding:24px;background:var(--surface-alt);margin:22px 0;flex-wrap:wrap}
.route-avatar{width:112px;height:112px;object-fit:cover;border-radius:50%;background:var(--surface)}
.route-profile h2{margin:0 0 7px}
.route-profile p{color:var(--muted);margin:5px 0}
.route-stats{display:flex;gap:20px;flex-wrap:wrap;margin-top:12px;font-size:12px}
.route-commits{display:grid;gap:10px;margin-top:16px}
.route-commit{border:1px solid var(--line);padding:14px;background:var(--surface)}
.route-commit p{margin:4px 0;color:var(--muted);font-size:12px;overflow-wrap:anywhere}
.route-footer{border-top:1px solid var(--line);padding:24px 0;color:var(--muted);font-size:11px;display:flex;justify-content:space-between;gap:18px;flex-wrap:wrap}
.route-contact-success{padding:18px;background:#e5f5eb;color:#1d6638}
.route-home-links{display:flex;gap:12px;flex-wrap:wrap;margin-top:26px}
.route-home-links a{padding:12px 16px;background:var(--burgundy);color:white;font-size:12px;font-weight:800}
.node-card-link{color:var(--ink);text-decoration:none}
.node-card-link:hover{border-color:var(--burgundy)}
.node-card-link .github-meta{margin-top:14px}
@media(max-width:680px){.router-main{width:calc(100% - 32px)}.route-grid{grid-template-columns:1fr}.router-main .hero{grid-template-columns:1fr;gap:28px;padding:50px 0}.router-main .hero h1{font-size:54px}.router-main .about-section{grid-template-columns:1fr;gap:20px}.nav-links{gap:12px;flex-wrap:wrap}.route-profile{align-items:flex-start}}
`;

function PageTitle({ title }) {
  const location = useLocation();
  useEffect(() => {
    document.title = `${title} | Erdenetsogt Delgerbat`;
    return () => { document.title = 'Erdenetsogt Delgerbat | Portfolio'; };
  }, [title, location.pathname]);
  return null;
}

function Layout({ darkMode, setDarkMode }) {
  return (
    <div className={darkMode ? 'app dark router-layout' : 'app router-layout'}>
      <style>{extraStyles}</style>
      <a className="skip-link" href="#route-main">Skip to content</a>
      <header className="site-header">
        <nav className="navigation" aria-label="Main navigation">
          <Link className="brand" to="/">Erdenetsogt <span>Delgerbat</span></Link>
          <div className="nav-links">
            <NavLink end to="/" className={({isActive}) => isActive ? 'router-nav-active' : ''}>Home</NavLink>
            <NavLink to="/about" className={({isActive}) => isActive ? 'router-nav-active' : ''}>About</NavLink>
            <NavLink to="/projects" className={({isActive}) => isActive ? 'router-nav-active' : ''}>Projects</NavLink>
            <NavLink to="/nodejs" className={({isActive}) => isActive ? 'router-nav-active' : ''}>Node.js</NavLink>
            <NavLink to="/contact" className={({isActive}) => isActive ? 'router-nav-active' : ''}>Contact</NavLink>
          </div>
          <button className="theme-toggle" type="button" onClick={() => setDarkMode(v => !v)} aria-pressed={darkMode}>
            {darkMode ? 'Light mode' : 'Dark mode'}
          </button>
        </nav>
      </header>
      <main id="route-main" className="router-main"><Outlet /></main>
      <footer className="router-main route-footer">
