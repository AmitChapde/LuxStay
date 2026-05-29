# Use a lightweight Node.js runtime image
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package files and install production dependencies only
COPY package*.json ./
RUN npm install --production

# Copy server source files
COPY . ./

# Use production mode
ENV NODE_ENV=production

# Expose default server port
EXPOSE 5000

# Start the server
CMD ["node", "src/server.js"]
