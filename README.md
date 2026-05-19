# TaskFlow — Smart To-Do Manager

![TaskFlow Banner](https://via.placeholder.com/1200x600/06060c/8b5cf6?text=TaskFlow+Smart+To-Do+Manager)

TaskFlow is a premium, state-driven To-Do List web application built with Vanilla JavaScript, HTML5, and CSS3. It features a modern dark glassmorphism UI, full CRUD functionality, persistent local storage, and advanced task management capabilities.

This project was built to demonstrate strong fundamentals in front-end web development, DOM manipulation, and modern UI/UX design principles.

## ✨ Features

- **Full CRUD Functionality**: Create, Read, Update, and Delete tasks dynamically.
- **Persistent Storage**: Uses `window.localStorage` to save state across browser sessions.
- **Advanced Filtering & Search**: Instantly filter tasks by Status (All, Active, Completed) or via the live text search bar.
- **Categorization & Priorities**: Organize tasks with categories (Work, Personal, Health, Study) and prioritize them (High, Normal, Low).
- **Dynamic Progress Bar**: Real-time visual feedback on completion percentage.
- **Gamification**: Confetti animations trigger upon task completion to create a rewarding user experience.
- **Modern UI/UX**: Premium dark glassmorphism design, smooth CSS animations, micro-interactions, and responsive layout for mobile & desktop.
- **Bulk Actions**: Easily "Complete All" or "Clear Done" tasks with a single click.

## 🛠️ Tech Stack

- **HTML5**: Semantic markup and accessibility (ARIA roles).
- **CSS3**: Custom variables (`:root`), flexbox/grid layouts, animations, transitions, and responsive media queries.
- **Vanilla JavaScript (ES6+)**:
  - Centralized State Management
  - Event Delegation for optimized performance
  - Array filtering and mapping
  - LocalStorage API integration

## 🚀 Getting Started

To run this project locally, simply clone the repository and open the `index.html` file in your browser. No build tools or package managers are required!

```bash
# Clone the repository
git clone https://github.com/your-username/taskflow.git

# Navigate to the project directory
cd taskflow

# Open index.html in your default browser
start index.html  # On Windows
open index.html   # On macOS
```

## 🧠 What I Learned

Building this project reinforced several core web development concepts:

1. **State Management in Vanilla JS**: Managing a single source of truth (`state` object) and ensuring the DOM re-renders to strictly reflect that state, mimicking concepts used in frameworks like React.
2. **Event Delegation**: Attaching a single event listener to a parent container (the task list) rather than individual buttons, significantly improving performance and memory usage.
3. **Data Persistence**: Serializing JavaScript objects to JSON to store in `localStorage`, and parsing them safely upon page load.
4. **Advanced CSS Styling**: Implementing complex UI techniques like `backdrop-filter` for glassmorphism, glowing inset shadows, and smooth keyframe animations.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/your-username/taskflow/issues).

## 📝 License

This project is open source and available under the [MIT License](LICENSE).
