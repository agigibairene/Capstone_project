from datetime import timedelta

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.utils import timezone

from apis.models import Opportunity


class Command(BaseCommand):
    help = "Seed sample opportunities (safe to run multiple times)"

    def handle(self, *args, **options):
        User = get_user_model()
        creator = (
            User.objects.filter(is_superuser=True).first()
            or User.objects.filter(is_staff=True).first()
            or User.objects.first()
        )
        if creator is None:
            self.stdout.write(
                self.style.WARNING(
                    "No users found in database; skipping opportunity seeding."
                )
            )
            return

        today = timezone.now().date()

        samples = [
            {
                "title": "Climate-Smart Agriculture Innovation Grant",
                "organization": "AgriFuture Africa",
                "location": "Pan-African (Remote & Regional Hubs)",
                "theme": "Climate-Resilient Farming",
                "type": "grant",
                "tags": ["agriculture", "climate-smart", "grant", "smallholder"],
                "description": "Non-dilutive grant funding for smallholder farmers and agri-tech teams adopting climate-smart practices.",
                "full_description": (
                    "AgriFuture Africa provides seed grants to agricultural cooperatives and emerging agribusinesses "
                    "implementing drought-resistant crops, precision irrigation, and sustainable soil management."
                ),
                "amount": "$15,000",
                "deadline": today + timedelta(days=45),
                "application_link": "https://example.org/grants/climate-smart-ag",
                "is_active": True,
            },
            {
                "title": "SeedLinq Rural Youth Agripreneurship Challenge",
                "organization": "SeedLinq Foundation",
                "location": "West & East Africa",
                "theme": "Youth in Agribusiness",
                "type": "competition",
                "tags": ["youth", "agribusiness", "innovation", "competition"],
                "description": "Pitch competition supporting young agricultural founders scaling food supply chains.",
                "full_description": (
                    "Selected teams receive catalytic prize funding, technical agronomy coaching, and direct "
                    "introductions to impact investors across regional agricultural value chains."
                ),
                "amount": "$10,000",
                "deadline": today + timedelta(days=30),
                "application_link": "https://example.org/challenges/youth-agripreneur",
                "is_active": True,
            },
            {
                "title": "Sustainable Irrigation & Cold-Chain Accelerator",
                "organization": "GreenHarvest Ventures",
                "location": "Accra & Nairobi",
                "theme": "Post-Harvest & Water Tech",
                "type": "funding_mentorship",
                "tags": ["irrigation", "cold-chain", "mentorship", "funding"],
                "description": "Six-month funding and mentorship program reducing post-harvest crop losses.",
                "full_description": (
                    "Combines working-capital grants with hands-on mentorship in solar irrigation, cold storage "
                    "logistics, and cooperative market access for local producers."
                ),
                "amount": "$25,000",
                "deadline": today + timedelta(days=60),
                "application_link": "https://example.org/programs/cold-chain-accelerator",
                "is_active": True,
            },
            {
                "title": "AgriData & Crop Yield Hackathon",
                "organization": "OpenHarvest Tech",
                "location": "Virtual",
                "theme": "Digital Agriculture",
                "type": "hackathon",
                "tags": ["hackathon", "agritech", "data", "yield-forecasting"],
                "description": "Build open tools that help farmers forecast yields and track soil health.",
                "full_description": (
                    "A 72-hour virtual hackathon bringing together engineers, agronomists, and farmers to build "
                    "accessible mobile and SMS tools for crop planning and market price discovery."
                ),
                "amount": "$5,000",
                "deadline": today + timedelta(days=21),
                "application_link": "https://example.org/hackathons/agridata",
                "is_active": True,
            },
        ]

        created = 0
        for data in samples:
            _, was_created = Opportunity.objects.get_or_create(
                title=data["title"],
                defaults={
                    "organization": data["organization"],
                    "location": data["location"],
                    "theme": data["theme"],
                    "type": data["type"],
                    "tags": data["tags"],
                    "description": data["description"],
                    "full_description": data["full_description"],
                    "amount": data["amount"],
                    "deadline": data["deadline"],
                    "application_link": data["application_link"],
                    "created_by": creator,
                    "is_active": data["is_active"],
                },
            )
            created += int(was_created)

        self.stdout.write(self.style.SUCCESS(f"Created {created} opportunities"))
