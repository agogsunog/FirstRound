FROM node:20-alpine

WORKDIR /app

# Install dependencies for dockerode
RUN apk add --no-cache python3 make g++

COPY package*.json ./
RUN npm install

COPY . .

ENV NODE_ENV=development
EXPOSE 3001

CMD ["npm", "run", "dev"]

