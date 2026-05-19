# Use lightweight Nginx web server
FROM nginx:alpine

# Copy all website files to nginx web folder
COPY . /usr/share/nginx/html

# Expose port 80
EXPOSE 80