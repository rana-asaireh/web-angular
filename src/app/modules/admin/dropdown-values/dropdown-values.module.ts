import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { DndModule } from 'ngx-drag-drop';
import { SharedModule } from '@shared/shared.module';
import { BenefitsComponent } from './benifts/benefits.component';
import { CountriesAndCitiesComponent } from './countries-and-cities/countries-and-cities.component';
import { DropdownValuesComponent } from './dropdown-values.component';
import { EducationLevelsComponent } from './education-levels/education-levels.component';
import { ExperienceLevelsComponent } from './experience-levels/experience-levels.component';
import { FunctionalAreasComponent } from './functional-area/functional-areas.component';
import { GendersComponent } from './genders/genders.component';
import { JobPostComponent } from './job-post/job-post.component';
import { JobSeekerComponent } from './job-seeker/job-seeker.component';
import { LanguagesComponent } from './languages/languages.component';
import { MaritalStatusesComponent } from './marital-status/marital-statuses.component';
import { CreatePopupComponent } from './popups/popup.component';
import { SectorsComponent } from './sectors/sectors.component';
import { SkillsComponent } from './skills/skills.component';
import { StudyMajorsComponent } from './study-majors/study-majors.component';
import { UniversitiesComponent } from './universities/universities.component';
import { VisaStatusesComponent } from './visa-status/visa-statuses.component';
import { ListComponent } from './list/list.component';
import { DepartmentsComponent } from './departments/departments.component';
import { JobTypesComponent } from './job-types/job-types.component';
import { DropdownValuesRoutingModule } from './dropdown-values-routing.module';
import { HiringSourcesComponent } from './hiring-sources/hiring-sources.component';
import { VisaManagementComponent } from './visa-management/visa-management.component';
import { HiringTypesComponent } from './hiring-types/hiring-types.component';
import { LocationsComponent } from './locations/locations.component';
import { LocationFormComponent } from './locations/location-form/location-form.component';
import { CurrentStatusesComponent } from './current-statuses/current-statuses.component';
import { PerformanceResultsComponent } from './performance-results/performance-results.component';
import { KeyTalentsComponent } from './key-talents/key-talents.component';
import { CategoriesComponent } from './categories/categories.component';
import { ProductsComponent } from './products/products.component';
import { SpecialtiesComponent } from './specialties/specialties.component';
import { DropdownListComponent } from './dropdown-list/dropdown-list.component';
import { AgeGroupsComponent } from './age-groups/age-groups.component';
import { ProjectFieldsComponent } from './project-fields/project-fields.component';
import { ProjectSubfieldsComponent } from './project-subfields/project-subfields.component';
import { CertificatesComponent } from './certificates/certificates.component';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { NoticePeriodsComponent } from './notice-periods/notice-periods.component';
import { SpecialtiesTypesComponent } from './specialties-types/specialties-types.component';
import { SpecialtiesLevelsComponent } from './specialties-levels/specialties-levels.component';
import { RejectionReasonsComponent } from './rejection-reasons/rejection-reasons.component';
import { HospitalsComponent } from './hospitals/hospitals.component';
import { ContractTypesComponent } from './contract-types/contract-types.component';
import { SubmitHospitalModalComponent } from './submit-hospital-modal/submit-hospital-modal.component';
import { ContractPeriodsComponent } from './contract-periods/contract-periods.component';
import { MultiEmployerComponent } from './multi-employer/multi-employer.component';
import { CompanySizesComponent } from './company-sizes/company-sizes.component';
import { CompanyTypesComponent } from './company-types/company-types.component';
import { CompanyClassificationsComponent } from './company-classifications/company-classifications.component';
import { ExpectedSalaryPercentageRangesComponent } from './expected-salary-percentage-ranges/expected-salary-percentage-ranges.component';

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
		ListComponent,
		DepartmentsComponent,
		JobTypesComponent,
		HiringSourcesComponent,
		HiringTypesComponent,
		VisaManagementComponent,
		LocationsComponent,
		LocationFormComponent,
		CurrentStatusesComponent,
		PerformanceResultsComponent,
		KeyTalentsComponent,
		CategoriesComponent,
		ProductsComponent,
		SpecialtiesComponent,
		DropdownListComponent,
		AgeGroupsComponent,
		ProjectFieldsComponent,
		ProjectSubfieldsComponent,
		CertificatesComponent,
		NoticePeriodsComponent,
		SpecialtiesTypesComponent,
		SpecialtiesLevelsComponent,
		RejectionReasonsComponent,
		HospitalsComponent,
		ContractTypesComponent,
		SubmitHospitalModalComponent,
		ContractPeriodsComponent,
		MultiEmployerComponent,
		CompanySizesComponent,
		CompanyTypesComponent,
		CompanyClassificationsComponent,
		ExpectedSalaryPercentageRangesComponent,
	],
	imports: [
		CommonModule,
		RouterModule,
		SharedModule,
		DndModule,
		ReactiveFormsModule,
		DropdownValuesRoutingModule,
		NgbTooltipModule,
	],
})
export class DropdownValuesModule {}
