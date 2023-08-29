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
import { ExpectedSalaryPercentageRangesComponent } from '../expected-salary-percentage-ranges/expected-salary-percentage-ranges.component';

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
	{ path: 'hiring-types', component: HiringTypesComponent },
	{ path: 'visa-management', component: VisaManagementComponent },
	{ path: 'locations', component: LocationsComponent },
	{ path: 'notice-periods', component: NoticePeriodsComponent },
	{ path: 'expected-salary-percentage-ranges', component: ExpectedSalaryPercentageRangesComponent },
];

export default routes;
