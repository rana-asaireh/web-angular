import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { JobSeekerComponent } from './job-seeker.component';
import { RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';
import { SectorsComponent } from './sectors/sectors.component';
import { FunctionalAreasComponent } from './functional-area/functional-areas.component';
import { CountriesAndCitiesComponent } from './countries-and-cities/countries-and-cities.component';
import { DndModule } from 'ngx-drag-drop';
import { UniversitiesComponent } from './universities/universities.component';
import { EducationLevelsComponent } from './education-levels/education-levels.component';
import { StudyMajorsComponent } from './study-majors/study-majors.component';
import { ExperienceLevelsComponent } from './experience-levels/experience-levels.component';
import { GendersComponent } from './genders/genders.component';
import { MaritalStatusesComponent } from './marital-status/marital-statuses.component';
import { VisaStatusesComponent } from './visa-status/visa-statuses.component';
import { SkillsComponent } from './skills/skills.component';
import { LanguagesComponent } from './languages/languages.component';

@NgModule({
	declarations: [
		JobSeekerComponent,
		SectorsComponent,
		FunctionalAreasComponent,
		CountriesAndCitiesComponent,
		UniversitiesComponent,
		EducationLevelsComponent,
		StudyMajorsComponent,
		ExperienceLevelsComponent,
		GendersComponent,
		MaritalStatusesComponent,
		VisaStatusesComponent,
		SkillsComponent,
		LanguagesComponent,
	],
	imports: [CommonModule, RouterModule, SharedModule, DndModule],
})
export class JobSeekerModule {}
