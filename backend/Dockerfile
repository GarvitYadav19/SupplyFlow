FROM python:3.11-slim

WORKDIR /workspace

# Install system dependencies (needed for compiling some packages)
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Copy dependencies list
COPY requirements.txt .

# Install dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy source code
COPY . .

# Set dynamic environment default
ENV PORT=8000
ENV PYTHONPATH=/workspace
EXPOSE 8000

# Start FastAPI API
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT}"]
