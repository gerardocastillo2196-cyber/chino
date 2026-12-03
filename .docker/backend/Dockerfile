FROM rust:latest as builder

WORKDIR /usr/src/app

RUN apt-get update && apt-get install -y pkg-config libssl-dev default-libmysqlclient-dev && rm -rf /var/lib/apt/lists/*

COPY Cargo.toml ./
COPY src ./src

ENV SQLX_OFFLINE=true
RUN cargo build --release

FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y ca-certificates libssl3 default-libmysqlclient-dev curl && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY --from=builder /usr/src/app/target/release/backend-rust /app/backend-rust

EXPOSE 8080
CMD ["/app/backend-rust"]
