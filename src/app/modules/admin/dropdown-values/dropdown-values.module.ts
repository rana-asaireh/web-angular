import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { DndModule } from 'ngx-drag-drop';
import { SharedModule } from '@shared/shared.module';
import { CountriesAndCitiesComponent } from './countries-and-cities/countries-and-cities.component';
import { DropdownValuesComponent } from './dropdown-values.component';
import { JobPostComponent } from './job-post/job-post.component';
import { JobSeekerComponent } from './job-seeker/job-seeker.component';
import { CreatePopupComponent } from './popups/popup.component';
import { SectorsComponent } from './sectors/sectors.component';
import { UniversitiesComponent } from './universities/universities.component';
import { ListComponent } from './list/list.component';
import { DropdownValuesRoutingModule } from './dropdown-values-routing.module';
import { LocationsComponent } from './locations/locations.component';
import { LocationFormComponent } from './locations/location-form/location-form.component';
import { CurrentStatusesComponent } from './current-statuses/current-statuses.component';
import { PerformanceResultsComponent } from './performance-results/performance-results.component';
import { KeyTalentsComponent } from './key-talents/key-talents.component';
import { CategoriesComponent } from './categories/categories.component';
import { ProductsComponent } from './products/products.component';
import { SpecialtiesComponent } from './specialties/specialties.component';
import { DropdownListComponent } from './dropdown-list/dropdown-list.component';
import { ProjectFieldsComponent } from './project-fields/project-fields.component';
import { ProjectSubfieldsComponent } from './project-subfields/project-subfields.component';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { SpecialtiesTypesComponent } from './specialties-types/specialties-types.component';
import { SpecialtiesLevelsComponent } from './specialties-levels/specialties-levels.component';
import { RejectionReasonsComponent } from './rejection-reasons/rejection-reasons.component';
import { HospitalsComponent } from './hospitals/hospitals.component';
import { SubmitHospitalModalComponent } from './submit-hospital-modal/submit-hospital-modal.component';
import { MultiEmployerComponent } from './multi-employer/multi-employer.component';
import { CompanySizesComponent } from './company-sizes/company-sizes.component';
import { CompanyTypesComponent } from './company-types/company-types.component';
import { CompanyClassificationsComponent } from './company-classifications/company-classifications.component';
import { BannedCandidatesComponent } from './banned-candidates/banned-candidates.component';
import { BannedCandidateModalComponent } from './banned-candidates/banned-candidate-modal/banned-candidate-modal.component';

@NgModule({
	declarations: [
		JobPostComponent,
		JobSeekerComponent,
		DropdownValuesComponent,
		SectorsComponent,
		CountriesAndCitiesComponent,
		UniversitiesComponent,
		CreatePopupComponent,
		ListComponent,
		LocationsComponent,
		LocationFormComponent,
		CurrentStatusesComponent,
		PerformanceResultsComponent,
		KeyTalentsComponent,
		CategoriesComponent,
		ProductsComponent,
		SpecialtiesComponent,
		DropdownListComponent,
		ProjectFieldsComponent,
		ProjectSubfieldsComponent,
		SpecialtiesTypesComponent,
		SpecialtiesLevelsComponent,
		RejectionReasonsComponent,
		HospitalsComponent,
		SubmitHospitalModalComponent,
		MultiEmployerComponent,
		CompanySizesComponent,
		CompanyTypesComponent,
		CompanyClassificationsComponent,
		BannedCandidatesComponent,
		BannedCandidateModalComponent,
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
