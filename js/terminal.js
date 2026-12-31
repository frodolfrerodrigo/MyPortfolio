/**
 * Interactive Developer Terminal
 * ---------------------------------------------------------------------------
 * Supports portfolio exploration via CLI commands, Tab autocomplete,
 * Up/Down command history, clickable chips, and subtle Easter eggs.
 */
(function () {
  'use strict';

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function initTerminal(app) {
    var data = window.PORTFOLIO_DATA;
    if (!data) return;

    var output = document.getElementById('terminalOutput');
    var form = document.getElementById('terminalForm');
    var input = document.getElementById('terminalInput');
    var clearBtn = document.getElementById('terminalClearBtn');
    var windowEl = document.getElementById('terminalWindow');

    if (!output || !form || !input) return;

    var history = [];
    var historyIdx = -1;
    var knownCommands = [
      'help', 'whoami', 'about', 'skills', 'projects', 'education',
      'stats', 'contact', 'socials', 'resume', 'time', 'theme',
      'copy email', 'sunglasses', 'clear', 'coffee', 'sudo'
    ];

    function printLine(html, className) {
      var div = document.createElement('div');
      div.className = 'term-line' + (className ? ' ' + className : '');
      div.innerHTML = html;
      output.appendChild(div);
      output.scrollTop = output.scrollHeight;
    }

    function printBanner() {
      printLine('<span class="term-accent">LAZO.OS v2.6</span> <span class="term-muted">// Interactive Portfolio Shell — Frodolfre Rodrigo Lazo V</span>');
      printLine('<span class="term-muted">Type</span> <span class="term-success">help</span> <span class="term-muted">to list available commands, or press</span> <span class="term-warn">Tab</span> <span class="term-muted">to autocomplete.</span>');
    }

    function runCommand(raw) {
      var trimmed = raw.trim();
      if (!trimmed) return;

      history.push(trimmed);
      historyIdx = history.length;

      printLine(
        '<span class="term-prompt-tag">visitor@lazo:~$</span> <span class="term-cmd-echo">' +
          escapeHtml(trimmed) +
          '</span>'
      );

      var lower = trimmed.toLowerCase();
      var parts = lower.split(/\s+/);
      var cmd = parts[0];
      var arg = trimmed.slice(cmd.length).trim();

      if (lower === 'copy email') {
        app.copyText(data.person.contact.email, 'Email address');
        printLine('<span class="term-success">Copied:</span> ' + escapeHtml(data.person.contact.email));
        return;
      }

      switch (cmd) {
        case 'help':
          printLine('<span class="term-accent">Available commands:</span>');
          printLine('  <span class="term-success">about</span>          Personal bio, goals &amp; location');
          printLine('  <span class="term-success">whoami</span>         Quick developer identity');
          printLine('  <span class="term-success">skills</span>         Verified skills &amp; technical focus');
          printLine('  <span class="term-success">projects</span>       List projects (or <span class="term-warn">projects 1..4</span> to inspect)');
          printLine('  <span class="term-success">education</span>      BSIT studies at STI Fairview');
          printLine('  <span class="term-success">stats</span>          Verified portfolio statistics');
          printLine('  <span class="term-success">resume</span>         Open Interactive Resume modal');
          printLine('  <span class="term-success">contact</span>        Email, phone &amp; location (<span class="term-warn">copy email</span>)');
          printLine('  <span class="term-success">socials</span>        Instagram, Facebook &amp; Discord');
          printLine('  <span class="term-success">time</span>           Current local time in Quezon City (PHT)');
          printLine('  <span class="term-success">theme</span>          Toggle Dark / Light mode (<span class="term-warn">sunglasses</span>)');
          printLine('  <span class="term-success">ask &lt;query&gt;</span>    Ask the local AI Portfolio Assistant');
          printLine('  <span class="term-success">clear</span>          Clear terminal screen');
          break;

        case 'whoami':
          printLine(
            '<span class="term-success">frodolfre-rodrigo-lazo-v</span> — ' +
              escapeHtml(data.person.primaryTitle) +
              ' | BSIT @ STI Fairview | ' +
              escapeHtml(data.person.location.city)
          );
          break;

        case 'about':
          printLine('<span class="term-accent">Name:</span>     ' + escapeHtml(data.person.fullName));
          printLine('<span class="term-accent">Role:</span>     ' + escapeHtml(data.person.primaryTitle) + ' (Aspiring Full Stack Developer)');
          printLine('<span class="term-accent">Location:</span> ' + escapeHtml(data.person.location.city));
          printLine('<span class="term-muted">' + escapeHtml(data.person.bio) + '</span>');
          break;

        case 'skills':
          printLine('<span class="term-accent">Verified Technical Skills (' + data.skills.length + '):</span>');
          data.skills.forEach(function (s) {
            var padded = (s.name + '               ').slice(0, 16);
            printLine(
              '  <span class="term-cmd-echo">' + escapeHtml(padded) + '</span>' +
                '<span class="term-success">' + escapeHtml(s.categoryLabel) + '</span> ' +
                '<span class="term-muted">— ' + escapeHtml(s.usage) + '</span>'
            );
          });
          printLine('<span class="term-muted">Roadmap Goal: React, Node.js, Databases, Cloud Services</span>');
          break;

        case 'project':
        case 'projects':
        case 'open': {
          if (arg && /^[1-4]$/.test(arg)) {
            var idx = parseInt(arg, 10) - 1;
            var target = data.projects[idx];
            if (target) {
              printLine('<span class="term-success">Opening project modal:</span> ' + escapeHtml(target.title));
              app.openProjectModal(target.id);
              return;
            }
          }
          printLine('<span class="term-accent">Built Projects (' + data.projects.length + '):</span>');
          data.projects.forEach(function (proj, i) {
            printLine(
              '  <span class="term-warn">[' + (i + 1) + ']</span> <strong>' + escapeHtml(proj.title) + '</strong> ' +
                '<span class="term-muted">(' + escapeHtml(proj.stack.join(' · ')) + ')</span>'
            );
          });
          printLine('<span class="term-muted">Tip: run</span> <span class="term-success">projects 1</span> <span class="term-muted">through</span> <span class="term-success">projects 4</span> <span class="term-muted">to open the case study modal.</span>');
          break;
        }

        case 'education':
          printLine('<span class="term-accent">Degree:</span> Bachelor of Science in Information Technology (BSIT)');
          printLine('<span class="term-accent">School:</span> STI Fairview · Quezon City, Philippines');
          printLine('<span class="term-muted">Focus:  ' + escapeHtml(data.academicFoundations.join(', ')) + '</span>');
          break;

        case 'stats':
          printLine('<span class="term-accent">Verified Portfolio Metrics:</span>');
          data.stats.forEach(function (st) {
            printLine('  <span class="term-success">' + escapeHtml(st.value) + '</span> — ' + escapeHtml(st.label) + ' <span class="term-muted">(' + escapeHtml(st.detail) + ')</span>');
          });
          break;

        case 'contact':
          printLine('<span class="term-accent">Email:</span>    ' + escapeHtml(data.person.contact.email));
          printLine('<span class="term-accent">Phone:</span>    ' + escapeHtml(data.person.contact.phone));
          printLine('<span class="term-accent">Location:</span> ' + escapeHtml(data.person.location.city));
          printLine('<span class="term-muted">Status:   ' + escapeHtml(data.person.availability.responseTime) + ' · Run "copy email" to copy.</span>');
          break;

        case 'socials':
          printLine('<span class="term-accent">Social Profiles:</span>');
          data.person.socials.forEach(function (s) {
            printLine(
              '  <span class="term-success">' + escapeHtml(s.name) + '</span>: ' +
                '<a href="' + escapeHtml(s.url) + '" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;color:#93c5fd;">' +
                escapeHtml(s.url) + '</a>'
            );
          });
          break;

        case 'resume':
          printLine('<span class="term-success">Launching Interactive Resume viewer...</span>');
          app.openResumeModal();
          break;

        case 'time':
          printLine('<span class="term-accent">Quezon City, PH (UTC+8):</span> <span class="term-success">' + escapeHtml(app.getManilaTimeString()) + '</span>');
          break;

        case 'theme':
          if (arg === 'dark' || arg === 'light') {
            app.setTheme(arg, true);
            printLine('<span class="term-success">Theme switched to ' + escapeHtml(arg) + ' mode.</span>');
          } else {
            var next = app.toggleTheme();
            printLine('<span class="term-success">Theme toggled to ' + escapeHtml(next) + ' mode.</span>');
          }
          break;

        case 'sunglasses': {
          var mode = app.toggleTheme();
          printLine('<span class="term-warn">    _______   _______</span>');
          printLine('<span class="term-warn">  -|  ###  |-|  ###  |-</span>');
          printLine(
            mode === 'light'
              ? '<span class="term-success">Shades ON!</span> <span class="term-muted">Light mode activated — check the hero portrait!</span>'
              : '<span class="term-accent">Night Vision ON!</span> <span class="term-muted">Dark mode activated — sunglasses tucked away.</span>'
          );
          break;
        }

        case 'ask':
          if (!arg) {
            printLine('<span class="term-muted">Usage: ask &lt;your question&gt; — e.g. "ask what languages do you know?"</span>');
          } else {
            printLine('<span class="term-success">Forwarding query to Lazo Portfolio Assistant...</span>');
            app.openAssistant(arg);
          }
          break;

        case 'coffee':
          printLine('<span class="term-warn">Brewing virtual coffee...</span> <span class="term-muted">Ready to build PHP &amp; Java systems!</span>');
          break;

        case 'sudo':
          printLine('<span class="term-warn">Permission note:</span> <span class="term-muted">No root needed — Frodolfre is already open to internships &amp; collaborations! Run "contact".</span>');
          break;

        case 'clear':
          output.innerHTML = '';
          printBanner();
          break;

        default:
          printLine(
            '<span class="term-error">Command not found:</span> ' +
              escapeHtml(cmd) +
              ' <span class="term-muted">— type</span> <span class="term-success">help</span> <span class="term-muted">for available commands.</span>'
          );
      }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var value = input.value;
      input.value = '';
      runCommand(value);
    });

    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (historyIdx > 0) {
          historyIdx--;
          input.value = history[historyIdx];
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (historyIdx < history.length - 1) {
          historyIdx++;
          input.value = history[historyIdx];
        } else {
          historyIdx = history.length;
          input.value = '';
        }
      } else if (e.key === 'Tab') {
        e.preventDefault();
        var current = input.value.trim().toLowerCase();
        if (!current) return;
        var match = knownCommands.find(function (c) {
          return c.indexOf(current) === 0;
        });
        if (match) input.value = match;
      }
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        output.innerHTML = '';
        printBanner();
        input.focus();
      });
    }

    if (windowEl) {
      windowEl.addEventListener('click', function (e) {
        var chip = e.target.closest('[data-term-cmd]');
        if (chip) {
          runCommand(chip.getAttribute('data-term-cmd'));
          input.focus();
          return;
        }
        if (e.target.closest('a, button')) return;
        input.focus();
      });
    }

    printBanner();

    app.focusTerminal = function (optionalCommand) {
      app.scrollToSection('terminal');
      setTimeout(function () {
        input.focus();
        if (optionalCommand) runCommand(optionalCommand);
      }, 360);
    };

    app.terminalPrint = function (html) {
      printLine(html);
    };
  }

  window.initDeveloperTerminal = initTerminal;
})();
