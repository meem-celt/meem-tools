# Use an official Node.js runtime as the base image
FROM node:16.15.1

# Set the working directory in the container
WORKDIR /app

# Copy package.json and package-lock.json to the working directory
# COPY package*.json ./
COPY package.json /app/package.json

# Install Angular CLI globally
# RUN npm install -g @angular/cli
RUN npm install -g npm@8.11.0
RUN npm install -g @angular/cli@14.0.4

# Install project dependencies
RUN npm install -f

#install typescript
# RUN npm install -g @typescript@8.4.8 -f

# Copy the rest of the application code to the working directory
COPY . .

# Build the Angular application
# RUN ng build

# Expose the port on which the Angular app will run
# EXPOSE 4200

# Start the Angular app
# CMD ["ng", "serve", "--host", "0.0.0.0", "--port", "4200"]