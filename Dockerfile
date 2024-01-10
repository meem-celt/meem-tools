# Use an official Node.js runtime as the base image
FROM node:20.9

# Set the working directory in the container
WORKDIR /app

# Copy package.json and package-lock.json to the working directory
# COPY package*.json ./
COPY package.json /app/package.json

RUN npm install -g npm@10.1.0

# Install project dependencies
RUN npm install -f

# link the angular cli globally
RUN npm link @angular/cli

#install typescript
# RUN npm install -g @typescript@8.4.8 -f

# Copy the rest of the application code to the working directory
COPY . /app/

# Build the Angular application
# RUN ng build

# Expose the port on which the Angular app will run
# EXPOSE 4200

# Start the Angular app
# CMD ["ng", "serve", "--host", "0.0.0.0", "--port", "4200"]
