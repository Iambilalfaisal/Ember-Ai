# syntax=docker/dockerfile:1.7
# One image for every backend process (API, realtime, worker, scheduler, migrations).
# Build context: backend/.  Choose the process with the container command; see infra/docker-compose.yml.
# See docs/decisions/0016-docker-images.md.

FROM python:3.12-slim-bookworm AS build
COPY --from=ghcr.io/astral-sh/uv:0.13.9 /uv /uvx /usr/local/bin/
ENV UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_PYTHON_DOWNLOADS=never \
    UV_PROJECT_ENVIRONMENT=/opt/venv
WORKDIR /build
# Dependencies first, so code changes do not reinstall them.
COPY pyproject.toml uv.lock ./
RUN --mount=type=cache,target=/root/.cache/uv \
    uv sync --frozen --no-dev --no-editable --no-install-project
COPY src ./src
RUN --mount=type=cache,target=/root/.cache/uv \
    uv sync --frozen --no-dev --no-editable

FROM python:3.12-slim-bookworm AS runtime
ENV PATH=/opt/venv/bin:$PATH \
    PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1
RUN groupadd --system --gid 10001 ember \
    && useradd --system --uid 10001 --gid ember --home-dir /app --shell /usr/sbin/nologin ember
WORKDIR /app
COPY --from=build /opt/venv /opt/venv
# Needed at run time from the working directory: AI task config, migrations, helper scripts.
COPY alembic.ini ./
COPY alembic ./alembic
COPY config ./config
COPY scripts ./scripts
USER ember
EXPOSE 8000
HEALTHCHECK --interval=15s --timeout=3s --start-period=20s --retries=5 \
    CMD python -c "import urllib.request,sys; sys.exit(0 if urllib.request.urlopen('http://127.0.0.1:8000/health/live', timeout=2).status == 200 else 1)"
# Default process is the API. Compose overrides the command for the others.
CMD ["uvicorn", "--factory", "ember.entrypoints.api:create_app", "--host", "0.0.0.0", "--port", "8000"]
