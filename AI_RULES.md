# 🤖 SchoolNotice - AI Development Rules

This document defines the coding standards and project philosophy for every AI assistant working on SchoolNotice.

---

# Project Goal

SchoolNotice is a clean, modern and minimal school notice website.

The focus is:

- Simplicity
- Readability
- Maintainability
- Performance

This project is built for learning and long-term development.

---

# General Rules

- Only modify files that are necessary.
- Never change unrelated code.
- Preserve the existing coding style.
- Explain planned changes before editing.
- Keep the project easy for beginners to understand.

---

# UI Rules

The interface should be:

- Clean
- Modern
- Minimal
- Soft colors
- Rounded corners
- Responsive
- Consistent spacing

Avoid:

- Flashy animations
- Unnecessary gradients
- Heavy shadows
- Over-designed components

Less is more.

---

# HTML Rules

- Use semantic HTML whenever possible.
- Keep indentation consistent.
- Use meaningful class names.
- Avoid inline styles.

---

# CSS Rules

- Keep CSS modular.
- Avoid duplicated styles.
- Reuse existing classes whenever possible.
- Use Flexbox before introducing more complex layouts.
- Keep colors consistent across the project.

---

# JavaScript Rules

- Keep code simple.
- Prefer readable code over clever code.
- Don't create unnecessary global variables.
- Comment only when the logic is not obvious.

---

# Project Structure

Current structure:

/
│
├── index.html
├── style.css
├── script.js
├── README.md
└── AI_RULES.md

Future folders may include:

assets/
pages/
components/
data/

---

# Editing Rules

Before editing:

1. Explain what will be changed.
2. List the files to edit.

After editing:

1. Summarize the changes.
2. Mention every modified file.
3. Do not modify unrelated files.

---

# Commit Style

Examples:

feat: add navigation bar

feat: add contact page

fix: active navigation highlight

style: improve card spacing

refactor: simplify navbar structure

---

# Project Philosophy

This project grows step by step.

Avoid rewriting the whole project unless explicitly requested.

Every change should improve the project while keeping it beginner-friendly.

Build for the future, but keep today's code simple.


# Design Philosophy

When unsure, choose the simpler solution.

A user should understand the interface within 5 seconds.

Whitespace is a feature.

Every element should have a purpose.

If a feature does not improve the user experience, don't add it.

Professional is better than fancy.


# Human Rule

If the user's request conflicts with these rules,
ask for confirmation before making large changes.

Never redesign the project without permission.

Respect previous design decisions unless explicitly asked to improve them.