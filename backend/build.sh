#!/usr/bin/env bash
# exit on error
set -o errexit

pip install -r requirements.txt
python manage.py collectstatic --no-input
python manage.py makemigrations --noinput
python manage.py migrate


# Creates the admin from the DJANGO_SUPERUSER_* env vars.
# On later deploys the user already exists, so don't fail the build.
python manage.py createsuperuser --noinput || echo "Superuser already exists, skipping"

python manage.py seed_opportunities