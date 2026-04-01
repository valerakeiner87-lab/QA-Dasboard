# Use the official Node.js 20 image as a parent image
FROM node:20-slim

# Set the working directory in the container
WORKDIR /app

# Copy the package.json and package-lock.json files to the container
COPY package*.json ./

# Install the dependencies
RUN npm install

# Copy the rest of the application code to the container
COPY . .

# Build the Next.js application
RUN npm run build

# Ensure Next.js binds to all network interfaces (required for Docker/Hugging Face)
ENV HOSTNAME="0.0.0.0"
ENV PORT=3000

# Expose port 3000
EXPOSE 3000

# Start the Next.js application
CMD ["npm", "start"]
