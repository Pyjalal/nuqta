import { render } from 'preact';
import '@fontsource/reem-kufi/400.css';
import '@fontsource/reem-kufi/500.css';
import '@fontsource/amiri/400.css';
import './styles/tokens.css';
import './styles/base.css';
import App from './app';
render(<App/>,document.getElementById('app')!);
