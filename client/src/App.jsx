import { useEffect, useState } from 'react';
import {
  FiArrowUp, FiGithub, FiLinkedin, FiMail, FiCopy, FiDownload, FiSettings,
  FiExternalLink, FiMapPin, FiCheckCircle
} from 'react-icons/fi';
import { FaJava, FaPython, FaReact, FaNodeJs, FaDatabase, FaGitAlt } from 'react-icons/fa';
import profile from './data/profile.json';
import skills from './data/skills.json';
import projects from './data/projects.json';
import certifications from './data/certifications.json';
import internships from './data/internships.json';
import education from './data/education.json';
import ContentManager from './ContentManager';

const navItems = [
  ['Home', 'home'], ['Education', 'education'], ['Certifications', 'certifications'], ['Trainings', 'experience'],
  ['Skills', 'skills'], ['Projects', 'projects'], ['Contact', 'contact']
];

const skillIcons = {
  'Java': <FaJava />, 'Python': <FaPython />, 'React.js': <FaReact />,
  'Node.js': <FaNodeJs />, 'SQL': <FaDatabase />, 'Git': <FaGitAlt />
};

function mergeMissingDefaultSkills(savedCategories) {
  const merged = skills.categories.map((defaultCategory) => {
    const savedCategory = savedCategories.find((category) => category.name === defaultCategory.name);
    if (!savedCategory) return defaultCategory;

    const itemsByName = new Map();
    [...savedCategory.items, ...defaultCategory.items].forEach((item) => {
      if (item?.name && !itemsByName.has(item.name)) itemsByName.set(item.name, item);
    });
    return { ...savedCategory, items: [...itemsByName.values()] };
  });

  const defaultNames = new Set(skills.categories.map((category) => category.name));
  savedCategories.forEach((category) => {
    if (!defaultNames.has(category.name)) merged.push(category);
  });
  return merged;
}

function Navbar({ active, onManage }) {
  return (
    <nav className="navbar">
      <a className="brand" href="#home">
        <span>PK</span>
        <b>Pranay Kumar</b>
      </a>
      <div className="nav-links">
        {navItems.map(([label, id]) => (
          <a key={id} href={`#${id}`} className={active === id ? 'active' : ''}>
            {label}
          </a>
        ))}
      </div>
      <button className="nav-settings" type="button" aria-label="Manage content" title="Manage content" onClick={onManage}>
        <FiSettings />
      </button>
    </nav>
  );
}

function SectionTitle({ eyebrow, title, text }) {
  return (
    <div className="section-heading">
      <span>{eyebrow}</span>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </div>
  );
}

function App() {
  const [active, setActive] = useState('home');
  const [showTop, setShowTop] = useState(false);
  const [typed, setTyped] = useState('');
  const [manageOpen, setManageOpen] = useState(false);
  const [managerStatus, setManagerStatus] = useState('');
  const [content, setContent] = useState({ skills, projects, certifications });
  const [copyStatus, setCopyStatus] = useState('');
  const [emailCopied, setEmailCopied] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('pranay-portfolio-content');
      if (!saved) return;
      const parsed = JSON.parse(saved);
      if (!parsed || !parsed.skills?.categories || !Array.isArray(parsed.projects) || !Array.isArray(parsed.certifications)) {
        setManagerStatus('Saved portfolio data is invalid. The default content is being shown.');
        return;
      }
      const migrated = parsed.skills?.defaultCategoriesMerged === true;
      const normalized = migrated
        ? parsed
        : {
            ...parsed,
            skills: {
              ...parsed.skills,
              defaultCategoriesMerged: true,
              categories: mergeMissingDefaultSkills(parsed.skills.categories)
            }
          };
      setContent(normalized);
      if (!migrated) window.localStorage.setItem('pranay-portfolio-content', JSON.stringify(normalized));
    } catch (error) {
      setManagerStatus('Could not load saved content from this browser.');
    }
  }, []);

  function saveContent(nextContent) {
    try {
      const normalized = {
        ...nextContent,
        skills: {
          ...nextContent.skills,
          defaultCategoriesMerged: true
        }
      };
      window.localStorage.setItem('pranay-portfolio-content', JSON.stringify(normalized));
      setContent(normalized);
      setManagerStatus('Changes saved in this browser.');
    } catch (error) {
      setManagerStatus('Could not save changes. The browser may be out of storage space.');
    }
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setEmailCopied(true);
      setCopyStatus('Email copied to clipboard.');
    } catch {
      setEmailCopied(false);
      setCopyStatus('Could not copy email. Please copy it manually.');
    }
  }

  useEffect(() => {
    const words = ['Software Developer', 'Java Developer'];
    let wordIndex = 0, charIndex = 0, deleting = false;
    const timer = setInterval(() => {
      const word = words[wordIndex];
      charIndex += deleting ? -1 : 1;
      setTyped(word.slice(0, charIndex));
      if (!deleting && charIndex === word.length) {
        deleting = true;
        setTimeout(() => {}, 900);
      } else if (deleting && charIndex === 0) {
        deleting = false;
        wordIndex = (wordIndex + 1) % words.length;
      }
    }, deleting ? 45 : 80);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setShowTop(window.scrollY > 600);
      const sections = navItems
        .map(([, id]) => document.getElementById(id))
        .filter(Boolean)
        .sort((first, second) => first.offsetTop - second.offsetTop);
      let current = 'home';
      sections.forEach((section) => {
        if (window.scrollY >= section.offsetTop - 180) current = section.id;
      });
      setActive(current);
    };
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('visible'));
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <Navbar active={active} onManage={() => setManageOpen(true)} />
      <main>
        <section id="home" className="hero">
          <div className="hero-orb orb-one" /><div className="hero-orb orb-two" />
          <div className="hero-grid">
            <div className="hero-copy reveal">
              <span className="availability"><i /> Available for opportunities</span>
              <p className="hero-kicker">Hello, I'm</p>
              <h1>{profile.name}</h1>
              <h2><span>{typed}</span><b className="cursor">|</b></h2>
              <p className="hero-summary">{profile.summary}</p>
              <div className="hero-actions">
                <a className="button primary" href="/assets/Pranay_Kumar_Resume.pdf" download="Pranay_Kumar_Resume.pdf">
                  <FiDownload /> Download Resume
                </a>
                <a className="button ghost" href="#contact"><FiMail /> Contact Me</a>
              </div>
              <div className="social-row">
                <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub"><FiGithub /></a>
                <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><FiLinkedin /></a>
                <a href={`mailto:${profile.email}`} aria-label="Email"><FiMail /></a>
              </div>
            </div>
            <div className="portrait-wrap reveal">
              <div className="portrait-ring">
                <img src="/assets/pranay-profile.png" alt="Pranay Kumar" />
              </div>
              <div className="float-card card-java"><FaJava /><span><b>Java</b><small>Developer</small></span></div>
              <div className="float-card card-software"><FiCheckCircle /><span><b>Software</b><small>Developer</small></span></div>
            </div>
          </div>
        </section>

        <section id="about" className="section">
          <div className="container about-grid reveal">
            <div className="about-copy">
              <SectionTitle eyebrow="Get to know me" title="About Me" />
              <p>{profile.about}</p>
              <p>I am especially interested in software development, Java applications, data-driven dashboards, cloud technologies, and secure systems.</p>
              <div className="info-grid">
                <div><span>Name</span><b>Kyasa Pranay Kumar</b></div>
                <div><span>Email</span><b>{profile.email}</b></div>
                <div><span>Location</span><b><FiMapPin /> India</b></div>
                <div><span>Focus</span><b>Software & Java</b></div>
              </div>
            </div>
          </div>
        </section>

        <section id="education" className="section section-tint">
          <div className="container">
            <SectionTitle eyebrow="Academic background" title="Education" />
            <div className="education-grid">
              {education.map((item) => (
                <article className="education-card reveal" key={item.degree}>
                  <div className="education-year">{item.duration}</div>
                  <h3>{item.degree}</h3>
                  <h4>{item.institution}</h4>
                  {item.branch && <p>{item.branch}</p>}
                  <div className="cgpa"><span>CGPA</span><b>{item.cgpa}</b></div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="skills" className="section">
          <div className="container">
            <SectionTitle eyebrow="My toolkit" title="Technical Skills" text="A growing collection of technologies I use to build, analyze, and deploy applications." />
            <div className="skills-grid">
              {content.skills.categories.map((category) => (
                <article className="skill-category reveal" key={category.name}>
                  <h3>{category.name}</h3>
                  <div className="skill-list">
                    {category.items.map((item) => (
                      <div className="skill-item" key={item.name}>
                        <span className="skill-icon">{skillIcons[item.name] || <FiCheckCircle />}</span>
                        <b>{item.name}</b>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="projects" className="section">
          <div className="container">
            <SectionTitle eyebrow="Selected work" title="Featured Projects" text="Real applications built around practical problems and modern technologies." />
            <div className="project-grid">
              {content.projects.map((project, index) => (
                <article className="project-card reveal" key={project.name}>
                  <div className={`project-visual visual-${index % 3}`}>
                    <div className="browser-bar"><i /><i /><i /></div>
                    <div className="project-window">
                      <span>{project.name.split(' ')[0]}</span>
                      <b>{project.name}</b>
                    </div>
                  </div>
                  <div className="project-content">
                    <div className="project-top"><span>Project 0{index + 1}</span></div>
                    <h3>{project.name}</h3>
                    <p>{project.description}</p>
                    <div className="tech-list">{project.technologies.map((tech) => <span key={tech}>{tech}</span>)}</div>
                    {project.features && <ul className="feature-list">{project.features.slice(0, 3).map((feature) => <li key={feature}>{feature}</li>)}</ul>}
                    <div className="project-actions">
                      {project.liveUrl && <a className="button primary" href={project.liveUrl} target="_blank" rel="noreferrer"><FiExternalLink /> Live Project</a>}
                      {project.githubUrl && <a className="button ghost" href={project.githubUrl} target="_blank" rel="noreferrer"><FiGithub /> GitHub</a>}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="certifications" className="section section-tint">
          <div className="container">
            <SectionTitle eyebrow="Verified credentials" title="Certifications" text="Official certificates earned and available to view." />
            <div className="cert-grid">
              {content.certifications.map((cert) => (
                <article className="cert-card reveal" key={cert.name}>
                  <div className="cert-logo">G</div>
                  <span className="cert-issuer">{cert.issuer}</span>
                  <h3>{cert.name}</h3>
                  <p>Issued {cert.date}</p>
                  {cert.file && <a href={cert.file} target="_blank" rel="noreferrer" className="button ghost"><FiExternalLink /> View Certificate</a>}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="experience" className="section">
          <div className="container">
            <SectionTitle eyebrow="My journey" title="Internships & Trainings" />
            <div className="timeline">
              {internships.map((item) => (
                <article className="timeline-card reveal" key={`${item.organization}-${item.role}`}>
                  <div className="timeline-dot" />
                  <div className="timeline-meta"><span>{item.duration}</span></div>
                  <h3>{item.role}</h3>
                  <h4>{item.organization}</h4>
                  <p>{item.description}</p>
                  <div className="tech-list">{item.technologies.map((tech) => <span key={tech}>{tech}</span>)}</div>
                  {item.certificate && <a href={item.certificate} target="_blank" rel="noreferrer" className="button ghost"><FiExternalLink /> View Certificate</a>}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="section contact-section">
          <div className="container">
            <SectionTitle eyebrow="Let's connect" title="Get In Touch" text="Have an opportunity or a project in mind? I'd love to hear from you." />
            <div className="contact-grid reveal">
              <aside className="contact-info">
                <h3>Contact Information</h3>
                <div className="contact-email">
                  <a href={`mailto:${profile.email}`}><span><FiMail /></span><div><small>Email</small><b>{profile.email}</b></div></a>
                  <button className="button ghost contact-copy" type="button" onClick={copyEmail}><FiCopy /> {emailCopied ? 'Copied!' : 'Copy email'}</button>
                  {copyStatus && <p className="contact-copy-status" aria-live="polite">{copyStatus}</p>}
                </div>
                <a href={profile.linkedin} target="_blank" rel="noopener noreferrer"><span><FiLinkedin /></span><div><small>LinkedIn</small><b>Pranay Kyasa</b></div></a>
                <a href={profile.github} target="_blank" rel="noopener noreferrer"><span><FiGithub /></span><div><small>GitHub</small><b>24r05a0525</b></div></a>
              </aside>
              <div className="contact-actions">
                <h3>Let's work together</h3>
                <p>Reach out directly by email or connect with me on LinkedIn. I look forward to hearing from you.</p>
                <div className="contact-showcase-fields">
                  <div className="contact-showcase-row">
                    <label>Name<input type="text" readOnly /></label>
                    <label>Email<input type="email" readOnly /></label>
                  </div>
                  <label>Subject<input type="text" readOnly /></label>
                  <label>Message<textarea rows="5" readOnly /></label>
                </div>
                <a className="button primary" href={`mailto:${profile.email}`}><FiMail /> Contact Me</a>
                <a className="button ghost" href={profile.linkedin} target="_blank" rel="noopener noreferrer"><FiLinkedin /> Connect on LinkedIn</a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="container footer-content">
          <div><b>Pranay Kumar</b><p>Software Developer | Java Developer</p></div>
          <div className="footer-links"><a href={profile.github} target="_blank" rel="noreferrer"><FiGithub /></a><a href={profile.linkedin} target="_blank" rel="noreferrer"><FiLinkedin /></a></div>
          <p>© {new Date().getFullYear()} Pranay Kumar.</p>
        </div>
      </footer>
      {showTop && <button className="back-top" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><FiArrowUp /></button>}
      {manageOpen && (
        <ContentManager
          content={content}
          status={managerStatus}
          onSave={saveContent}
          onClose={() => setManageOpen(false)}
        />
      )}
    </>
  );
}

export default App;
