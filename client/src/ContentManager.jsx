import { useState } from 'react';
import { FiPlus, FiTrash2, FiUpload, FiX } from 'react-icons/fi';

const emptyProject = { name: '', description: '', technologies: '', liveUrl: '', githubUrl: '' };
const emptyCertification = { name: '', issuer: '', date: '', file: '', fileName: '' };

function ContentManager({ content, status, onSave, onClose }) {
  const [tab, setTab] = useState('projects');
  const [skill, setSkill] = useState({ name: '', category: 'Programming Languages' });
  const [project, setProject] = useState(emptyProject);
  const [certification, setCertification] = useState(emptyCertification);
  const [error, setError] = useState('');

  function addSkill(event) {
    event.preventDefault();
    const name = skill.name.trim();
    const categoryName = skill.category.trim();
    if (!name || !categoryName) return;
    const existing = content.skills.categories.some((category) => category.name === categoryName);
    const categories = existing
      ? content.skills.categories.map((category) => category.name === categoryName
        ? { ...category, items: [...category.items, { name }] }
        : category)
      : [...content.skills.categories, { name: categoryName, items: [{ name }] }];
    onSave({ ...content, skills: { ...content.skills, categories } });
    setSkill({ ...skill, name: '' });
    setError('');
  }

  function removeSkill(categoryName, skillName) {
    const categories = content.skills.categories.map((category) => (
      category.name === categoryName
        ? { ...category, items: category.items.filter((item) => item.name !== skillName) }
        : category
    )).filter((category) => category.items.length);
    onSave({ ...content, skills: { ...content.skills, categories } });
  }

  function addProject(event) {
    event.preventDefault();
    if (!project.name.trim() || !project.description.trim()) {
      setError('Project name and description are required.');
      return;
    }
    const nextProject = {
      name: project.name.trim(),
      description: project.description.trim(),
      technologies: project.technologies.split(',').map((item) => item.trim()).filter(Boolean),
      liveUrl: project.liveUrl.trim() || null,
      githubUrl: project.githubUrl.trim() || null
    };
    onSave({ ...content, projects: [...content.projects, nextProject] });
    setProject(emptyProject);
    setError('');
  }

  function addCertification(event) {
    event.preventDefault();
    if (!certification.name.trim() || !certification.issuer.trim()) {
      setError('Certification name and issuer are required.');
      return;
    }
    onSave({
      ...content,
      certifications: [...content.certifications, {
        ...certification,
        name: certification.name.trim(),
        issuer: certification.issuer.trim(),
        date: certification.date.trim()
      }]
    });
    setCertification(emptyCertification);
    setError('');
  }

  function readCertificate(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!(file.type === 'application/pdf' || file.type.startsWith('image/'))) {
      setError('Choose a PDF or image file.');
      event.target.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Certificate files must be 2 MB or smaller for browser storage.');
      event.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setCertification((current) => ({ ...current, file: reader.result, fileName: file.name }));
      setError('');
    };
    reader.onerror = () => setError('Could not read the selected certificate file.');
    reader.readAsDataURL(file);
  }

  function exportContent() {
    const file = new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'pranay-portfolio-content.json';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="manager-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="manager-panel" role="dialog" aria-modal="true" aria-labelledby="manager-title">
        <div className="manager-heading">
          <div>
            <span>Portfolio editor</span>
            <h2 id="manager-title">Manage content</h2>
          </div>
          <button type="button" className="manager-close" aria-label="Close portfolio editor" onClick={onClose}><FiX /></button>
        </div>
        <p className="manager-note">Changes are saved only in this browser. Export your data to keep a backup; publishing changes to everyone still requires updating the site files and redeploying.</p>
        <div className="manager-tabs" role="tablist" aria-label="Content type">
          {['projects', 'certifications', 'skills'].map((item) => (
            <button type="button" role="tab" aria-selected={tab === item} className={tab === item ? 'selected' : ''} key={item} onClick={() => { setTab(item); setError(''); }}>
              {item[0].toUpperCase() + item.slice(1)}
            </button>
          ))}
        </div>

        {tab === 'projects' && (
          <div className="manager-content">
            <form className="manager-form" onSubmit={addProject}>
              <h3>Add a project</h3>
              <label>Project name<input value={project.name} onChange={(event) => setProject({ ...project, name: event.target.value })} required /></label>
              <label>Description<textarea value={project.description} onChange={(event) => setProject({ ...project, description: event.target.value })} required rows="3" /></label>
              <label>Technologies <small>Comma-separated</small><input value={project.technologies} onChange={(event) => setProject({ ...project, technologies: event.target.value })} placeholder="Java, Spring Boot, SQL" /></label>
              <div className="manager-form-row">
                <label>Live URL<input type="url" value={project.liveUrl} onChange={(event) => setProject({ ...project, liveUrl: event.target.value })} /></label>
                <label>GitHub URL<input type="url" value={project.githubUrl} onChange={(event) => setProject({ ...project, githubUrl: event.target.value })} /></label>
              </div>
              <button className="button primary" type="submit"><FiPlus /> Add project</button>
            </form>
            <div className="manager-list">
              <h3>Projects ({content.projects.length})</h3>
              {content.projects.map((item, index) => (
                <div className="manager-list-item" key={`${item.name}-${index}`}>
                  <span><b>{item.name}</b><small>{item.technologies.join(', ')}</small></span>
                  <button type="button" aria-label={`Delete ${item.name}`} onClick={() => onSave({ ...content, projects: content.projects.filter((_, itemIndex) => itemIndex !== index) })}><FiTrash2 /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'certifications' && (
          <div className="manager-content">
            <form className="manager-form" onSubmit={addCertification}>
              <h3>Add a certification</h3>
              <label>Certification name<input value={certification.name} onChange={(event) => setCertification({ ...certification, name: event.target.value })} required /></label>
              <div className="manager-form-row">
                <label>Issuer<input value={certification.issuer} onChange={(event) => setCertification({ ...certification, issuer: event.target.value })} required /></label>
                <label>Date earned<input value={certification.date} onChange={(event) => setCertification({ ...certification, date: event.target.value })} placeholder="Month YYYY" /></label>
              </div>
              <label className="manager-upload"><FiUpload /> Certificate file (PDF or image, up to 2 MB)<input type="file" accept="application/pdf,image/*" onChange={readCertificate} /></label>
              {certification.fileName && <small className="manager-file-name">Selected: {certification.fileName}</small>}
              <button className="button primary" type="submit"><FiPlus /> Add certification</button>
            </form>
            <div className="manager-list">
              <h3>Certifications ({content.certifications.length})</h3>
              {content.certifications.map((item, index) => (
                <div className="manager-list-item" key={`${item.name}-${index}`}>
                  <span><b>{item.name}</b><small>{item.issuer} · {item.date}</small></span>
                  <button type="button" aria-label={`Delete ${item.name}`} onClick={() => onSave({ ...content, certifications: content.certifications.filter((_, itemIndex) => itemIndex !== index) })}><FiTrash2 /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'skills' && (
          <div className="manager-content">
            <form className="manager-form" onSubmit={addSkill}>
              <h3>Add a skill</h3>
              <label>Skill name<input value={skill.name} onChange={(event) => setSkill({ ...skill, name: event.target.value })} required /></label>
              <label>Category<input value={skill.category} onChange={(event) => setSkill({ ...skill, category: event.target.value })} required /></label>
              <button className="button primary" type="submit"><FiPlus /> Add skill</button>
            </form>
            <div className="manager-list">
              <h3>Skills</h3>
              {content.skills.categories.flatMap((category) => category.items.map((item, index) => (
                <div className="manager-list-item" key={`${category.name}-${item.name}-${index}`}>
                  <span><b>{item.name}</b><small>{category.name}</small></span>
                  <button type="button" aria-label={`Delete ${item.name}`} onClick={() => removeSkill(category.name, item.name)}><FiTrash2 /></button>
                </div>
              )))}
            </div>
          </div>
        )}

        {error && <p className="manager-status error" role="alert">{error}</p>}
        {status && <p className="manager-status" role="status">{status}</p>}
        <div className="manager-footer">
          <button type="button" className="button ghost" onClick={exportContent}>Export content backup</button>
          <button type="button" className="button ghost" onClick={onClose}>Done</button>
        </div>
      </section>
    </div>
  );
}

export default ContentManager;
