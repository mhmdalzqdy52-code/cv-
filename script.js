document.addEventListener('DOMContentLoaded', () => {

    fetch('students.xml')
        .then(res => {
            if (!res.ok) throw new Error('Cannot load students.xml — status: ' + res.status);
            return res.text();
        })
        .then(xmlText => {
            const xml = new DOMParser().parseFromString(xmlText, 'application/xml');

            const parseErr = xml.querySelector('parsererror');
            if (parseErr) throw new Error('XML parse error');

            const std = xml.querySelector('STD');
            if (!std) throw new Error('No <STD> found in XML');

            // ── Helpers ────────────────────────────────────────────────
            const get    = tag => std.querySelector(tag)?.textContent.trim() ?? '—';
            const getAll = tag => [...std.querySelectorAll(tag)];

            // ── Read data from XML ─────────────────────────────────────
            const name       = get('NAME');
            const major      = get('MAJOR');
            const gpa        = get('GPA');
            const email      = get('EMAIL');
            const phone      = get('PHONE');
            const photo      = get('PHOTO');
            const stdId      = get('STD-ID');
            const year       = get('YEAR');
            const linkedin   = get('LINKEDIN');
            const summary    = get('SUMMARY');
            const degree     = get('DEGREE');
            const university = get('UNIVERSITY');
            const graduation = get('GRADUATION');
            const techSkills = getAll('TECHNICAL_SKILLS SKILL');
            const softSkills = getAll('PSKILL');
            const projects   = getAll('PROJECT');
            const jobs       = getAll('JOB');
            const languages  = getAll('LANGUAGE');

            // ── Header & meta ──────────────────────────────────────────
            document.title = name + ' — CV';
            
            const photoEl = document.getElementById('header-photo');
            if (photo && photo !== '—') {
                photoEl.src = photo;
                photoEl.style.display = 'block';
            }

            document.getElementById('header-name').textContent  = name;
            document.getElementById('header-title').textContent = major + ' Student';
            document.getElementById('footer-text').textContent  =
                `© ${new Date().getFullYear()} ${name.split(' ').slice(0,2).join(' ')} — Loaded from XML`;

            // ── Build & inject all sections ────────────────────────────
            const homeHtml = `
                <div class="page-section" id="page-home">
                    ${buildSummary(summary)}
                    ${buildContact(name, stdId, major, year, gpa, email, phone, linkedin)}
                </div>
            `;
            
            const educationHtml = `
                <div class="page-section" id="page-education">
                    ${buildEducation(degree, university, graduation)}
                    ${buildTechSkills(techSkills)}
                    ${buildSoftSkills(softSkills)}
                    ${buildLanguages(languages)}
                </div>
            `;

            const projectsHtml = `
                <div class="page-section" id="page-projects">
                    ${buildProjects(projects)}
                </div>
            `;

            const experienceHtml = `
                <div class="page-section" id="page-experience">
                    ${buildExperience(jobs)}
                </div>
            `;

            document.getElementById('cv-container').innerHTML = homeHtml + educationHtml + projectsHtml + experienceHtml;

            initAnimations();
            initRouting();
        })
        .catch(err => {
            console.error(err);
            document.getElementById('header-name').textContent  = '⚠️ Error Loading Data';
            document.getElementById('header-title').textContent = err.message;
            document.getElementById('cv-container').innerHTML =
                `<div class="section">
                    <h2>How to Fix</h2>
                    <div class="info-row">
                        <span class="info-label">Option 1</span>
                        <span class="info-value">Open via <strong>Live Server</strong> in VS Code</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Option 2</span>
                        <span class="info-value">Use <strong>index.php</strong> with XAMPP</span>
                    </div>
                    <div class="info-row">
                        <span class="info-label">Error</span>
                        <span class="info-value" style="color:var(--danger)">${err.message}</span>
                    </div>
                </div>`;
        });


    // ── Section Builders ──────────────────────────────────────────────

    function buildSummary(summary) {
        if (!summary || summary === '—') return '';
        return `
        <div class="section">
            <h2>Profile Summary</h2>
            <p class="summary-text">${summary}</p>
        </div>`;
    }

    function buildContact(name, id, major, year, gpa, email, phone, linkedin) {
        return `
        <div class="section">
            <h2>Contact Information</h2>
            <div class="info-row">
                <span class="info-label">Name</span>
                <span class="info-value">${name}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Student ID</span>
                <span class="info-value"><code>${id}</code></span>
            </div>
            <div class="info-row">
                <span class="info-label">Major</span>
                <span class="info-value">${major}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Year</span>
                <span class="info-value">Year ${year}</span>
            </div>
            <div class="info-row">
                <span class="info-label">GPA</span>
                <span class="info-value">
                    <span class="gpa-badge ${gpaClass(gpa)}">${gpa} <span class="gpa-scale">/ 4.0</span></span>
                </span>
            </div>
            <div class="info-row">
                <span class="info-label">Email</span>
                <span class="info-value"><a href="mailto:${email}">${email}</a></span>
            </div>
            <div class="info-row">
                <span class="info-label">Phone</span>
                <span class="info-value"><a href="tel:${phone}">${phone}</a></span>
            </div>
            <div class="info-row">
                <span class="info-label">LinkedIn</span>
                <span class="info-value">
                    <a href="${linkedin}" target="_blank" rel="noopener">View Profile ↗</a>
                </span>
            </div>
        </div>`;
    }

    function buildEducation(degree, university, graduation) {
        return `
        <div class="section">
            <h2>Education</h2>
            <div class="info-row">
                <span class="info-label">Degree</span>
                <span class="info-value">${degree}</span>
            </div>
            <div class="info-row">
                <span class="info-label">University</span>
                <span class="info-value">${university}</span>
            </div>
            <div class="info-row">
                <span class="info-label">Graduation</span>
                <span class="info-value">${graduation}</span>
            </div>
        </div>`;
    }

    function buildTechSkills(skills) {
        if (!skills.length) return '';
        const pills = skills.map(s => `<li>${s.textContent.trim()}</li>`).join('');
        return `
        <div class="section">
            <h2>Technical Skills</h2>
            <ul>${pills}</ul>
        </div>`;
    }

    function buildSoftSkills(skills) {
        if (!skills.length) return '';
        const items = skills.map(s =>
            `<div class="soft-skill-item">
                <span class="soft-skill-dot"></span>
                ${s.textContent.trim()}
             </div>`
        ).join('');
        return `
        <div class="section">
            <h2>Personal Skills</h2>
            <div class="soft-skills-grid">${items}</div>
        </div>`;
    }

    function buildProjects(projects) {
        if (!projects.length) return '';
        const cards = projects.map(p => {
            const title = p.querySelector('TITLE')?.textContent.trim() ?? '—';
            const desc  = p.querySelector('DESC')?.textContent.trim()  ?? '';
            return `
            <div class="project-card">
                <div class="project-title">${title}</div>
                <div class="project-desc">${desc}</div>
            </div>`;
        }).join('');
        return `
        <div class="section">
            <h2>Projects</h2>
            <div class="projects-grid">${cards}</div>
        </div>`;
    }

    function buildExperience(jobs) {
        if (!jobs.length) return '';
        const rows = jobs.map(j => {
            const title = j.querySelector('TITLE')?.textContent.trim() ?? '—';
            const desc  = j.querySelector('DESC')?.textContent.trim()  ?? '';
            return `
            <div class="info-row exp-row">
                <div>
                    <div class="exp-title">${title}</div>
                    <div class="exp-desc">${desc}</div>
                </div>
            </div>`;
        }).join('');
        return `
        <div class="section">
            <h2>Experience</h2>
            ${rows}
        </div>`;
    }

    function buildLanguages(languages) {
        if (!languages.length) return '';
        const rows = languages.map(l => {
            const lang  = l.querySelector('LANG')?.textContent.trim()  ?? '—';
            const level = l.querySelector('LEVEL')?.textContent.trim() ?? '—';
            const levelClass = level.toLowerCase().replace(' ', '-');
            return `
            <div class="lang-row">
                <span class="lang-name">${lang}</span>
                <span class="lang-level lang-${levelClass}">${level}</span>
            </div>`;
        }).join('');
        return `
        <div class="section">
            <h2>Languages</h2>
            <div class="languages-list">${rows}</div>
        </div>`;
    }

    // ── Utilities ──────────────────────────────────────────────────────

    function gpaClass(gpa) {
        const v = parseFloat(gpa);
        return v >= 3.5 ? 'gpa-high' : v >= 2.5 ? 'gpa-mid' : 'gpa-low';
    }

    function initAnimations() {
        const sections = document.querySelectorAll('.section');
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08 });

        sections.forEach((sec, i) => {
            sec.style.animationDelay = `${0.08 + i * 0.1}s`;
            observer.observe(sec);
        });

        const h1 = document.querySelector('header h1');
        if (h1) {
            h1.addEventListener('mousemove', e => {
                const x = (e.clientX / window.innerWidth  - 0.5) * 12;
                const y = (e.clientY / window.innerHeight - 0.5) * 12;
                h1.style.transform = `translate(${x}px, ${y}px) scale(1.03)`;
            });
            h1.addEventListener('mouseleave', () => {
                h1.style.transition = 'transform 0.5s ease';
                h1.style.transform  = 'translate(0, 0) scale(1)';
            });
        }
    }

    function initRouting() {
        const links = document.querySelectorAll('.nav-link');
        const pages = document.querySelectorAll('.page-section');

        function showPage(pageId) {
            pages.forEach(p => p.classList.remove('active'));
            links.forEach(l => l.classList.remove('active'));

            const targetPage = document.getElementById('page-' + pageId) || document.getElementById('page-home');
            const targetLink = document.querySelector(`.nav-link[data-page="${pageId}"]`) || document.querySelector('.nav-link[data-page="home"]');

            if (targetPage) targetPage.classList.add('active');
            if (targetLink) targetLink.classList.add('active');
            
            // Re-trigger animations for the active section
            const sections = targetPage.querySelectorAll('.section');
            sections.forEach(sec => {
                sec.classList.remove('visible');
                // Small delay to allow display:block to apply before animating
                setTimeout(() => sec.classList.add('visible'), 50);
            });
        }

        // Handle clicks
        links.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const pageId = link.getAttribute('data-page');
                window.location.hash = pageId;
                showPage(pageId);
            });
        });

        // Handle initial load and browser back/forward
        window.addEventListener('hashchange', () => {
            const hash = window.location.hash.substring(1) || 'home';
            showPage(hash);
        });

        // Initial setup
        const initialHash = window.location.hash.substring(1) || 'home';
        showPage(initialHash);
    }

});
