FROM python:3.13-slim
# rasterio's wheel links against the system expat, which the slim image leaves out
RUN apt-get update && apt-get install -y --no-install-recommends libexpat1 && rm -rf /var/lib/apt/lists/*
WORKDIR /srv
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app app
COPY data/backcast/assessments data/backcast/assessments
ENV HOST=0.0.0.0 PYTHONUNBUFFERED=1
EXPOSE 8790
CMD ["python", "app/server.py", "8790"]
