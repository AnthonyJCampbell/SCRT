import { startCreateLink } from './create-link.js';

// Every page loads this file, but only the start page has the form.
if (document.getElementById('create-link')) startCreateLink();
