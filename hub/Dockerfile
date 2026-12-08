FROM node:24-slim AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .

ARG VITE_WP_API_BASE
ENV VITE_WP_API_BASE=$VITE_WP_API_BASE

# Optional live Agent World source. Leave unset for the clearly labelled
# Preview sample data on the public hub.
ARG VITE_NEVATAL_AGENT_STATE_URL
ENV VITE_NEVATAL_AGENT_STATE_URL=$VITE_NEVATAL_AGENT_STATE_URL
ARG VITE_NEVATAL_AGENT_EVENTS_URL
ENV VITE_NEVATAL_AGENT_EVENTS_URL=$VITE_NEVATAL_AGENT_EVENTS_URL
ARG VITE_NEVATAL_AGENT_TRANSPORT
ENV VITE_NEVATAL_AGENT_TRANSPORT=$VITE_NEVATAL_AGENT_TRANSPORT

RUN npm run build

FROM nginx:stable-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY security-headers.conf /etc/nginx/security-headers.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
