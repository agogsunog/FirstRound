# Minimal secure runner for code execution
# This image is used by the API to run candidate code in isolation

FROM node:20-alpine

# Create non-root user
RUN addgroup -g 1001 runner && \
    adduser -D -u 1001 -G runner runner

# Install Python for Python code support
RUN apk add --no-cache python3

# Set up working directory
WORKDIR /sandbox

# Switch to non-root user
USER runner

# Default command (will be overridden)
CMD ["node", "-e", "console.log('Runner ready')"]

