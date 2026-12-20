FROM nginx:alpine

# Production nginx config (custom 404, security headers, caching, block probes).
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Serve only the public website files (keeps mockups/ops files out of the image).
COPY index.html 404.html /usr/share/nginx/html/
COPY contact/ /usr/share/nginx/html/contact/
COPY cookies/ /usr/share/nginx/html/cookies/
COPY terms/ /usr/share/nginx/html/terms/
COPY privacy/ /usr/share/nginx/html/privacy/
COPY accessibility/ /usr/share/nginx/html/accessibility/
COPY styles.css contact.css service-pages.css legal.css accessibility.css navigation.js reviews.js contact.js accessibility.js consent.js bg-video.js /usr/share/nginx/html/
COPY assets/ /usr/share/nginx/html/assets/
COPY services/ /usr/share/nginx/html/services/

EXPOSE 80
