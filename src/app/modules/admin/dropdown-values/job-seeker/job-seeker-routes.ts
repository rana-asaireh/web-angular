import { Routes } from '@angular/router';
import { CountriesAndCitiesComponent } from '../countries-and-cities/countries-and-cities.component';
import { EducationLevelsComponent } from '../education-levels/education-levels.component';
import { ExperienceLevelsComponent } from '../experience-levels/experience-levels.component';
import { FunctionalAreasComponent } from '../functional-area/functional-areas.component';
import { GendersComponent } from '../genders/genders.component';
import { HiringSourcesComponent } from '../hiring-sources/hiring-sources.component';
import { LanguagesComponent } from '../languages/languages.component';
import { LocationsComponent } from '../locations/locations.component';
import { MaritalStatusesComponent } from '../marital-status/marital-statuses.component';
import { SectorsComponent } from '../sectors/sectors.component';
import { SkillsComponent } from '../skills/skills.component';
import { StudyMajorsComponent } from '../study-majors/study-majors.component';
import { HiringTypesComponent } from '../hiring-types/hiring-types.component';
import { UniversitiesComponent } from '../universities/universities.component';
import { VisaManagementComponent } from '../visa-management/visa-management.component';
import { VisaStatusesComponent } from '../visa-status/visa-statuses.component';
import { NoticePeriodsComponent } from '../notice-periods/notice-periods.component';

const routes: Routes = [
	{ path: 'sectors', component: SectorsComponent },
	{ path: 'sectors/:page', component: SectorsComponent },
	{ path: 'functional-areas', component: FunctionalAreasComponent },
	{ path: 'functional-areas/:page', component: FunctionalAreasComponent },
	{ path: 'countries-and-cities', component: CountriesAndCitiesComponent },
	{ path: 'countries-and-cities/:page', component: CountriesAndCitiesComponent },
	{ path: 'education-levels', component: EducationLevelsComponent },
	{ path: 'education-levels/:page', component: EducationLevelsComponent },
	{ path: 'universities', component: UniversitiesComponent },
	{ path: 'universities/:page', component: UniversitiesComponent },
	{ path: 'study-majors', component: StudyMajorsComponent },
	{ path: 'study-majors/:page', component: StudyMajorsComponent },
	{ path: 'experience-level', component: ExperienceLevelsComponent },
	{ path: 'experience-level/:page', component: ExperienceLevelsComponent },
	{ path: 'genders', component: GendersComponent },
	{ path: 'genders/:page', component: GendersComponent },
	{ path: 'marital-status', component: MaritalStatusesComponent },
	{ path: 'marital-status/:page', component: MaritalStatusesComponent },
	{ path: 'visa-status', component: VisaStatusesComponent },
	{ path: 'visa-status/:page', component: VisaStatusesComponent },
	{ path: 'skills', component: SkillsComponent },
	{ path: 'skills/:page', component: SkillsComponent },
	{ path: 'languages', component: LanguagesComponent },
	{ path: 'languages/:page', component: LanguagesComponent },
	{ path: 'hiring-sources', component: HiringSourcesComponent },
	{ path: 'hiring-sources/:page', component: HiringSourcesComponent },
	{ path: 'hiring-types', component: HiringTypesComponent },
	{ path: 'hiring-types/:page', component: HiringTypesComponent },
	{ path: 'visa-management', component: VisaManagementComponent },
	{ path: 'visa-management/:page', component: VisaManagementComponent },
	{ path: 'locations', component: LocationsComponent },
	{ path: 'locations/:page', component: LocationsComponent },
	{ path: 'notice-periods', component: NoticePeriodsComponent },
	{ path: 'notice-periods/:page', component: NoticePeriodsComponent },
];

export default routes;
