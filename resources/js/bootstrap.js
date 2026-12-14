import axios from 'axios';

window.axios = axios;

axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';
axios.defaults.xsrfCookieName = 'XSRF-TOKEN';
axios.defaults.xsrfHeaderName = 'X-XSRF-TOKEN';
axios.defaults.withXSRFToken = true;

// Laravel rotates the CSRF token when the session is regenerated.
// Read the current token from the XSRF-TOKEN cookie on every request
// instead of keeping the page-load token in a static header.
delete axios.defaults.headers.common['X-CSRF-TOKEN'];
