import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        ('companies', '0001_initial'),
    ]

    operations = [
        migrations.CreateModel(
            name='Job',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('titre', models.CharField(max_length=200)),
                ('description', models.TextField()),
                ('type_offre', models.CharField(choices=[('stage', 'Stage'), ('emploi', 'Emploi'), ('alternance', 'Alternance')], max_length=20)),
                ('domaine', models.CharField(choices=[('developpement', 'Développement'), ('data', 'Data Science / IA'), ('cybersecurite', 'Cybersécurité'), ('devops', 'DevOps'), ('design', 'Design UX/UI'), ('gestion_projet', 'Gestion de projet'), ('reseau', 'Réseaux & Systèmes'), ('autre', 'Autre')], max_length=50)),
                ('competences_requises', models.JSONField(default=list)),
                ('localisation', models.CharField(max_length=200)),
                ('salaire_min', models.DecimalField(blank=True, decimal_places=2, max_digits=10, null=True)),
                ('salaire_max', models.DecimalField(blank=True, decimal_places=2, max_digits=10, null=True)),
                ('date_debut', models.DateField(blank=True, null=True)),
                ('duree', models.CharField(blank=True, max_length=100)),
                ('status', models.CharField(choices=[('brouillon', 'Brouillon'), ('publiee', 'Publiée'), ('fermee', 'Fermée')], default='publiee', max_length=20)),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('company', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='jobs', to='companies.company')),
            ],
            options={
                'verbose_name': 'Offre',
                'verbose_name_plural': 'Offres',
                'ordering': ['-created_at'],
            },
        ),
    ]
