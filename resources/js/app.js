import { startCreateLink } from './create-link.js';
import { startShowSecret } from './show-secret.js';

// Every page loads this file, but each part belongs to one page.
if (document.getElementById('create-link')) startCreateLink();
if (document.getElementById('secret-text')) startShowSecret();
