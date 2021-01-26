import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DropdownValuesComponent } from './dropdown-values.component';
import { Routes, RouterModule } from '@angular/router';
import { SharedModule } from 'src/app/shared/shared.module';
import { CountriesAndCitiesComponent } from './countries-and-cities/countries-and-cities.component';
import { EducationLevelsComponent } from './education-levels/education-levels.component';
import { ExperienceLevelsComponent } from './experience-levels/experience-levels.component';
import { FunctionalAreasComponent } from './functional-area/functional-areas.component';
import { GendersComponent } from './genders/genders.component';
import { JobSeekerComponent } from './job-seeker/job-seeker.component';
import { LanguagesComponent } from './languages/languages.component';
import { MaritalStatusesComponent } from './marital-status/marital-statuses.component';
import { SectorsComponent } from './sectors/sectors.component';
import { SkillsComponent } from './skills/skills.component';
import { StudyMajorsComponent } from './study-majors/study-majors.component';
import { UniversitiesComponent } from './universities/universities.component';
import { VisaStatusesComponent } from './visa-status/visa-statuses.component';
import { JobPostComponent } from './job-post/job-post.component';
import { DndModule } from 'ngx-drag-drop';
import { BenefitsComponent } from './benifts/benefits.component';
import { CreatePopupComponent } from './create-popup/create-popup.component';
import { ReactiveFormsModule } from '@angular/forms';

@NgModule({
	declarations: [
		JobPostComponent,
		JobSeekerComponent,
		DropdownValuesComponent,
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
		BenefitsComponent,
		CreatePopupComponent,
	],
	imports: [CommonModule, RouterModule, SharedModule, DndModule, ReactiveFormsModule],
})
export class DropdownValuesModule {}
