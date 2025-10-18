# 1. Use an official Python runtime
FROM python:3.11-slim

# 2. Set /app as the unambiguous working directory
WORKDIR /app

# 3. Copy requirements file first to leverage caching
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 4. Copy all of your application code into the image
COPY ./backend/ /app/

# 5. The command to run the app
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8000"]