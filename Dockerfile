FROM node:20-alpine

WORKDIR /app

# Copy dependency configuration
COPY package*.json ./

# Install dependencies cleanly
RUN npm ci || npm install

# Copy application source code
COPY . .

# Expose port 3000 for external container access
EXPOSE 3000

# Start the application on 0.0.0.0:3000 with strict port enforcement
CMD ["npm", "run", "dev"]
