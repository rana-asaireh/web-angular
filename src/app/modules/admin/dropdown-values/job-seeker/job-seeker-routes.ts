import { Routes } from '@angular/router';
import { CountriesAndCitiesComponent } from '../countries-and-cities/countries-and-cities.component';
import { EducationLevelsComponent } from '../education-levels/education-levels.component';
import { ExperienceLevelsComponent } from '../experience-levels/experience-levels.component';
import { FunctionalAreasComponent } from '../functional-area/functional-areas.component';
import { GendersComponent } from '../genders/genders.component';
import { HiringSourcesComponent } from '../hiring-sources/hiring-sources.component';
import { LanguagesComponent } from '../languages/languages.component';
import { MaritalStatusesComponent } from '../marital-status/marital-statuses.component';
import { SectorsComponent } from '../sectors/sectors.component';
import { SkillsComponent } from '../skills/skills.component';
import { StudyMajorsComponent } from '../study-majors/study-majors.component';
import { TypesOfHiringComponent } from '../types-of-hiring/types-of-hiring.component';
import { UniversitiesComponent } from '../universities/universities.component';
import { VisaManagementComponent } from '../visa-management/visa-management.component';
import { VisaStatusesComponent } from '../visa-status/visa-statuses.component';

const routes: Routes = [
	{ path: 'sectors', component: SectorsComponent },
	{ path: 'functional-areas', component: FunctionalAreasComponent },
	{ path: 'countries-and-cities', component: CountriesAndCitiesComponent },
	{ path: 'education-levels', component: EducationLevelsComponent },
	{ path: 'universities', component: UniversitiesComponent },
	{ path: 'study-majors', component: StudyMajorsComponent },
	{ path: 'experience-level', component: ExperienceLevelsComponent },
	{ path: 'genders', component: GendersComponent },
	{ path: 'marital-status', component: MaritalStatusesComponent },
	{ path: 'visa-status', component: VisaStatusesComponent },
	{ path: 'skills', component: SkillsComponent },
	{ path: 'languages', component: LanguagesComponent },
	{ path: 'hiring-sources', component: HiringSourcesComponent },
	{ path: 'types-of-hiring', component: TypesOfHiringComponent },
	{ path: 'visa-management', component: VisaManagementComponent },
];

export default routes;
