
import { useEffect, useState } from 'react';
import ProjectList from './components/ProjectList.jsx';
import FilterBar from './components/FilterBar.jsx';
import projects from './data/projects.js';

const skills = [
  { name: 'HTML', description: 'Semantic structure and page content.' },
  { name: 'CSS', description: 'Layouts, styling, and visual design.' },
  { name: 'JavaScript', description: 'Interactive features and programming logic.' },
  { name: 'Responsive Design', description: 'Layouts for different screen sizes.' },
  { name: 'React', description: 'Reusable components and user interfaces.' },
  { name: 'Git and GitHub', description: 'Version control and project management.' }
];

const describeWeather = (code) => {
  if (code === 0) return 'Clear sky';
  if ([1, 2, 3].includes(code)) return 'Partly cloudy';
  if ([45, 48].includes(code)) return 'Fog';
  if ([51, 53, 55, 56, 57].includes(code)) return 'Drizzle';
  if ([61, 63, 65, 66, 67].includes(code)) return 'Rain';
  if ([71, 73, 75, 77].includes(code)) return 'Snow';
  if ([80, 81, 82].includes(code)) return 'Rain showers';
  if ([85, 86].includes(code)) return 'Snow showers';
  if ([95, 96, 99].includes(code)) return 'Thunderstorm';
  return 'Unknown conditions';
};

function PortfolioWeather() {
  const [cityInput, setCityInput] = useState('Seoul');
  const [cityQuery, setCityQuery] = useState('Seoul');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!cityQuery.trim()) return undefined;

    const controller = new AbortController();

    async function loadWeather() {
      setLoading(true);
      setError('');
      setWeather(null);

      try {
        const geoResponse = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityQuery)}&count=1&language=en&format=json`,
          { signal: controller.signal }
        );

        if (!geoResponse.ok) {
          throw new Error('Location search failed. Try again.');
        }

        const geoData = await geoResponse.json();

        if (!geoData.results?.length) {
          throw new Error('City not found. Check the spelling.');
        }

        const place = geoData.results[0];

        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,wind_speed_10m,weather_code&timezone=auto`;

        const weatherResponse = await fetch(weatherUrl, {
          signal: controller.signal
        });

        if (weatherResponse.status === 429) {
          throw new Error('Weather service rate limit reached. Try again later.');
        }

        if (!weatherResponse.ok) {
          throw new Error('Weather data could not be loaded.');
        }

        const data = await weatherResponse.json();

        setWeather({
          city: [place.name, place.country].filter(Boolean).join(', '),
          temperature: data.current.temperature_2m,
          wind: data.current.wind_speed_10m,
          description: describeWeather(data.current.weather_code)
        });
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Network error. Please try again.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadWeather();

    return () => controller.abort();
  }, [cityQuery]);

  function handleSubmit(event) {
    event.preventDefault();
    const nextCity = cityInput.trim();

    if (nextCity) {
      setCityQuery(nextCity);
    }
  }

  return (
    <section className="portfolio-extra" id="weather">
      <p className="section-number">04 / LIVE WEATHER</p>
      <h2>Weather Dashboard</h2>
      <p className="portfolio-extra-intro">
        A small React Effects project using the Open-Meteo API.
      </p>

      <form
        className="portfolio-form portfolio-weather-form"
        onSubmit={handleSubmit}
      >
        <label htmlFor="portfolio-city">City</label>

        <div className="portfolio-inline-controls">
          <input
            id="portfolio-city"
            value={cityInput}
            onChange={(event) => setCityInput(event.target.value)}
            placeholder="Enter a city"
          />

          <button type="submit" disabled={!cityInput.trim()}>
            Search
          </button>
        </div>
      </form>

      {loading && (
        <p className="portfolio-message" role="status">
          Loading weather…
        </p>
      )}

      {error && (
        <p className="portfolio-error" role="alert">
          {error}
        </p>
      )}

      {weather && (
        <div className="portfolio-weather-result" aria-live="polite">
          <div>
            <span className="portfolio-weather-city">
              {weather.city}
            </span>

            <strong className="portfolio-weather-temperature">
              {weather.temperature} °C
            </strong>

            <span>{weather.description}</span>
          </div>

          <div className="portfolio-weather-wind">
            Wind speed <strong>{weather.wind} km/h</strong>
          </div>
        </div>
      )}

      <p className="portfolio-extra-footnote">
        Current conditions by Open-Meteo · No API key required
      </p>
    </section>
  );
}

function PortfolioContactForm() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    message: ''
  });

  const [errors, setErrors] = useState({});
  const [submittedName, setSubmittedName] = useState('');

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: ''
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = {};

    if (!form.name.trim()) {
      nextErrors.name = 'Name is required.';
    }

    if (!form.email.trim()) {
      nextErrors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!form.message.trim()) {
      nextErrors.message = 'Message is required.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) return;

    setSubmittedName(form.name.trim());

    setForm({
      name: '',
      email: '',
      message: ''
    });
  }

  return (
    <section className="portfolio-extra" id="contact">
      <p className="section-number">05 / CONTACT</p>
      <h2>Send a Message</h2>

      <p className="portfolio-extra-intro">
        A controlled React form with field validation and a submission confirmation.
      </p>

      {submittedName ? (
        <div className="portfolio-success" role="status">
          <strong>Thank you, {submittedName}!</strong>

          <p>Your message passed the form validation.</p>

          <button
            type="button"
            onClick={() => setSubmittedName('')}
          >
            Send another message
          </button>
        </div>
      ) : (
        <form
          className="portfolio-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="portfolio-form-grid">
            <div>
              <label htmlFor="portfolio-contact-name">Name</label>

              <input
                id="portfolio-contact-name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Your name"
              />

              {errors.name && (
                <span className="portfolio-error">
                  {errors.name}
                </span>
              )}
            </div>

            <div>
              <label htmlFor="portfolio-contact-email">Email</label>

              <input
                id="portfolio-contact-email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
              />

              {errors.email && (
                <span className="portfolio-error">
                  {errors.email}
                </span>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="portfolio-contact-message">Message</label>

            <textarea
              id="portfolio-contact-message"
              name="message"
              rows="5"
              maxLength="300"
              value={form.message}
              onChange={handleChange}
              placeholder="Write your message…"
            />

            <span className="portfolio-character-count">
              {form.message.length} / 300
            </span>

            {errors.message && (
              <span className="portfolio-error">
                {errors.message}
              </span>
            )}
          </div>

          <button type="submit">Submit Message</button>

          <p className="portfolio-extra-footnote">
            Demo form only. It validates the details but does not send an email.
          </p>
        </form>
      )}
    </section>
  );
}

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [selectedTechnology, setSelectedTechnology] = useState('All');
  const [showMoreAbout, setShowMoreAbout] = useState(false);

  useEffect(() => {
    const previousTitle = document.title;

    document.title = 'Erdenetsogt Delgerbat | Portfolio';

    return () => {
      document.title = previousTitle;
    };
  }, []);

  const technologies = [
    ...new Set(projects.flatMap((project) => project.techStack))
  ].sort();

  const filteredProjects =
    selectedTechnology === 'All'
      ? projects
      : projects.filter((project) =>
          project.techStack.includes(selectedTechnology)
        );

  return (
    <div className={darkMode ? 'app dark' : 'app'}>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <header className="site-header">
        <nav className="navigation">
          <a className="brand" href="#home">
            Erdenetsogt <span>Delgerbat</span>
          </a>

          <div className="nav-links">
            <a href="#about">About</a>
            <a href="#skills">Skills</a>
            <a href="#projects">Projects</a>
            <a href="#weather">Weather</a>
            <a href="#contact">Contact</a>
          </div>

          <button
            className="theme-toggle"
            type="button"
            onClick={() => setDarkMode((current) => !current)}
            aria-pressed={darkMode}
          >
            {darkMode ? 'Light mode' : 'Dark mode'}
          </button>
        </nav>
      </header>

      <main id="main-content">
        <section className="hero" id="home">
          <div className="hero-copy">
            <p className="eyebrow">
              GACHON UNIVERSITY / COMPUTER ENGINEERING
            </p>

            <h1>
              Erdenetsogt<br />
              Delgerbat<span>.</span>
            </h1>

            <p className="hero-description">
              Computer Engineering student at Gachon University.
              This portfolio presents selected coursework and projects
              developed during my studies in web programming.
            </p>

            <div className="hero-actions">
              <a className="button-primary" href="#projects">
                Explore projects <span>↗</span>
              </a>

              <a className="underlined-link" href="#about">
                More about me
              </a>
            </div>
          </div>

          <aside className="profile-panel">
            <p className="panel-label">STUDENT PROFILE</p>
            <h2>Erdenetsogt Delgerbat</h2>

            <div className="profile-detail">
              <span>UNIVERSITY</span>
              <strong>Gachon University</strong>
            </div>

            <div className="profile-detail">
              <span>MAJOR</span>
              <strong>Computer Engineering</strong>
            </div>

            <div className="profile-detail">
              <span>FOCUS</span>
              <strong>Programming and technology</strong>
            </div>
          </aside>
        </section>

        <section className="fact-strip" aria-label="Portfolio overview">
          <div className="fact">
            <span className="fact-number">03</span>
            <div>
              <strong>Selected projects</strong>
              <span>Coursework and development</span>
            </div>
          </div>

          <div className="fact">
            <span className="fact-number">06</span>
            <div>
              <strong>Core skill areas</strong>
              <span>Web technologies and tools</span>
            </div>
          </div>

          <div className="fact">
            <span className="fact-number">01</span>
            <div>
              <strong>Team project</strong>
              <span>Collaborative development</span>
            </div>
          </div>
        </section>

        <section className="about-section" id="about">
          <div>
            <p className="section-number">01 / ABOUT</p>
            <h2>About me</h2>
          </div>

          <div className="section-content">
            <p>
              I am a Computer Engineering student at Gachon University,
              interested in programming, web development, and technology.
            </p>

            <p>
              Through my Web Programming coursework, I have been developing
              practical skills in HTML, CSS, JavaScript, and React.
              This portfolio brings together individual assignments and
              collaborative projects completed during my studies.
            </p>

            <button
              className="theme-toggle"
              type="button"
              onClick={() => setShowMoreAbout((current) => !current)}
              aria-expanded={showMoreAbout}
              aria-controls="about-extra"
            >
              {showMoreAbout ? 'Hide details' : 'Show more details'}
            </button>

            {showMoreAbout && (
              <p id="about-extra">
                This portfolio is updated as I complete new coursework and
                develop additional projects. It includes examples of my
                progress with interactive web applications and React state.
              </p>
            )}
          </div>
        </section>

        <section className="skills-section" id="skills">
          <p className="section-number">02 / SKILLS</p>
          <h2>Technologies and tools</h2>

          <div className="skills-grid">
            {skills.map((skill) => (
              <article className="skill-item" key={skill.name}>
                <strong>{skill.name}</strong>
                <p>{skill.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="featured-section">
          <div>
            <p className="section-number">FEATURED PROJECT</p>
            <h2>What's Cooking?</h2>
            <p>
              A collaborative recipe website developed with classmates,
              featuring recipe discovery, search, and favourites.
            </p>
          </div>

          <a
            className="featured-link"
            href="https://erdenetsogt-delgerbat.github.io/team-Project/"
            target="_blank"
            rel="noopener noreferrer"
          >
            View team project ↗
          </a>
        </section>

        <PortfolioWeather />

        <section className="projects-section" id="projects">
          <p className="section-number">03 / SELECTED WORK</p>
          <h2>Projects</h2>

          <FilterBar
            technologies={technologies}
            selectedTechnology={selectedTechnology}
            onTechnologyChange={setSelectedTechnology}
          />

          <ProjectList projects={filteredProjects} />
        </section>

        <PortfolioContactForm />
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <strong>Erdenetsogt Delgerbat</strong>

          <a
            href="https://github.com/ERDENETSOGT-DELGERBAT"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub Profile ↗
          </a>

          <span>© 2026</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
