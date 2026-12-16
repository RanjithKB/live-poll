# Bonus: one image. It builds the React app, then Bun serves the API and the built page.
FROM oven/bun:1
WORKDIR /app

# Copy the package lists first and install, so Docker caches this layer.
# Changing code later does not reinstall every package.
COPY package.json bun.lock ./
COPY server/package.json server/
COPY web/package.json web/
RUN bun install --frozen-lockfile

COPY . .
RUN bun run build

ENV NODE_ENV=production PORT=3000
EXPOSE 3000
WORKDIR /app/server
# Create or update the tables, then start the server.
CMD ["sh", "-c", "bun x drizzle-kit push --force && bun src/index.ts"]
