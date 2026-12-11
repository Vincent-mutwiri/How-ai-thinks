# How AI Thinks - Educational Website

A React-based interactive educational website that teaches Grade 6 learners about how AI and large language models work.

## Features

- **Introduction**: Welcome section with AI guide "Allie"
- **Visual Tokens**: Interactive tokenization demonstration
- **Sentence Builder**: Word prediction game
- **Training vs Predicting**: Hands-on AI training simulation
- **Model vs Human**: Text identification challenge
- **Build-a-Bot**: Customizable AI personality based on training data
- **Glossary**: AI terminology definitions
- **Accessibility Features**: Text-to-speech, font size adjustment, high contrast mode

## Installation and Setup

### Prerequisites
- Node.js (version 18 or higher)
- npm or pnpm package manager

### Installation Steps

1. **Extract the project files**:
   ```bash
   tar -xzf how-ai-thinks-app.tar.gz
   cd how-ai-thinks-app
   ```

2. **Install dependencies**:
   ```bash
   npm install
   # or if you prefer pnpm
   pnpm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   # or
   pnpm run dev
   ```

4. **Open your browser** and navigate to `http://localhost:5173`

## Project Structure

```
how-ai-thinks-app/
├── public/                 # Static assets
├── src/
│   ├── assets/            # Images and other assets
│   ├── components/
│   │   └── ui/           # Pre-built UI components (shadcn/ui)
│   ├── hooks/            # Custom React hooks
│   ├── lib/              # Utility functions
│   ├── App.jsx           # Main application component
│   ├── App.css           # Application styles
│   ├── index.css         # Global styles
│   └── main.jsx          # Application entry point
├── index.html            # HTML template
├── package.json          # Project dependencies and scripts
└── vite.config.js        # Vite configuration
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Technologies Used

- **React 18** - Frontend framework
- **Vite** - Build tool and development server
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Pre-built accessible UI components
- **Lucide React** - Icon library

## Features Overview

### Interactive Sections

1. **Visual Tokens**: Type any sentence to see how AI breaks it into tokens
2. **Sentence Builder**: Guess the next word and compare with AI predictions
3. **Training vs Predicting**: Add training examples and see how AI learns
4. **Model vs Human**: Test your ability to distinguish AI-generated text
5. **Build-a-Bot**: Train AI on different topics and ask questions
6. **Glossary**: Learn important AI terminology

### Accessibility Features

- Text-to-speech toggle
- Font size adjustment (A+ / A-)
- High contrast mode
- Keyboard navigation support
- Screen reader friendly

## Customization

The website is built with modular components and can be easily customized:

- **Styling**: Modify `src/App.css` and Tailwind classes
- **Content**: Update text content in `src/App.jsx`
- **Features**: Add new sections by extending the navigation and content rendering
- **Colors**: Adjust the color scheme in the Tailwind configuration

## Deployment

To deploy the website:

1. **Build the project**:
   ```bash
   npm run build
   ```

2. **Deploy the `dist` folder** to your web server or hosting platform

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

This project is created for educational purposes. Feel free to modify and use for educational activities.

## Support

For questions or issues, please refer to the React and Vite documentation:
- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vitejs.dev/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)

