FROM node:18-alpine

WORKDIR /app

# Install dependencies first for Docker caching
COPY package.json package-lock.json* ./
RUN npm install

# Copy application logic
COPY . .

# Match internal Express definition
EXPOSE 6900

CMD ["npm", "start"]
