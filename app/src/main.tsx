import { render } from 'preact';
import '@fontsource/reem-kufi/400.css';
import '@fontsource/reem-kufi/500.css';
import '@fontsource/amiri/400.css';
import './styles/tokens.css';
import './styles/base.css';
import './pixels';
import App from './app';
import { afterPaint } from './idle';
const start = () => render(<App/>, document.getElementById('app')!);
// Saved on the device, this script is ready before the frame in app.html has been drawn. Let the frame show first.
if (document.hidden || performance.getEntriesByType('paint').length) start(); else afterPaint(start);
