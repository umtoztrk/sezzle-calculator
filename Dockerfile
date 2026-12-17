FROM node:24-slim AS ui
WORKDIR /ui
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM golang:1.26-alpine AS api
WORKDIR /api
COPY backend/ ./
RUN CGO_ENABLED=0 go build -trimpath -o /calculator .

FROM scratch
COPY --from=api /calculator /calculator
COPY --from=ui /ui/dist /public
ENV STATIC_DIR=/public
USER 65532:65532
EXPOSE 8080
ENTRYPOINT ["/calculator"]
