# Use an official Node runtime as a parent image
FROM node:20

# Set the working directory in the container
WORKDIR /usr/src/app

# Copy package.json and package-lock.json (if available)
COPY package*.json ./

# Install any needed packages specified in package.json
RUN npm install

# If you're using a build step, make sure it happens after npm install
# RUN npm run build

# Copy the rest of your application's code
COPY . .

# Make port 8000 available to the world outside this container
EXPOSE 3000

ENV PORT 3000

# Define environment variable
ENV NODE_ENV=production

# Build the app
RUN npm run build

# Run your app using CMD
CMD ["npm", "start"]