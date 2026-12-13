from datetime import timedelta

from django.core.management.base import BaseCommand
from django.utils import timezone

from yourapp.models import Opportunity


class Command(BaseCommand):
    help = "Seed sample opportunities (safe to run multiple times)"

    def handle(self, *args, **options):
        today = timezone.now().date()

        samples = [
            {"title": "Software Engineering Internship", "deadline": today + timedelta(days=30)},
            {"title": "Merit Scholarship 2027", "deadline": today + timedelta(days=45)},
            {"title": "Community Volunteer Program", "deadline": today + timedelta(days=14)},
            # Already expired, useful for testing the cleanup task
            {"title": "Expired Test Opportunity", "deadline": today - timedelta(days=5)},
        ]

        created = 0
        for data in samples:
            # Add any other required fields (description, organization, etc.) to defaults
            _, was_created = Opportunity.objects.get_or_create(
                title=data["title"],
                defaults={"deadline": data["deadline"], "is_active": True},
            )
            created += was_created

        self.stdout.write(self.style.SUCCESS(f"Created {created} opportunities"))