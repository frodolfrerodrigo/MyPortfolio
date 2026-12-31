/**
 * Lazo Portfolio Assistant (Local Rule-Based Knowledge Engine)
 * ---------------------------------------------------------------------------
 * Transparently operates on window.PORTFOLIO_DATA without pretending to call
 * an external AI API. Supports natural queries about background, skills,
 * projects, education, experience, resume, contact details, and local time.
 */
(function () {
  'use strict';

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function initAssistant(app) {
    var data = window.PORTFOLIO_DATA;
    if (!data) return;

    var toggleBtn = document.getElementById('aiToggleBtn');
    var panel = document.getElementById('aiPanel');
    var closeBtn = document.getElementById('aiCloseBtn');
    var clearBtn = document.getElementById('aiClearBtn');
    var messagesEl = document.getElementById('aiMessages');
    var form = document.getElementById('aiForm');
    var input = document.getElementById('aiInput');
    var suggestions = document.getElementById('aiSuggestions');

    if (!toggleBtn || !panel || !messagesEl || !form || !input) return;

    var isOpen = false;
    var hasWelcomed = false;

    function openPanel() {
      isOpen = true;
      panel.classList.remove('hidden');
      toggleBtn.setAttribute('aria-expanded', 'true');
      if (!hasWelcomed) {
        addWelcomeMessage();
        hasWelcomed = true;
      }
      setTimeout(function () {
        input.focus();
      }, 60);
    }

    function closePanel() {
      isOpen = false;
      panel.classList.add('hidden');
      toggleBtn.setAttribute('aria-expanded', 'false');
    }

    function scrollBottom() {
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function addWelcomeMessage() {
      appendBotMessage({
        html:
          '<p>Hi! I\'m <strong>Lazo\'s Portfolio Assistant</strong>. I run locally on Frodolfre\'s verified portfolio data (no external AI API connected).</p>' +
          '<p>Ask me about his <strong>programming languages</strong>, <strong>projects</strong>, <strong>education at STI Fairview</strong>, <strong>resume</strong>, or <strong>contact info</strong>.</p>',
        actions: [
          { label: 'Explore Resume', icon: 'ti-file-cv', run: function () { app.openResumeModal(); } },
          { label: 'View Projects', icon: 'ti-layout-grid', run: function () { closePanel(); app.scrollToSection('projects'); } }
        ]
      });
    }

    function appendUserMessage(text) {
      var div = document.createElement('div');
      div.className = 'ai-msg ai-msg--user';
      div.textContent = text;
      messagesEl.appendChild(div);
      scrollBottom();
    }

    function appendBotMessage(payload) {
      var div = document.createElement('div');
      div.className = 'ai-msg ai-msg--bot';
      div.innerHTML = payload.html;

      if (payload.actions && payload.actions.length) {
        var actionsWrap = document.createElement('div');
        actionsWrap.className = 'ai-msg-actions';
        payload.actions.forEach(function (act) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'ai-inline-action';
          btn.innerHTML = '<i class="ti ' + act.icon + '" aria-hidden="true"></i><span>' + escapeHtml(act.label) + '</span>';
          btn.addEventListener('click', act.run);
          actionsWrap.appendChild(btn);
        });
        div.appendChild(actionsWrap);
      }

      messagesEl.appendChild(div);
      scrollBottom();
    }

    function showTyping() {
      var typing = document.createElement('div');
      typing.className = 'ai-msg ai-msg--bot ai-typing';
      typing.setAttribute('aria-label', 'Assistant is typing');
      typing.innerHTML = '<span></span><span></span><span></span>';
      messagesEl.appendChild(typing);
      scrollBottom();
      return typing;
    }

    function buildResponse(rawQuery) {
      var q = rawQuery.toLowerCase().trim();
      var p = data.person;

      // 1. Specific project queries
      if (/\bsatti\b|\bmaster'?s\b/.test(q)) {
        var proj1 = data.projects[0];
        return {
          html:
            '<p><strong>' + escapeHtml(proj1.title) + '</strong> is a featured web application built with <strong>' + proj1.stack.join(', ') + '</strong>.</p>' +
            '<p>' + escapeHtml(proj1.details) + '</p>',
          actions: [
            { label: 'Inspect Project', icon: 'ti-eye', run: function () { closePanel(); app.openProjectModal(proj1.id); } }
          ]
        };
      }

      if (/\bsarjen\b/.test(q)) {
        var proj2 = data.projects[1];
        return {
          html:
            '<p><strong>' + escapeHtml(proj2.title) + '</strong> uses <strong>' + proj2.stack.join(', ') + '</strong>.</p>' +
            '<p>' + escapeHtml(proj2.details) + '</p>',
          actions: [
            { label: 'Inspect Project', icon: 'ti-eye', run: function () { closePanel(); app.openProjectModal(proj2.id); } }
          ]
        };
      }

      if (/\bmartease\b|\be-?commerce\b|\bcart\b/.test(q)) {
        var proj3 = data.projects[2];
        return {
          html:
            '<p><strong>' + escapeHtml(proj3.title) + '</strong> is an e-commerce web application built in <strong>Java</strong>.</p>' +
            '<p>' + escapeHtml(proj3.details) + '</p>',
          actions: [
            { label: 'Inspect Project', icon: 'ti-eye', run: function () { closePanel(); app.openProjectModal(proj3.id); } }
          ]
        };
      }

      if (/\brestaurant\b/.test(q)) {
        var proj4 = data.projects[3];
        return {
          html:
            '<p><strong>' + escapeHtml(proj4.title) + '</strong> is a <strong>Java</strong> ordering application.</p>' +
            '<p>' + escapeHtml(proj4.details) + '</p>',
          actions: [
            { label: 'Inspect Project', icon: 'ti-eye', run: function () { closePanel(); app.openProjectModal(proj4.id); } }
          ]
        };
      }

      // 2. Roadmap / unowned framework honesty check (React, Node, Python, Cloud, etc.)
      if (/\breact\b|\bnode(\.js)?\b|\bcloud\b/.test(q)) {
        return {
          html:
            '<p>Frodolfre does <strong>not</strong> claim mastery of React, Node.js, or Cloud Services yet — those are explicitly part of his <strong>Full Stack Developer learning roadmap</strong>.</p>' +
            '<p>Today, his active stack centers on <strong>HTML, CSS, JavaScript, PHP, Java, and C#</strong>.</p>',
          actions: [
            { label: 'View Skills & Roadmap', icon: 'ti-cpu', run: function () { closePanel(); app.scrollToSection('skills'); } }
          ]
        };
      }

      if (/\bpython\b|\btypescript\b|\bangular\b|\bvue\b|\brust\b|\bgolang\b/.test(q)) {
        return {
          html:
            '<p>That technology isn\'t listed among Frodolfre\'s current verified skills.</p>' +
            '<p>His verified languages and core technologies are <strong>HTML, CSS, JavaScript, PHP, Java, and C#</strong>, alongside UI Design, Editing, and Cyber Security basics.</p>'
        };
      }

      // 3. Specific verified skill queries
      for (var i = 0; i < data.skills.length; i++) {
        var s = data.skills[i];
        var skillPattern;
        if (s.id === 'csharp') {
          skillPattern = /(?:^|[\s,?.!])c#(?=$|[\s,?.!])|\bcsharp\b/;
        } else if (s.id === 'javascript') {
          skillPattern = /\bjavascript\b|\bjs\b/;
        } else {
          skillPattern = new RegExp('\\b' + s.name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b');
        }
        if (skillPattern.test(q) && q.length < 75 && !/\ball\b|\blanguages\b|\bskills\b|\btechnologies\b/.test(q)) {
          return {
            html:
              '<p>Yes — <strong>' + escapeHtml(s.name) + '</strong> is part of Frodolfre\'s ' + escapeHtml(s.categoryLabel) + ' skill set.</p>' +
              '<p>' + escapeHtml(s.usage) + '</p>',
            actions: [
              { label: 'See All Skills', icon: 'ti-cpu', run: function () { closePanel(); app.scrollToSection('skills'); } }
            ]
          };
        }
      }

      // 4. Programming languages
      if (/\blanguage|\bcode\b|\bcoding\b|\bprogram/.test(q)) {
        return {
          html:
            '<p>Frodolfre builds with these programming &amp; web languages:</p>' +
            '<ul>' +
            '<li><strong>Java</strong> — OOP apps, shopping cart, checkout &amp; restaurant ordering</li>' +
            '<li><strong>PHP</strong> — Server-side order processing &amp; real-time inventory sync</li>' +
            '<li><strong>HTML &amp; CSS</strong> — Semantic web architecture, responsive layouts &amp; theming</li>' +
            '<li><strong>JavaScript</strong> — Interactive client-side flows &amp; dynamic UI state</li>' +
            '<li><strong>C#</strong> — Object-oriented programming &amp; software coursework</li>' +
            '</ul>',
          actions: [
            { label: 'Explore Skills', icon: 'ti-cpu', run: function () { closePanel(); app.scrollToSection('skills'); } }
          ]
        };
      }

      // 5. Technologies & full skill set
      if (/\bskill|\btech|\bstack|\bknow\b|\bprofici/.test(q)) {
        return {
          html:
            '<p>Frodolfre\'s verified technical &amp; creative skills include:</p>' +
            '<ul>' +
            '<li><strong>Frontend:</strong> HTML, CSS, JavaScript</li>' +
            '<li><strong>Backend &amp; Languages:</strong> PHP, Java, C#</li>' +
            '<li><strong>Design &amp; Media:</strong> UI Design, Editing</li>' +
            '<li><strong>Security &amp; IT:</strong> Cyber Security</li>' +
            '</ul>' +
            '<p>Through his BSIT coursework at STI Fairview, he also practices database management, system analysis, networking, and information systems.</p>',
          actions: [
            { label: 'Jump to Skills', icon: 'ti-cpu', run: function () { closePanel(); app.scrollToSection('skills'); } }
          ]
        };
      }

      // 6. Projects overview
      if (/\bproject|\bbuilt|\bbuild|\bwork\b|\bapp\b|\bportfolio\b|\binventory\b|\border/.test(q)) {
        var list = data.projects.map(function (proj) {
          return '<li><strong>' + escapeHtml(proj.title) + '</strong> (' + escapeHtml(proj.stack.join(', ')) + ')</li>';
        }).join('');
        return {
          html:
            '<p>Frodolfre has built <strong>4 showcased applications</strong> across PHP Web Systems and Java:</p>' +
            '<ul>' + list + '</ul>' +
            '<p>Click below to explore interactive previews and details for each build.</p>',
          actions: [
            { label: 'Master\'s Satti', icon: 'ti-star', run: function () { closePanel(); app.openProjectModal('masters-satti'); } },
            { label: 'View All Projects', icon: 'ti-layout-grid', run: function () { closePanel(); app.scrollToSection('projects'); } }
          ]
        };
      }

      // 7. Resume / CV
      if (/\bresume|\bcv\b|\bdownload|\bpdf\b/.test(q)) {
        return {
          html:
            '<p>You can inspect Frodolfre\'s <strong>Interactive Resume</strong> directly in this browser — compiled live from his verified education, skills, and projects — and export a clean PDF via Print or download a standalone file.</p>',
          actions: [
            { label: 'Open Interactive Resume', icon: 'ti-file-cv', run: function () { closePanel(); app.openResumeModal(); } },
            { label: 'Print / Save PDF', icon: 'ti-printer', run: function () { closePanel(); app.printResume(); } }
          ]
        };
      }

      // 8. Education
      if (/\beducation|\bschool|\bcollege|\bsti\b|\bfairview|\bbsit|\bstudy|\bstudent|\bdegree/.test(q)) {
        return {
          html:
            '<p>Frodolfre is currently studying <strong>Bachelor of Science in Information Technology (BSIT)</strong> at <strong>STI Fairview</strong> in Quezon City, Philippines.</p>' +
            '<p>His studies focus on programming, database management, networking, web development, and information systems — strengthening his analytical thinking and problem-solving abilities.</p>',
          actions: [
            { label: 'View Journey Timeline', icon: 'ti-timeline', run: function () { closePanel(); app.scrollToSection('journey'); } }
          ]
        };
      }

      // 9. Experience
      if (/\bexperience|\bteam|\bintern|\bjob\b|\bbackground/.test(q)) {
        return {
          html:
            '<p>Frodolfre has gained practical hands-on experience through <strong>independent and team academic projects</strong> involving software development, database design, web development, and system analysis.</p>' +
            '<p>These builds include real-time PHP ordering/inventory systems (Master\'s Satti, Sarjen) and Java applications (MartEase, Restaurant Ordering System). He is open to internships and collaborative web projects.</p>',
          actions: [
            { label: 'Explore Journey', icon: 'ti-timeline', run: function () { closePanel(); app.scrollToSection('journey'); } }
          ]
        };
      }

      // 10. What makes him a good developer / Strengths / Goals
      if (/\bgood developer|\bstrength|\bwhy\b|\bhire|\bgoal|\bpassion|\binterest|\bfull.?stack/.test(q)) {
        return {
          html:
            '<p>What sets Frodolfre apart as an emerging developer:</p>' +
            '<ul>' +
            '<li><strong>Practical problem solver:</strong> Builds functional end-to-end systems like real-time ordering &amp; inventory platforms instead of toy snippets.</li>' +
            '<li><strong>Cross-discipline foundation:</strong> Combines PHP/JS web development, Java OOP logic, database design, and UI design awareness.</li>' +
            '<li><strong>Team-ready mindset:</strong> Experienced working both independently and collaboratively in team environments.</li>' +
            '<li><strong>Growth-focused:</strong> Actively progressing toward Full Stack Development (React, Node.js, databases, and cloud services).</li>' +
            '</ul>'
        };
      }

      // 11. Contact, Location, Socials, Time, Availability
      if (/\bcontact|\bemail|\bmail|\bphone|\bnumber|\breach|\bsocial|\binstagram|\bfacebook|\bdiscord|\bavailab|\breply/.test(q)) {
        return {
          html:
            '<p>Here\'s how to reach <strong>' + escapeHtml(p.fullName) + '</strong> (typically replies within 24 hours):</p>' +
            '<ul>' +
            '<li><strong>Email:</strong> ' + escapeHtml(p.contact.email) + '</li>' +
            '<li><strong>Phone:</strong> ' + escapeHtml(p.contact.phone) + '</li>' +
            '<li><strong>Location:</strong> ' + escapeHtml(p.location.city) + '</li>' +
            '<li><strong>Socials:</strong> Instagram (@the_pip5), Facebook, Discord</li>' +
            '</ul>',
          actions: [
            { label: 'Copy Email', icon: 'ti-copy', run: function () { app.copyText(p.contact.email, 'Email address'); } },
            { label: 'Contact Form', icon: 'ti-send', run: function () { closePanel(); app.scrollToSection('contact'); } }
          ]
        };
      }

      if (/\btime\b|\bclock\b|\btimezone|\bwhere\b|\blocation|\bquezon|\bphilippines/.test(q)) {
        var nowStr = app.getManilaTimeString();
        return {
          html:
            '<p>Frodolfre is based in <strong>' + escapeHtml(p.location.city) + '</strong> (UTC+8 / PHT).</p>' +
            '<p>His current local time is <strong>' + escapeHtml(nowStr) + '</strong>.</p>'
        };
      }

      // 12. Theme / Sunglasses / Terminal / Easter eggs
      if (/\btheme|\bdark|\blight|\bsunglasses|\beaster|\bterminal/.test(q)) {
        return {
          html:
            '<p>Fun detail: switching between <strong>Dark Mode</strong> and <strong>Light Mode</strong> swaps Frodolfre\'s hero portrait — he puts on sunglasses in Light Mode!</p>' +
            '<p>You can also try the <strong>Developer Terminal</strong> below (type <code>help</code> or <code>sunglasses</code>) or press <code>Ctrl + K</code> for the quick command palette.</p>',
          actions: [
            { label: 'Toggle Theme', icon: 'ti-sunglasses', run: function () { app.toggleTheme(); } },
            { label: 'Open Terminal', icon: 'ti-terminal-2', run: function () { closePanel(); app.focusTerminal(); } }
          ]
        };
      }

      // 13. About / Who / Greeting
      if (/\bwho\b|\babout|\bname\b|\blazo\b|\bfrodolfre|\bintro/.test(q)) {
        return {
          html:
            '<p><strong>' + escapeHtml(p.fullName) + '</strong> is a <strong>' + escapeHtml(p.primaryTitle) + '</strong> and BSIT student at <strong>STI Fairview</strong> in Quezon City, Philippines.</p>' +
            '<p>' + escapeHtml(p.bio) + '</p>',
          actions: [
            { label: 'About Section', icon: 'ti-user', run: function () { closePanel(); app.scrollToSection('about'); } }
          ]
        };
      }

      if (/^(hi|hello|hey|yo|good\s*(morning|afternoon|evening)|kumusta|musta)\b/.test(q)) {
        return {
          html:
            '<p>Hello! Welcome to <strong>' + escapeHtml(p.shortName) + '\'s</strong> portfolio. Feel free to ask about his programming languages, 4 projects, BSIT studies at STI Fairview, resume, or how to get in touch.</p>'
        };
      }

      // 14. Honest fallback
      return {
        html:
          '<p>I\'m a local rule-based portfolio guide, so I can best answer questions grounded in Frodolfre\'s actual portfolio:</p>' +
          '<ul>' +
          '<li>"What programming languages do you know?"</li>' +
          '<li>"Tell me about your projects" (or ask about Master\'s Satti, Sarjen, MartEase)</li>' +
          '<li>"Tell me about your education &amp; experience"</li>' +
          '<li>"How can I contact you?" or "Show your resume"</li>' +
          '</ul>'
      };
    }

    function handleQuestion(question) {
      var trimmed = question.trim();
      if (!trimmed) return;
      if (!isOpen) openPanel();
      appendUserMessage(trimmed);
      var typingEl = showTyping();
      var delay = 280 + Math.min(260, trimmed.length * 4);
      setTimeout(function () {
        typingEl.remove();
        appendBotMessage(buildResponse(trimmed));
      }, delay);
    }

    toggleBtn.addEventListener('click', function () {
      if (isOpen) closePanel(); else openPanel();
    });

    closeBtn.addEventListener('click', closePanel);

    clearBtn.addEventListener('click', function () {
      messagesEl.innerHTML = '';
      addWelcomeMessage();
      app.showToast('Assistant conversation reset', 'info');
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = input.value;
      input.value = '';
      handleQuestion(q);
    });

    if (suggestions) {
      suggestions.addEventListener('click', function (e) {
        var chip = e.target.closest('[data-ai-q]');
        if (!chip) return;
        handleQuestion(chip.getAttribute('data-ai-q'));
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen) {
        closePanel();
      }
    });

    // Expose controller on PortfolioApp
    app.openAssistant = function (prefillQuestion) {
      openPanel();
      if (prefillQuestion) {
        handleQuestion(prefillQuestion);
      }
    };
  }

  window.initPortfolioAssistant = initAssistant;
})();
